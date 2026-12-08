# 抖音 Web UI 定制器 · GitHub SEO / GEO 优化方案与效果评估

> 本文记录 `sutchan/Douyin_tool` → `sutchan/douyin-ui-customizer` 的仓库页面 SEO（搜索引擎优化）与 GEO（生成式引擎优化）改造：改造前的基线、实施内容、可复核的前后对比，以及 7 / 30 / 90 天的效果评估方法。

## 1. 目标与边界

### 目标

1. 让“抖音网页版 UI 定制”“抖音去广告 / 界面净化”“Tampermonkey 抖音脚本”“隐藏抖音直播间礼物”等高意图查询能准确命中仓库。
2. 让 GitHub 页面标题、描述、Topics、README、Wiki、Release 形成一致的关键词语义，而不是重复堆词。
3. 让 AI 搜索与问答引擎能直接读取到项目定义、能力边界、安装方式、许可证和引用格式。
4. 所有改动可验证、可回滚；不以短期刷词或虚假数据换取排名。

### 不承诺

- 不承诺固定排名、固定流量或一定被某家 AI 引擎引用；
- 不通过批量马甲账号、虚假 Star、外链农场等方式操纵排名；
- 不把“隐藏广告”宣传成广告拦截器，也不承诺绕过抖音风控或付费内容。

## 2. 改造前基线（2026-12-07）

| 项目 | 改造前实际状态 | 问题 |
| --- | --- | --- |
| 仓库名 | `Douyin_tool` | 过于泛化，名称检索不含 `ui customizer` 等高意图词 |
| Description | “基于油猴脚本的抖音Web端界面UI定制工具……” | 缺少“全站 / 任意元素 / 可视化拾取 / 按页面”差异点 |
| Topics | 11 个：`browser-extension`、`customization`、`douyin`、`greasemonkey`、`javascript`、`live-streaming`、`tampermonkey`、`ui`、`userscript`、`video`、`web` | 缺少 `douyin-web`、`ui-customizer`、`element-picker`、`spa`、`typescript`、`css` 等 |
| README | 3,860 字符、115 行、10 个 H2、3 组 FAQ，版本写 2.1.0 | 结构偏薄；安装链接指向 `dist/`（实际产物在 `build/`）；许可证写 MIT，与实际 AGPL-3.0 冲突 |
| 仓库链接 | 徽章、Raw 安装、Issues、作者均指向 `SutChan/douyin_tool` | 与实际仓库 `sutchan/Douyin_tool` 不一致，产生死链与错误实体 |
| 许可证 | `LICENSE` 为 AGPL-3.0 全文，GitHub 识别为 AGPL-3.0 | README 写 MIT，用户与 AI 都会读到冲突信息 |
| 社区健康文件 | 无 `CONTRIBUTING.md`、`CODE_OF_CONDUCT.md`、标准 `SECURITY.md` | 缺少贡献入口、行为规范与漏洞报告路径 |
| Wiki | `has_wiki: false` | Wiki 未启用，长尾说明内容无处承载 |
| Releases | 仅 `v2.0.2`、`v1.0.146`，均为自动 “Full Changelog”，链接指向 `sutchan/Douyin_tool` | 发布说明无信息量；无 v2.3.0 |
| 社交预览 | 未确认自定义，大概率为 GitHub 默认卡片 | 社交平台分享无品牌识别 |
| 结构化引用 | 无 `CITATION.cff`、无 `llms.txt`、无 SEO/GEO 说明 | AI 引擎缺少稳定的项目事实源 |
| 名称检索 | GitHub `douyin ui customizer in:name` 返回 0 个结果 | 名称层面存在明确空白 |

### 基线量化

| 指标 | 改造前 |
| --- | --- |
| README 字符数 | 3,860 |
| README 行数 | 115 |
| README H2 / H3 | 10 / 9 |
| FAQ 组数 | 3 |
| README 外链数 | 16 |
| Topics 数 | 11 |
| Wiki 页面数 | 0（未启用） |
| Release 数 | 2（均无实质说明） |
| 社区健康文件 | 0 |
| GitHub 名称检索命中 | 0 |

## 3. 关键词与检索意图矩阵

关键词按“用户意图”分组，而不是按出现次数堆叠。

