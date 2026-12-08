// src/visibility/store/index.ts v2.3.3
// 显隐规则存储门面：整形 / 持久化 / 解析 / 导入导出分模块维护，对外导出契约保持不变。

export {
  MAX_CUSTOM_RULES,
  MAX_RULE_LABEL,
  emptyVisibility,
  createRuleId,
  normalizeCustomRule,
  normalizeVisibility,
  legacyRuleOverrides,
} from './normalize';
export { readVisibility, saveVisibility, ensureVisibilityMigration } from './persistence';
export { resolveRules } from './resolve';
export { exportCustomRules, importCustomRules } from './transfer';
export type { ImportResult } from './transfer';
