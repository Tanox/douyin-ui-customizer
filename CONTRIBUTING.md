# 贡献指南 · Contributing to Douyin Web UI Customizer

感谢你愿意改进这个项目。无论是修复规则失效、补充页面识别、改进文档，还是提交新功能，都欢迎先开 Issue 讨论，再提交 Pull Request。

## 开始之前

- 请先阅读 [README](./README.md)、[行为准则](./CODE_OF_CONDUCT.md) 和 [安全政策](./SECURITY.md)。
- 小改动（文档、错别字、单条选择器修复）可以直接提 PR。
- 新功能、架构调整、大规模重构请先开 Issue，说明使用场景、页面路径和预期行为，避免重复劳动。
- 不要在 Issue / PR 中粘贴账号凭证、Cookie、私信内容或未打码的个人信息。

## 开发环境

要求：

- Node.js 18 或更高版本
- npm、pnpm 或 bun 任选其一
- Chrome / Edge / Firefox + Tampermonkey（用于手工验证）

```bash
git clone https://github.com/sutchan/douyin-ui-customizer.git
cd douyin-ui-customizer
npm install
npm run build
npm test
npx tsc --noEmit
```

构建产物位于 `build/douyin_ui_customizer.user.js`。本地调试时，在 Tampermonkey 中新建脚本并粘贴构建产物，或使用「从文件安装」。

## 分支与提交

- 从 `main` 拉出功能分支：`feat/…`、`fix/…`、`docs/…`、`refactor/…`。
- 一个 PR 只解决一个主题，避免把无关重构混进功能提交。
- 提交信息使用中文，格式为 `[类型] 描述`，例如：
  - `[feat] 新增搜索结果页元素识别`
  - `[fix] 修复直播广场规则未命中`
  - `[docs] 补充元素拾取器使用说明`
- 提交前请确认 `npm test` 与 `npx tsc --noEmit` 通过。

## 代码规范

- TypeScript 严格模式，禁止新增 `any`；无法避免时请说明原因。
- 单个文件尽量控制在 200 行以内，超出时按职责拆分。
- 新增文件、函数使用中文注释，并在文件头标注版本。
- DOM 选择器优先使用稳定的 `data-e2e`、`aria-label`、语义化结构，避免依赖随机类名。
- 所有新增 UI 文案必须同时提供 `zh-CN` 与 `en-US`。
- 不引入远程脚本、遥测或任何形式的数据上报。
- 不提交 `node_modules`、构建缓存、个人配置或含敏感信息的截图。

## 新增内置规则的约定

1. 先在目标页面确认选择器稳定命中，并记录页面路径。
2. 在 `src/visibility/catalog/` 对应页面文件中添加规则，包含中英文名称、选择器、默认关闭。
3. 规则必须默认关闭，避免升级后误伤用户界面。
4. 如果选择器依赖易变结构，优先改用 `data-e2e` / `aria-label`，或增加多选择器回退。
5. 在 PR 中附上「页面路径 + 命中元素 + 隐藏前后说明」，不需要上传包含个人信息的完整截图。

## Pull Request 检查清单

- [ ] 变更范围与关联 Issue 一致，没有顺手提交无关文件。
- [ ] `npm test` 通过。
- [ ] `npx tsc --noEmit` 通过。
- [ ] 已在至少一个目标页面手工验证。
- [ ] 新增 / 修改的文案同时覆盖中英文。
- [ ] 没有提交凭证、Cookie、个人信息或未打码截图。
- [ ] 如涉及规则变更，已说明对旧配置的兼容性。

## 文档贡献

文档同样重要。你可以补充：

- 页面路径与规则命中示例；
- 常见问题与故障排查；
- 安装、升级、卸载步骤；
- 架构说明与模块边界。

文档使用简体中文为主，必要术语保留英文原名（如 Tampermonkey、CSS selector、SPA）。

## 发布流程（维护者）

1. 按 SemVer 选择升级类型并执行 `npm run release:patch|minor|major`；该命令更新根目录 `VERSION` 并自动同步全部派生文件。
2. 更新 `CHANGELOG.md`，并在 `docs/release-notes-vX.Y.Z.md` 写入发布说明与 SHA-256。
3. 运行 `npm run verify`（版本一致性 + 类型 + 规范 + 测试），再运行 `npm run build`。
4. 提交并推送 `main`，创建 `vX.Y.Z` 标签与 GitHub Release，上传 `build/douyin_ui_customizer.user.js`。
5. 在 Release 说明中附安装链接、变更摘要与校验值。

## 联系方式

- 功能与缺陷：<https://github.com/sutchan/douyin-ui-customizer/issues>
- 安全问题：请使用 GitHub Security Advisories 私下报告，见 [SECURITY.md](./SECURITY.md)。
