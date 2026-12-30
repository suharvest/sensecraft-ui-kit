---
name: sensecraft-ui
description: >-
  SenseCraft 方案端界面的统一设计方法：基于 @suharvest/ui-kit 的设计 token、应用外壳、
  页面模式与双语词典，按应用技术栈分三条接入路径（React 整体接入 / Vue 只套 token /
  原生 JS 只对齐配色）。**仅在用户显式输入 /sensecraft-ui、$sensecraft-ui 或明确要求「按 SenseCraft UI 规范做」
  时使用，不要因为任务涉及前端、界面、样式、i18n 就自动触发。**
---

# SenseCraft 方案端界面设计方法

给 SenseCraft 系列方案（参考设计的控制台、演示面板、配置界面）做界面时的统一基座。
**目的是让各方案的界面看起来是同一家公司的产品**，而不是每个方案自成一派。

## 唯一事实来源

| 内容 | 位置 |
|---|---|
| 组件库与仓库 | npm 包 `@suharvest/ui-kit`（MIT），GitHub：`https://github.com/suharvest/sensecraft-ui-kit` |
| 使用说明与 API | `node_modules/@suharvest/ui-kit/README.md`（或仓库 `README.md`） |
| 接入说明（怎么落地） | `node_modules/@suharvest/ui-kit/docs/MIGRATION.md`（或仓库 `docs/MIGRATION.md`） |
| 纯 CSS 变量 | `node_modules/@suharvest/ui-kit/dist/tokens.css`（支持 `import '@suharvest/ui-kit/tokens.css'`；由 `src/theme/tokens.ts` 生成，与 antd theme 同源） |
| 双语词典 | `@suharvest/ui-kit` 导出的 `commonResources`（源码：`https://github.com/suharvest/sensecraft-ui-kit/blob/main/src/i18n/resources.ts`） |

技术栈：React 18 + antd 5 + TypeScript，Vite library mode 产出 ESM + `.d.ts`。

## 先判断走哪条路

**不要默认"重做成 React 应用"。** 按目标应用的现状选，三条路的投入差一个数量级：

| 策略 | 适用 | 能用到 kit 的哪部分 |
|---|---|---|
| **a — 整体接入** | 新建 React 应用，或计划整体迁移到 React + antd | 组件 + token + i18n 全套 |
| **b — 部分接入** | 已是 React / Vue 组件化应用，做内部渐进整改 | React 拿组件 + token + i18n；Vue 只拿 token（组件不跨框架） |
| **c — 只对齐配色** | 原生 JS / 静态页 / 嵌在后端服务里的面板 | `dist/tokens.css` |

判断口径：**引入前端构建链的成本是否与这个界面的分量相称。**
一个跑在边缘设备容器里、由 Python 服务直接吐 HTML 的运维面板，属于策略 c——
为它引 React + antd + Vite 不划算。`node_modules/@suharvest/ui-kit/docs/MIGRATION.md` 里
`edge-inspection-surface`、`edge-inspection-assembly`、`edge-waste-sorting`、`agri-env-monitor` 都归在策略 c。

## 策略 c：只对齐配色（最常用）

1. 把 `node_modules/@suharvest/ui-kit/dist/tokens.css` 拷进静态资源目录，或内联进页面（纯 CSS 变量与少量工具类，约 60 行、零依赖；未走 npm 时，可从已发布的 `@suharvest/ui-kit` npm 包提取，或克隆 GitHub 仓库后执行 `npm ci && npm run build` 生成，仓库本身不提交 `dist/`）。
2. 把页面里散落的色值、圆角、字体全部换成变量：

```css
.btn-primary { background: var(--sc-color-primary); border-radius: var(--sc-radius-md); }
.card        { border: 1px solid var(--sc-color-border); border-radius: var(--sc-radius-lg); }
body         { background: var(--sc-color-bg-layout); font-family: var(--sc-font-sans); }
```

3. 状态徽标直接用文件自带的 `.sc-status-badge` + `.sc-status-{normal|warning|danger|disabled}`，
   不要自己再配一套色；等宽数字和代码字段可直接复用自带的 `.sc-tabular` / `.sc-mono`。

变量清单（前缀 `--sc-`）：

| 组 | 变量 |
|---|---|
| 颜色 | `--sc-color-primary` / `-hover` / `-active` / `-dark` / `-dark-hover` / `-dark-active`，`--sc-color-active-bg` / `--sc-color-hover-bg`，`--sc-color-{success,warning,error,info}`，`--sc-color-bg-{container,layout}`，`--sc-color-border`，`--sc-color-text{,-secondary,-tertiary}` |
| 四态 | `--sc-status-{normal,warning,danger,disabled}-{bg,fg}` |
| 圆角 | `--sc-radius-{none,sm,base,md,lg,full}` |
| 层级 | `--sc-z-{dropdown,sticky,modal,tooltip}` |
| 布局 | `--sc-layout-{sider-width,sider-collapsed-width,header-height,content-padding}` |
| 弹窗 | `--sc-modal-width-{small,default,large}` |
| 字体 | `--sc-font-sans` |

