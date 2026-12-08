// src/ui_manager/themeApplier.ts v2.3.1
// 主题与局部样式（控制栏、弹幕）应用逻辑，从 ui_manager 拆分为独立模块

import logger from '../utils/logger';
import eventEmitter from '../utils/eventEmitter';
import themeManager from '../styles/theme';
import type { PanelHost } from '../ui/types';

interface ControlBarConfig {
  show?: boolean;
  position?: string;
  autoHide?: boolean;
}

interface DanmakuConfig {
  fontSize?: number;
  color?: string;
  opacity?: number;
  speed?: string;
}

export function customizeControlBar(config: ControlBarConfig): void {
  const controlBar = document.querySelector(
    '[data-e2e="video-control-bar"], [data-e2e="player-controls"], .video-control-bar'
  ) as HTMLElement | null;
  if (!controlBar) return;

  if (!config.show) {
    controlBar.style.display = 'none';
    return;
  }

  if (config.position) {
    controlBar.style.position = 'absolute';
    switch (config.position) {
      case 'top':
        controlBar.style.top = '0';
        controlBar.style.bottom = 'auto';
        break;
      case 'bottom':
        controlBar.style.bottom = '0';
        controlBar.style.top = 'auto';
        break;
      default:
        controlBar.style.bottom = '0';
    }
  }
}

const DANMAKU_SELECTOR = '[data-e2e="danmaku"], [data-e2e="bullet-screen"], [data-e2e="live-danmaku"]';

export function customizeDanmaku(config: DanmakuConfig): void {
  const styleId = 'douyin-danmaku-custom-styles';
  let styleElement = document.getElementById(styleId);
  if (!styleElement) {
    styleElement = document.createElement('style');
    styleElement.id = styleId;
    document.head.appendChild(styleElement);
  }

  let css = '';
  if (config.fontSize) {
    css += `${DANMAKU_SELECTOR} { font-size: ${config.fontSize}px !important; }`;
  }
  if (config.color) {
    css += `${DANMAKU_SELECTOR} { color: ${config.color} !important; }`;
  }
  if (config.opacity) {
    css += `${DANMAKU_SELECTOR} { opacity: ${config.opacity} !important; }`;
  }
  if (config.speed) {
    let duration = 6;
    switch (config.speed) {
      case 'fast': duration = 3; break;
      case 'slow': duration = 10; break;
      default: duration = 6;
    }
    css += `${DANMAKU_SELECTOR} { animation-duration: ${duration}s !important; }`;
  }

  styleElement.textContent = css;
}

export function applyTheme(uiManager: PanelHost, theme: string): void {
  try {
    themeManager.applyTheme(theme);
    const panel = uiManager.getSettingsPanel();
    if (panel) {
      // 只切换面板主题标记，颜色全部交给 CSS 变量，避免内联样式覆盖按钮与激活态
      panel.setAttribute('data-dy-theme', theme === 'dark' ? 'dark' : 'light');
    }
    logger.info(`Theme ${theme} applied successfully`);
    eventEmitter.emit('ui.theme.applied', theme);
  } catch (error) {
    logger.error('Failed to apply theme:', error);
    eventEmitter.emit('ui.theme.error', error);
  }
}
