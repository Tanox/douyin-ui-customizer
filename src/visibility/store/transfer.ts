// src/visibility/store/transfer.ts v2.3.3
// 自定义规则导入导出：导出为可分享 JSON，导入时去重、限量、跳过非法项。

import { safeJsonParse } from '../../configCore';
import { version } from '../../version';
import { MAX_CUSTOM_RULES, normalizeCustomRule } from './normalize';
import type { VisibilitySettings } from '../types';

export interface ImportResult {
  added: number;
  skipped: number;
  settings: VisibilitySettings;
}

/** 导出自定义规则为可分享的 JSON 文本 */
export function exportCustomRules(settings: VisibilitySettings): string {
  return JSON.stringify(
    {
      app: 'douyin-ui-customizer',
      version,
      exportedAt: new Date().toISOString(),
      rules: settings.custom,
    },
    null,
    2
  );
}

/** 导入自定义规则 JSON：去重、限量、非法项跳过 */
export function importCustomRules(json: string, settings: VisibilitySettings): ImportResult {
  let parsed: unknown;
  try {
    parsed = safeJsonParse<unknown>(json);
  } catch {
    return { added: 0, skipped: 0, settings };
  }

  const list = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as { rules?: unknown }).rules)
      ? ((parsed as { rules: unknown[] }).rules as unknown[])
      : [];

  const existing = new Set(
    settings.custom.map(rule => `${rule.selector}|${rule.action}|${rule.pages.join(',')}`)
  );
  const custom = [...settings.custom];
  let added = 0;
  let skipped = 0;

  for (const item of list) {
    const rule = normalizeCustomRule(item);
    if (!rule || custom.length >= MAX_CUSTOM_RULES) {
      skipped += 1;
      continue;
    }
    const key = `${rule.selector}|${rule.action}|${rule.pages.join(',')}`;
    if (existing.has(key)) {
      skipped += 1;
      continue;
    }
    existing.add(key);
    custom.push(rule);
    added += 1;
  }

  return { added, skipped, settings: { ...settings, custom } };
}
