# 抖音UI定制器版本历史

## 2.3.5 (2026-12-08)

- **修复（fix）**：让播放相关设置真正生效
  - 「自动播放 / 自动静音」在视频详情页与 note 页映射到 `<video>` 的 `autoplay` 与 `muted`，页面内原本未声明自动播放时补一次 `play()`
  - 直播间「音量」滑杆按 0–100 映射到所有 `<video>.volume`，不再只保存配置
  - 新增 SPA 路由监听，切换视频 / 直播间后自动重新应用播放偏好
- **修复（fix）**：关闭自定义 CSS / 脚本后残留内容
  - 关闭开关并保存时自动移除 `style#douyin-custom-styles` 与 `script[data-douyin-custom]`
  - 新增 `clearCustomStyles()`，自定义样式与脚本的启用 / 停用形成完整闭环
- **修复（fix）**：导入配置与恢复默认后未立即应用
  - 导入配置后立即切换语言、应用主题、自定义 CSS / 脚本、播放偏好与显隐规则
  - 恢复默认设置后同步重置语言与页面效果，不再把旧主题 / 旧自定义资源残留到下次刷新
- **修复（fix）**：切换语言后右下角悬浮按钮仍显示旧语言
  - 保存语言或重新应用配置时同步刷新悬浮按钮的 `title` 与短名称
- **修复（fix）**：页面识别与内置规则覆盖
  - 识别抖音新版首页路由 `/jingxuan` 为「首页推荐」，不再落为「其他页面」
  - 独立直播域名 `live.douyin.com/` 识别为直播广场，只有房间号路径才识别为直播间
  - 顶部导航、左侧边栏、右侧信息栏、登录弹窗与二维码规则补充真实页面 `#douyin-*` 容器选择器
- **测试（test）**：新增播放偏好与自定义样式清理用例，Jest 13 个套件 / 74 个用例通过

## 2.3.4 (2026-12-08)

- **新功能（feat）**：新增「隐藏底部礼物栏」开关
  - 在「直播」标签增加「显示底部礼物栏」开关，关闭后隐藏直播间底部的整条礼物栏
  - 依据真实直播间 DOM 校验选择器，同时覆盖 `gitBar` 容器、`gift-bar` 类名与 `gifts-container` 容器
  - 该功能同时作为「页面元素」内置规则 `live.giftBar` 提供，可单独启用、搜索与重置，不影响礼物特效 / 礼物面板规则
  - 补充内置规则断言，确保选择器合法且只作用于直播间页面

## 2.3.3 (2026-12-08)

- **新功能（feat）**：悬浮定制按钮支持自由拖动
  - 使用 Pointer Events 同时支持鼠标与触屏拖拽，移动超过 5px 才判定为拖动，避免误触打开面板
  - 拖动后自动限制在可视区域内，窗口缩放时重新校正位置
  - 坐标写入本地存储，刷新页面或切换抖音页面后保持上次位置
  - 拖拽结束短暂抑制 click，避免松手时误开设置面板

## 2.3.2 (2026-12-08)

- **修复（fix）**：设置面板页签与标题受抖音全局样式影响
  - 页签栏与标题强制使用面板主题色、固定高度与层级，避免暗色下「通用 / 视频 / 直播 / 高级」不可见、激活页签被裁切
  - 复选框、单选按钮重置尺寸与外观，避免被宿主页面的 `input` 样式放大
  - 面板标题、页签、内容区、页脚建立独立层叠上下文，避免内容区覆盖头部
- **修复（fix）**：页面元素工具栏与规则状态
  - 拾取、添加、导入导出、清空按钮改为两列网格，主操作独占一行
  - 规则状态徽标限制最大宽度并省略，避免挤压规则名称与选择器
- **修复（fix）**：一键安装页（`install.html`）链路失效
  - 脚本路径由已废弃的 `dist/` 改为 `build/douyin_ui_customizer.user.js`
  - 移除对中文内容会抛 `InvalidCharacterError` 的 `btoa` data URL，改为油猴拦截导航 / 本地打开时下载文件
  - 版本号改为读取产物 `@version`，不再写死；补充 `#install-*` 语义化 id 与状态提示
- **安全（security）**：导入数据不再能注入任意样式
  - 弹幕颜色、字号、透明度、最大行数、音量统一走 `utils/sanitize` 白名单与区间收敛，导入配置无法撑破 CSS 声明
  - 主题名、CSS 变量名与变量值增加标识符 / 值白名单（`themeCatalog`、`themeOperations`），导入主题 JSON 不能注入 `body{...}` 或 `url()`
  - 布局导入整形：只接受字符串样式、限制规则条数、丢弃非法规则
  - 自定义脚本重复应用先清理旧节点并对重复行去重，避免同一脚本被反复执行
