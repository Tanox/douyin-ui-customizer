# 架构说明

## 设计目标

1. **全站通用**：不为每个页面写一套控制器，而是统一识别路由 + 统一规则模型。
2. **可恢复**：只注入 CSS，不改页面 DOM；删除规则立即恢复。
3. **可扩展**：内置规则与自定义规则共用同一解析、校验和注入管线。
4. **可测试**：页面识别、选择器、规则解析、CSS 生成都能脱离浏览器单测。
5. **单文件可读性**：单文件尽量 < 200 行，复杂模块按职责拆分。

## 运行链路

```text
页面加载
  └─ main.ts 单例初始化
      ├─ VisibilityEngine.start()
      │   ├─ ensureVisibilityMigration()  旧布尔开关 -> 内置规则
      │   ├─ ensureStyle()                创建/复用 <style id="douyin-visibility-rules">
      │   ├─ refresh(true)                识别页面 -> 解析规则 -> 生成 CSS -> 注入
      │   └─ watchRoute()                 监听 SPA 路由变化，自动 refresh
      └─ UIManager 创建设置面板
          └─ 页面元素 Tab -> VisibilityEngine 增删改查
```

## 模块边界

```text
src/visibility/
├── types.ts         页面、规则、快照类型
├── pages.ts         路由识别、页面 class 同步、SPA 监听
├── selector.ts      选择器校验、命中统计、高亮
├── selectorGenerate.ts  从元素反推稳定选择器、元素描述
├── css.ts           规则 -> CSS、转义、统计
├── engine.ts        样式注入、刷新调度、规则 CRUD、快照
├── styleTag.ts      唯一的 <style> 标签与变更事件广播
├── picker.ts        页面元素拾取器（高亮、点击、Alt 父级、Esc 取消）
├── pickerDom.ts     拾取器骨架与脚本自身 UI 忽略判断
├── catalog/         内置规则库（按站点/页面拆分）
│   ├── index.ts
│   ├── feed.ts
│   ├── video.ts
│   ├── live.ts
│   └── site/        全站与跨页面规则
└── store/           规则整形、持久化、解析、导入导出
    ├── normalize.ts
    ├── persistence.ts
    ├── resolve.ts
    ├── transfer.ts
    └── index.ts
```

主题、面板与工具模块同样按职责拆分：`styles/themeCatalog.ts`（主题注册表）、`styles/themeOperations.ts`（CSS 生成与变量白名单）、`ui_manager/styles/{panelCss,pickerCss}.ts`（样式分片）、`utils/sanitize.ts`（不可信输入清洗）、`utils/performanceSampling.ts`（FPS / 内存采样）。所有源文件均保持在 200 行以内，由 `npm run lint` 兜底。

## 数据模型

### 页面类型

`PageType` 覆盖：

`feed`、`video`、`note`、`live`、`liveList`、`user`、`search`、`message`、`collection`、`music`、`topic`、`mall`、`creator`、`following`、`other`。

`PageScope = PageType | '*'`，其中 `*` 表示全站。

### 规则

内置规则 `BuiltinRule`：

- `id`、中英文名称、分组、选择器；
- `pages`：生效页面；
- `action`：`hide` / `show`；
- `defaultEnabled`：默认关闭；
- `hideMode`：`remove`（`display:none`）/ `invisible`（`visibility:hidden`）；
- `display`：强制显示时的 display 值。

自定义规则 `CustomRule` 在内置规则基础上增加：

- `enabled`：用户开关；
- `createdAt`：创建时间；
- 可选择器、页面、动作、隐藏方式。

持久化结构 `VisibilitySettings`：

```ts
{
  builtin: Record<string, boolean>; // 内置规则覆盖，未出现则用 defaultEnabled
  custom: CustomRule[];
  legacyMigrated?: boolean;
}
```

### 解析结果

`ResolvedRule` = 规则 + `enabled` + `valid` + `matched`（当前页面命中数）+ `source` + `group`。

`VisibilitySnapshot` 记录当前页面、路径、规则列表、启用数量、CSS 长度、更新时间，供面板与自检使用。

## CSS 生成

`css.ts` 接收解析后的规则：

1. 过滤 `enabled && valid` 且当前页面在 `pages` 内的规则；
2. 按 `action` 生成：
   - `hide` + `remove`：`selector { display: none !important; }`
   - `hide` + `invisible`：`selector { visibility: hidden !important; }`
   - `show`：`selector { display: <display> !important; }`
3. 对选择器做转义与校验，避免生成非法 CSS；
4. 合并为一段 CSS，写入唯一 `<style id="douyin-visibility-rules">`。

CSS 注入而不是 DOM 删除，带来三个好处：

- 页面自己的脚本仍能找到元素，减少页面逻辑异常；
- 规则变更只需重写样式；
- 清空样式即可完全恢复。

## SPA 路由

抖音是典型 SPA。`pages.ts` 通过：

- `detectPage(pathname)` 识别页面；
- `syncPageClass()` 同步 `dy-page-*` class 与 `data-dy-page`；
- `watchRoute(callback)` 监听 `popstate`、`pushState`、`replaceState` 与 URL 变化。

路由变化后 `engine.refresh()` 重新计算当前页面规则和命中数，不需要刷新页面。

## 选择器策略

`selector.ts` 的职责：

- 校验选择器语法与稳定性；
- 从点击元素反推最短可用选择器；
- 查询命中元素并高亮；
- 对动态 class 做降级（优先 `data-e2e`、`aria-label`、`id`、稳定属性）。

拾取器优先级建议：

1. `data-e2e`
2. `aria-label`
3. 稳定 `id`
4. 语义化标签 + 稳定属性
5. 短 class 组合
6. 层级路径（最后手段）

## 旧配置迁移

旧版有 `hideTopBar`、`hideSidebar`、`hideLiveGift` 等布尔开关。v2.3.0 起在首次启动时将其映射为内置规则开关，并写入 `legacyMigrated: true`，避免重复迁移；当前版本为 2.3.5。

## 构建与测试

- 构建：`node build.js`，esbuild 打包为单文件 userscript，头部注入元数据。
- 类型检查：`npx tsc --noEmit`。
- 单测：Jest + jsdom，覆盖页面识别、选择器、规则解析、CSS 生成、存储迁移、面板控制器。
- 产物：`build/douyin_ui_customizer.user.js`。

## 扩展点

### 新增页面

1. 在 `types.ts` 增加 `PageType`；
2. 在 `pages.ts` 增加路由与标签；
3. 在 `catalog/` 增加该页面规则（可选）；
4. 在面板筛选中自动出现；
5. 补一条页面识别单测。

### 新增内置规则

1. 在对应 catalog 文件添加 `BuiltinRule`；
2. 默认关闭；
3. 提供中英文名称与描述；
4. 用目标页面验证命中数；
5. 补测试或至少提供手工验证记录。

### 新增设置项

1. 在 `types` 增加配置字段；
2. 在 `configDefaults` 增加默认值；
3. 在 `settingsSaver` / `configCore` 增加校验；
4. 在面板增加控件与中英文文案；
5. 补迁移与测试。

## 安全设计

- 不加载远程代码；
- 自定义 CSS 使用 `textContent` 注入，避免 `innerHTML`；
- 自定义脚本保存/执行前做危险片段检查；
- 配置只存本地，不收集账号信息；
- 样式注入使用固定 ID，重复启动时复用而非叠加。
