// src/visibility/engine.ts v2.3.1
// 全站元素显隐引擎：单一 <style> 注入、按页面生成 CSS、SPA 路由切换自动刷新、规则增删改查与持久化。

import logger from '../utils/logger';
import eventEmitter from '../utils/eventEmitter';
import { getBuiltinRule } from './catalog';
import { buildVisibilityCss, countActiveRules } from './css';
import { getCurrentPage, syncPageClass, watchRoute } from './pages';
import {
  ensureVisibilityMigration,
  exportCustomRules,
  importCustomRules,
  MAX_CUSTOM_RULES,
  normalizeCustomRule,
  readVisibility,
  resolveRules,
  saveVisibility,
  type ImportResult,
} from './store';
import type { CustomRule, PageScope, ResolvedRule, RuleAction, VisibilitySnapshot } from './types';

const STYLE_ID = 'douyin-visibility-rules';
const EVENT_NAME = 'dy-visibility-changed';

export interface CustomRuleInput {
  label: string;
  selector: string;
  pages: PageScope[];
  action: RuleAction;
  hideMode?: 'remove' | 'invisible';
  display?: string;
  enabled?: boolean;
}

class VisibilityEngineImpl {
  private snapshot: VisibilitySnapshot | null = null;
  private stopRoute: (() => void) | null = null;
  private started = false;
  private lastSignature = '';

  /** 启动引擎：迁移旧配置、注入样式、首次应用并监听 SPA 路由 */
  start(): void {
    if (this.started) return;
    this.started = true;
    ensureVisibilityMigration();
    this.ensureStyle();
    this.refresh(true);
    this.stopRoute = watchRoute(() => this.refresh());
    logger.info('[可见性] 全站元素显隐引擎已启动');
  }

  stop(): void {
    if (this.stopRoute) this.stopRoute();
    this.stopRoute = null;
    this.started = false;
  }

  isStarted(): boolean {
    return this.started;
  }

  /** 刷新当前页面规则：返回快照，面板据此展示命中数量 */
  refresh(force = false): VisibilitySnapshot {
    const page = getCurrentPage();
    const settings = readVisibility();
    const signature = `${page}|${JSON.stringify(settings)}`;
    if (!force && this.snapshot && signature === this.lastSignature) {
      return this.snapshot;
    }

    const rules = resolveRules(settings);
    const css = buildVisibilityCss(rules, page);
    const style = this.ensureStyle();
    if (style) style.textContent = css;
    syncPageClass(page);
    try {
      document.documentElement.setAttribute('data-dy-page', page);
    } catch {
      // 忽略无 documentElement 的极端场景
    }

    const snapshot: VisibilitySnapshot = {
      page,
      path: typeof location === 'undefined' ? '' : location.pathname,
      rules,
      activeCount: countActiveRules(rules, page),
      totalCount: rules.length,
      cssLength: css.length,
      updatedAt: Date.now(),
    };

    this.snapshot = snapshot;
    this.lastSignature = signature;
    eventEmitter.emit('visibility.changed', snapshot);
    try {
      window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: snapshot }));
    } catch {
      // 非浏览器环境（测试）忽略
    }
    logger.debug(`[可见性] 页面 ${page}，生效规则 ${snapshot.activeCount}/${snapshot.totalCount}`);
    return snapshot;
  }

  getSnapshot(force = false): VisibilitySnapshot {
    return this.snapshot && !force ? this.snapshot : this.refresh(force);
  }

  getRules(force = false): ResolvedRule[] {
    return this.getSnapshot(force).rules;
  }

  getRule(id: string, force = false): ResolvedRule | undefined {
    return this.getRules(force).find(rule => rule.id === id);
  }

  /** 切换任意规则（内置或自定义）的启用状态 */
  setRuleEnabled(id: string, enabled: boolean): boolean {
    const settings = readVisibility();
    if (getBuiltinRule(id)) {
      settings.builtin[id] = enabled;
      this.commit(settings);
      return true;
    }
    const custom = settings.custom.find(rule => rule.id === id);
    if (!custom) return false;
    custom.enabled = enabled;
    this.commit(settings);
    return true;
  }

  /** 批量设置内置规则开关（面板保存旧版复选框时使用） */
  setBuiltinEnabled(overrides: Record<string, boolean>): void {
    const settings = readVisibility();
    for (const [id, enabled] of Object.entries(overrides)) {
      if (getBuiltinRule(id)) settings.builtin[id] = enabled;
    }
    this.commit(settings);
  }

  /** 新增自定义规则，返回新建规则；选择器非法时返回 null */
  addCustomRule(input: CustomRuleInput): CustomRule | null {
    const rule = normalizeCustomRule({ ...input, id: '', createdAt: Date.now(), enabled: input.enabled !== false });
    if (!rule) return null;
    const settings = readVisibility();
    if (settings.custom.length >= MAX_CUSTOM_RULES) return null;
    settings.custom.push(rule);
    this.commit(settings);
    return rule;
  }

  /** 更新自定义规则（保留 id 与创建时间） */
  updateCustomRule(id: string, patch: Partial<CustomRuleInput>): CustomRule | null {
    const settings = readVisibility();
    const index = settings.custom.findIndex(rule => rule.id === id);
    if (index < 0) return null;
    const merged = normalizeCustomRule({ ...settings.custom[index], ...patch, id, createdAt: settings.custom[index].createdAt });
    if (!merged) return null;
    settings.custom[index] = merged;
    this.commit(settings);
    return merged;
  }

  removeCustomRule(id: string): boolean {
    const settings = readVisibility();
    const next = settings.custom.filter(rule => rule.id !== id);
    if (next.length === settings.custom.length) return false;
    settings.custom = next;
    this.commit(settings);
    return true;
  }

  /** 恢复默认：清空全部自定义规则与内置开关覆盖 */
  resetRules(): void {
    this.commit({ builtin: {}, custom: [], legacyMigrated: true });
  }

  exportRules(): string {
    return exportCustomRules(readVisibility());
  }

  importRules(json: string): ImportResult {
    const result = importCustomRules(json, readVisibility());
    if (result.added > 0) this.commit(result.settings);
    return result;
  }

  private commit(settings: ReturnType<typeof readVisibility>): void {
    saveVisibility(settings);
    this.refresh(true);
  }

  private ensureStyle(): HTMLStyleElement | null {
    try {
      const existing = document.getElementById(STYLE_ID) as HTMLStyleElement | null;
      if (existing) return existing;
      const style = document.createElement('style');
      style.id = STYLE_ID;
      style.type = 'text/css';
      (document.head || document.documentElement).appendChild(style);
      return style;
    } catch (error) {
      logger.error('[可见性] 注入样式失败:', error);
      return null;
    }
  }
}

export const visibilityEngine = new VisibilityEngineImpl();
export { VisibilityEngineImpl };
export default visibilityEngine;
