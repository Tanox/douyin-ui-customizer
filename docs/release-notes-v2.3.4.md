# 抖音 Web UI 定制器 v2.3.4

> 直播间净化新增独立开关：可一键隐藏底部整条礼物栏，保留聊天区与输入框。

## 新功能

### 隐藏底部礼物栏

- 在设置面板「直播」标签新增「显示底部礼物栏」开关，默认开启，关闭后立即隐藏。
- 隐藏的是直播间底部整条礼物栏，包括礼物图标列表与右侧「充值」入口，不会影响聊天区、聊天输入框、弹幕和播放器。
- 该功能同时作为「页面元素」内置规则 `live.giftBar` 提供，可单独启用、搜索、重置，也可与「礼物特效」「礼物面板」规则独立组合。
- 规则仅在直播间页面生效，不会影响首页、视频、搜索等页面。

### 选择器说明

- 基于真实抖音直播间 DOM 校验，主选择器为 `[class*="gitBar"]`，同时兼容 `[class*="giftBar"]`、`[class*="gift-bar"]`、`[data-e2e="gift-bar"]`、`[data-e2e="live-gift-bar"]` 与 `[data-e2e="gifts-container"]`。
- 实测命中底部礼物栏容器 `gitBarOptimizeEnabled` 与礼物列表 `gifts-container`，隐藏后聊天输入区保持正常。
- 若抖音改版导致未命中，可在「页面元素」使用拾取器重新选择目标容器。

## 安装

1. 安装 Tampermonkey、Violentmonkey 或 Greasemonkey。
2. 打开以下地址安装或更新：

```text
https://raw.githubusercontent.com/sutchan/douyin-ui-customizer/main/build/douyin_ui_customizer.user.js
```

3. 若已安装旧版，Tampermonkey 会自动提示更新；也可以手动删除旧脚本后重新安装。

安装后脚本头部的 `@version` 应为 `2.3.4`。

## 验证

- `tsc --noEmit`：0 错误
- Jest：11 个测试套件 / 69 个用例全部通过，新增底部礼物栏内置规则断言
- 规范检查：源文件均不超过 200 行，无 `console.log` / `debugger` / `@ts-ignore`
- 版本一致性校验：通过，`v2.3.4`
- 真实直播间验证：规则命中 `gitBarOptimizeEnabled` 与 `gifts-container`，隐藏后聊天输入区保留
- `node build.js`：构建成功，`@version 2.3.4`
- 构建产物：`douyin_ui_customizer.user.js`，183,011 字节
- SHA-256：`379B81BE64CA54B6F9DFF522A17021B5533F6927F766741B1E83984713DCC286`

## 相关链接

- [README](https://github.com/sutchan/douyin-ui-customizer#readme)
- [Wiki](https://github.com/sutchan/douyin-ui-customizer/wiki)
- [完整变更记录](https://github.com/sutchan/douyin-ui-customizer/blob/main/CHANGELOG.md)
- [问题反馈](https://github.com/sutchan/douyin-ui-customizer/issues)
