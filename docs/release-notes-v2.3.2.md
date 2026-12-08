# 抖音 Web UI 定制器 v2.3.2

> 设置面板兼容性修复版本：解决抖音全局样式覆盖导致的页签文字不可见、标题发灰、复选框变大、激活页签被裁切，以及页面元素工具栏与规则状态拥挤的问题。

## 修复内容

### 1. 页签与标题

- 「通用 / 视频 / 直播 / 页面元素 / 高级」五个页签强制使用面板主题色，不再被宿主页面的 `button` 文字颜色覆盖。
- 页签栏固定 46px 高度，页签按钮固定 28px 高度，激活页签不再被上下裁切。
- 面板标题使用独立字号、行高与主题色，避免暗色主题下发灰。
- 页头、页签栏、内容区、页脚建立独立层叠顺序，内容区不再覆盖头部。

### 2. 表单控件

- 复选框、单选按钮重置为 15×15px，避免被抖音页面的 `input[type="checkbox"]` 样式放大。
- 所有按钮强制应用面板背景、边框与文字颜色，次级按钮在深色主题下保持可读。
- 危险操作按钮统一使用暗色危险配色，避免低对比度。

### 3. 页面元素工具栏

- 「拾取页面元素」独占一行，作为主操作。
- 「手动添加 / 导出规则」「导入规则 / 清空所有规则」按两列网格排列，窄面板下不再挤压或换行错位。
- 规则状态徽标限制最大宽度并省略，规则名称与选择器保留更多空间。

## 安装

1. 安装 Tampermonkey、Violentmonkey 或 Greasemonkey。
2. 打开以下地址安装或更新：

```text
https://raw.githubusercontent.com/sutchan/douyin-ui-customizer/main/build/douyin_ui_customizer.user.js
```

3. 若已安装旧版，Tampermonkey 会自动提示更新；也可以手动删除旧脚本后重新安装。

安装后脚本头部的 `@version` 应为 `2.3.2`。

## 验证

- `tsc --noEmit`：0 错误
- Jest：10 个测试套件 / 63 个用例全部通过
- `node build.js`：构建成功，`@version 2.3.2`
- 构建产物：`douyin_ui_customizer.user.js`，178,365 字节
- SHA-256：`3FD5506828760845EBC6DFD55B90C54B7175C314D5455580DAFB72B90DF829E5`
- 界面复核：浅色、深色主题均在模拟抖音全局样式（标题 `!important`、按钮 `!important`、复选框 34px）下完成截图检查

## 相关链接

- [README](https://github.com/sutchan/douyin-ui-customizer#readme)
- [Wiki](https://github.com/sutchan/douyin-ui-customizer/wiki)
- [完整变更记录](https://github.com/sutchan/douyin-ui-customizer/blob/main/CHANGELOG.md)
- [问题反馈](https://github.com/sutchan/douyin-ui-customizer/issues)
