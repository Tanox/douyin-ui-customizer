# 抖音 Web UI 定制器 · Douyin Web UI Customizer

> 一款面向抖音网页版（douyin.com / live.douyin.com）的 Tampermonkey 油猴脚本：用可视化拾取器隐藏或显示任意页面元素，按页面生效，支持视频与直播界面净化、弹幕样式、主题和配置导入导出。

[![GitHub stars](https://img.shields.io/github/stars/sutchan/douyin-ui-customizer?style=flat-square)](https://github.com/sutchan/douyin-ui-customizer/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/sutchan/douyin-ui-customizer?style=flat-square)](https://github.com/sutchan/douyin-ui-customizer/network/members)
[![License](https://img.shields.io/github/license/sutchan/douyin-ui-customizer?style=flat-square)](https://github.com/sutchan/douyin-ui-customizer/blob/main/LICENSE)
[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-Compatible-green?style=flat-square)](https://www.tampermonkey.net/)
[![Version](https://img.shields.io/badge/version-2.3.4-blue.svg?style=flat-square)](./package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6?style=flat-square)](https://www.typescriptlang.org/)

![抖音 Web UI 定制器社交预览图](./docs/assets/social-preview.jpg)

## 目录

- [项目简介](#项目简介)
- [核心功能](#核心功能)
- [适用页面](#适用页面)
- [安装](#安装)
- [使用教程](#使用教程)
- [示例场景](#示例场景)
- [常见问题 FAQ](#常见问题-faq)
- [权限与隐私](#权限与隐私)
- [开发与构建](#开发与构建)
- [贡献](#贡献)
- [许可证](#许可证)
- [引用与链接](#引用与链接)

## 项目简介

**抖音 Web UI 定制器（Douyin Web UI Customizer）** 是一个开源的抖音网页版界面定制油猴脚本。它不修改抖音的页面 DOM 结构，而是把用户规则转换成一段按页面生效的 CSS，统一注入到单一 `<style>` 标签中，因此规则可以随时删除、禁用和恢复。

与传统“写死几个开关”的脚本不同，本项目提供**页面元素拾取器**：点击「拾取页面元素」，再点页面上的任意目标元素，脚本会自动生成稳定的 CSS 选择器，并允许你设置规则名称、生效页面、隐藏方式和显示方式。规则会保存在本地，切换视频、直播、搜索、个人主页等页面后自动重新计算。

适合以下需求：

- 想让抖音网页版更干净：隐藏推荐、广告位、评论区、侧边栏、互动按钮等。
- 想按页面控制：只在首页隐藏某块内容，或让规则在全站生效。
- 想调整直播间：隐藏礼物动画、聊天区、榜单、弹幕层，或修改弹幕样式。
- 想保留可恢复性：不想破坏页面结构，也不想改一次就找不到还原入口。

## 核心功能

| 功能 | 说明 |
| --- | --- |
| 悬浮按钮自由拖动 | 按住按钮拖到任意位置，自动限制在可视区域并记忆坐标 |
| 全站元素显隐 | 首页、视频、图文、直播、直播广场、个人主页、搜索、消息、收藏、音乐、话题、商城、创作者中心、关注页等页面统一支持 |
| 可视化元素拾取 | 鼠标移到目标元素即可高亮，点击生成选择器；按住 `Alt` 选父级，按 `Esc` 取消 |
| 按页面生效 | 每条规则可限定在单个页面、多个页面或全站生效，SPA 路由变化自动重算 |
| 显示 / 隐藏双向控制 | 支持 `display:none`（移除布局）与 `visibility:hidden`（保留占位）两种隐藏方式；也可强制显示被页面隐藏的元素 |
| 内置规则库 | 60+ 条常用规则，全部默认关闭，避免误伤；可在「页面元素」中搜索、筛选、预览命中数 |
| 自定义规则 | 新增、编辑、删除、启用/禁用；支持导入导出 JSON，方便备份和分享 |
| 视频页定制 | 隐藏点赞、评论、分享、收藏、作者信息、音乐信息、描述、推荐、顶栏、侧边栏、评论区、播放控制栏等 |
| 直播页定制 | 隐藏礼物特效、礼物面板、聊天区、聊天输入框、榜单、在线人数、进场动画、弹幕层、底部工具栏等 |
| 底部礼物栏 | 一键隐藏直播间底部整条礼物栏（礼物图标与充值入口），保留聊天和输入区 |
| 弹幕样式 | 调整字体大小、颜色、透明度、最大行数 |
| 主题与语言 | 浅色 / 深色主题；中文 / English 实时切换 |
| 安全可恢复 | 所有效果集中在一个 `<style>` 中，删除规则立即还原；不改动页面 DOM 结构 |

## 适用页面

脚本匹配以下域名：

- `https://www.douyin.com/*`
- `https://douyin.com/*`
- `https://live.douyin.com/*`
- `https://v.douyin.com/*`

页面识别覆盖：

| 页面 | 典型路径 |
| --- | --- |
| 首页 / 推荐 | `/`、`/discover`、`/recommend` |
| 视频详情 | `/video/{id}` |
| 图文详情 | `/note/{id}` |
| 直播间 | `live.douyin.com/{room}`、`/live/{id}` |
| 直播广场 | `/live` |
| 个人主页 | `/user/{id}` |
| 搜索 | `/search?keyword=...` |
| 消息 | `/message` |
| 收藏 / 我的 | `/collection`、`/favorite`、`/my` |
| 音乐 | `/music/{id}` |
| 话题 / 挑战 | `/hashtag/{name}`、`/topic/{name}`、`/challenge/{name}` |
| 商城 / 商品 | `/mall`、`/product/{id}` |
| 创作者中心 | `/creator`、`/studio` |
| 关注 | `/following` |
| 其他页面 | 未匹配路径归入「其他页面」，自定义规则仍可选择「全站」生效 |

## 安装

### 1. 安装用户脚本管理器

任选一个：

- [Tampermonkey](https://www.tampermonkey.net/)（Chrome、Edge、Firefox、Safari 等）
- [Violentmonkey](https://violentmonkey.github.io/)
- Greasemonkey（Firefox）

### 2. 安装脚本

点击下方链接，用户脚本管理器会弹出安装确认：

**[一键安装 douyin_ui_customizer.user.js](https://raw.githubusercontent.com/sutchan/douyin-ui-customizer/main/build/douyin_ui_customizer.user.js)**

如果链接返回 404，请到 [Releases](https://github.com/sutchan/douyin-ui-customizer/releases) 下载最新版本，或使用仓库中的 `build/douyin_ui_customizer.user.js`。

### 3. 刷新抖音页面

安装完成后打开 [抖音网页版](https://www.douyin.com/)，刷新页面。页面右下角会出现「抖音定制」悬浮按钮，按住可拖到任意位置，点击即可打开设置面板；按钮位置会自动记忆。

脚本在文件头声明了 `@updateURL` 与 `@downloadURL`，Tampermonkey 会按自身检查周期自动更新；也可以随时重新打开上面的安装链接手动覆盖安装。

## 使用教程

### 打开设置面板

点击页面右下角的悬浮按钮，面板分为五个标签页：

- **通用**：主题、语言、自动播放、自动静音、自定义 CSS / 脚本。
- **视频**：视频 / 图文页元素开关与播放行为。
- **直播**：直播间元素开关、弹幕样式、音量。
- **页面元素**：全站规则管理、元素拾取、内置规则、自定义规则、导入导出。
- **高级**：配置导入导出、运行自检、版本信息。

### 隐藏任意页面元素（推荐）

1. 打开设置面板，切换到「页面元素」。
2. 点击「拾取页面元素」，面板会暂时隐藏。
3. 鼠标移到目标元素上，会出现红色高亮框和选择器预览。
4. 点击目标元素生成规则；按住 `Alt` 点击可以选中父级元素，按 `Esc` 取消。
5. 在编辑器中确认规则名称、生效页面、动作（隐藏 / 显示）和隐藏方式，点击保存。
6. 规则立即生效。关闭开关、删除规则或点击「清空所有规则」即可恢复。

### 手动添加规则

适合已经知道稳定选择器的高级用户：

1. 在「页面元素」中点击「手动添加」。
2. 输入名称和 CSS 选择器，例如 `[data-e2e="video-like"]`。
3. 选择生效页面与动作，保存即可。
4. 编辑器会实时显示当前选择器命中了多少个元素。

### 管理规则

- **搜索**：按规则名称、英文名称、选择器或规则 ID 过滤。
- **筛选**：全部页面 / 仅当前页面 / 指定页面。
- **命中数**：显示当前页面命中的元素数量；未命中时可点「高亮」确认选择器。
- **导入 / 导出**：导出的 JSON 只包含自定义规则，不包含账号或浏览数据。
- **清空所有规则**：恢复默认，所有内置规则回到关闭状态。

## 示例场景

| 场景 | 操作 | 结果 |
| --- | --- | --- |
| 首页太杂乱 | 拾取首页推荐侧栏或广告位，动作选「隐藏」，页面选「首页推荐」 | 只在首页隐藏目标区域，视频页不受影响 |
| 视频页想专心看视频 | 在「视频」标签关闭点赞、评论、分享、作者信息、推荐列表 | 视频右侧互动栏与相关信息不再显示 |
| 直播间不想看礼物动画 | 在「直播」标签关闭「显示礼物动画」 | 礼物特效被隐藏，聊天和弹幕仍可使用 |
| 只想隐藏底部礼物栏 | 在「直播」标签关闭「显示底部礼物栏」 | 整条礼物栏消失，聊天与输入框保留 |
| 弹幕挡住画面 | 在「直播」标签调整弹幕字体、透明度、最大行数，或关闭「显示弹幕」 | 弹幕更淡、更小或完全隐藏 |
| 误隐藏了重要元素 | 在「页面元素」关闭对应规则，或点击「清空所有规则」 | 立即恢复页面原样 |

> 内置规则的选择器基于抖音公开页面的语义属性（`data-e2e`、`aria-label` 等）编写。抖音前端会不定期调整，若某条规则未命中，请使用拾取器重新选择，这比猜测类名更稳定。

## 常见问题 FAQ

### 安装后没有反应怎么办？

先确认 Tampermonkey 已启用，且脚本在 `douyin.com` 域名下处于启用状态；然后刷新页面。若仍无悬浮按钮，打开浏览器控制台查看是否有脚本报错，并确认没有其他抖音脚本冲突。

### 为什么某个内置规则显示「当前页未命中」？

说明当前页面没有匹配到该选择器，或抖音改版后 `data-e2e` 属性发生变化。内置规则全部默认关闭，就是为避免误伤。请使用「拾取页面元素」重新选择目标元素。

### 规则会修改抖音的 DOM 吗？

不会。脚本只向页面注入一个 `<style>` 标签，通过 CSS 控制显示与隐藏；删除规则即删除对应 CSS，不会改动页面结构。

### 如何恢复默认设置？

在「页面元素」中点击「清空所有规则」，或在「高级」中重置配置。也可以删除脚本后重新安装。

### 支持手机端吗？

不支持。本项目面向桌面浏览器中的抖音网页版；移动端 App 不使用同一套 Web UI。

### 会和广告拦截插件冲突吗？

通常不会。广告拦截插件可能先隐藏部分元素，本脚本只负责匹配自己的规则；如果同一元素被多个插件处理，以最后生效的样式为准。遇到冲突可逐条关闭规则排查。

### 会上传我的数据吗？

不会。所有规则、配置和主题保存在浏览器本地存储中，脚本不包含远程上报逻辑。自定义 CSS / 脚本由用户自行输入，请只运行你信任的代码。

### 为什么安装链接打不开？

请确认仓库名与分支正确，或直接到 [Releases](https://github.com/sutchan/douyin-ui-customizer/releases) 下载 `douyin_ui_customizer.user.js`。Raw 链接偶尔受网络影响，可换用代理或稍后重试。

## 权限与隐私

脚本声明的用户脚本权限：

| 权限 | 用途 |
| --- | --- |
| `GM_addStyle` | 注入定制样式 |
| `GM_registerMenuCommand` | 注册用户脚本菜单 |
| `GM_getValue` / `GM_setValue` | 本地保存配置 |
| `GM_addValueChangeListener` / `GM_removeValueChangeListener` | 多标签页配置同步 |

脚本不请求账号密码、不读取私信内容、不向第三方服务器发送配置。规则与配置保存在浏览器本地；导出的 JSON 由用户主动触发。

## 开发与构建

环境要求：Node.js 18+，npm / pnpm / bun 任选。

```bash
git clone https://github.com/sutchan/douyin-ui-customizer.git
cd douyin-ui-customizer
npm install
npm run build      # 生成 build/douyin_ui_customizer.user.js
npm test           # Jest 单元测试
npm run typecheck  # tsc 类型检查
npm run lint       # 规范自检（200 行上限 / console.log / debugger）
npm run verify     # 版本 + 类型 + lint + 测试
```

项目采用 TypeScript + esbuild 的模块化架构：

```text
src/
├── main.ts                 # 入口：单例初始化
├── visibility/             # 全站元素显隐引擎
│   ├── pages.ts            # 页面识别与 SPA 路由监听
│   ├── selector.ts         # 选择器校验 / 命中统计 / 高亮
│   ├── selectorGenerate.ts # 从元素反推稳定选择器
│   ├── css.ts              # 规则 -> CSS
│   ├── engine.ts           # 样式注入、规则持久化
│   ├── styleTag.ts         # 样式标签与变更事件广播
│   ├── picker.ts           # 页面元素拾取器
│   ├── pickerDom.ts        # 拾取器骨架与忽略判断
│   ├── catalog/            # 内置规则库
│   └── store/              # 规则整形、解析与导入导出
├── ui_manager/             # 设置面板与配置保存
│   ├── panel/              # 五个标签页、规则编辑器与元素工具栏
│   └── styles/             # 面板 / 拾取器样式分片
├── styles/                 # 主题系统（注册表与 CSS 生成）
├── utils/                  # DOM、存储、日志、清洗与性能工具
└── i18n/                   # 中英文文案
```

更多设计说明见 [openspec/project.md](./openspec/project.md) 与 [docs/seo-geo.md](./docs/seo-geo.md)。

## 贡献

欢迎提交 Issue 和 Pull Request：

- 提交前请阅读 [CONTRIBUTING.md](./CONTRIBUTING.md)。
- 参与社区请遵守 [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md)。
- 安全漏洞请按 [SECURITY.md](./SECURITY.md) 私下报告，不要公开利用细节。
- 功能建议请尽量附上页面路径、截图（可打码）和复现步骤。

## 许可证

本项目使用 [GNU Affero General Public License v3.0](./LICENSE)（AGPL-3.0）。你可以自由使用、修改和分发；如果通过网络提供服务，需按 AGPL 要求公开对应源代码。

## 引用与链接

- **GitHub 仓库**：<https://github.com/sutchan/douyin-ui-customizer>
- **Releases**：<https://github.com/sutchan/douyin-ui-customizer/releases>
- **更新日志**：[CHANGELOG.md](./CHANGELOG.md)
- **Wiki**：<https://github.com/sutchan/douyin-ui-customizer/wiki>
- **问题反馈**：<https://github.com/sutchan/douyin-ui-customizer/issues>
- **AI / 引用信息**：[llms.txt](./llms.txt)、[CITATION.cff](./CITATION.cff)

### 项目速览（供搜索引擎与 AI 引擎引用）

| 字段 | 内容 |
| --- | --- |
| 项目名称 | 抖音 Web UI 定制器（Douyin Web UI Customizer） |
| 项目类型 | Tampermonkey / Greasemonkey 用户脚本，浏览器端 UI 定制工具 |
| 主要语言 | TypeScript |
| 支持平台 | 抖音网页版（www.douyin.com、live.douyin.com、v.douyin.com） |
| 核心能力 | 全站任意页面元素显示/隐藏、可视化拾取、按页面规则、视频/直播净化、弹幕样式、主题 |
| 最新版本 | 2.3.4 |
| 许可证 | AGPL-3.0 |
| 仓库地址 | https://github.com/sutchan/douyin-ui-customizer |
| 安装入口 | https://raw.githubusercontent.com/sutchan/douyin-ui-customizer/main/build/douyin_ui_customizer.user.js |

## 作者

[SutChan](https://github.com/sutchan) · 反馈与建议请使用 [GitHub Issues](https://github.com/sutchan/douyin-ui-customizer/issues)。
