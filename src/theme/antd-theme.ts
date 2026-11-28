import type { ThemeConfig } from 'antd';
import { borderRadius, colors, fontFamilySans, layoutSizes, statusColors, zIndex } from './tokens';

const radius = (key: keyof typeof borderRadius) => parseInt(borderRadius[key], 10);

export const antdTheme: ThemeConfig = {
  token: {
    colorPrimary: colors.primary,
    colorPrimaryHover: colors.primaryHover,
    colorPrimaryActive: colors.primaryActive,
    colorSuccess: colors.success,
    colorWarning: colors.warning,
    colorError: colors.error,
    colorInfo: colors.info,
    // 焦点环（antd genFocusOutline：outline 取 colorPrimaryBorder）默认由 primary 派生，
    // 低于 WCAG 1.4.11 非文字 3:1。改用 primaryDark（对白 5.22:1 / 对 bgLayout 4.99:1）。
    colorPrimaryBorder: colors.primaryDark,
    borderRadius: radius('md'),
    colorBgContainer: colors.bgContainer,
    colorBgLayout: colors.bgLayout,
    colorBorder: colors.border,
    colorBorderSecondary: '#F0F0F0',
    colorText: colors.text,
    colorTextSecondary: colors.textSecondary,
    colorTextTertiary: colors.textTertiary,
    fontFamily: fontFamilySans.join(', '),
  },
  components: {
    Button: {
      borderRadius: radius('md'),
      controlHeight: 40,
      fontWeight: 500,
      // 主按钮白字压在 colors.primary 上低于 WCAG AA 4.5:1，
      // 改用 primaryDark 系承载白字（5.22:1），比值见 tokens.ts 注释与 test/theme.test.ts。
      colorPrimary: colors.primaryDark,
      colorPrimaryHover: colors.primaryDarkHover,
      colorPrimaryActive: colors.primaryDarkActive,
      primaryColor: '#ffffff',
    },
    Card: {
      borderRadius: radius('lg'),
      boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.04)',
      bodyPadding: layoutSizes.contentPadding,
    },
    Table: {
      borderRadius: radius('md'),
      headerBg: colors.bgLayout,
      headerColor: colors.text,
      rowHoverBg: colors.hoverBg,
    },
    // 输入类控件聚焦时 outline 为 none，可见焦点只有 activeBorderColor（默认 colorPrimary，
    // 对白 2.17:1 / 对 bgLayout 2.07:1，<3:1 非文字门槛）。改用 primaryDark（4.78 / 4.56:1）。
    Input: { borderRadius: radius('md'), controlHeight: 40, activeBorderColor: colors.primaryDark },
    InputNumber: { activeBorderColor: colors.primaryDark },
    Select: { borderRadius: radius('md'), controlHeight: 40, activeBorderColor: colors.primaryDark },
    DatePicker: { activeBorderColor: colors.primaryDark },
    Tag: {
      borderRadius: radius('DEFAULT'),
      // antd Tag 预设状态色的文字取 colorSuccess/Warning/Error、底色取 color*Bg。
      // 默认值对比度：success 2.21:1、warning 1.83:1、error 2.99:1（均 <4.5:1）。
      // 在 Tag 作用域内改用 statusColors 的 fg/bg 对（同色相调暗，≥4.5:1），
      // StatusTag 与业务里直接写的 <Tag color="success|warning|error"> 同时生效。
      colorSuccess: statusColors.normal.fg,
      colorSuccessBg: statusColors.normal.bg,
      colorWarning: statusColors.warning.fg,
      colorWarningBg: statusColors.warning.bg,
      colorError: statusColors.danger.fg,
      colorErrorBg: statusColors.danger.bg,
    },
    Menu: {
      itemBorderRadius: radius('md'),
      itemMarginInline: 8,
      itemMarginBlock: 4,
      // 侧栏选中项（含子菜单父级）使用 primaryDark（对 activeBg #ECF4D9 4.60:1）
      itemSelectedColor: colors.primaryDark,
      itemSelectedBg: colors.activeBg,
      subMenuItemSelectedColor: colors.primaryDark,
    },
    Pagination: {
      // 当前页码文字默认压在 colorPrimary（primary，对白 2.17:1）上，不达标；
      // 改用 primaryDark（对白 4.78:1 / 对 bgLayout 4.56:1）。
      colorPrimary: colors.primaryDark,
      colorPrimaryHover: colors.primaryDarkHover,
    },
    Tabs: {
      // 选中项文字默认落到全局 colorPrimary（primary，对白 2.17:1，不达标），
      // 改用 primaryDark（对白 4.78:1）。inkBar 是标示选中态的功能性细线，
      // 按 WCAG 1.4.11 非文字 UI 3:1 门槛核算，primary 对白仅 2.17:1 同样不达标，
      // 一并改为 primaryDark。
      itemSelectedColor: colors.primaryDark,
      itemHoverColor: colors.primaryDarkHover,
      inkBarColor: colors.primaryDark,
    },
    Radio: {
      // Radio.Button 选中态边框/文字（outline）及实心态白字底色均落到 colorPrimary，
      // 文字场景对白仅 2.17:1（<4.5 不达标），非文字边框场景同样 <3:1，
      // 改用 primaryDark（对白 4.78:1）。
      colorPrimary: colors.primaryDark,
    },
    Checkbox: {
      // 选中框底色为 colorPrimary，勾选图标为固定白色，对比度 2.17:1（<3:1 非文字门槛不达标），
      // 改用 primaryDark（对白 4.78:1）。
      colorPrimary: colors.primaryDark,
    },
    Switch: {
      // 开启态滑轨底色为 colorPrimary，作为承载"开/关"状态的功能色块，
      // 对相邻页面底色仅 2.07~2.17:1（<3:1 非文字门槛不达标），改用 primaryDark。
      colorPrimary: colors.primaryDark,
    },
    Progress: {
      // 进度条填充色为 colorPrimary，是承载百分比信息的图形对象，
      // 按 WCAG 1.4.11 需 ≥3:1，primary 对白/对 bgLayout 仅 2.17/2.07:1，改用 primaryDark。
      colorPrimary: colors.primaryDark,
    },
    Steps: {
      // 当前步/完成步图标为白字压 colorPrimary 圆点（2.17:1，<4.5 不达标），
      // 连接线同为 colorPrimary 装饰线（<3:1 不达标），一并改用 primaryDark。
      colorPrimary: colors.primaryDark,
    },
    // 已核查未改动：
    // - Link/Typography.Link 的 colorLink 默认落到 colorInfo（#1890ff，对白 3.24:1），
    //   不经过 colorPrimary 链路，非本次"主色劫持"问题范围，不在此处处理。
    // - Card boxShadow 用 primary 做阴影色（装饰用途，不承载文字/状态判读），不动。
    Layout: {
      headerBg: colors.bgContainer,
      siderBg: colors.bgContainer,
      bodyBg: colors.bgLayout,
      headerHeight: layoutSizes.headerHeight,
    },
    Tooltip: {
      zIndexPopup: zIndex.tooltip,
      colorBgSpotlight: '#000000',
      colorTextLightSolid: '#ffffff',
      borderRadius: radius('DEFAULT'),
    },
  },
};

export default antdTheme;