| 意图 | 中文查询示例 | 英文查询示例 | 主要承载位置 |
| --- | --- | --- | --- |
| 找工具 | 抖音网页版 UI 定制、抖音界面修改脚本 | douyin web ui customizer | 仓库名、Description、README H1、Topics |
| 找净化 | 抖音 去广告、抖音 界面净化、隐藏推荐 | hide douyin ui elements | README 简介、功能表、FAQ |
| 找任意元素 | 抖音 隐藏元素、抖音 元素拾取器 | douyin element picker | README「隐藏任意页面元素」、Wiki User-Guide |
| 找直播能力 | 抖音直播 隐藏礼物、直播弹幕设置 | douyin live gift hider / danmaku | README 直播功能、内置规则说明 |
| 找安装 | 抖音 油猴脚本 安装、Tampermonkey 抖音 | douyin tampermonkey userscript | README 安装、Release、Wiki Installation |
| 找源码 | 抖音 UI 定制 开源、TypeScript 油猴脚本 | douyin userscript source code | README 开发、Topics `typescript`、`spa` |
| 找可信度 | 抖音脚本 安全吗、会不会封号 | douyin userscript safe / privacy | README 权限与隐私、SECURITY、FAQ |
| 找引用 | 抖音 Web UI 定制器 是什么 | what is douyin web ui customizer | `llms.txt`、`CITATION.cff`、Wiki Home |

### 关键词落点原则

- 核心词只出现在：仓库名、Description、README 首段、H1、Topics、Wiki 首页定义句。
- 长尾词放在 FAQ 小标题、示例场景、Release 说明中，保持自然语句。
- 同一概念只保留一个主词（如 `元素拾取器` / `element picker`），避免中英文、近义词重复堆叠。
- 所有能力描述都必须有边界（例如“仅桌面网页版”“不修改 DOM”“不保证绕过风控”），提升 AI 引用时的准确性。

## 4. 已实施的页面改造

### 4.1 仓库身份

| 项目 | 改造后 |
| --- | --- |
| 仓库名 | `douyin-ui-customizer` |
| Description | 抖音 Web 全站 UI 定制油猴脚本：可视化拾取任意页面元素并显示/隐藏，支持按页面规则、视频/直播净化、弹幕样式、主题与配置导入导出。 |
| Homepage | `build/douyin_ui_customizer.user.js` 的 Raw 安装地址 |
| Topics | 20 个，覆盖产品词、技术词、场景词与生态词 |
| 社交预览 | `docs/assets/social-preview.jpg`，1280×640，约 153 KB |

Topics 目标集合：

`douyin`、`douyin-web`、`tampermonkey`、`userscript`、`greasemonkey`、`browser-extension`、`ui-customizer`、`web-customizer`、`element-picker`、`content-filtering`、`live-streaming`、`video`、`css`、`typescript`、`javascript`、`spa`、`vite`、`esbuild`、`privacy`、`open-source`

### 4.2 README

README 已按“定义 → 能力 → 适用页面 → 安装 → 使用 → 示例 → FAQ → 隐私 → 开发 → 贡献 → 许可证 → 引用”重写：

- 首段同时给出中文名、英文名、运行环境、核心差异点；
- 增加「项目速览（供搜索引擎与 AI 引擎引用）」事实表；
- 所有徽章、Raw 安装、Issues、作者链接统一到 `sutchan/douyin-ui-customizer`；
- 安装路径从错误的 `dist/` 改为实际 `build/`；
- 许可证从错误的 MIT 改为 AGPL-3.0；
- FAQ 使用问句式 `###` 小标题，便于富摘要与 AI 抽取；
- 加入权限表、安全边界、开发命令与目录结构。

### 4.3 社区健康文件

- `CONTRIBUTING.md`：开发环境、分支、提交格式、代码规范、内置规则约定、PR 检查清单、发布流程。
- `CODE_OF_CONDUCT.md`：Contributor Covenant 2.1 中文版与执行分级。
- `SECURITY.md`：支持版本、私密报告入口、响应时间、安全边界。
- `LICENSE`：保留 AGPL-3.0 全文，不改为 MIT。

### 4.4 社交预览与 About

- 生成 1280×640 品牌图：深色科技背景、中文标题、英文副标题、元素拾取与隐藏开关示意。
- 用于 GitHub Social Preview 与 README 顶部展示。
- About 区域填写 Description 与 Homepage，确保仓库页 `<meta name="description">`、`og:description` 与页面主标题一致。

### 4.5 Release 与 Wiki

- 新增 `v2.3.0` Release：版本摘要、全站显隐能力、安装方式、验证结果、完整变更链接、SHA-256 校验值。
- 旧 Release 保留历史，但新说明不再引用错误 owner。
- 启用 Wiki，建立 5 个页面：`Home`、`Installation`、`User-Guide`、`FAQ`、`Architecture`，承载长尾说明与截图/示例。

