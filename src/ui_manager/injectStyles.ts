// src/ui_manager/injectStyles.ts v2.3.5
// 自定义器样式入口：汇总面板与拾取器 CSS 并一次性注入（幂等）。
// CSS 文本拆分至 ./styles/panelCss 与 ./styles/pickerCss，避免单文件过长。

import { PANEL_CSS } from './styles/panelCss';
import { PICKER_CSS } from './styles/pickerCss';

const CUSTOMIZER_CSS = `${PANEL_CSS}\n${PICKER_CSS}`;

// 注入自定义器基础样式（幂等）
export function injectCustomizerStyles(): void {
  if (document.getElementById('douyin-customizer-styles')) return;
  const style = document.createElement('style');
  style.id = 'douyin-customizer-styles';
  style.textContent = CUSTOMIZER_CSS;
  document.head.appendChild(style);
}
