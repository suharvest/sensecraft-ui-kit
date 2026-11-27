import { describe, expect, it } from 'vitest';
import {
  antdTheme,
  borderRadius,
  colors,
  fontFamilySans,
  getStatusColor,
  statusBadgeStatus,
  statusPalette,
  statusTagColor,
  tailwindExtend,
  zIndex,
} from '../src/theme';

describe('design token', () => {
  it('主色与派生色对齐 Seeed Studio (wp_next) 官方色板', () => {
    expect(colors.primary).toBe('#8FC31F');
    expect(colors.primaryHover).toBe('#6F9C14');
    expect(colors.primaryActive).toBe('#547714');
    expect(colors.primaryDark).toBe('#547714');
    expect(colors.primaryDarkHover).toBe('#455E16');
    expect(colors.primaryDarkActive).toBe('#3A5017');
    expect(colors.activeBg).toBe('#ECF4D9');
    expect(colors.hoverBg).toBe('#F9FDE8');
    expect(colors.warning).toBe('#E37318');
    expect(colors.bgLayout).toBe('#F8FAFC');
    expect(colors.border).toBe('#E5E7EB');
    expect(colors.text).toBe('#171717');
    expect(colors.textSecondary).toBe('#52525B');
    expect(colors.textTertiary).toBe('#9CA3AF');
    expect(fontFamilySans[0]).toBe('Montserrat Variable');

    expect(antdTheme.token?.colorPrimary).toBe('#8FC31F');
    expect(antdTheme.token?.colorSuccess).toBe('#52c41a');
    expect(antdTheme.token?.colorInfo).toBe('#1890ff');
    expect(antdTheme.token?.colorBorder).toBe('#E5E7EB');
    expect(antdTheme.token?.colorBorderSecondary).toBe('#F0F0F0');
    expect(antdTheme.token?.colorBgLayout).toBe('#F8FAFC');
    expect(antdTheme.token?.borderRadius).toBe(8);
  });

  it('组件级 token 与 Tailwind 刻度同源', () => {
    expect(antdTheme.components?.Card?.borderRadius).toBe(parseInt(borderRadius.lg, 10));
    expect(antdTheme.components?.Card?.boxShadow).toBe('0 1px 2px 0 rgba(0, 0, 0, 0.04)');
    expect(antdTheme.components?.Button?.controlHeight).toBe(40);
    expect(antdTheme.components?.Table?.headerBg).toBe('#F8FAFC');
    expect(antdTheme.components?.Table?.rowHoverBg).toBe('#F9FDE8');
    expect(antdTheme.components?.Menu?.itemSelectedColor).toBe('#547714');
    expect(antdTheme.components?.Menu?.itemSelectedBg).toBe('#ECF4D9');
    expect(antdTheme.components?.Menu?.subMenuItemSelectedColor).toBe('#547714');
    expect(tailwindExtend.borderRadius.md).toBe('8px');
    expect(tailwindExtend.zIndex.tooltip).toBe('1100');
  });

  it('Tooltip z-index 采用分层方案而非 9999', () => {
    expect(antdTheme.components?.Tooltip?.zIndexPopup).toBe(zIndex.tooltip);
    expect(zIndex.tooltip).toBe(1100);
  });
});

describe('四态语义色映射', () => {
  it('映射到 antd Tag color', () => {
    expect(statusTagColor).toEqual({
      normal: 'success',
      warning: 'warning',
      danger: 'error',
      disabled: 'default',
    });
  });

  it('映射到 antd Badge status', () => {
    expect(statusBadgeStatus.normal).toBe('success');
    expect(statusBadgeStatus.disabled).toBe('default');
  });

  it('四态语义色值对齐 Seeed 色板且前景满足 AA 对比度', () => {
    expect(getStatusColor('warning')).toEqual({ bg: '#fef7ec', fg: '#aa3913' });
    expect(getStatusColor('danger')).toEqual({ bg: '#fff1f0', fg: '#c30404' });
    expect(getStatusColor('disabled')).toEqual({ bg: '#f5f5f5', fg: '#52525b' });
    expect(statusPalette.normal.fg).toBe('#357f11');
    expect(Object.keys(statusPalette)).toEqual(['normal', 'warning', 'danger', 'disabled']);
  });
});

describe('WCAG 对比度门（docs/reports/positioning-ux-review-2026-09-06.md §6）', () => {
  // WCAG 2.1 相对亮度/对比度公式
  const srgbToLin = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const relLum = (hex: string) => {
    const h = hex.replace('#', '');
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return 0.2126 * srgbToLin(r) + 0.7152 * srgbToLin(g) + 0.0722 * srgbToLin(b);
  };
  const contrast = (a: string, b: string) => {
    const l1 = relLum(a);
    const l2 = relLum(b);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  };
  const AA_NORMAL = 4.5;

  it('主按钮：文字（白）在按钮底（primaryDark）上 ≥4.5:1', () => {
    expect(contrast('#ffffff', antdTheme.components?.Button?.colorPrimary as string)).toBeGreaterThanOrEqual(
      AA_NORMAL,
    );
  });

  it('侧栏选中项：文字（primaryDark）在选中底（bgLayout）上 ≥4.5:1', () => {
    const fg = antdTheme.components?.Menu?.itemSelectedColor as string;
    const bg = antdTheme.components?.Menu?.itemSelectedBg as string;
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(AA_NORMAL);
  });

  it('正文文字在容器背景上 ≥4.5:1', () => {
    expect(contrast(colors.text, colors.bgContainer)).toBeGreaterThanOrEqual(AA_NORMAL);
  });

  it('四态标签：文字在底色上 ≥4.5:1', () => {
    for (const [key, { fg, bg }] of Object.entries(statusPalette)) {
      expect(contrast(fg, bg), `status "${key}" fg/bg`).toBeGreaterThanOrEqual(AA_NORMAL);
    }
  });

  it('分页当前页码：文字在白底/bgLayout 上 ≥4.5:1', () => {
    const fg = antdTheme.components?.Pagination?.colorPrimary as string;
    expect(contrast(fg, colors.bgContainer)).toBeGreaterThanOrEqual(AA_NORMAL);
    expect(contrast(fg, colors.bgLayout)).toBeGreaterThanOrEqual(AA_NORMAL);
  });

  it('Tabs 选中文字与 inkBar：分别满足文字 4.5:1 与非文字 3:1', () => {
    const AA_UI = 3;
    const selected = antdTheme.components?.Tabs?.itemSelectedColor as string;
    const inkBar = antdTheme.components?.Tabs?.inkBarColor as string;
    expect(contrast(selected, colors.bgContainer)).toBeGreaterThanOrEqual(AA_NORMAL);
    expect(contrast(inkBar, colors.bgContainer)).toBeGreaterThanOrEqual(AA_UI);
  });

  it('Radio/Checkbox/Switch/Progress/Steps 的 colorPrimary 均不再直接用 primary（2.17:1）', () => {
    const AA_UI = 3;
    for (const name of ['Radio', 'Checkbox', 'Switch', 'Progress', 'Steps'] as const) {
      const c = antdTheme.components?.[name]?.colorPrimary as string;
      expect(contrast(c, colors.bgContainer), `${name}.colorPrimary vs white`).toBeGreaterThanOrEqual(AA_UI);
      expect(c).not.toBe(colors.primary);
    }
  });
});
