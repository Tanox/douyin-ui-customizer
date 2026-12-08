# 项目规范文档 (project.md)

## 1. 基本信息

- **项目名称**: 抖音 Web UI 定制器（Douyin Web UI Customizer）
- **项目署名**: SutChan
- **项目版本**: 2.3.5
- **基础 URL**: <https://github.com/sutchan/douyin-ui-customizer>

## 2. 技术栈

- 核心: TypeScript（strict 模式，ES2020+）
- 构建: esbuild + `build.js`（单文件打包并注入 UserScript 元数据）
- 测试: Jest 30 + jsdom + Babel
- 平台: Tampermonkey / Violentmonkey / Greasemonkey

## 3. 目录结构

- `src/`: 源代码
  - `controllers/`: 控制器模块（元素 / 布局 / 自检）
  - `i18n/`: 国际化
    - `index.ts`: 语言状态与 `t()` 文本解析
    - `types.ts`: 受支持语言与字典类型
    - `locales/`: `zh-CN` / `en-US` 字典
  - `styles/`: 主题与样式
    - `dark.css` / `default.css`: 内置主题
    - `themeManager.ts`: 主题管理器（快捷方法）
    - `themeCatalog.ts`: 主题注册表（注册 / 删除 / 导入导出）
    - `themeOperations.ts`: 主题 CSS 生成与变量白名单
  - `utils/`: 工具函数
    - `dom/`: DOM 操作（factory / cache / events / styleOps）
    - `storage.ts`: 命名空间存储（localStorage 降级内存）
    - `sanitize.ts`: 数值收敛、CSS 颜色 / 变量白名单
    - `autoExecutor/`: 自动执行器
    - `performanceSampling.ts`: FPS / 内存采样与有界历史
    - `eventEmitter.ts` / `logger.ts` / `pageObserver.ts`: 事件、日志、页面监听
  - `visibility/`: 全站元素显隐（v2.3.0 引入，当前 2.3.5）
    - `pages.ts`: 页面识别与 SPA 路由监听
    - `selector.ts` / `selectorGenerate.ts`: 选择器校验、命中统计与元素反推
    - `css.ts`: 规则转 CSS
    - `engine.ts` / `styleTag.ts`: 显隐引擎、样式标签与变更广播
    - `picker.ts` / `pickerDom.ts`: 页面元素拾取器与骨架
    - `store/`: 规则整形 / 持久化 / 解析 / 导入导出
    - `catalog/`: 内置规则库（`site/` 按全站与业务页面拆分）
    - `types.ts`: 显隐系统公共类型
  - `controllers/`: 元素 / 布局 / 自检控制器
    - `elementTransitions.ts`: 元素过渡与原始样式快照
    - `layoutPersistence.ts`: 自定义布局读写与导入整形
  - `ui_manager/`: UI 管理器
    - `panelRenderer.ts` / `settingsSaver.ts` / `themeApplier.ts` / `customAsset.ts`: 面板外壳、保存、主题与自定义资源
    - `panel/`: 通用 / 视频 / 直播 / 页面元素 / 高级五个标签页（含 `elementsToolbar.ts`）
    - `styles/panelCss.ts` / `styles/pickerCss.ts`: 面板与拾取器样式分片
  - `ui/`: 定制宿主接口与视频 / 直播定制
    - `types.ts`: `CustomizationHost` / `PanelHost` / `SettingsHost`
  - `config.ts` / `configCore.ts` / `configDefaults.ts`: 配置管理
  - `index.ts`: 库入口（聚合导出）
  - `main.ts`: 用户脚本入口（单例初始化）
- `VERSION`: 版本号唯一来源（SemVer，详见 `openspec/version-management.md`）
- `scripts/`: 版本同步 / 校验 / 升级工具
- `build/`: 构建产物 `douyin_ui_customizer.user.js`
- `build.js`: 构建脚本（esbuild 打包 + 元数据注入）
- `tests/`: jest / bun 单元与集成测试
- `openspec/`: 项目规范文档

## 4. 开发规范

- 编码: UTF-8
- 行尾: LF（由 `.gitattributes` 统一）
- 注释: 必须包含函数级注释及文件头注释 (文件名/版本/更新日期)
- 版本管理: 语义化版本 (SemVer)

### 4.1 TypeScript 代码规范

- **代码风格**: 遵循 TypeScript 严格模式与现有文件风格，使用 ES2020+ 语法
- **缩进**: 使用2个空格进行缩进
- **分号**: 语句结束必须使用分号
- **引号**: 字符串使用双引号("")，除非嵌套需要
- **命名规范**:
  - 变量/函数: 小驼峰命名法 `camelCase`
  - 类/构造函数: 大驼峰命名法 `PascalCase`
  - 常量: 全大写并使用下划线分隔 `UPPER_SNAKE_CASE`

### 4.2 注释规范