### 4.6 结构化与 AI 可读性

- `llms.txt`：项目定义、规范链接、核心事实、关键页面、引用格式。
- `CITATION.cff`：作者、版本、发布日期、许可证、关键词、仓库地址。
- `docs/seo-geo.md`：本文件，记录目标、改造、对比和评估。
- `scripts/seo-audit.mjs`：自动检查 README 结构、关键文件、仓库元数据与链接一致性。

## 5. 优化前后对比

### 5.1 页面与内容资产

| 维度 | 优化前 | 优化后 | 变化 |
| --- | --- | --- | --- |
| 仓库名关键词 | `Douyin_tool` | `douyin-ui-customizer` | 名称直接覆盖 `douyin + web + ui + customizer` |
| Description | 泛化描述 | 含“全站 / 任意元素 / 可视化拾取 / 按页面 / 视频直播 / 弹幕 / 主题” | 差异点与长尾词完整 |
| Topics | 11 | 20 | +9 个高意图/技术词 |
| README 字符 | 3,860 | 8,347 | +116% |
| README H2 | 10 | 14 | 结构更完整 |
| FAQ 组 | 3 | 8 | 覆盖安装、失效、恢复、隐私、冲突等 |
| 错误 owner 链接 | 多处 | 0 | 消除死链与错误实体 |
| 许可证一致性 | README 写 MIT，实际 AGPL | README / LICENSE / GitHub 均为 AGPL-3.0 | 消除冲突 |
| 安装链接 | `dist/`（404） | `build/`（实际产物） | 可安装 |
| 社区健康文件 | 0 | 3 | 贡献、行为、安全 |
| Wiki | 未启用 | 5 页 | 长尾内容承载 |
| Release | 2 个自动日志 | 新增 v2.3.0 实质说明 | 版本可引用 |
| 社交预览 | 默认 | 自定义 1280×640 | 分享卡片可识别 |
| AI 结构化文件 | 0 | `llms.txt` + `CITATION.cff` | 可被稳定引用 |

### 5.2 预期检索表现

| 查询 | 改造前 | 改造后目标 |
| --- | --- | --- |
| `douyin ui customizer in:name` | 0 结果 | 命中本仓库 |
| `douyin web ui in:name` | 不确定 | 命中本仓库 |
| `抖音 网页版 隐藏元素` | 无明确仓库 | README / Wiki 进入候选 |
| `抖音 直播 隐藏礼物 油猴` | 无明确仓库 | README 直播段 + Wiki 进入候选 |
| `douyin element picker` | 0 结果 | 仓库名以外的 Topics + README 命中 |

> 上表“目标”是改造方向，不是对 GitHub / Google 排名的保证；实际结果按第 6 节方法复核。

## 6. 效果评估与监测

### 6.1 立即验证（改造当天）

运行：

```bash
node scripts/seo-audit.mjs
```

脚本会检查：

1. `README.md` 是否包含必要章节、正确 owner、正确安装路径、AGPL 声明。
2. `CONTRIBUTING.md`、`CODE_OF_CONDUCT.md`、`SECURITY.md`、`LICENSE`、`CITATION.cff`、`llms.txt`、社交预览图是否存在。
3. GitHub API 返回的仓库名、Description、Topics、Wiki 状态、最新 Release 是否符合目标。
4. 是否仍有 `SutChan/douyin_tool`、`dist/douyin_ui_customizer.user.js`、`MIT License` 等错误残留。

人工检查：

