// src/controllers/layoutController.ts v2.3.5
// 布局控制器：预定义/自定义/保存布局的应用、切换、导入导出与重置。
// 类型与预定义布局拆分至 ./layoutDefaults，纯函数逻辑拆分至 ./layoutHelpers，
// 存储与导入导出拆分至 ./layoutPersistence。

import { NamespacedStorage } from '../utils/storage';
import logger from '../utils/logger';
import elementController from './elementController';
import {
  PREDEFINED_LAYOUTS,
  type Layout
} from './layoutDefaults';
import { collectAllSelectors, applyLayoutRules, validateLayoutInput } from './layoutHelpers';
import { loadCustomLayouts, parseImportedLayout, saveCustomLayouts, serializeLayout } from './layoutPersistence';

export type { Layout, LayoutRule } from './layoutDefaults';

class LayoutController {
  private currentLayout: string | null;
  private storage: NamespacedStorage;
  private customLayouts: Record<string, Layout>;

  constructor() {
    this.currentLayout = null;
    this.storage = new NamespacedStorage('douyin_tool_layout');
    this.customLayouts = loadCustomLayouts(this.storage);
    logger.info('LayoutController 初始化成功');
  }

  async applyLayout(layoutName: string): Promise<boolean> {
    try {
      const layout = PREDEFINED_LAYOUTS[layoutName] || this.customLayouts[layoutName];

      if (!layout) {
        logger.warn(`布局不存在: ${layoutName}`);
        return false;
      }

      await applyLayoutRules(layout, elementController);

      this.currentLayout = layoutName;
      this.storage.setItem('current', layoutName);

      logger.info(`应用布局: ${layout.label} (${layoutName})`);
      return true;
    } catch (error) {
      logger.error(`应用布局失败 (${layoutName}):`, error);
      return false;
    }
  }

  async resetLayout(): Promise<boolean> {
    try {
      const selectors = new Set([
        ...collectAllSelectors(PREDEFINED_LAYOUTS),
        ...collectAllSelectors(this.customLayouts),
      ]);
      for (const selector of selectors) {
        await elementController.resetElementStyle(selector);
      }

      this.currentLayout = null;
      this.storage.removeItem('current');

      logger.info('布局已重置');
      return true;
    } catch (error) {
      logger.error('重置布局失败:', error);
      return false;
    }
  }

  getCurrentLayout(): string | null {
    return this.currentLayout;
  }

  getAvailableLayouts(): Layout[] {
    return [
      ...Object.values(PREDEFINED_LAYOUTS),
      ...Object.values(this.customLayouts)
    ];
  }

  async switchLayout(layoutName: string): Promise<boolean> {
    try {
      if (this.currentLayout) {
        await this.resetLayout();
      }
      return await this.applyLayout(layoutName);
    } catch (error) {
      logger.error(`切换布局失败 (${layoutName}):`, error);
      return false;
    }
  }

  saveLayout(layoutName: string, layoutConfig: Partial<Layout>): boolean {
    const validationError = validateLayoutInput(layoutName, layoutConfig);
    if (validationError) {
      logger.error(`保存布局失败: ${validationError}`);
      return false;
    }

    try {
      this.customLayouts[layoutName] = {
        name: layoutName,
        label: layoutConfig.label || layoutName,
        description: layoutConfig.description || '',
        rules: layoutConfig.rules || [],
        isCustom: true,
        createdAt: new Date().toISOString()
      };

      saveCustomLayouts(this.storage, this.customLayouts);
      logger.info(`布局保存成功: ${layoutName}`);
      return true;
    } catch (error) {
      logger.error(`保存布局失败 (${layoutName}):`, error);
      return false;
    }
  }

  deleteLayout(layoutName: string): boolean {
    try {
      if (PREDEFINED_LAYOUTS[layoutName]) {
        logger.warn(`不能删除预定义布局: ${layoutName}`);
        return false;
      }

      if (!this.customLayouts[layoutName]) {
        logger.warn(`布局不存在: ${layoutName}`);
        return false;
      }

      if (this.currentLayout === layoutName) {
        // resetLayout 是异步的，这里显式忽略返回的 Promise，避免浮空调用告警
        void this.resetLayout();
      }

      delete this.customLayouts[layoutName];
      saveCustomLayouts(this.storage, this.customLayouts);

      logger.info(`布局删除成功: ${layoutName}`);
      return true;
    } catch (error) {
      logger.error(`删除布局失败 (${layoutName}):`, error);
      return false;
    }
  }

  importLayout(jsonString: string): boolean {
    const layout = parseImportedLayout(jsonString);
    if (!layout) return false;

    this.customLayouts[layout.name] = layout;
    saveCustomLayouts(this.storage, this.customLayouts);
    logger.info(`布局导入成功: ${layout.label || layout.name}`);
    return true;
  }

  exportLayout(layoutName: string): string | null {
    return serializeLayout(PREDEFINED_LAYOUTS[layoutName] || this.customLayouts[layoutName]);
  }
}

const layoutController = new LayoutController();

export { LayoutController };
export default layoutController;
