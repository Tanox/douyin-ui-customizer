# 抖音 UI 定制器 · 代码审查报告

> 审查日期：2026-12-06
> 归档说明：本报告针对 v2.3.0 时点，后续 v2.3.1–v2.3.4 已修复部分问题并新增功能；当前版本与文档入口以 `README.md`、`CHANGELOG.md` 为准。
> 审查范围：`src/` 全部 TypeScript 源码、`build.js`、构建配置与 `.npmrc`
> 基线：工作区 v2.3.0（含未提交改动），重构后复核
> 验证方式：`tsc --noEmit`、45 项 jest 用例（bun + jsdom 环境执行）、bundle 打包

---

## 1. 结论摘要

| 级别 | 数量 | 说明 |
| :--- | :--- | :--- |
| 🔴 高 | 3 | 自定义脚本执行链、本机构建链路、脚本重复注入 |
| 🟠 中 | 7 | 迁移语义、配置双份字段、NaN 校验、保存原子性、刷新性能、确认策略、i18n 缺口 |
| 🟡 低 | 8 | 构建元数据、版本脚本、空实现、单选页面、去重键、遗留模块、文档工具链 |

整体评价：模块边界清晰，显隐引擎“单一 `<style>` 注入 + 规则可回滚”的设计是正确的；选择器黑名单、原型污染防护、`textContent` 注入 CSS 等安全基线到位。主要风险集中在**自定义脚本功能**与**本机构建链路**，其余以一致性和性能问题为主。

---

## 2. 本次重构说明

按项目“单文件不超过 200 行、单一职责”的规范继续拆分，并收敛重复逻辑，**对外导出契约保持不变**：

| 模块 | 重构前 | 重构后 |
| :--- | :--- | :--- |
| i18n | `i18n/index.ts` 289 行 | `index.ts` + `types.ts` + `locales/{zh-CN,en-US,index}.ts` |
| 显隐存储 | `visibility/store.ts` 227 行 | `store/{normalize,persistence,resolve,transfer}.ts` + 门面 `index.ts` |
| 内置规则库 | `catalog/site.ts` 248 行 | `catalog/site/{global,pages}.ts` + 聚合 `index.ts` |

同步完成的去重与类型收敛：

1. **配置校验单一来源**：删除 `settingsSaver.basicValidateConfig` 的重复实现，统一使用 `configCore.validateConfig`，并补齐音量、控制栏透明度校验（保留 `basicValidateConfig` 别名以兼容旧调用）。
2. **应用管线单一来源**：`main.applySettings` 改为委托 `UIManager.applyAllCustomizations`，删除重复的视频/直播/自定义资源应用顺序。
3. **删除强制类型转换**：新增 `ui/types.ts`（`CustomizationHost` / `PanelHost` / `SettingsHost`），移除 4 处 `as unknown as UIManager`，子模块不再反向依赖具体类。
4. **危险脚本判断统一**：`settingsSaver` 与 `customAsset` 共用 `isDangerousScript`，避免两套黑名单漂移。
5. **修复类型导出缺陷**：`utils/storage.ts` 的 `StorageBackend` 由值导出改为 `export type`，修复 Babel/tsc 打包时接口被当作运行时值导入导致的 `export 'StorageBackend' not found` 崩溃。

验证结果：

- `tsc --noEmit`：**0 错误**
- 测试：**45 通过 / 0 失败**（6 个测试文件，含显隐引擎集成测试）
- 打包：**60 个模块**成功生成 IIFE 产物
- 行数检查：`src/` 下**已无超过 200 行的文件**

---

## 3. 高优先级问题

### 🔴 H1 自定义脚本执行链缺少来源约束

**位置**：`src/ui_manager/customAsset.ts:37-64`、`src/ui_manager/settingsSaver.ts:96-101`

`applyCustomScripts` 把用户输入按行注入 `<script>`：

- `http(s)://` 开头直接作为 `el.src` 加载，**没有域名白名单**，可引入任意第三方脚本；
- 其余内容作为内联 `textContent` 执行，运行在**页面上下文**，可读取页面数据、以用户身份发起请求；
- 黑名单 `/eval\(|Function\(|innerHTML|document\.write|execScript/` 只能拦住最朴素的写法，`window['ev'+'al']`、`setTimeout("...")`、动态 `import()` 均可绕过；
- 保存时只有命中黑名单才弹确认，未命中则直接放行。

**影响**：该功能本质是“任意代码执行”入口，风险由用户输入决定；一旦配置被导入恶意 JSON（`importConfig` 不校验脚本字段），会在下次应用时自动执行。

**建议**（按成本从低到高）：
1. 默认关闭并在首次启用时给出不可跳过的风险说明；
2. 远程脚本改为精确域名白名单（`new URL(src).hostname` 全等，禁止子串匹配），仅允许 `https`；
3. 内联脚本改为声明式配置（如仅允许预置片段 ID），彻底移除自由文本执行；
4. 若保留自由文本，至少在导入配置时对 `customScripts` 做同等校验并要求二次确认。

### 🔴 H2 `.npmrc` 导致 npm 10+ 全部命令不可用

