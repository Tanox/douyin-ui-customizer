// src/visibility/types.ts v2.3.3
// 全站元素显隐系统的公共类型：页面类型、规则模型、配置结构与统计结果。

/** 抖音 Web 端页面类型（覆盖 www.douyin.com 主要路由） */
export type PageType =
  | 'feed'
  | 'video'
  | 'note'
  | 'live'
  | 'liveList'
  | 'user'
  | 'search'
  | 'message'
  | 'collection'
  | 'music'
  | 'topic'
  | 'mall'
  | 'creator'
  | 'following'
  | 'other';

/** 规则作用页面：'*' 表示全站 */
export type PageScope = PageType | '*';

/** 规则动作：隐藏元素 / 强制显示元素 */
export type RuleAction = 'hide' | 'show';

/** 隐藏方式：移除布局（display:none）/ 仅视觉隐藏（visibility:hidden） */
export type HideMode = 'remove' | 'invisible';

export type RuleSource = 'builtin' | 'custom';

/** 内置规则（来自 catalog，不可编辑选择器，仅可开关） */
export interface BuiltinRule {
  id: string;
  label: string;
  labelEn: string;
  group: BuiltinGroup;
  selector: string;
  pages: PageScope[];
  action: RuleAction;
  defaultEnabled?: boolean;
  hideMode?: HideMode;
  display?: string;
  description?: string;
  descriptionEn?: string;
}

export type BuiltinGroup =
  | 'site'
  | 'feed'
  | 'video'
  | 'note'
  | 'live'
  | 'user'
  | 'search'
  | 'message'
  | 'music'
  | 'topic'
  | 'mall'
  | 'creator';

/** 用户自定义规则（可选择器、页面、动作） */
export interface CustomRule {
  id: string;
  label: string;
  selector: string;
  pages: PageScope[];
  action: RuleAction;
  enabled: boolean;
  hideMode?: HideMode;
  display?: string;
  createdAt: number;
}

/** 配置中持久化的显隐设置 */
export interface VisibilitySettings {
  /** 内置规则开关覆盖：id -> enabled（未出现则使用 defaultEnabled） */
  builtin: Record<string, boolean>;
  /** 用户自定义规则 */
  custom: CustomRule[];
  /** 旧版布尔开关是否已迁移 */
  legacyMigrated?: boolean;
}

/** 解析后的规则（含当前页面命中统计），供面板与调试使用 */
export interface ResolvedRule {
  id: string;
  label: string;
  labelEn?: string;
  selector: string;
  pages: PageScope[];
  action: RuleAction;
  hideMode: HideMode;
  display: string;
  enabled: boolean;
  source: RuleSource;
  group: BuiltinGroup | 'custom';
  valid: boolean;
  matched: number;
}

/** 一次刷新后的快照 */
export interface VisibilitySnapshot {
  page: PageType;
  path: string;
  rules: ResolvedRule[];
  activeCount: number;
  totalCount: number;
  cssLength: number;
  updatedAt: number;
}
