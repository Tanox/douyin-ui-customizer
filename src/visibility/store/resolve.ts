// src/visibility/store/resolve.ts v2.3.0
// 规则解析：合并内置规则覆盖与自定义规则，生成带命中统计的列表，供面板与引擎消费。

import { BUILTIN_RULES } from '../catalog';
import { countMatches, validateSelector } from '../selector';
import { normalizeDisplay } from '../css';
import type { ResolvedRule, VisibilitySettings } from '../types';

/** 合并内置规则覆盖与自定义规则，生成带命中统计的规则列表 */
export function resolveRules(settings: VisibilitySettings): ResolvedRule[] {
  const rules: ResolvedRule[] = [];

  for (const rule of BUILTIN_RULES) {
    const enabled = settings.builtin[rule.id] ?? rule.defaultEnabled ?? false;
    const validation = validateSelector(rule.selector);
    rules.push({
      id: rule.id,
      label: rule.label,
      labelEn: rule.labelEn,
      selector: rule.selector,
      pages: rule.pages,
      action: rule.action,
      hideMode: rule.hideMode === 'invisible' ? 'invisible' : 'remove',
      display: normalizeDisplay(rule.display),
      enabled,
      source: 'builtin',
      group: rule.group,
      valid: validation.valid,
      matched: validation.valid ? Math.max(0, countMatches(rule.selector)) : 0,
    });
  }

  for (const rule of settings.custom) {
    const validation = validateSelector(rule.selector);
    rules.push({
      id: rule.id,
      label: rule.label,
      selector: rule.selector,
      pages: rule.pages,
      action: rule.action,
      hideMode: rule.hideMode === 'invisible' ? 'invisible' : 'remove',
      display: normalizeDisplay(rule.display),
      enabled: rule.enabled,
      source: 'custom',
      group: 'custom',
      valid: validation.valid,
      matched: validation.valid ? Math.max(0, countMatches(rule.selector)) : 0,
    });
  }

  return rules;
}
