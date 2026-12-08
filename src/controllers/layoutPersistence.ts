// src/controllers/layoutPersistence.ts v2.3.3
// 自定义布局的读写与导入导出：把存储与 JSON 解析从 LayoutController 中拆出。

import logger from '../utils/logger';
import type { NamespacedStorage } from '../utils/storage';
import type { Layout, LayoutRule } from './layoutDefaults';

const CUSTOM_LAYOUT_KEY = 'custom';
const MAX_RULES = 100;

/** 只接受字符串样式值，避免导入数据把非字符串写进 style */
function normalizeRule(input: unknown): LayoutRule | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as Record<string, unknown>;
  const selector = typeof raw.selector === 'string' ? raw.selector.trim() : '';
  if (!selector) return null;

  let styles: Record<string, string> | undefined;
  if (raw.styles && typeof raw.styles === 'object' && !Array.isArray(raw.styles)) {
    const entries = Object.entries(raw.styles as Record<string, unknown>)
      .filter(([, value]) => typeof value === 'string') as Array<[string, string]>;
    if (entries.length > 0) styles = Object.fromEntries(entries);
  }

  return raw.action === 'hide' ? { selector, action: 'hide' } : { selector, styles };
}

export function normalizeLayout(input: unknown): Layout | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as Record<string, unknown>;
  if (typeof raw.name !== 'string' || !raw.name.trim()) return null;
  if (!Array.isArray(raw.rules)) return null;

  const rules = raw.rules
    .slice(0, MAX_RULES)
    .map(normalizeRule)
    .filter((rule): rule is LayoutRule => rule !== null);

  return {
    name: raw.name.trim().slice(0, 60),
    label: typeof raw.label === 'string' && raw.label.trim() ? raw.label.trim().slice(0, 60) : raw.name.trim(),
    description: typeof raw.description === 'string' ? raw.description.slice(0, 200) : '',
    rules,
    isCustom: true,
  };
}

export function loadCustomLayouts(storage: NamespacedStorage): Record<string, Layout> {
  try {
    return storage.getJSON<Record<string, Layout>>(CUSTOM_LAYOUT_KEY, {});
  } catch {
    return {};
  }
}

export function saveCustomLayouts(storage: NamespacedStorage, layouts: Record<string, Layout>): void {
  try {
    storage.setJSON(CUSTOM_LAYOUT_KEY, layouts);
  } catch (error) {
    logger.error('保存自定义布局失败:', error);
  }
}

/** 解析导入的布局 JSON；格式非法时返回 null */
export function parseImportedLayout(json: string): Layout | null {
  try {
    const layout = normalizeLayout(JSON.parse(json));
    if (!layout) {
      logger.error('导入布局失败: 布局数据格式无效');
      return null;
    }
    return { ...layout, importedAt: new Date().toISOString() };
  } catch (error) {
    logger.error('导入布局失败:', error);
    return null;
  }
}

export function serializeLayout(layout: Layout | undefined): string | null {
  if (!layout) return null;
  try {
    return JSON.stringify(layout, null, 2);
  } catch (error) {
    logger.error('导出布局失败:', error);
    return null;
  }
}
