// src/visibility/picker.ts v2.3.3
// 元素拾取器：鼠标悬停高亮页面任意元素，点击生成选择器；Alt 选父级，Esc 取消。

import logger from '../utils/logger';
import { t } from '../i18n';
import { countMatches, describeElement, generateSelector } from './selector';
import { PICKER_ID, isIgnored, pickerMarkup } from './pickerDom';

export interface PickResult {
  element: HTMLElement;
  selector: string;
  label: string;
}

export interface PickerOptions {
  onPick: (result: PickResult) => void;
  onCancel?: () => void;
}

let active = false;
let cleanup: (() => void) | null = null;

/** 启动拾取器（重复调用会先停止旧实例） */
export function startPicker(options: PickerOptions): void {
  if (active) stopPicker();

  try {
    const root = pickerMarkup();
    document.documentElement.appendChild(root);
    active = true;

    const box = root.querySelector('#dy-picker-box') as HTMLElement;
    const tip = root.querySelector('#dy-picker-tip') as HTMLElement;
    const previousCursor = document.documentElement.style.cursor;
    document.documentElement.style.cursor = 'crosshair';

    let target: HTMLElement | null = null;
    let frame = 0;
    let lastSelector = '';

    const resolveTarget = (event: MouseEvent): HTMLElement | null => {
      let element = event.target as HTMLElement | null;
      if (!element || element.nodeType !== 1 || isIgnored(element)) return null;
      if (event.altKey && element.parentElement && !isIgnored(element.parentElement)) {
        element = element.parentElement;
      }
      return element;
    };

    const draw = (): void => {
      if (!target || !document.contains(target)) {
        box.style.display = 'none';
        tip.style.display = 'none';
        return;
      }
      const rect = target.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        box.style.display = 'none';
        tip.style.display = 'none';
        return;
      }
      box.style.display = 'block';
      box.style.left = `${rect.left}px`;
      box.style.top = `${rect.top}px`;
      box.style.width = `${rect.width}px`;
      box.style.height = `${rect.height}px`;

      tip.style.display = 'block';
      tip.textContent = t('picker.hits', {
        tag: target.tagName.toLowerCase(),
        desc: describeElement(target),
        count: countMatches(lastSelector),
      });
    };

    const update = (event: MouseEvent): void => {
      const next = resolveTarget(event);
      if (!next) return;
      target = next;
      lastSelector = generateSelector(target);
      draw();
    };

    const onMove = (event: MouseEvent): void => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        update(event);
      });
    };

    const onDown = (event: MouseEvent): void => event.preventDefault();

    const onClick = (event: MouseEvent): void => {
      event.preventDefault();
      event.stopPropagation();
      const element = target || resolveTarget(event);
      if (!element) return;
      const selector = generateSelector(element);
      if (!selector) {
        logger.warn('[可见性] 该元素无法生成选择器，已跳过');
        return;
      }
      const result: PickResult = {
        element,
        selector,
        label: describeElement(element),
      };
      stopPicker();
      options.onPick(result);
    };

    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        stopPicker();
        options.onCancel?.();
      }
    };

    const onScroll = (): void => {
      if (target) draw();
    };

    document.addEventListener('mousemove', onMove, true);
    document.addEventListener('mousedown', onDown, true);
    document.addEventListener('click', onClick, true);
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onScroll, true);

    cleanup = () => {
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      document.removeEventListener('mousemove', onMove, true);
      document.removeEventListener('mousedown', onDown, true);
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('keydown', onKey, true);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onScroll, true);
      document.documentElement.style.cursor = previousCursor;
      root.remove();
      active = false;
      cleanup = null;
    };
  } catch (error) {
    logger.error('[可见性] 启动拾取器失败:', error);
    stopPicker();
  }
}

export function stopPicker(): void {
  if (cleanup) cleanup();
  const root = document.getElementById(PICKER_ID);
  if (root) root.remove();
  active = false;
}

export function isPickerActive(): boolean {
  return active;
}
