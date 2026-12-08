// src/visibility/catalog/site/index.ts v2.3.3
// 站点级规则聚合（全站公共区域 + 各业务页面）。

import type { BuiltinRule } from '../../types';
import { SITE_GLOBAL_RULES } from './global';
import { SITE_PAGE_RULES } from './pages';

export const SITE_RULES: BuiltinRule[] = [...SITE_GLOBAL_RULES, ...SITE_PAGE_RULES];
