# v2.3.0 · 抖音 Web 全站 UI 元素显隐

这是项目从「固定页面开关」升级为「全站通用 UI 定制器」的版本。现在可以在抖音网页版的任意已识别页面（以及「其他页面」）用可视化拾取器选择元素，按页面隐藏或显示，并随时恢复。

## 核心更新

### 全站页面识别与规则引擎

- 新增 `src/visibility/` 模块：页面识别、规则模型、选择器工具、CSS 生成、样式注入与 SPA 路由监听。
- 覆盖首页/推荐、视频、图文、直播、直播广场、个人主页、搜索、消息、收藏、音乐、话题、商城、创作者中心、关注页及其他页面。
- 所有规则合并为一个 `<style id="douyin-visibility-rules">`，不修改页面 DOM；删除规则即恢复。
- 路由变化自动重算，不需要刷新页面。

### 可视化元素拾取器

- 点击「拾取页面元素」后，鼠标悬停高亮，点击生成选择器。
- 支持 `Alt` 选父级、`Esc` 取消、选择器预览与命中数统计。
- 规则可设置名称、生效页面（单页 / 多页 / 全站）、动作（隐藏 / 显示）与隐藏方式（`display:none` / `visibility:hidden`）。

### 规则库与配置

- 内置约 60 条常用规则，全部默认关闭，避免升级后误伤。
- 自定义规则支持增删改、搜索、按页面筛选、高亮预览、JSON 导入导出。
- 旧版 `hideTopBar` / `hideSidebar` / `hideLiveGift` 等布尔开关自动迁移为内置规则。

### 面板与稳定性

- 设置面板扩展为「通用 / 视频 / 直播 / 页面元素 / 高级」五个标签。
- 修复默认配置被表单共享改写、旧配置缺字段导致迁移崩溃的问题。
- 拆分超 200 行模块，统一版本来源为根目录 `VERSION`。

## 安装

- 一键安装：<https://raw.githubusercontent.com/sutchan/douyin-ui-customizer/main/build/douyin_ui_customizer.user.js>
- Release 附件：`douyin_ui_customizer.user.js`
- 需要 Tampermonkey / Violentmonkey / Greasemonkey；仅支持桌面浏览器中的抖音网页版。

## 验证

- `npx tsc --noEmit`：通过
- Jest：7 个测试套件、47 个用例全部通过
- `node build.js`：成功，产物 163.22 KB，头部 `@version 2.3.0`
- SHA-256：`6361FF93064DAB510076A0295EE0580E5D3E503AE34260E1ED3391DF95F47D7C`

## 文档与仓库

- README 重写，补充安装、使用、FAQ、权限、隐私、开发与引用信息。
- 新增 `CONTRIBUTING.md`、`CODE_OF_CONDUCT.md`、`SECURITY.md`、`CITATION.cff`、`llms.txt`。
- 新增 Wiki：Home、Installation、User-Guide、FAQ、Architecture。
- 许可证：AGPL-3.0（此前 README 误写 MIT，已修正）。

## 兼容性

- 支持 `www.douyin.com`、`live.douyin.com`、`v.douyin.com`。
- 抖音前端调整可能导致内置选择器失效；请使用拾取器重新选择，或提交 Issue。
- 不承诺绕过风控、付费内容或地区限制。

**Full Changelog**: <https://github.com/sutchan/douyin-ui-customizer/compare/v2.0.2...v2.3.0>
