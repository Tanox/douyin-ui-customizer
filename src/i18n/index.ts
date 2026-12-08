// src/i18n/index.ts v2.3.3
// 国际化（i18n）核心模块：维护当前语言并解析文本；中英文字典拆分至 ./locales。

import type { AppConfig } from '../types';
import { getConfig } from '../config';
import { RESOURCES } from './locales';
import type { SupportedLocale } from './types';

export type { I18nResource, SupportedLocale } from './types';

let currentLocale: SupportedLocale = 'zh-CN';

// 确保 i18n 与 config 中的 language 设置保持一致
function syncLocaleFromConfig(): void {
  const config: AppConfig = getConfig();
  const lang = (config.language || 'zh') as string;
  currentLocale = lang.startsWith('en') ? 'en-US' : 'zh-CN';
}

export function getLocale(): SupportedLocale {
  return currentLocale;
}

export function setLocale(locale: SupportedLocale): void {
  currentLocale = locale;
}

export function initI18n(): void {
  syncLocaleFromConfig();
}

// 文本占位符替换：t('hello {name}', { name: 'world' })
export function t(key: string, params?: Record<string, string | number>): string {
  const dict = RESOURCES[currentLocale] || RESOURCES['zh-CN'];
  let text = dict[key] ?? RESOURCES['zh-CN'][key] ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    }
  }
  return text;
}

export function getSupportedLocales(): SupportedLocale[] {
  return ['zh-CN', 'en-US'];
}
