# 抖音 Web UI 定制器 v2.3.1

> 设置面板 UI 修复版本：解决暗色主题文字不可见、主题开关互相矛盾、长列表页签被压缩与重复文案问题。

## 修复内容

### 1. 暗色主题对比度

- 面板颜色统一为 `--dy-*` CSS 变量，暗色模式使用 `data-dy-theme="dark"` 完整映射。
- 修复暗色下复选框文字、字段标签、规则名称、输入框、下拉框、规则卡片与分区标题对比度过低的问题。
- 移除会覆盖按钮、页签激活态的内联配色，避免「通用」红色激活态被主题覆盖。

### 2. 主题入口统一

- 移除「暗黑模式」独立复选框，`darkMode` 由 `theme` 派生，不再出现「浅色」选中但面板是深色。
- 旧配置中 `darkMode` 与 `theme` 冲突时自动归一化，保留用户原本的深色偏好。
- 主题单选圆点、复选框统一为品牌红色。

### 3. 长内容页签

- 页头、页签栏、页脚固定高度，内容区独立滚动。
- 修复「页面元素」62 条规则时页签栏被内容挤压、文字只显示一半的问题。

### 4. 文案与分组

- 去掉「语言」标题与字段标签重复。
- 去掉面板底部重复的版本号，只保留页脚一处。
- 视频页拆分为「显示项目 / 隐藏项目 / 播放行为」。
- 直播页音量分组改为「音量控制」。
- 高级页改为「样式注入 / 脚本注入 / 配置管理」。

## 安装

1. 安装 Tampermonkey、Violentmonkey 或 Greasemonkey。
2. 打开安装地址：

```text
https://raw.githubusercontent.com/sutchan/douyin-ui-customizer/main/build/douyin_ui_customizer.user.js
```

3. 在抖音网页版刷新页面，右下角出现「抖音定制」按钮即安装成功。

已安装旧版的用户：脚本头部 `@version` 已升级为 `2.3.1`，Tampermonkey 会自动提示更新；若未提示，可在扩展面板手动检查更新或重新打开安装地址。

## 验证

- `tsc --noEmit`：0 错误
- Jest：8 个测试套件 / 50 个用例全部通过
- `node build.js`：构建成功，`@version 2.3.1`
- 构建产物：`douyin_ui_customizer.user.js`，170,291 字节
- SHA-256：`E52E8607589141C8549199DEFD0B9B57456D0D524F3918E739436A657BE0E0A2`
- 浏览器截图复核：浅色、深色、英文界面、视频/直播/页面元素/高级五个标签页

## 相关文档

- [README](https://github.com/sutchan/douyin-ui-customizer#readme)
- [Wiki](https://github.com/sutchan/douyin-ui-customizer/wiki)
- [完整变更记录](https://github.com/sutchan/douyin-ui-customizer/blob/main/CHANGELOG.md)
- [问题反馈](https://github.com/sutchan/douyin-ui-customizer/issues)
