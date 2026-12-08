// src/visibility/store/normalize.ts v2.3.2
// 规则数据整形：把不可信的持久化/导入数据洗成合法结构，并提供旧版开关映射。

import { PAGE_SCOPES, isPageType } from '../pages';
import { BUILTIN_RULES } from '../catalog';
import { validateSelector } from '../selector';
import { normalizeDisplay } from '../css';
import type { CustomRule, PageScope, RuleAction, VisibilitySettings } from '../types';

export const MAX_CUSTOM_RULES = 200;
export const MAX_RULE_LABEL = 40;

export function emptyVisibility(): VisibilitySettings {
  return { builtin: {}, custom: [], legacyMigrated: false };
}

function normalizePages(input: unknown): PageScope[] {
  if (!Array.isArray(input)) return ['*'];
  const pages = input.filter(
    (item): item is PageScope =>
      typeof item === 'string' && (item === '*' || isPageType(item)) && PAGE_SCOPES.includes(item)
  );
  if (pages.length === 0 || pages.includes('*')) return ['*'];
  return Array.from(new Set(pages));
}

function normalizeAction(input: unknown): RuleAction {
  return input === 'show' ? 'show' : 'hide';
}

function safeText(input: unknown, fallback: string): string {
  const text = typeof input === 'string' ? input.trim() : '';
  return (text || fallback).slice(0, MAX_RULE_LABEL);
}

/** 生成自定义规则 id */
export function createRuleId(): string {
  return `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

/** 将不可信的规则对象整形为合法 CustomRule；选择器非法时返回 null */
export function normalizeCustomRule(input: unknown): CustomRule | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as Record<string, unknown>;
  const selector = typeof raw.selector === 'string' ? raw.selector.trim().slice(0, 600) : '';
  if (!validateSelector(selector).valid) return null;

  const id = typeof raw.id === 'string' && /^[A-Za-z][\w-]{2,60}$/.test(raw.id) ? raw.id : createRuleId();
  const pages = normalizePages(raw.pages);
  const action = normalizeAction(raw.action);

  return {
    id,
    label: safeText(raw.label, selector.slice(0, MAX_RULE_LABEL)),
    selector,
    pages,
    action,
    enabled: raw.enabled !== false,
    hideMode: raw.hideMode === 'invisible' ? 'invisible' : 'remove',
    display: normalizeDisplay(typeof raw.display === 'string' ? raw.display : undefined),
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
  };
}

/** 将任意持久化数据整形为 VisibilitySettings */
export function normalizeVisibility(input: unknown): VisibilitySettings {
  const raw = input && typeof input === 'object' ? (input as Record<string, unknown>) : {};
  const builtinRaw =
    raw.builtin && typeof raw.builtin === 'object' ? (raw.builtin as Record<string, unknown>) : {};
  const builtin: Record<string, boolean> = {};
  for (const rule of BUILTIN_RULES) {
    if (rule.id in builtinRaw) builtin[rule.id] = Boolean(builtinRaw[rule.id]);
  }

  const customRaw = Array.isArray(raw.custom) ? raw.custom : [];
  const custom: CustomRule[] = [];
  for (const item of customRaw.slice(0, MAX_CUSTOM_RULES)) {
    const rule = normalizeCustomRule(item);
    if (rule) custom.push(rule);
  }

  return { builtin, custom, legacyMigrated: raw.legacyMigrated === true };
}

/** 旧版布尔开关 -> 内置规则开关（仅当旧配置确实要求隐藏时启用） */
export function legacyRuleOverrides(config: Record<string, unknown>): Record<string, boolean> {
  const videoUI = (config.videoUI || {}) as Record<string, unknown>;
  const liveUI = (config.liveUI || {}) as Record<string, unknown>;
  const pairs: Array<[string, boolean]> = [
    ['video.like', videoUI.showLikeButton === false],
    ['video.comment', videoUI.showCommentButton === false],
    ['video.share', videoUI.showShareButton === false],
    ['video.author', videoUI.showAuthorInfo === false],
    ['video.music', videoUI.showMusicInfo === false],
    ['video.desc', videoUI.showDescription === false],
    ['video.recommend', videoUI.showRecommendations === false],
    ['video.topBar', config.hideTopBar === true],
    ['video.sidebar', config.hideSidebar === true],
    ['video.commentPanel', config.hideComments === true],
    ['live.topBar', config.hideLiveTopBar === true],
    ['live.gift', config.hideLiveGift === true || liveUI.showGifts === false],
    ['live.chat', config.hideLiveChat === true],
    ['live.danmaku', liveUI.showDanmaku === false],
    ['live.recommend', liveUI.showRecommendations === false],
    ['live.stats', liveUI.showStats === false],
  ];

  const overrides: Record<string, boolean> = {};
  for (const [id, enabled] of pairs) {
    if (enabled) overrides[id] = true;
  }
  return overrides;
}
