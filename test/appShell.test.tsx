import { describe, expect, it, vi } from 'vitest';
import { createInstance } from 'i18next';
import { fireEvent, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { AppShell, type MenuItemDef } from '../src/layout/AppShell';
import { initI18n } from '../src/i18n';

const createMenuItems = (): MenuItemDef[] => [
  { key: '/dashboard', label: '仪表盘' },
  {
    key: '/devices',
    label: '设备管理',
    children: [
      { key: '/devices/list', label: '设备列表' },
      { key: '/devices/groups', label: '设备分组' },
    ],
  },
  {
    key: '/system',
    label: '系统设置',
    children: [{ key: '/system/users', label: '用户列表' }],
  },
];

function renderShell(props: {
  selectedKey?: string;
  openKeys?: string[];
  defaultOpenKeys?: string[];
  onOpenChange?: (keys: string[]) => void;
}) {
  const i18n = initI18n({ instance: createInstance(), defaultLanguage: 'zh' });
  const ui = (p = props) => (
    <I18nextProvider i18n={i18n}>
      <AppShell
        logo={{ title: 'SenseCraft' }}
        menuItems={createMenuItems()}
        selectedKey={p.selectedKey}
        openKeys={p.openKeys}
        defaultOpenKeys={p.defaultOpenKeys}
        onOpenChange={p.onOpenChange}
      >
        <div>content</div>
      </AppShell>
    </I18nextProvider>
  );
  const view = render(ui());
  return { ...view, rerenderShell: (next: typeof props) => view.rerender(ui(next)) };
}

describe('AppShell', () => {
  it('selectedKey 命中子菜单项时自动展开父级子菜单，并支持手动收起与重新展开', () => {
    const { rerenderShell } = renderShell({ selectedKey: '/devices/list' });
    expect(screen.getByText('设备列表')).toBeTruthy();
    expect(screen.queryByText('用户列表')).toBeNull();

    // 手动点击父菜单标题收起
    fireEvent.click(screen.getByText('设备管理'));
    expect(screen.queryByText('设备列表')?.closest('ul')?.classList.contains('ant-menu-hidden')).toBe(true);

    // 同一 selectedKey 下父组件重渲染（menuItems 新数组引用）不应强制重新展开
    rerenderShell({ selectedKey: '/devices/list' });
    expect(screen.queryByText('设备列表')?.closest('ul')?.classList.contains('ant-menu-hidden')).toBe(true);

    // 再次点击手动展开
    fireEvent.click(screen.getByText('设备管理'));
    expect(screen.queryByText('设备列表')?.closest('ul')?.classList.contains('ant-menu-hidden')).toBe(false);
  });

  it('路由切换到另一子菜单下的页面时自动展开新父级子菜单', () => {
    const { rerenderShell } = renderShell({ selectedKey: '/devices/list' });
    expect(screen.queryByText('用户列表')).toBeNull();

    rerenderShell({ selectedKey: '/system/users' });
    expect(screen.getByText('用户列表')).toBeTruthy();
    expect(screen.queryByText('用户列表')?.closest('ul')?.classList.contains('ant-menu-hidden')).toBe(false);
  });

  it('支持 defaultOpenKeys 初始展开指定子菜单', () => {
    renderShell({ defaultOpenKeys: ['/system'] });
    expect(screen.getByText('用户列表')).toBeTruthy();
    expect(screen.queryByText('用户列表')?.closest('ul')?.classList.contains('ant-menu-hidden')).toBe(false);
  });

  it('支持受控 openKeys 与 onOpenChange', () => {
    const onOpenChange = vi.fn();
    renderShell({ openKeys: ['/devices'], onOpenChange });
    fireEvent.click(screen.getByText('系统设置'));
    expect(onOpenChange).toHaveBeenCalledWith(['/devices', '/system']);
  });

  it('折叠再展开侧栏后保留此前展开的子菜单状态', () => {
    renderShell({ selectedKey: '/devices/list' });
    expect(screen.queryByText('设备列表')?.closest('ul')?.classList.contains('ant-menu-hidden')).toBe(false);

    const toggle = screen.getByLabelText('toggle-sider');
    fireEvent.click(toggle);
    fireEvent.click(toggle);
    expect(screen.queryByText('设备列表')?.closest('ul')?.classList.contains('ant-menu-hidden')).toBe(false);
  });

  it('Sider 与 Header 使用统一中性边框色 #E5E7EB', () => {
    const { container } = renderShell({ selectedKey: '/dashboard' });
    const sider = container.querySelector('.ant-layout-sider') as HTMLElement;
    const header = container.querySelector('.ant-layout-header') as HTMLElement;
    expect(sider.style.borderInlineEnd.toLowerCase()).toMatch(/1px solid (#e5e7eb|rgb\(229, 231, 235\))/);
    expect(header.style.borderBottom.toLowerCase()).toMatch(/1px solid (#e5e7eb|rgb\(229, 231, 235\))/);
  });
});
