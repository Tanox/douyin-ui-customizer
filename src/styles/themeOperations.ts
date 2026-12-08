// src/styles/themeOperations.ts v2.3.3
// 主题操作的纯函数：CSS 生成、配置转主题对象、预览与元素应用。
// 所有写入样式表的键值都经过 sanitize 白名单校验，避免导入主题 JSON 造成 CSS 注入。

import type { Theme, ThemeConfig, ThemeVariables } from './themeTypes';
import { isSafeCssIdentifier, isSafeCssValue, isSafeCssVariableName } from '../utils/sanitize';

/** 过滤出可安全写入样式表的变量键值对 */
export function safeThemeEntries(variables: ThemeVariables): Array<[string, string]> {
  return Object.entries(variables)
    .filter(([key, value]) => isSafeCssVariableName(key) && isSafeCssValue(value))
    .map(([key, value]) => [key, value.trim()] as [string, string]);
}

// 生成 :root 变量 CSS 字符串
export function buildThemeCss(theme: Theme): string {
  const cssVariables = safeThemeEntries(theme.variables)
    .map(([key, value]) => `${key}: ${value};`)
    .join('\n  ');
  const className = isSafeCssIdentifier(theme.name) ? theme.name : 'custom';

  return `:root {
  ${cssVariables}
}

.douyin-ui-customizer-theme-${className} {}
`;
}

// 根据主题配置构建变量映射
export function buildThemeVariables(config: ThemeConfig): ThemeVariables {
  const variables: ThemeVariables = {};

  if (config.colors) {
    Object.entries(config.colors).forEach(([key, value]) => {
      variables[`--${key}`] = value;
    });
  }

  if (config.fonts) {
    Object.entries(config.fonts).forEach(([key, value]) => {
      variables[`--font-${key}`] = value;
    });
  }

  return variables;
}

// 由主题配置创建主题对象（不注册）
export function createThemeFromConfig(config: ThemeConfig): Theme {
  if (!config.name || !config.label) {
    throw new Error('主题配置必须包含name和label属性');
  }
  return {
    name: config.name,
    label: config.label,
    variables: buildThemeVariables(config)
  };
}

// 生成主题的预览样式字符串
export function generatePreviewStyle(theme: Theme): string {
  return safeThemeEntries(theme.variables)
    .map(([key, value]) => `${key}: ${value}`)
    .join('; ');
}

// 将主题变量应用到指定元素
export function applyThemeStylesToElement(element: HTMLElement, theme: Theme): void {
  safeThemeEntries(theme.variables).forEach(([key, value]) => {
    element.style.setProperty(key, value);
  });

  const className = isSafeCssIdentifier(theme.name) ? theme.name : 'custom';
  element.classList.add(`douyin-ui-customizer-theme-${className}`);
}

/** 在容器上切换主题标记 class：先移除全部已知主题，再挂上当前主题 */
export function applyThemeClass(root: HTMLElement, themeNames: string[], active: string): void {
  themeNames.forEach(name => root.classList.remove(`douyin-ui-customizer-theme-${name}`));
  const className = isSafeCssIdentifier(active) ? active : 'custom';
  root.classList.add(`douyin-ui-customizer-theme-${className}`);
}