**位置**：`.npmrc:3-4`

```ini
global=true
prefix=C:\Users\Admin\AppData\Roaming\npm\node_modules
```

npm 10 起禁止项目级 `.npmrc` 设置 `prefix`，任何 `npm` 命令都会直接报错：

```
npm error config prefix cannot be changed from project config: .npmrc
```

实际后果：`npm install`、`npm run build`、`npx tsc` 全部不可用；`build.js` 在 esbuild 缺失时的 `npx tsc` 回退路径（`build.js:108-120`）也随之失效，本机构建链路断裂。

**建议**：删除项目级 `prefix`（改到用户级 `~/.npmrc` 或环境变量），保留 `global=true` 与 `no-package-lock` 前先确认其真实意图；补充一个不依赖 npm 的轻量门禁脚本（如 `bun build` + `bun test`）作为本机验证入口。

### 🔴 H3 自定义脚本重复注入、重复执行

**位置**：`src/ui_manager/customAsset.ts:45-58`

每次保存或应用设置都会新建 `<script data-douyin-custom="true">` 追加到 `head`，但代码中**没有任何清理逻辑**（全仓库仅写入该标记，未查询删除）。重复保存 N 次即执行 N 份脚本，事件监听、定时器、网络请求随之累积，且旧脚本无法撤销。

**建议**：注入前先 `document.querySelectorAll('script[data-douyin-custom]').forEach(el => el.remove())`；或将脚本收敛为“每行一个固定 ID 的槽位”，同 ID 覆盖而非追加。

---

## 4. 中优先级问题

### 🟠 M1 旧版全局开关迁移后语义漂移

**位置**：`src/visibility/store/normalize.ts`（`legacyRuleOverrides`）、`src/visibility/catalog/video.ts:68`、`src/ui_manager/panel/videoTab.ts:26`

旧版 `videoUI.showLikeButton === false` 被迁移为 `video.like` 规则，而该规则 `pages: ['video', 'note']`。也就是说：

- v2.2 的“隐藏点赞按钮”在首页/推荐流也生效；
- v2.3 迁移后**只在视频/图文详情页生效**，首页点赞按钮重新出现。

“视频”标签页里的 8 个“显示 XX 按钮”开关同样只作用于详情页，但文案没有说明作用范围，用户会认为是全站开关。

**建议**：迁移时按旧语义把规则 pages 设为 `['*']`，或在视频标签页显式标注“仅详情页”，并补一条迁移说明。

### 🟠 M2 自定义脚本存在两份字段

**位置**：`src/configDefaults.ts:44`（`customScripts: ''`）、`src/configDefaults.ts:109`（`advanced.customScripts: []`）、`src/ui_manager/settingsSaver.ts:71`

- 执行读扁平字段 `config.customScripts`（字符串）；
- 保存同时写 `config.advanced.customScripts`（按行拆成数组）；
- `importConfig` 只做深度合并，不会把导入的 `advanced.customScripts` 回填到扁平字段；
- 导出配置同时包含两份，容易彼此矛盾。

**建议**：确定单一权威字段（建议 `advanced.customScripts: string[]`），另一份仅做兼容读取并在迁移后删除。

### 🟠 M3 数字输入未校验 NaN

**位置**：`src/ui_manager/settingsSaver.ts:80-86`

`parseInt('', 10)` 得到 `NaN`，随后：

- `validateConfig` 的区间判断（`NaN < 12` 为 `false`）无法拦截；
- `JSON.stringify` 把 `NaN` 序列化为 `null`，下次加载得到 `null`，弹幕字号/音量进入非法状态。

**建议**：解析后统一 `Number.isFinite` 校验，非法值回退默认并在面板提示；`validateConfig` 增加 `Number.isFinite` 前置判断。

### 🟠 M4 保存流程非原子

**位置**：`src/ui_manager/settingsSaver.ts:122-123`、`src/visibility/engine.ts:187-189`

`saveSettings` 先 `setConfig(config)`，再 `setBuiltinEnabled(overrides)`；后者内部 `saveVisibility → setConfig`，产生：

- 两次 `localStorage` 写入；
- 两套 `config.set` / `config.saved` 事件；
- 若第二步失败，配置与规则开关处于半写状态。

**建议**：先合并出完整配置（含 `visibility.builtin`），一次性 `setConfig` 落库，再触发一次刷新。

### 🟠 M5 每次刷新做全量 DOM 扫描

**位置**：`src/visibility/engine.ts:63-71`、`src/visibility/store/resolve.ts:10-45`

`resolveRules` 对**每条规则**执行：

1. `validateSelector` → `document.querySelectorAll(selector)`；
2. `countMatches` → 再一次 `querySelectorAll`。

内置规则约 60 条，单次刷新即 120+ 次全文档查询；SPA 每次路由切换都会触发。同时 `refresh` 用 `JSON.stringify(settings)` 生成签名，规则多时也有序列化开销。

**建议**：
- 把“合法性校验”与“命中统计”拆开：校验只在规则变更时做，命中统计仅在面板可见/按需刷新时做；
- 或缓存每条规则的编译结果与上次命中数，路由切换只重算页面匹配；
- 签名改为“规则版本号 + page”，规则写入时自增版本即可。