- 打开仓库首页，确认 About 右侧 Description、Website、Topics 正常显示；
- 打开 <https://github.com/sutchan/douyin-ui-customizer>，确认页面标题为 `sutchan/douyin-ui-customizer: …`；
- 用 [OpenGraph 预览调试器](https://developers.facebook.com/tools/debug/) 或社交平台分享测试，确认卡片标题、描述、图片正确；
- 打开 Releases，确认 `v2.3.0` 说明完整、安装链接可下载；
- 打开 Wiki，确认 5 个页面可访问且侧边栏顺序正确。

### 6.2 GitHub 站内搜索（每周）

在 GitHub 搜索框执行以下查询并记录结果数与本仓库排名：

```text
douyin ui customizer in:name
douyin web ui in:name
douyin element picker in:name,description,readme
抖音 隐藏元素 in:readme
抖音 直播 礼物 in:readme
topic:douyin-web
topic:ui-customizer
```

记录表：

| 日期 | 查询 | 结果总数 | 本仓库排名 | 备注 |
| --- | --- | --- | --- | --- |
| 2026-12-07 | `douyin ui customizer in:name` | 待测 | 待测 | 改造前为 0 |
| 2026-12-14 | … | … | … | … |

### 6.3 搜索引擎收录（7 / 30 天）

Google / Bing：

```text
site:github.com/sutchan/douyin-ui-customizer
"抖音 Web UI 定制器"
"Douyin Web UI Customizer"
```

检查：

- 首页是否被收录，标题与描述是否取自仓库 Description；
- Wiki 页面是否被单独收录；
- Release 页是否被收录；
- 是否有重复或过时快照（尤其旧 owner `SutChan`）。

### 6.4 AI 引擎引用测试（30 天）

固定 6 个问题，在 ChatGPT、Perplexity、Gemini、豆包等引擎各问一次，记录是否提及本仓库、是否给出来源链接、事实是否准确：

1. 抖音网页版有没有可以自定义界面元素的油猴脚本？
2. 抖音直播间的礼物动画怎么在网页版隐藏？
3. 有没有支持任意页面元素拾取的抖音 UI 定制工具？
4. Douyin Web UI Customizer 是什么？它支持哪些页面？
5. 抖音网页版 UI 定制脚本安全吗，会上传数据吗？
6. 推荐一个开源的抖音网页版界面净化工具，并给出 GitHub 地址。

评分：

| 维度 | 0 分 | 1 分 | 2 分 |
| --- | --- | --- | --- |
| 提及 | 未提及 | 提及同类工具 | 明确提及本项目 |
| 来源 | 无链接 | 给 GitHub 首页 | 给出仓库 / Wiki / Release 深链 |
| 准确性 | 事实错误 | 部分正确 | 版本、许可证、能力边界均正确 |

目标：30 天内 6 个问题中至少 3 个获得“提及 + 正确来源”。

### 6.5 流量与转化（30 / 90 天）

在 GitHub Insights → Traffic 记录：

- Views / Unique visitors；
- Clones；
- Referring sites；
- Popular content（README、Wiki、Release）；
- Stars / Forks / Watchers 增量。

基线（2026-12-07）：4 Stars、0 Forks、1 Open Issue。

建议目标（非承诺）：

| 周期 | 指标 | 目标 |
| --- | --- | --- |
| 7 天 | 技术审计 | 全部通过；无错误 owner / 死链 |
| 30 天 | GitHub 名称检索 | `douyin ui customizer in:name` 命中本仓库 |
| 30 天 | AI 引用 | 6 个问题中 ≥3 个正确提及 |
| 30 天 | 流量 | Views 较基线 +50%，Clones +30% |
| 90 天 | 长尾 | 至少 2 个 Wiki 页面被搜索引擎收录 |

## 7. 风险与维护

- **改名风险**：旧链接会 301 到新仓库，但外部收录与 Raw 链接可能短暂失效。保留旧 Release 作为历史，README 只使用新地址。
- **抖音改版**：`data-e2e` 变化会导致规则失效，需在 Release 中说明并持续更新内置规则。
- **关键词过度**：Topics 与 README 不重复堆叠同一词；以意图覆盖为准，避免被判定为 spam。
- **AI 误读**：`llms.txt` 与 README 事实表保持同步；每次发版更新版本、日期、许可证与安装链接。
- **社交预览缓存**：更换图片后，社交平台可能缓存旧图；用各平台调试器重新抓取。

## 8. 变更记录

| 日期 | 变更 |
| --- | --- |
| 2026-12-07 | 建立基线；重写 README；新增社区健康文件、`llms.txt`、`CITATION.cff`、社交预览图、SEO 审计脚本；准备仓库改名、Topics、Wiki、Release |
| 2026-12-08 | 完成仓库改名、20 个 Topics、Homepage、社交预览上传、Wiki（5 页 + 侧边栏/页脚）、v2.3.0 Release（含 `.user.js` 附件）；main 推送至 `493501f` |

## 9. 改造后验收结果（2026-12-08）

### 9.1 仓库端实测

| 项目 | 验收值 | 状态 |
| --- | --- | --- |
| 仓库名 | `sutchan/douyin-ui-customizer` | 通过（旧链接 301） |
| Description | 83 字符，含“全站 / 拾取 / 显示隐藏 / 按页面 / 视频直播 / 弹幕 / 主题” | 通过 |
| Topics | 20 个（含 `douyin-web`、`ui-customizer`、`element-picker`、`typescript`、`spa`、`vite`、`esbuild`、`privacy`、`open-source`） | 通过 |
| Homepage | `https://raw.githubusercontent.com/sutchan/douyin-ui-customizer/main/build/douyin_ui_customizer.user.js` | 通过 |
| Wiki | `has_wiki=true`；Home / Installation / User-Guide / FAQ / Architecture 全部可访问，另有 `_Sidebar`、`_Footer` | 通过 |
| 社交预览 | GitHub 已返回 `repository-images.githubusercontent.com/...` 自定义图，1280×640 | 通过 |
| Release | `v2.3.0`，说明 1,671 字符，附件 `douyin_ui_customizer.user.js`（167,947 字节） | 通过 |
| 许可证 | GitHub 识别 AGPL-3.0，README / `package.json` / `LICENSE` 一致 | 通过 |
| 安装链接 | Raw 返回 200，文件头 `@version 2.3.0` | 通过 |

### 9.2 内容与结构实测

| 指标 | 改造前 | 改造后 |
| --- | --- | --- |
| README 字符 | 3,860 | 8,347（+116%） |
| README 行数 | 115 | 283 |
| README H2 / H3 | 10 / 9 | 14 / 16 |
| FAQ 组 | 3 | 8 |
| README 外链 | 16 | 30 |
| 社区健康文件 | 0 | 3 |
| 结构化文件 | 0 | `llms.txt`、`CITATION.cff`、`docs/seo-geo.md`、`scripts/seo-audit.mjs` |
| 构建产物 | `@version 2.1.0`，`dist/` 链接 404 | `@version 2.3.0`，167,947 字节，SHA-256 `6361FF93…F47D7C` |

### 9.3 本地质量门禁

```text
node scripts/version.js check   → 版本一致性通过（v2.3.0）
node build.js                   → 构建成功，@version 2.3.0
bun test（jsdom 预加载）         → 7 个套件 / 47 用例全部通过
GITHUB_TOKEN=... node scripts/seo-audit.mjs → 45 项 PASS / 0 WARN / 0 FAIL
```

> 说明：`seo-audit.mjs` 会读取可选的 `GITHUB_TOKEN` 环境变量，认证后不受 GitHub 公共 API 60 次/小时限制；未设置令牌时仍可运行，但可能因限流返回 403。社交预览已通过 `og:image` 返回 `repository-images.githubusercontent.com` 自定义图二次确认。

### 9.4 仍待观察

- **语言统计**：GitHub 需重新索引后才会应用 `.gitattributes` 中的 `linguist-generated` / `linguist-vendored`；当前页面仍显示 JavaScript 占比较高，索引完成后应以 TypeScript 为主。
- **搜索引擎收录**：按第 6 节 7 / 30 天节奏记录 `site:github.com/sutchan/douyin-ui-customizer` 与品牌词收录。
- **社交平台缓存**：如分享卡片仍显示旧图，用各平台调试器重新抓取。

### 9.5 后续版本同步（v2.3.5，2026-12-08）

SEO 基线（9.1–9.3）记录的是 v2.3.0 时点。此后仓库连续发布 v2.3.1–v2.3.4，代码继续推进到 v2.3.5，页面事实同步如下：

| 项目 | v2.3.5 当前值 |
| --- | --- |
| 代码版本 | `2.3.5`（`VERSION`、`package.json`、`src/version.ts` 一致） |
| 构建产物 | 185,319 字节，`@version 2.3.5` |
| 构建产物 SHA-256 | `103021C1C7B21C39DEA39198FE24468FFE47ECC6A4DE8905A07DC296B75522D1` |
| 最新 Release | `v2.3.4`（说明 1,545 字符，附件 183,011 字节）；v2.3.5 构建已完成，等待发布 |
| README | 8,825 字符 / 14 H2 / 16 H3 / 8 组 FAQ |
| 内置规则 | 63 条，新增 `live.giftBar` 底部礼物栏规则 |
| 交互更新 | 悬浮按钮支持鼠标与触屏拖动、视口限制与位置记忆 |
| 安装链接 | 本地构建 `@version 2.3.5`；远端 Raw 在推送后生效 |
| 测试 | 12 个 Jest 套件 / 72 个用例通过 |
| SEO 自检 | 44 PASS / 1 WARN / 0 FAIL（WARN 为 v2.3.5 Release 尚未发布） |

新增能力已在 README、Wiki（Home、User-Guide、FAQ）、`llms.txt`、`CHANGELOG.md` 与 `docs/release-notes-v2.3.5.md` 中同步；`CITATION.cff`、`package.json`、`src/version.ts` 均由 `VERSION` 派生为 2.3.5。