- **修复（fix）**：健壮性与性能
  - 保存设置后状态栏被版本号覆盖 → 重渲染时保留「设置已保存」
  - 性能监控的 FPS / 内存 / 耗时历史改为有界采样（180 / 60 条），长时间挂机不再持续增长
  - 自动执行历史改为「保留最新」，修复原实现超限后丢弃新记录的问题
  - 弹幕数值输入被清空时写入 `NaN` 的问题，统一回退到上一次有效值
  - 拾取器文案接入 i18n，退出时取消挂起的 `requestAnimationFrame`
- **重构（refactor）**：继续拆分超 200 行文件，公开导出契约不变
  - `themeManager.ts` → `themeCatalog.ts`（注册表操作）+ 精简管理器
  - `performanceMonitor.ts` → `performanceSampling.ts`（FPS 循环 / 内存采样 / 有界 push）
  - `selector.ts` → `selectorGenerate.ts`（选择器反推与元素描述）
  - `engine.ts` → `styleTag.ts`（样式标签与变更事件广播）
  - `elementController.ts` → `elementTransitions.ts`（过渡与原始样式快照）
  - `elementsTab.ts` → `elementsToolbar.ts`（拾取 / 导入导出 / 清空工具栏）
  - `layoutController.ts` → `layoutPersistence.ts`（自定义布局读写与导入导出）
  - `injectStyles.ts` → `styles/panelCss.ts` + `styles/pickerCss.ts`（样式文本分片）
  - `picker.ts` → `pickerDom.ts`（拾取器骨架与忽略判断）
- **工程（chore）**：新增规范门禁脚本
  - `npm run lint`：源文件 200 行上限、禁止 `console.log` / `debugger` / `@ts-ignore`
  - `npm run typecheck`、`npm run verify`（版本 + 类型 + lint + 测试）
  - 新增 `tests/sanitize.test.ts`、`tests/security.test.ts`，覆盖清洗工具与注入防护
- **验证（test）**：`tsc --noEmit` 0 错误；10 个测试套件 / 63 个用例全部通过；浅色与深色主题均在模拟宿主全局样式下完成截图复核

## 2.3.1 (2026-12-08)

- **修复（fix）**: 设置面板暗色主题对比度
  - 面板颜色统一改为 `--dy-*` CSS 变量，移除会覆盖按钮与激活态的内联样式
  - 修复暗色下复选框文字、输入框、规则行、分区标题不可见或对比度过低的问题
  - 主题单选与单选圆点统一为品牌红色，输入框、下拉框、规则卡片全部适配暗色
- **修复（fix）**: 统一主题与深色模式入口
  - 移除「暗黑模式」独立复选框，`darkMode` 由 `theme` 派生，避免「浅色」选中但面板是深色
  - 旧配置中 `darkMode` / `theme` 冲突时自动归一化，保留用户原本的深色偏好
- **修复（fix）**: 长内容页签被压缩
  - 页头、页签栏、页脚改为固定高度，内容区独立滚动，修复「页面元素」64 条规则时页签被挤扁
- **修复（fix）**: 面板文案与分组
  - 去掉「语言」标题与字段标签重复、底部两处重复版本号
  - 视频页拆分为「显示项目 / 隐藏项目 / 播放行为」，直播页使用「音量控制」，高级页使用「样式注入 / 脚本注入 / 配置管理」
- **验证（test）**: `tsc --noEmit` 0 错误，8 个测试套件 / 50 个用例全部通过；浅色、深色与英文界面均完成浏览器截图复核

## 2.3.0 (2026-12-04)

- **新功能（feat）**: 抖音 Web 全站通用元素显隐引擎
  - 新增 `src/visibility/` 模块：页面识别、规则引擎、内置规则库、选择器工具、元素拾取器与配置迁移
  - 支持首页、视频、图文、直播、直播广场、个人主页、搜索、消息、收藏、音乐、话题、商城、创作者中心、关注页等页面
  - 单一 `<style id="douyin-visibility-rules">` 注入按页面生成的 CSS，规则增删即时生效、可完整恢复
  - SPA 路由变化自动重算规则，同步 `dy-page-*` class 与 `data-dy-page` 属性
- **新功能（feat）**: 可视化规则管理
  - 设置面板扩展为「通用 / 视频 / 直播 / 页面元素 / 高级」五个标签页
  - 「页面元素」支持元素拾取（Alt 选父级、Esc 取消）、自定义规则增删改、按页面筛选、命中数与高亮预览
  - 内置约 60 条常用规则，全部默认关闭，避免误伤；自定义规则支持导入导出与一键重置