**token 是浅色体系**（`--sc-color-bg-layout: #F8FAFC`、`--sc-color-text: #171717`）。
如果界面场景确实需要深色衬底（例如以实时视频为主体的监控面板），**不要硬套浅色 token**——
说明冲突、提折中方案让人来定，硬套出来的界面比不套更糟。

## 策略 a / b：React 应用接入

按 `node_modules/@suharvest/ui-kit/README.md` 的「接入三步」接 `AppConfigProvider`（或 `ConfigProvider`）→ `AppShell` → `initI18n`，
列表页用 `ListPage`、详情页 `DetailPage`、弹窗 `FormModal`、状态列一律 `StatusTag`。

四个已知会咬人的点（详见 `node_modules/@suharvest/ui-kit/docs/MIGRATION.md`，照做别绕）：

1. **Vite 配置**用 `mergeConfig(viteKitPreset(), {...})`，不要自己手写 `resolve.dedupe`。
   `file:` / `npm link` 依赖下 Rollup 会把 react-router-dom / i18next 打成两份，**dev 正常、生产构建白屏**。
2. **`ProtectedRoute` / `AppShell` 的 `currentUserRole` 必须显式传**。
   两者共用 `meetsRole()`，未传角色时按最低角色 `'view'` 处理（不再默认放行为 `'admin'`）：
   `ProtectedRoute` 会拦截 `requiredRole` 为 `'operate'` / `'admin'` 的分支（未设 `requiredRole` 或 `'view'` 分支会放行），
   `AppShell` 菜单仅保留 `'view'` 可见项。用户信息异步加载期间应通过 `ProtectedRoute` 的 `loading` 属性或加载态等待角色就绪，不要把 `currentUserRole` 留空。
3. **`file:` 依赖必须宿主先 `npm run build` 再 `docker build`**，
   否则装进镜像的是 kit 的 TS 源码而不是 `dist/`。
4. 已有 React 应用（策略 b）要清的历史包袱：删掉自己的 `src/theme/antd-theme.ts` 改从 kit 导入 `antdTheme`；
   删掉给表格 hover 打的 `!important` 补丁（改用 `Table` 的 `rowHoverBg` token）；
   Tooltip 的 `zIndexPopup: 9999` 换成 kit 的 `1100` 分层值；二元 `success/error` 标签改四态 `StatusTag`。

## 双语

界面文案一律走 i18n，不硬编码。公共词条用 kit 的 `common:` namespace
（`@suharvest/ui-kit` 导出的 `commonResources`，源码见仓库 `src/i18n/resources.ts`），
业务词条开自己的 namespace，**不要给同一个意思另起一套译法**。

语言归一沿用 `@suharvest/ui-kit` 的 `resolveLanguage()`（源码见仓库 `src/i18n/index.ts`）：`en` 开头归 `en`，否则 `zh`。
非 React 应用照这个逻辑自己实现即可。

**数据不是界面文案。** 例如分类结果里的 `china_category_zh`（可回收物/厨余垃圾）是数据字段，
英文界面下显示对应的 `china_category`（recyclable/kitchen），不要把数据硬翻成英文。

截图/验收场景要支持 URL 参数强制语种（如 `?lang=en`），不能只依赖浏览器 `Accept-Language`——
自动化截图拿不到稳定结果。

## 做完自检

- [ ] 页面里没有硬编码色值、圆角、字体族，全部走 `--sc-*` 变量或 kit 组件（字号按 kit 组件或应用自身字号刻度统一管理）
- [ ] 状态展示用四态（normal/warning/danger/disabled），不是二元 success/error
- [ ] 界面文案全部走 i18n，中英各跑一遍看有没有漏译或串语种
- [ ] 与同系列其他方案的界面并排看一眼，主色、圆角、状态色是否一致
- [ ] 策略 c 的页面：`tokens.css` 是拷贝还是引用？拷贝的要记来源版本（如 `@suharvest/ui-kit@0.2.1`），避免漂移

## 边界

- 这是**方案端应用界面**的规范（控制台、面板、配置页），不是官网/营销落地页的规范——
  官网与落地页走各自的设计体系
- kit 的组件只对 React 可用；Vue 和原生 JS 只能拿 token，不要试图跨框架搬组件