- **函数注释**: 所有函数必须包含JSDoc格式的注释
- **行内注释**: 复杂逻辑必须添加行内注释
- **模块注释**: 每个模块文件开头必须有模块说明
- **注释语言**: 统一使用中文进行注释

### 4.3 错误处理与日志

- **错误处理**: 关键操作必须使用try-catch进行错误处理
- **日志记录**: 使用 `utils/logger.ts` 模块进行日志记录，禁止直接使用 `console.log`
- **事件通知**: 使用 `utils/eventEmitter.ts` 模块进行组件间通信

## 5. 版本控制规范

### 5.1 Git分支规范

- **main**: 主分支，用于发布稳定版本
- **develop**: 开发分支，集成开发中的功能
- **feature/**: 功能分支，命名格式为`feature/功能名称`
- **bugfix/**: 修复分支，命名格式为`bugfix/问题描述`

### 5.2 提交规范

- **提交信息**: 使用清晰简洁的中文描述
- **提交粒度**: 一次提交应对应一个完整功能或一个问题修复
- **提交格式**: 建议使用`[类型] 描述`格式，如`[新增] 添加暗黑模式支持`

### 5.3 版本号规范

- **版本格式**: 采用语义化版本号`major.minor.patch`
- **版本更新规则**:
  - `major`: 不兼容的API变更
  - `minor`: 向下兼容的功能性新增
  - `patch`: 向下兼容的问题修复
- **唯一来源**: 仓库根目录 `VERSION` 文件是唯一权威版本，其余版本信息均为派生副本；详见 [version-management.md](./version-management.md)
- **版本同步**: 版本变更后必须执行 `node scripts/version.js sync`，禁止逐个手改派生文件
- **一致性校验**: 提交、构建、发布前必须通过 `node scripts/version.js check`，失败即阻断
- **构建版本**: 构建不再自行升级版本号，只读取 `VERSION` 并注入产物；升级通过 `release:patch|minor|major` 完成

## 6. 构建流程规范

### 6.1 构建准备

- **依赖安装**: 开发前必须执行`npm install`
- **缓存清理**: 每次构建前必须清理工作区缓存文件

### 6.2 构建命令

- **生产构建**: `npm run build`（`node build.js`，产物写入 `build/`）
- **版本一致性**: `npm run version:check`
- **类型检查**: `npm run typecheck`
- **规范自检**: `npm run lint`
- **单元测试**: `npm test`
- **一键门禁**: `npm run verify`（版本 + 类型 + 规范 + 测试）
- **SEO 自检**: `npm run seo:audit`

### 6.3 构建要求

- **构建产物**: 构建产物生成在`build/`目录（`dist/` 为历史目录，构建脚本会清理）
- **文件名**: 构建后的用户脚本文件名为`douyin_ui_customizer.user.js`
- **版本信息**: 构建时从根目录 `VERSION` 读取并写入 `@version`，与来源保持一致；不一致时构建直接失败

## 7. 文档规范

### 7.1 文档类型

- **技术文档**: 存放在 `docs/`（`seo-geo.md`、`wiki/` 等）
- **规范文档**: 存放在 `openspec/`（项目规范与版本管理）
- **API / 调试入口**: 用户脚本控制台对象 `window.douyinUICustomizer`（见 README「调试」章节）
- **README**: 根目录下的 `README.md` 作为项目概览文档

### 7.2 文档要求

- **文档语言**: 统一使用中文
- **格式**: 使用Markdown格式
- **更新频率**: 功能变更时必须同步更新相关文档

## 8. 测试与质量保证

### 8.1 代码质量

- **规范自检**: 提交前必须通过 `npm run lint`（`scripts/lint.js`：源文件不超过 200 行、禁止 `console.log` / `debugger` / `@ts-ignore`）
- **类型检查**: `npm run typecheck`（`tsc --noEmit`，strict 模式）
- **单元测试**: `npm test`（Jest + jsdom，测试目录 `tests/`）
- **一键门禁**: `npm run verify`（版本一致性 + 类型 + lint + 测试）
- **代码风格**: 2 空格缩进、语句结尾分号、双引号，沿用现有文件风格

### 8.2 功能测试

- **功能验证**: 新功能必须经过手动测试验证
- **兼容性测试**: 确保在主流浏览器中正常工作

## 9. 部署与发布

### 9.1 发布流程

1. 确认代码通过 `npm run verify`
2. 按 SemVer 执行 `npm run release:patch|minor|major`（自动更新 `VERSION` 并同步派生文件）
3. 执行 `npm run build`，确认产物 `@version` 与 `VERSION` 一致
4. 更新 `CHANGELOG.md` 与 `docs/release-notes-vX.Y.Z.md`
5. 提交并推送、创建标签与 Release，上传构建产物并记录 SHA-256

### 9.2 版本历史

- 每次正式发布都必须更新 `CHANGELOG.md` 与对应 `docs/release-notes-vX.Y.Z.md`
- 记录功能变更、问题修复和性能优化

## 10. 项目特有规则

### 10.1 用户脚本规范

- **元数据**: 必须包含完整的UserScript元数据
- **权限声明**: 仅声明必要的GM\_\*权限
- **匹配规则**: 明确声明脚本运行的URL范围

### 10.2 性能优化

- **事件处理**: 使用防抖(debounce)和节流(throttle)优化事件处理
- **资源加载**: 延迟加载非关键资源
- **DOM操作**: 最小化DOM操作频率，使用文档碎片

### 10.3 样式管理

- **主题支持**: 实现浅色和深色主题支持
- **样式隔离**: 确保样式不影响页面其他元素

## 11. 安全规范

- **代码安全**: 避免使用可能导致XSS的代码
- **数据存储**: 敏感数据必须加密存储
- **API使用**: 遵循浏览器安全策略，避免跨域问题

## 12. 功能特性

### 12.1 核心功能

- **全站元素显隐**
  - 可视化拾取任意页面元素，自动生成稳定选择器
  - 按页面 / 多页 / 全站作用域生效，SPA 路由切换自动重算
  - `display:none` 与 `visibility:hidden` 双模式，也可强制显示
  - 内置规则库 63 条，全部默认关闭；支持自定义规则与 JSON 导入导出
  - 悬浮按钮支持拖动、可视区域限制与位置记忆

- **短视频界面定制**
  - 隐藏/显示点赞、评论、分享按钮
  - 自定义作者信息和音乐信息显示
  - 调整控制栏位置和大小
  - 播放控制（自动播放、循环）

- **直播间界面定制**
  - 隐藏礼物动画、礼物面板与底部礼物栏
  - 自定义弹幕样式（字体大小、颜色、速度）
  - 隐藏推荐和广告
  - 音量控制

- **主题系统**
  - 浅色/深色/极简主题
  - 自定义主题创建
  - 主题导入导出
  - 实时主题预览

- **布局管理**
  - 预设布局方案
  - 自定义布局保存
  - 布局导入导出
  - 响应式布局调整

### 12.2 API接口

- **主题API**
  - `setTheme(theme)`: 设置主题
  - `getTheme()`: 获取当前主题
  - `getAvailableThemes()`: 获取可用主题
  - `createTheme(themeName, config)`: 创建主题
  - `deleteTheme(themeName)`: 删除主题

- **元素控制API**
  - `hide(selector)`: 隐藏元素
  - `show(selector)`: 显示元素
  - `toggle(selector)`: 切换元素显示状态
  - `modifyStyle(selector, styles)`: 修改元素样式
  - `resetStyle(selector)`: 重置元素样式
  - `identify(selector)`: 识别元素

- **布局API**
  - `apply(layoutName)`: 应用布局
  - `save(layoutName, config)`: 保存布局
  - `getCurrent()`: 获取当前布局
  - `getAvailable()`: 获取可用布局
  - `reset()`: 重置布局
  - `delete(layoutName)`: 删除布局
  - `export(layoutName)`: 导出布局
  - `import(layoutJson)`: 导入布局

- **事件API**
  - `on(event, callback)`: 监听事件
  - `off(event, callback)`: 取消监听
  - `emit(event, data)`: 触发事件

- **性能监控API**
  - `start()`: 开始性能监控
  - `stop()`: 停止性能监控
  - `getMetrics()`: 获取性能指标

## 13. 配置管理

### 13.1 配置结构

```javascript
{
  version: '2.3.5',
  theme: 'light',
  videoUI: {
    showLikeButton: true,
    showCommentButton: true,
    showShareButton: true,
    showAuthorInfo: true,
    showMusicInfo: true,
    showDescription: true,
    showRecommendations: true,
    layout: 'default',
    controlBar: {
      show: true,
      autoHide: true,
      position: 'bottom',
      size: 'medium',
      opacity: 0.9
    },
    playback: {
      defaultQuality: 'auto',
      autoPlay: true,
      loop: false
    }
  },
  liveUI: {
    showGifts: true,
    showDanmaku: true,
    showRecommendations: true,
    showAds: false,
    showStats: true,
    danmaku: {
      fontSize: 16,
      color: '#FFFFFF',
      opacity: 0.8,
      speed: 'medium',
      position: 'top',
      maxLines: 5
    },
    layout: 'default',
    volume: 100
  },
  general: {
    autoPlay: true,
    autoScroll: false,
    keyboardShortcuts: true,
    notifications: false,
    language: 'zh-CN',
    animations: true,
    updateCheck: true
  },
  advanced: {
    debugMode: false,
    performanceMode: false,
    customCSS: '',
    customScripts: []
  }
}
```

### 13.2 配置管理API

- `loadConfig()`: 加载配置
- `getConfig()`: 获取当前配置
- `setConfig(key, value)`: 设置配置
- `resetConfig()`: 重置为默认配置
- `exportConfig()`: 导出配置
- `importConfig(jsonString)`: 导入配置
- `validateConfig(config)`: 验证配置

