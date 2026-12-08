// src/visibility/styleTag.ts v2.3.2
// 显隐样式标签的创建与变更事件广播（与引擎状态解耦，便于测试与复用）。

import logger from '../utils/logger';
import type { VisibilitySnapshot } from './types';

export const VISIBILITY_STYLE_ID = 'douyin-visibility-rules';
export const VISIBILITY_EVENT = 'dy-visibility-changed';

/** 获取或创建唯一的显隐样式标签 */
export function ensureVisibilityStyle(): HTMLStyleElement | null {
  try {
    const existing = document.getElementById(VISIBILITY_STYLE_ID) as HTMLStyleElement | null;
    if (existing) return existing;
    const style = document.createElement('style');
    style.id = VISIBILITY_STYLE_ID;
    style.type = 'text/css';
    (document.head || document.documentElement).appendChild(style);
    return style;
  } catch (error) {
    logger.error('[可见性] 注入样式失败:', error);
    return null;
  }
}

/** 广播显隐快照：面板与外部订阅者据此同步开关状态 */
export function emitVisibilitySnapshot(snapshot: VisibilitySnapshot): void {
  try {
    window.dispatchEvent(new CustomEvent(VISIBILITY_EVENT, { detail: snapshot }));
  } catch {
    // 非浏览器环境（测试）忽略
  }
}
