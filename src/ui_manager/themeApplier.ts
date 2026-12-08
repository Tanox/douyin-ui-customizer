// src/ui_manager/themeApplier.ts v2.3.4
// 主题与局部样式（控制栏、弹幕）应用逻辑，从 ui_manager 拆分为独立模块

import logger from '../utils/logger';
import eventEmitter from '../utils/eventEmitter';
import themeManager from '../styles/theme';
import { clampNumber, sanitizeCssColor } from '../utils/sanitize';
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

  // 配置可能来自导入 JSON，数值与颜色必须收敛到合法范围后再写入样式
  const fontSize = clampNumber(config.fontSize, 12, 36, 0);
  const opacity = clampNumber(config.opacity, 0.1, 1, 0);
  const color = config.color ? sanitizeCssColor(config.color, '') : '';

  let css = '';
  if (fontSize > 0) {
    css += `${DANMAKU_SELECTOR} { font-size: ${fontSize}px !important; }`;
  }
  if (color) {
    css += `${DANMAKU_SELECTOR} { color: ${color} !important; }`;
  }
  if (opacity > 0) {
    css += `${DANMAKU_SELECTOR} { opacity: ${opacity} !important; }`;
  }
  if (config.speed) {
    const duration = config.speed === 'fast' ? 3 : config.speed === 'slow' ? 10 : 6;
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
