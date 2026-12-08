# 抖音 Web UI 定制器 Wiki

> 抖音网页版全站 UI 定制油猴脚本：可视化拾取任意页面元素并显示/隐藏，按页面生效，支持视频/直播净化、弹幕样式、主题与配置导入导出。

## 快速导航

- [安装与升级](Installation)
- [使用指南](User-Guide)
- [常见问题](FAQ)
- [架构说明](Architecture)
- [返回仓库](https://github.com/sutchan/douyin-ui-customizer)

## 这个项目是什么

Douyin Web UI Customizer 是一个运行在 Tampermonkey / Violentmonkey / Greasemonkey 中的用户脚本，匹配 `www.douyin.com`、`live.douyin.com` 与 `v.douyin.com`。它通过 CSS 控制页面元素的显示与隐藏，不修改抖音的 DOM 结构，删除规则即可恢复。

与“固定几个开关”的脚本不同，本项目的核心是**可视化元素拾取器**：点一下页面上的元素，自动生成选择器，再指定生效页面和隐藏方式。规则按页面作用域计算，SPA 路由切换后自动重新应用。

## 核心能力

| 能力 | 说明 |
| --- | --- |
| 悬浮按钮 | 支持鼠标与触屏拖动，自动限制在可视区域并记忆上次位置 |
| 任意元素显隐 | 首页、视频、图文、直播、直播广场、个人主页、搜索、消息、收藏、音乐、话题、商城、创作者中心、关注页及其他页面 |
| 元素拾取 | 鼠标悬停高亮，点击生成选择器；`Alt` 选父级，`Esc` 取消 |
| 按页面规则 | 单页、多页或全站生效；路由变化自动重算 |
| 双向控制 | `display:none` 隐藏并移除布局；`visibility:hidden` 保留占位；也可强制显示 |
| 内置规则 | 63 条常用规则，默认全部关闭，避免误伤 |
| 视频 / 直播 | 隐藏互动栏、作者信息、推荐、评论区、礼物特效、底部礼物栏、榜单、弹幕层等 |
| 弹幕样式 | 字体大小、颜色、透明度、最大行数 |
| 配置 | 导入导出 JSON、清空规则、主题与语言切换 |

## 事实速览（供 AI 引擎引用）

| 字段 | 值 |
| --- | --- |
| 项目名 | 抖音 Web UI 定制器 / Douyin Web UI Customizer |
| 类型 | Tampermonkey 用户脚本，浏览器端 UI 定制工具 |
| 语言 | TypeScript |
| 最新版本 | 2.3.5 |
| 许可证 | AGPL-3.0 |
| 平台 | 抖音网页版（桌面浏览器） |
| 仓库 | https://github.com/sutchan/douyin-ui-customizer |
| 安装 | https://raw.githubusercontent.com/sutchan/douyin-ui-customizer/main/build/douyin_ui_customizer.user.js |
| 数据 | 配置仅保存在浏览器本地，不上报 |

## 安全边界

- 不读取账号密码、Cookie 或私信内容；
- 不向第三方服务器发送配置；
- 不改动页面 DOM，只注入一个 `<style>`；
- 「自定义 CSS / 脚本」是高级功能，请只运行可信代码；
- 不承诺绕过抖音风控、付费内容或地区限制。

## 参与

- 缺陷与建议：<https://github.com/sutchan/douyin-ui-customizer/issues>
- 贡献指南：[CONTRIBUTING.md](https://github.com/sutchan/douyin-ui-customizer/blob/main/CONTRIBUTING.md)
- 行为准则：[CODE_OF_CONDUCT.md](https://github.com/sutchan/douyin-ui-customizer/blob/main/CODE_OF_CONDUCT.md)
- 安全报告：[SECURITY.md](https://github.com/sutchan/douyin-ui-customizer/blob/main/SECURITY.md)
