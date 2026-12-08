# 安装与升级

## 支持的环境

- 桌面版 Chrome、Microsoft Edge、Firefox、Safari（以 Tampermonkey 实际支持为准）
- Tampermonkey、Violentmonkey 或 Greasemonkey
- 抖音网页版：`www.douyin.com`、`live.douyin.com`、`v.douyin.com`

不支持抖音移动端 App，也不支持未登录/受限页面的全部功能。

## 第一步：安装用户脚本管理器

| 浏览器 | 推荐 |
| --- | --- |
| Chrome / Edge | [Tampermonkey](https://www.tampermonkey.net/) |
| Firefox | [Tampermonkey](https://www.tampermonkey.net/) 或 [Violentmonkey](https://violentmonkey.github.io/) |
| Safari | [Tampermonkey](https://www.tampermonkey.net/) |

安装后请在扩展管理页确认扩展已启用，并允许在隐私/无痕窗口运行（如你需要）。

## 第二步：安装脚本

### 方式 A：一键安装（推荐）

打开：

<https://raw.githubusercontent.com/sutchan/douyin-ui-customizer/main/build/douyin_ui_customizer.user.js>

Tampermonkey 会打开安装页，确认脚本名称、版本（当前 `2.3.5`）、匹配站点后点击「安装」。

### 方式 B：从 Release 下载

1. 打开 [Releases](https://github.com/sutchan/douyin-ui-customizer/releases)。
2. 下载最新版本的 `douyin_ui_customizer.user.js`。
3. 在 Tampermonkey 管理面板中选择「实用工具」→「从文件导入」，或直接把 `.user.js` 拖入浏览器。

### 方式 C：本地开发版

```bash
git clone https://github.com/sutchan/douyin-ui-customizer.git
cd douyin-ui-customizer
npm install
npm run build
```

将 `build/douyin_ui_customizer.user.js` 的内容粘贴到 Tampermonkey 新建脚本中，或使用「从文件安装」。

## 第三步：验证安装

1. 打开 <https://www.douyin.com/> 并刷新。
2. 页面右下角出现「抖音定制」悬浮按钮。
3. 点击按钮，能看到「通用 / 视频 / 直播 / 页面元素 / 高级」五个标签。
4. 在 Tampermonkey 管理面板中确认脚本状态为「已启用」，且匹配 `https://www.douyin.com/*` 与 `https://live.douyin.com/*`。

## 升级

- 脚本通过 `@updateURL` / `@downloadURL` 检查更新；Tampermonkey 会提示新版本。
- 也可以手动打开安装链接覆盖安装，配置会保留。
- 升级前建议在「高级」中导出配置，避免跨大版本迁移异常。

## 卸载

1. 在 Tampermonkey 管理面板删除「抖音 Web UI 定制器」。
2. 刷新抖音页面。
3. 如需清除本地配置，在删除脚本前进入「高级」→「重置配置」，或清除该脚本的本地存储。

## 安装失败排查

| 现象 | 处理 |
| --- | --- |
| 打开 Raw 链接显示源码而不是安装页 | 确认 Tampermonkey 已启用；或复制源码手动新建脚本 |
| 安装页提示“无法解析脚本” | 检查文件是否完整；从 Release 重新下载 |
| 安装后没有悬浮按钮 | 刷新页面；确认脚本在 `douyin.com` 下启用；查看控制台报错 |
| 按钮出现但点击无反应 | 可能与其他抖音脚本冲突；逐条禁用排查 |
| 更新后配置丢失 | 从之前导出的 JSON 导入；检查是否更换了脚本命名空间 |
| 公司网络无法访问 Raw | 使用 Release 下载或代理；Raw 域名偶发受限 |
