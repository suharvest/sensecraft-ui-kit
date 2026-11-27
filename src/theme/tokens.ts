/**
 * 单一 token 源 —— antd theme、Tailwind extend、dist/tokens.css 三份产物都由这里生成，
 * 对齐 Seeed Studio (wp_next) 官方品牌与中性色板。
 */

export const colors = {
  primary: '#8FC31F',
  primaryHover: '#6F9C14',
  primaryActive: '#547714',
  /**
   * 对比度规则与派生色：
   * 品牌绿 #8FC31F 对白字仅 2.09:1，均低于 WCAG AA 4.5:1，不能直接承载文字。
   * 凡"文字压在主色块上"或"主色作为文字色"的场景，一律改用 primaryDark 系
   * （Seeed 700 #547714，对白 5.22:1，对 activeBg #ECF4D9 4.60:1，对 bgLayout #F8FAFC 4.99:1），
   * primary 本身只保留给不承载文字的装饰/强调用途。
   */
  primaryDark: '#547714',
  primaryDarkHover: '#455E16',
  primaryDarkActive: '#3A5017',
  activeBg: '#ECF4D9',
  hoverBg: '#F9FDE8',
  success: '#52c41a',
  warning: '#E37318',
  error: '#ff4d4f',
  info: '#1890ff',
  bgContainer: '#ffffff',
  bgLayout: '#F8FAFC',
  border: '#E5E7EB',
  text: '#171717',
  textSecondary: '#52525B',
  textTertiary: '#9CA3AF',
} as const;

/**
 * 四态语义色的背景/前景对，全部满足 WCAG AA ≥ 4.5:1
 * （参见 test/theme.test.ts 与 test/statusTagContrast.test.tsx 的对比度断言）
 */
export const statusColors = {
  normal: { bg: '#effce8', fg: '#357f11' },
  warning: { bg: '#fef7ec', fg: '#aa3913' },
  danger: { bg: '#fff1f0', fg: '#c30404' },
  disabled: { bg: '#f5f5f5', fg: '#52525b' },
} as const;

export const borderRadius = {
  none: '0px',
  sm: '4px',
  DEFAULT: '6px',
  md: '8px',
  lg: '12px',
  full: '9999px',
} as const;

export const zIndex = {
  dropdown: 100,
  sticky: 200,
  modal: 1000,
  tooltip: 1100,
} as const;

export const layoutSizes = {
  siderWidth: 256,
  siderCollapsedWidth: 80,
  headerHeight: 64,
  contentPadding: 24,
} as const;

export const fontFamilySans = [
  'Montserrat Variable',
  'Montserrat',
  'Inter Variable',
  'Inter',
  '-apple-system',
  'BlinkMacSystemFont',
  'Segoe UI',
  'Roboto',
  'Helvetica Neue',
  'Arial',
  'PingFang SC',
  'Microsoft YaHei',
  'sans-serif',
] as const;

/** antd Modal 尺寸预设（沿用 warehouse 的 modal-small / modal-large 两档） */
export const modalWidth = { small: 480, default: 720, large: 960 } as const;

export type StatusKey = keyof typeof statusColors;
