// src/visibility/store/persistence.ts v2.3.3
// 显隐设置的读取、写回与旧配置迁移；只依赖 config 的公开接口，避免循环引用。

import { getConfig, setConfig } from '../../config';
import { normalizeVisibility, legacyRuleOverrides } from './normalize';
import type { VisibilitySettings } from '../types';

/** 读取当前配置中的显隐设置（只整形，不迁移） */
export function readVisibility(): VisibilitySettings {
  return normalizeVisibility(getConfig().visibility);
}

/** 写回配置并立即持久化 */
export function saveVisibility(settings: VisibilitySettings): boolean {
  const config = getConfig();
  config.visibility = settings;
  return setConfig(config);
}

/** 首次运行 / 升级后执行旧开关迁移，返回最终设置 */
export function ensureVisibilityMigration(): VisibilitySettings {
  const config = getConfig();
  const normalized = normalizeVisibility(config.visibility);

  if (normalized.legacyMigrated) return normalized;

  const overrides = legacyRuleOverrides(config as unknown as Record<string, unknown>);
  const merged: VisibilitySettings = {
    builtin: { ...normalized.builtin, ...overrides },
    custom: normalized.custom,
    legacyMigrated: true,
  };
  saveVisibility(merged);
  return merged;
}
