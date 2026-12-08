// src/styles/themeCatalog.ts v2.3.3
// 主题注册表操作：注册 / 删除 / 查询 / 导入导出 / 预览。
// 全部以传入的 themes 映射为操作对象，避免与 ThemeManager 实例状态耦合。

import logger from '../utils/logger';
import { isSafeCssIdentifier } from '../utils/sanitize';
import { DEFAULT_THEMES } from './defaultThemes';
import type { Theme } from './themeTypes';
import { applyThemeStylesToElement, generatePreviewStyle } from './themeOperations';
import { parseThemeJson, serializeTheme } from './themeIO';

/** 主题名同时用于 CSS class 名，必须是指纹安全的标识符 */
export function normalizeTheme(theme: Theme | null | undefined): Theme | null {
  if (!theme || typeof theme !== 'object') return null;
  if (!isSafeCssIdentifier(theme.name)) return null;
  if (!theme.variables || typeof theme.variables !== 'object') return null;
  const label = typeof theme.label === 'string' && theme.label.trim()
    ? theme.label.trim().slice(0, 40)
    : theme.name;
  return { name: theme.name, label, variables: { ...theme.variables } };
}

export function registerThemeInto(themes: Record<string, Theme>, theme: Theme): boolean {
  const normalized = normalizeTheme(theme);
  if (!normalized) {
    logger.error('主题注册失败: 名称或 variables 不合法');
    return false;
  }
  themes[normalized.name] = normalized;
  logger.info(`新主题注册成功: ${normalized.label}`);
  return true;
}

/** 删除非默认主题；返回是否删除成功 */
export function removeThemeFrom(themes: Record<string, Theme>, name: string): boolean {
  if (DEFAULT_THEMES[name]) {
    logger.warn(`不能删除默认主题: ${name}`);
    return false;
  }
  if (!themes[name]) {
    logger.warn(`主题不存在: ${name}`);
    return false;
  }
  delete themes[name];
  logger.info(`主题删除成功: ${name}`);
  return true;
}

export function getThemeFrom(themes: Record<string, Theme>, name: string): Theme | null {
  return themes[name] || null;
}

export function exportThemeFrom(themes: Record<string, Theme>, name: string): string | null {
  return serializeTheme(themes[name] || null);
}

export function importThemeInto(themes: Record<string, Theme>, json: string): boolean {
  const theme = parseThemeJson(json);
  if (!theme) return false;
  return registerThemeInto(themes, theme);
}

export function previewThemeFrom(themes: Record<string, Theme>, name: string): string | null {
  const theme = themes[name];
  return theme ? generatePreviewStyle(theme) : null;
}

export function applyThemeToElementFrom(
  themes: Record<string, Theme>,
  element: HTMLElement,
  name: string
): void {
  const theme = themes[name];
  if (!theme || !element) return;
  applyThemeStylesToElement(element, theme);
}
