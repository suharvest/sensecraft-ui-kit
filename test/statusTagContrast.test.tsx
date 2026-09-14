import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { ConfigProvider, theme } from 'antd';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import { StatusTag } from '../src/components/StatusTag';
import { initI18n } from '../src/i18n';
import { antdTheme, colors, statusTagColor, type StatusKey } from '../src/theme';

// WCAG 2.1 相对亮度 / 对比度；rgba() 先按 alpha 叠到给定底色上
type RGB = [number, number, number];
const parse = (c: string): { rgb: RGB; a: number } => {
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (m) {
    const [r, g, b, a = '1'] = m[1].split(',').map((x) => x.trim());
    return { rgb: [Number(r), Number(g), Number(b)], a: Number(a) };
  }
  const h = c.replace('#', '');
  return { rgb: [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB, a: 1 };
};
const toHex = (c: string, bg = '#ffffff') => {
  const { rgb, a } = parse(c);
  const base = parse(bg).rgb;
  return (
    '#' +
    rgb.map((v, i) => Math.round(v * a + base[i] * (1 - a)).toString(16).padStart(2, '0')).join('')
  );
};
const lin = (v: number) => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
};
const lum = (c: string) => {
  const [r, g, b] = parse(toHex(c)).rgb;
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const contrast = (a: string, b: string) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

// 与 antd 5 Tag 样式实现一致：预设状态色 color=token.color<Type>，background=token.color<Type>Bg；
// default 类型 color=colorText，background=colorFillQuaternary 叠在 colorBgContainer 上。
const globalToken = theme.getDesignToken(antdTheme);
const tagToken = { ...globalToken, ...(antdTheme.components?.Tag ?? {}) } as Record<string, unknown>;
const presetToTokenType: Record<string, string> = { success: 'Success', warning: 'Warning', error: 'Error' };

function tagColors(status: StatusKey): { fg: string; bg: string } {
  const preset = statusTagColor[status];
  const type = presetToTokenType[preset];
  if (type) {
    return { fg: tagToken[`color${type}`] as string, bg: tagToken[`color${type}Bg`] as string };
  }
  return {
    fg: tagToken.colorText as string,
    bg: toHex(tagToken.colorFillQuaternary as string, tagToken.colorBgContainer as string),
  };
}

const statuses = Object.keys(statusTagColor) as StatusKey[];

describe('StatusTag 对比度（WCAG AA，按 antdTheme 实际 token 计算）', () => {
  it.each(statuses)('%s：文字在底色上 ≥4.5:1', (status) => {
    const { fg, bg } = tagColors(status);
    expect(contrast(fg, bg), `${status} ${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
  });

  it('焦点环 colorPrimaryBorder 对白底与 bgLayout ≥3:1', () => {
    expect(contrast(globalToken.colorPrimaryBorder, colors.bgContainer)).toBeGreaterThanOrEqual(3);
    expect(contrast(globalToken.colorPrimaryBorder, colors.bgLayout)).toBeGreaterThanOrEqual(3);
  });

  it.each(['Input', 'InputNumber', 'Select', 'DatePicker'] as const)(
    '%s 聚焦边框 activeBorderColor 对白底与 bgLayout ≥3:1',
    (name) => {
      const c = (antdTheme.components?.[name] as { activeBorderColor?: string } | undefined)?.activeBorderColor;
      expect(c, `${name}.activeBorderColor 未设置`).toBeDefined();
      expect(contrast(c!, colors.bgContainer)).toBeGreaterThanOrEqual(3);
      expect(contrast(c!, colors.bgLayout)).toBeGreaterThanOrEqual(3);
    },
  );

  it('渲染后注入的 Tag 样式使用覆盖后的颜色', () => {
    const i18n = initI18n({ instance: createInstance(), defaultLanguage: 'zh' });
    render(
      <ConfigProvider theme={antdTheme}>
        <I18nextProvider i18n={i18n}>
          {statuses.map((s) => (
            <StatusTag key={s} status={s} />
          ))}
        </I18nextProvider>
      </ConfigProvider>,
    );
    const css = Array.from(document.querySelectorAll('style'))
      .map((s) => s.textContent ?? '')
      .join('\n')
      .toLowerCase();
    for (const status of ['normal', 'warning', 'danger'] as const) {
      const { fg, bg } = tagColors(status);
      const cls = `.ant-tag.ant-tag-${statusTagColor[status]}`;
      const rule = css.slice(css.indexOf(cls), css.indexOf('}', css.indexOf(cls)));
      expect(css.includes(cls), `missing ${cls}`).toBe(true);
      expect(rule).toContain(`color:${fg.toLowerCase()}`);
      expect(rule).toContain(`background:${bg.toLowerCase()}`);
    }
  });
});
