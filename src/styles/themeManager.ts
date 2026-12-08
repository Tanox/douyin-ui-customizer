// src/styles/themeManager.ts v2.3.5
// 主题管理器实现：主题切换、注册、导入导出、预览与重置。
// 注册表相关操作拆分至 ./themeCatalog，纯函数（CSS 生成等）在 ./themeOperations。

import logger from '../utils/logger';
import { injectStyle } from '../utils/dom';
import { NamespacedStorage } from '../utils/storage';
import { DEFAULT_THEMES } from './defaultThemes';
import type { Theme, ThemeConfig } from './themeTypes';
import { buildThemeCss, createThemeFromConfig, applyThemeClass } from './themeOperations';
import {
  applyThemeToElementFrom,
  exportThemeFrom,
  getThemeFrom,
  importThemeInto,
  previewThemeFrom,
  registerThemeInto,
  removeThemeFrom,
} from './themeCatalog';

class ThemeManager {
  private themes: Record<string, Theme>;
  private currentTheme: string | null;
  private styleElement: HTMLStyleElement | null;
  private storage: NamespacedStorage;

  constructor() {
    this.themes = { ...DEFAULT_THEMES };
    this.currentTheme = null;
    this.styleElement = null;
    this.storage = new NamespacedStorage('douyin_ui_customizer_theme');
  }

  init(): void {
    try {
      const savedTheme = this.storage.getItem('current');

      if (savedTheme && this.themes[savedTheme]) {
        this.switchTheme(savedTheme);
      } else {
        this.switchTheme('light');
      }

      logger.info('主题管理器初始化成功');
    } catch (error) {
      logger.error('主题管理器初始化失败:', error);
      this.switchTheme('light');
    }
  }

  switchTheme(themeName: string): boolean {
    try {
      if (!this.themes[themeName]) {
        logger.warn(`主题 ${themeName} 不存在，使用默认主题`);
        themeName = 'light';
      }

      const theme = this.themes[themeName];

      const css = buildThemeCss(theme);

      if (this.styleElement && this.styleElement.parentNode) {
        this.styleElement.parentNode.removeChild(this.styleElement);
      }

      this.styleElement = injectStyle(css);

      this.currentTheme = themeName;

      this.storage.setItem('current', themeName);

      applyThemeClass(document.body, Object.keys(this.themes), themeName);

      logger.info(`主题切换到 ${theme.label} (${themeName})`);
      return true;
    } catch (error) {
      logger.error(`主题切换失败 (${themeName}):`, error);
      return false;
    }
  }

  getCurrentTheme(): string {
    return this.currentTheme || 'light';
  }

  getAvailableThemes(): Theme[] {
    return Object.values(this.themes);
  }

  createTheme(themeConfig: ThemeConfig): string | null {
    try {
      const theme = createThemeFromConfig(themeConfig);
      this.registerTheme(theme);
      return themeConfig.name;
    } catch (error) {
      logger.error('创建主题失败:', error);
      return null;
    }
  }

  deleteTheme(themeName: string): boolean {
    try {
      if (DEFAULT_THEMES[themeName] || !this.themes[themeName]) {
        return removeThemeFrom(this.themes, themeName);
      }
      if (this.currentTheme === themeName) {
        this.switchTheme('light');
      }
      return removeThemeFrom(this.themes, themeName);
    } catch (error) {
      logger.error(`删除主题失败 (${themeName}):`, error);
      return false;
    }
  }

  getTheme(themeName: string): Theme | null {
    return getThemeFrom(this.themes, themeName);
  }

  registerTheme(theme: Theme): boolean {
    try {
      return registerThemeInto(this.themes, theme);
    } catch (error) {
      logger.error('主题注册失败:', error);
      return false;
    }
  }

  exportTheme(themeName: string): string | null {
    return exportThemeFrom(this.themes, themeName);
  }

  importTheme(themeJson: string): boolean {
    return importThemeInto(this.themes, themeJson);
  }

  generatePreviewStyle(themeName: string): string | null {
    return previewThemeFrom(this.themes, themeName);
  }

  applyThemeToElement(element: HTMLElement, themeName: string): void {
    try {
      applyThemeToElementFrom(this.themes, element, themeName);
    } catch (error) {
      logger.error(`应用主题到元素失败:`, error);
    }
  }

  reset(): void {
    try {
      if (this.styleElement && this.styleElement.parentNode) {
        this.styleElement.parentNode.removeChild(this.styleElement);
      }

      applyThemeClass(document.body, Object.keys(this.themes), 'light');

      this.themes = { ...DEFAULT_THEMES };
      this.currentTheme = null;
      this.styleElement = null;

      this.storage.removeItem('current');

      this.init();

      logger.info('主题设置已重置');
    } catch (error) {
      logger.error('重置主题设置失败:', error);
    }
  }

  on(event: string, callback: (data: unknown) => void): void {
    if (event === 'themeChanged') {
      const originalSwitchTheme = this.switchTheme.bind(this);
      this.switchTheme = (themeName: string): boolean => {
        const result = originalSwitchTheme(themeName);
        if (result) {
          callback(themeName);
        }
        return result;
      };
    }
  }

  applyTheme(themeName: string): Promise<boolean> {
    return Promise.resolve(this.switchTheme(themeName));
  }

  listThemes(): Theme[] {
    return this.getAvailableThemes();
  }
}

const themeManager = new ThemeManager();

export { ThemeManager, themeManager };
export default themeManager;
