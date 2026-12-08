// src/controllers/elementTransitions.ts v2.3.2
// 元素显隐过渡与原始样式快照：把内联样式读写从 ElementController 中拆出，便于复用与测试。

import type { OriginalStyle } from './elementHelpers';

// 只记录脚本会改动的属性，避免整段 style 覆盖页面自身样式
const TRACKED_STYLE_PROPS = ['display', 'opacity', 'transform', 'pointer-events'];

export function captureOriginalStyle(element: HTMLElement): OriginalStyle {
  const original: OriginalStyle = {};
  TRACKED_STYLE_PROPS.forEach(prop => {
    original[prop] = (element.style as unknown as Record<string, string>)[prop];
  });
  return original;
}

export function applyHideTransition(element: HTMLElement): void {
  element.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
  element.style.opacity = '0';
  element.style.transform = 'translateY(-10px)';
  element.style.pointerEvents = 'none';
}

export function hideImmediately(element: HTMLElement): void {
  element.style.display = 'none';
}

export function prepareShowTransition(element: HTMLElement): void {
  element.style.display = '';
  element.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
  element.style.opacity = '0';
  element.style.transform = 'translateY(-10px)';
}

export function finishShowTransition(element: HTMLElement): void {
  element.style.opacity = '1';
  element.style.transform = 'translateY(0)';
  element.style.pointerEvents = '';
}

export function clearTransition(element: HTMLElement): void {
  element.style.transition = '';
}

/** 恢复原始样式：先清空 style 属性，再写回脚本接管前的值 */
export function restoreOriginalStyle(element: HTMLElement, original?: OriginalStyle): void {
  element.removeAttribute('style');
  if (original) {
    Object.assign(element.style, original);
  }
}
