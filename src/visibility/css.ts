// src/visibility/css.ts v2.3.2
// 规则 -> CSS 文本：只生成当前页面生效的规则，隐藏规则在前、显示规则在后便于覆盖。

import type { PageType, ResolvedRule } from './types';
import { matchPage } from './pages';

export const ALLOWED_DISPLAY = [
  'revert',
  'block',
  'flex',
  'inline',
  'inline-block',
  'inline-flex',
  'grid',
  'contents',
] as const;

export type DisplayValue = (typeof ALLOWED_DISPLAY)[number];

export function normalizeDisplay(value: string | undefined): DisplayValue {
  return (ALLOWED_DISPLAY as readonly string[]).includes(value || '')
    ? (value as DisplayValue)
    : 'revert';
}

/** 单条规则生成 CSS 块；未启用、选择器非法或页面不匹配时返回 null */
export function buildRuleBlock(rule: ResolvedRule): string | null {
  if (!rule.enabled || !rule.valid || !rule.selector) return null;

  if (rule.action === 'hide') {
    if (rule.hideMode === 'invisible') {
      return `${rule.selector}{visibility:hidden!important;pointer-events:none!important;}`;
    }
    return `${rule.selector}{display:none!important;}`;
  }

  const display = normalizeDisplay(rule.display);
  return (
    `${rule.selector}{display:${display}!important;visibility:visible!important;` +
    'opacity:1!important;pointer-events:auto!important;}'
  );
}

/** 生成当前页面完整 CSS（按 hide/show 分组，去重后输出） */
export function buildVisibilityCss(rules: ResolvedRule[], page: PageType): string {
  const seen = new Set<string>();
  const blocks: string[] = [];
  const ordered = [
    ...rules.filter(rule => rule.action === 'hide'),
    ...rules.filter(rule => rule.action === 'show'),
  ];

  for (const rule of ordered) {
    if (!matchPage(rule.pages, page)) continue;
    const key = `${rule.action}|${rule.hideMode}|${rule.display}|${rule.selector}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const block = buildRuleBlock(rule);
    if (block) blocks.push(block);
  }

  if (blocks.length === 0) return '';
  return `/* 抖音界面定制 · 页面 ${page} · ${blocks.length} 条规则 */\n${blocks.join('\n')}`;
}

/** 统计当前页面真正会输出的规则条数 */
export function countActiveRules(rules: ResolvedRule[], page: PageType): number {
  const seen = new Set<string>();
  let count = 0;
  for (const rule of rules) {
    if (!rule.enabled || !rule.valid || !matchPage(rule.pages, page)) continue;
    const key = `${rule.action}|${rule.hideMode}|${rule.display}|${rule.selector}`;
    if (seen.has(key)) continue;
    seen.add(key);
    count += 1;
  }
  return count;
}
