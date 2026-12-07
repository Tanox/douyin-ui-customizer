// src/utils/pageObserver.ts v2.3.0
// 页面变化入口：v2.3.0 起由全站规则引擎统一处理 SPA 路由与动态内容，
// 不再对全文档做 attributes/characterData 级 MutationObserver（避免明显性能开销）。

import logger from './logger';
import visibilityEngine from '../visibility/engine';
import { detectPage } from '../visibility/pages';
import type { UIManager } from '../ui_manager';

export function isVideoPage(): boolean {
  const page = detectPage(location.pathname);
  return page === 'video' || page === 'note' || page === 'feed';
}

export function isLivePage(): boolean {
  return detectPage(location.pathname) === 'live';
}

/** 启动全站监听（幂等） */
export function observePageChanges(_uiManager?: UIManager): void {
  visibilityEngine.start();
  logger.info('[抖音工具] 已启用全站显隐规则（SPA 路由自动跟随）');
}

/** 停止监听（规则样式保留，可通过引擎再次启动） */
export function stopObserving(): void {
  visibilityEngine.stop();
}

/** 兼容旧 API：v2.3.0 不再使用原生 MutationObserver */
export function getMutationObserver(): MutationObserver | null {
  return null;
}
