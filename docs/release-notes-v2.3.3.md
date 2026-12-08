# 抖音 Web UI 定制器 v2.3.3

> 悬浮按钮交互升级：右下角的「抖音定制」按钮支持自由拖动，松开后自动吸附在可视区域内，并记住上次位置。

## 新功能

### 悬浮按钮自由拖动

- 按住「抖音定制」按钮即可拖动，鼠标与触屏均支持。
- 移动超过 5px 才判定为拖动，轻点仍然正常打开设置面板，不会误触。
- 拖动范围限制在浏览器可视区域内，不会把按钮拖出屏幕。
- 窗口尺寸变化时自动重新校正位置，避免按钮跑到视口外。
- 按钮坐标保存在本地，刷新页面、切换视频/直播等抖音页面后保持上次位置。
- 拖拽结束会短暂抑制一次 `click`，避免松手瞬间误开面板。

### 视觉反馈

- 默认光标为 `grab`，拖动时切换为 `grabbing` 并轻微提亮。
- 按钮设置 `touch-action: none`，触屏拖动不会触发页面滚动。

## 安装

1. 安装 Tampermonkey、Violentmonkey 或 Greasemonkey。
2. 打开以下地址安装或更新：

```text
https://raw.githubusercontent.com/sutchan/douyin-ui-customizer/main/build/douyin_ui_customizer.user.js
```

3. 若已安装旧版，Tampermonkey 会自动提示更新；也可以手动删除旧脚本后重新安装。

安装后脚本头部的 `@version` 应为 `2.3.3`。

## 验证

- `tsc --noEmit`：0 错误
- Jest：11 个测试套件 / 68 个用例全部通过，新增拖拽坐标限制与 DOM 拖拽用例
- 规范检查：源文件均不超过 200 行，无 `console.log` / `debugger` / `@ts-ignore`
- `node build.js`：构建成功，`@version 2.3.3`
- 构建产物：`douyin_ui_customizer.user.js`，182,420 字节
- SHA-256：`C504F9CA2963E071CA8287995993CE1A710FD52F960D3FEE2B7CEE623E6A69EF`

## 相关链接

- [README](https://github.com/sutchan/douyin-ui-customizer#readme)
- [Wiki](https://github.com/sutchan/douyin-ui-customizer/wiki)
- [完整变更记录](https://github.com/sutchan/douyin-ui-customizer/blob/main/CHANGELOG.md)
- [问题反馈](https://github.com/sutchan/douyin-ui-customizer/issues)