### 🟠 M6 保存确认与执行策略互相矛盾

**位置**：`src/ui_manager/settingsSaver.ts:96-101`、`src/ui_manager/customAsset.ts:48`

保存时检测到危险片段会弹“是否继续保存”，用户点“继续”后，`applyCustomScripts` 仍然会**静默跳过**该行（只写日志）。用户看到“设置已保存”，但脚本并未执行，属于不可诊断的状态。

**建议**：二者取其一——要么保存阶段直接拒绝并说明原因，要么执行阶段尊重用户确认（但这会进一步放大 H1 风险，建议选择前者）。

### 🟠 M7 拾取器与部分提示未接入 i18n

**位置**：`src/visibility/picker.ts:37-38`

拾取器浮层文案硬编码中文（“点击任意元素创建规则”“Alt 选父级 · Esc 取消”），英文界面下中英混排；`ruleList` 的删除确认也直接拼接中文标点。

**建议**：把拾取器文案抽到 `i18n` 字典（`settings.picker.*`），浮层渲染时按 `getLocale()` 取值。

---

## 5. 低优先级问题

| 编号 | 位置 | 问题 | 建议 |
| :--- | :--- | :--- | :--- |
| L1 | `build.js:72-81` | 声明 6 个 `GM_*` 权限但代码全部使用 `localStorage`，违反规范“仅声明必要权限”；缺 `@noframes`，iframe 内会再注入一份 UI；`@updateURL` / `@downloadURL` 为空，“自动更新”实际不生效 | 删除未用 grant，补 `@noframes`，填写真实更新地址或移除相关宣传 |
| L2 | `build.js:130-165` | 非 `--increment` 时打印 bump 后的版本，实际仍按 `package.json` 构建；脚本清理 `dist/` 但产物写 `build/` | 统一输出目录；非增量模式不要打印误导性的新版本号 |
| L3 | `src/ui_manager.ts:131-134` | `applyLayout()` 为空实现（仅日志），但视频/直播仍暴露 `layout` 配置 | 实现或移除该配置项，避免“设置了但无效果” |
| L4 | `src/ui_manager/panel/ruleEditor.ts:137,168` | 页面下拉单选，保存时 `pages: [page.select.value]`，会把多页面规则裁剪成第一页 | 改为多选，或明确限制规则只能单页面 |
| L5 | `src/visibility/store/transfer.ts:57` | 导入去重键 `selector|action|pages` 不含 `hideMode` / `display`，同选择器不同隐藏方式会被判重跳过 | 去重键补上 `hideMode` 与 `display` |
| L6 | `src/index.ts`、`src/utils/index.ts` | `styleGenerator` / `performanceMonitor` / `buttonDetector` / 旧 `controllers` 仅由聚合入口导出，主流程未使用，仍计入 150KB 包体；README 宣称“性能监控”但未接入 | 清理死导出或明确标记为公共 API，README 与实际能力对齐 |
| L7 | `src/utils/pageObserver.ts:20` | `observePageChanges(_uiManager?: UIManager)` 保留无用参数并耦合具体类 | 去掉参数或改为 `unknown` |
| L8 | `openspec/project.md:8.1`、`package.json`、`.gitattributes` | 规范要求 `npm run lint`，但无 lint 脚本、无 eslint 配置；规范写“行尾 CRLF”，`.gitattributes` 却强制 `eol=lf`，两者冲突 | 补 eslint 配置与脚本，或修订规范；统一行尾约定 |

---

## 6. 修复优先级建议

1. **先修 H2**：`.npmrc` 不修，本机无法安装依赖、无法构建，后续所有验证都只能依赖外部工具链。
2. **再定 H1 的产品策略**：如果自定义脚本不是核心卖点，建议直接下线自由文本执行，改为预置脚本开关；这是收益最高、成本最低的风险消除方式。
3. **H3 + M4 + M6** 一起做：统一“脚本注入/配置落库”的幂等与原子性，避免重复执行和半写状态。
4. **M1 + M2 + M3** 属于数据正确性，建议在下一次发版前完成，尤其是迁移语义（用户会直接感知“开关失效”）。
5. **M5** 在规则数量继续增长前处理，否则低端设备上路由切换会明显卡顿。

---

## 7. 安全基线（已达标，建议保持）

- 选择器注入前校验 `{};`、长度、过宽选择器与自有 UI 保护（`selector.ts`）；
- 自定义 CSS 使用 `textContent` 写入，不经过 `innerHTML`；
- `safeJsonParse` 剔除 `__proto__` / `constructor` / `prototype`，防原型污染；
- 显隐效果集中单一 `<style>`，删除规则即恢复，不改动页面 DOM；
- 配置读取深拷贝，避免默认配置被表单共享改写。

> 说明：本报告只做静态审查与自动化验证，未在真实抖音页面做交互回归；H1 / M1 的行为结论基于代码路径推断，建议上线前在首页、视频详情页、直播间各做一次手动验证。