- **修复（fix）**: 配置读取改为深拷贝，修复默认配置被表单共享改写、旧配置缺字段导致迁移崩溃的问题
- **修复（fix）**: 补齐 `themeManager` 缺失的 `serializeTheme` / `parseThemeJson` 导入
- **兼容（compat）**: 旧版 `hideTopBar` / `hideSidebar` / `hideLiveGift` 等布尔开关首次启动自动迁移为内置规则，`legacyMigrated` 防重复迁移
- **重构（refactor）**: 拆分剩余超 200 行模块，收敛重复逻辑，对外导出契约保持不变
  - `i18n/index.ts`(289 行) → `i18n/types.ts` + `i18n/locales/{zh-CN,en-US}.ts`，字典逐条比对无差异
  - `visibility/store.ts`(227 行) → `visibility/store/{normalize,persistence,resolve,transfer}.ts` + 门面 `index.ts`
  - `visibility/catalog/site.ts`(248 行) → `catalog/site/{global,pages}.ts` + 聚合 `index.ts`
  - `settingsSaver.basicValidateConfig` 与 `configCore.validateConfig` 合并为单一校验源（补充音量 / 控制栏透明度校验）
  - `main.applySettings` 统一委托 `UIManager.applyAllCustomizations`，删除重复的应用管线
  - 自定义脚本危险片段判断统一为 `isDangerousScript`，保存确认与执行前置校验共用一套规则
  - 新增 `ui/types.ts` 宿主接口，移除 `as unknown as UIManager` 强制转换，子模块按结构类型解耦
  - 解除 `autoTestController ↔ UIManager` 反向依赖环：自检控制器改为宿主接口注入，可独立测试
- **修复（fix）**: `utils/storage.ts` 的 `StorageBackend` 改为 `export type`，修复非 esbuild 打包（Babel/tsc）时接口被当作值导出导致的运行时崩溃
- **验证（test）**: `tsc --noEmit` 0 错误，45 项单元 / 集成测试全部通过，打包 60 个模块
- **规范（chore）**: 版本号管理收敛为根目录 `VERSION` 单一来源，新增 `scripts/version.js`（sync / check / bump），构建只读取版本不再自行升级；规范见 `openspec/version-management.md`
- **chore**: 首次自动同步修正 31 个滞留在 v2.1.0 的文件头，`package.json`、`package-lock.json`、`src/version.ts`、README、`openspec/project.md` 与构建产物统一至 v2.3.0
- **文档（docs）**: 重写 README，补齐项目简介、核心功能、适用页面、安装、使用、示例、FAQ、权限隐私、开发构建与引用信息
- **SEO/GEO（docs）**: 新增 `CONTRIBUTING.md`、`CODE_OF_CONDUCT.md`、`SECURITY.md`、`CITATION.cff`、`llms.txt`、`docs/seo-geo.md`、`docs/release-notes-v2.3.0.md` 与 SEO 自检脚本
- **SEO/GEO（docs）**: 仓库更名为 `douyin-ui-customizer`，Description / Topics / Homepage / Wiki 与社交预览同步，修正 README 中错误的 `SutChan` 链接、`dist/` 安装路径与 MIT 许可证声明

## 2.2.0 (2026-08-10)

- **重构（refactor）**: 继续拆分超 200 行文件为单一职责子模块
  - `config.ts` → `configCore.ts`、`configDefaults.ts`（配置核心逻辑与默认项抽离）
  - `controllers/elementController.ts` → `controllers/elementHelpers.ts`
  - `controllers/layoutController.ts` → `controllers/layoutDefaults.ts`、`controllers/layoutHelpers.ts`
  - `styles/theme.ts` → `styles/defaultThemes.ts`、`styles/themeIO.ts`、`styles/themeManager.ts`、`styles/themeOperations.ts`、`styles/themeTypes.ts`
  - `ui_manager.ts` → `ui_manager/customAsset.ts`、`ui_manager/injectStyles.ts`
  - `utils/autoExecutor.ts` → `utils/autoExecutorClicker.ts`、`utils/autoExecutorDetection.ts`、`utils/autoExecutorTypes.ts`
  - `utils/performance.ts` → `utils/performanceMonitor.ts`、`utils/performanceReporting.ts`、`utils/performanceTypes.ts`
- **规范（style）**: 主文件仅保留编排逻辑，re-export 子模块，导出契约稳定
- **chore**: 同步所有文件版本号至 v2.2.0

## 2.1.0 (2026-08-10)

- **重构（refactor）**: 统一单一入口，消除 `main.ts` 与 `index.ts` 双入口重复初始化冲突
  - `main.ts` 改为单例初始化（DOMContentLoaded 一次性触发，移除 setInterval 轮询与重复执行）
  - `index.ts` 降级为纯库 re-export，不再初始化或重复暴露全局对象
