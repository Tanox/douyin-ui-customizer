// src/i18n/types.ts v2.3.3
// i18n 公共类型：受支持语言与字典结构。

export type SupportedLocale = 'zh-CN' | 'en-US';

export interface I18nResource {
  [key: string]: string;
}
