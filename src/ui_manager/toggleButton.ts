// src/ui_manager/toggleButton.ts v2.3.5
// 悬浮定制按钮工厂：创建按钮、绑定点击与拖拽，避免 UIManager 主文件超长。

import { t } from '../i18n';
import { makeToggleButtonDraggable } from '../ui/core/toggleDrag';

/** 创建可拖动的「抖音定制」悬浮按钮 */
export function createToggleButton(onClick: () => void): HTMLButtonElement {
  const button = document.createElement('button');
  button.id = 'douyin-customizer-toggle';
  button.className = 'dy-toggle-btn';
  button.setAttribute('data-dy-ignore', '');
  button.title = t('app.name');
  button.textContent = t('app.shortName');
  button.addEventListener('click', () => {
    if (button.dataset.dragged === '1') return;
    onClick();
  });
  makeToggleButtonDraggable(button);
  return button;
}

/** 语言切换或重新应用配置后刷新悬浮按钮文案 */
export function refreshToggleButton(button: HTMLElement | null): void {
  if (!button) return;
  button.title = t('app.name');
  button.textContent = t('app.shortName');
}