- **新增（feat）**: 国际化（i18n）系统，支持中文 / English 界面实时切换
  - 新增 `src/i18n` 模块，集中字典 + `t()`/`setLocale()`，所有 UI 文案接入
- **重构（refactor）**: 拆分超 200 行文件为合理模块，单一职责
  - `ui_manager.ts` → `ui_manager/panelRenderer.ts`、`ui_manager/themeApplier.ts`、`ui_manager/settingsSaver.ts`
  - `utils/dom.ts`(433行) → `dom/cache.ts`、`dom/events.ts`、`dom/factory.ts`、`dom/styleOps.ts`
  - `utils/autoExecutor.ts`(372行) → `autoExecutor/helpers.ts`
- **修复（fix）**: 消除 UI 重复创建（移除冗余固定面板，统一悬浮按钮 + 弹窗模式）
- **修复（fix）**: 类型与一致性错误
  - `config.ts` 修正 `.ts` 扩展名 import、移除不存在的 `getNestedItem/setNestedItem` 引用、版本号从 `version.ts` 导入
  - `types/index.ts` 的 `AppConfig` 扩展为权威配置类型，统一 `Config` 与之对齐
- **安全（fix）**: 自定义脚本/样式注入加固
  - 自定义 CSS 改用 `textContent` 注入，避免 `innerHTML` 注入
  - 自定义脚本禁止 `eval`/`Function`/`innerHTML`/`document.write`，仅允许远程 `<script src>` 或受控内联
  - `storage.ts` 在非浏览器环境安全降级为内存存储（规避 `localStorage` ReferenceError）
- **修复（fix）**: 移除 `autoExecutor` 中的 `as any`，改为类型安全判断
- **规范（style）**: 所有 UI 容器补充语义化 `id`（面板、悬浮按钮、区块、复选框、保存按钮等）
- **chore**: 新增集中版本管理 `src/version.ts`；同步所有文件版本号至 v2.1.0
- **test**: 新增 jest 测试套件（`tests/*.test.ts`），覆盖 i18n / config / storage / utils / version 核心逻辑
- 对齐 `openspec` 规范文档版本至 2.1.0

## 2.0.4 (2026-06-08)

- 修复 README.md 徽章链接语法错误
- 完善徽章链接，添加可点击跳转功能
- 同步所有文件版本号至 v2.0.4

## 2.0.3 (2026-06-08)

- 统一项目文档编码为 UTF-8
- 完善 README 文档结构，增加徽章和版本信息
- 更新构建流程，将构建输出目录改为 `build/`
- 优化项目文件组织，清理不必要的测试和构建产物
- 更新所有版本号至 v2.0.3
- 增强项目规范文档

## 2.0.2

- TypeScript 类型定义迁移完成
- 新增完整的类型安全支持
- 优化配置管理系统，增加配置迁移功能
- 新增性能监控和日志系统优化
- 新增高级弹幕设置功能（最大行数、位置控制）
- 完善测试框架和测试用例
- 更新构建系统，支持 TypeScript 构建

## 2.0.1

- 修复 TypeScript 构建问题
- 优化错误处理和日志系统
- 改进配置导入导出功能

## 2.0.0

- 完整的 TypeScript 重构
- 重写架构，模块化设计
- 新增事件驱动系统
- 完整的类型系统
- 增强的配置管理和迁移
- 新的用户界面设计

## 1.2.0

- 新增控制器模块（elementController, layoutController）
- 新增UI组件系统（面板拖拽、设置面板、视频/直播间定制）
- 新增工具函数（autoExecutor, dom, eventEmitter, logger, performance, storage）
- 新增主题系统（浅色/深色/极简主题支持）
- 新增布局管理模块
- 新增类型定义文件（TypeScript迁移中）
- 新增测试目录和测试用例
- 新增TypeScript迁移计划文档
- 优化性能监控和日志系统
- 完善弹幕样式自定义功能（字体、颜色、透明度、速度、位置）
- 增加音量控制功能

## 1.1.0

- 统一项目文档编码为UTF-8无BOM，换行符为Unix LF
- 修复文档中的乱码问题
- 更新并规范化所有文档结构
- 新增文档规范和术语表
- 完善API文档和功能说明文档
- 优化README文档结构，适合GitHub展示
- 增加技术架构说明
- 合并重复的更新日志条目

## 1.0.2 - 1.0.146

- 修复项目源代码中的语法错误和规范问题

## 1.0.1

- 修复项目源代码中的导入错误、日志使用错误和缩进问题，确保代码规范一致性

## 1.0.0

- 初始版本发布
