// src/ui/customizations/videoCustomizations.ts v2.3.0
// 视频 / 图文页定制入口：显隐逻辑统一交给全站规则引擎，避免基于类名/结构的模糊匹配误伤页面元素。

import logger from '../../utils/logger';
import visibilityEngine from '../../visibility/engine';
import type { CustomizationHost } from '../types';

export function applyVideoCustomizations(uiManager: CustomizationHost): void {
  try {
    visibilityEngine.refresh();
    const { videoUI } = uiManager.config;
    if (videoUI?.controlBar) {
      uiManager.customizeControlBar(videoUI.controlBar);
    }
    uiManager.applyLayout('video', videoUI?.layout || 'default');
    logger.debug('[UI定制] 视频页规则已刷新');
  } catch (error) {
    logger.error('[UI定制] 应用视频定制失败:', error);
  }
}
