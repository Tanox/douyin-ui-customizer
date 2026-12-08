// src/ui/customizations/liveCustomizations.ts v2.3.4
// 直播间定制入口：显隐逻辑统一交给全站规则引擎，弹幕样式仍按 liveUI.danmaku 应用。

import logger from '../../utils/logger';
import visibilityEngine from '../../visibility/engine';
import type { CustomizationHost } from '../types';

export function applyLiveCustomizations(uiManager: CustomizationHost): void {
  try {
    visibilityEngine.refresh();
    const { liveUI } = uiManager.config;
    if (liveUI?.danmaku) {
      uiManager.customizeDanmaku(liveUI.danmaku);
    }
    uiManager.applyLayout('live', liveUI?.layout || 'default');
    logger.debug('[UI定制] 直播页规则已刷新');
  } catch (error) {
    logger.error('[UI定制] 应用直播定制失败:', error);
  }
}
