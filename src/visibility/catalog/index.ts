// src/visibility/catalog/index.ts v2.3.2
// 内置规则聚合：合并各页面规则，提供按 id 查询与分组标签。

import type { BuiltinGroup, BuiltinRule } from '../types';
import { FEED_RULES } from './feed';
import { VIDEO_RULES } from './video';
import { LIVE_RULES } from './live';
import { SITE_RULES } from './site';

export const BUILTIN_RULES: BuiltinRule[] = [
  ...SITE_RULES,
  ...FEED_RULES,
  ...VIDEO_RULES,
  ...LIVE_RULES,
];

const RULE_MAP = new Map<string, BuiltinRule>(BUILTIN_RULES.map(rule => [rule.id, rule]));

export function getBuiltinRule(id: string): BuiltinRule | undefined {
  return RULE_MAP.get(id);
}

export const GROUP_LABELS: Record<BuiltinGroup | 'custom', { zh: string; en: string }> = {
  custom: { zh: '自定义规则', en: 'Custom rules' },
  site: { zh: '全站 / 通用', en: 'Global' },
  feed: { zh: '首页 / 推荐', en: 'Home feed' },
  video: { zh: '视频详情页', en: 'Video detail' },
  note: { zh: '图文详情页', en: 'Note detail' },
  live: { zh: '直播间', en: 'Live room' },
  user: { zh: '个人主页', en: 'Profile' },
  search: { zh: '搜索页', en: 'Search' },
  message: { zh: '消息页', en: 'Messages' },
  music: { zh: '音乐页', en: 'Music' },
  topic: { zh: '话题页', en: 'Topic' },
  mall: { zh: '商城', en: 'Mall' },
  creator: { zh: '创作者中心', en: 'Creator' },
};

export function groupLabel(group: BuiltinGroup | 'custom', locale: string): string {
  const label = GROUP_LABELS[group] ?? GROUP_LABELS.site;
  return locale.startsWith('en') ? label.en : label.zh;
}
