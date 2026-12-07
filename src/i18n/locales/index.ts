// src/i18n/locales/index.ts v2.3.0
// 字典聚合：按语言返回对应资源表。

import type { I18nResource, SupportedLocale } from '../types';
import { ZH_CN } from './zh-CN';
import { EN_US } from './en-US';

export const RESOURCES: Record<SupportedLocale, I18nResource> = {
  'zh-CN': ZH_CN,
  'en-US': EN_US,
};
