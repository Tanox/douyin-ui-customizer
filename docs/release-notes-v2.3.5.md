# 抖音 Web UI 定制器 v2.3.5

发布日期：2026-12-08

本次版本以「功能自查 + 修复」为主，重点解决设置面板里存在但实际不生效的开关、关闭后残留的自定义内容，以及新版抖音首页与直播间页面识别问题。

## 新增与修复

### 1. 播放 / 音量设置真正生效

- 「视频」标签的「自动播放」和「自动静音」会应用到视频详情页与图文详情页的 `<video>`：
  - 设置 `autoplay`
  - 设置 `muted`
  - 页面原本未声明自动播放且视频处于暂停状态时补一次 `play()`，并捕获浏览器自动播放策略拒绝
- 「直播」标签的音量滑杆会按 0–100 映射到直播间所有 `<video>.volume`，同时解除静音，避免音量调整后仍然没有声音。
- 新增 SPA 路由监听：从首页切到视频详情、直播间后自动重新应用播放偏好。

### 2. 关闭自定义 CSS / 脚本后不再残留

- 关闭「启用自定义 CSS」并保存后，`style#douyin-custom-styles` 会被移除。
- 关闭「启用自定义脚本」并保存后，`script[data-douyin-custom="true"]` 会被清理。
- 新增 `clearCustomStyles()`，让自定义资源的启用 / 停用形成闭环。

### 3. 导入配置与恢复默认立即应用

- 导入配置后立即：
  - 切换语言
  - 应用主题
  - 应用自定义 CSS / 脚本
  - 应用播放偏好
  - 刷新显隐规则
- 「重置全部设置」后同步恢复浅色主题、默认语言、默认规则，并清理旧的自定义样式 / 脚本。

### 4. 页面识别与内置规则覆盖

- 新版抖音首页 `/jingxuan` 识别为「首页推荐」，不再显示为「其他页面」。
- `live.douyin.com/` 识别为直播广场，只有房间号路径才识别为直播间。
- 顶部导航、左侧边栏、右侧信息栏、登录弹窗、扫码二维码补充真实页面容器选择器。
- 登录弹窗规则现在覆盖 `[id^="login-full-panel-"]` 外层容器，可同时隐藏弹窗与背后的黑色遮罩。

### 5. 切换语言后悬浮按钮同步更新

- 保存语言或重新应用配置时，右下角悬浮按钮的 `title` 与文字会同步切换中英文。

## 真实页面验证

在抖音 Web 首页与直播间实际注入构建产物进行验证：

- `/jingxuan` 页面 class 为 `dy-page-feed`，页面元素面板显示「当前页面：首页推荐」。
- 登录弹窗规则开启后，`[id^="login-full-panel-"]` 变为 `display:none`，页面恢复完整亮度。
- 视频详情路径下，视频元素 `muted=true`、`autoplay=true`。
- 直播路径下，音量滑杆设为 35 后，视频元素 `volume=0.35`、`muted=false`。
- 自定义 CSS 开启后生成 `style#douyin-custom-styles`，关闭并保存后该节点被移除。
- 重置全部设置后恢复浅色主题、登录弹窗重新显示、自定义样式节点不存在。
- 中英文切换后悬浮按钮由 `Douyin UI / Douyin UI Customizer` 切回 `抖音定制 / 抖音界面定制工具`。
- 元素拾取器可以正常打开并显示「点击任意元素创建规则」，Esc 可退出。

## 校验结果

- `node scripts/version.js check`：通过
- `tsc --noEmit`：0 错误
- Jest：13 个套件 / 74 个用例全部通过
- `node scripts/lint.js`：通过
- 构建：`Build completed (esbuild)`，180.85 KB

## 构建产物

- 文件：`build/douyin_ui_customizer.user.js`
- 字节数：186,008
- SHA-256：`3452D5F3B41FA70C529A75FABD4EF31CBF7C4669DCEEC9F9527284ABE78252DE`

## 已知边界

- 内置规则仍是启发式选择器，只有当前页面真实存在的元素才会显示「命中 N 个」；未命中时建议使用拾取器创建自定义规则。
- 「运行自动化测试」目前是冒烟测试：执行视频 / 直播应用流程并检查异常，不会逐一断言每个 DOM 元素是否命中。
- 自定义规则编辑器创建规则时页面范围为单选；全站生效请选择「全站所有页面」，导入配置可携带多页面数组。

## 安装

1. 安装 Tampermonkey、Violentmonkey 或 Greasemonkey。
2. 打开以下地址安装或更新：

```text
https://raw.githubusercontent.com/sutchan/douyin-ui-customizer/main/build/douyin_ui_customizer.user.js
```

3. 若已安装旧版，Tampermonkey 会自动提示更新；也可以手动删除旧脚本后重新安装。

安装后脚本头部的 `@version` 应为 `2.3.5`。

## 相关链接

- [README](https://github.com/sutchan/douyin-ui-customizer#readme)
- [Wiki](https://github.com/sutchan/douyin-ui-customizer/wiki)
- [完整变更记录](https://github.com/sutchan/douyin-ui-customizer/blob/main/CHANGELOG.md)
- [问题反馈](https://github.com/sutchan/douyin-ui-customizer/issues)
