// src/visibility/pickerDom.ts v2.3.5
// 元素拾取器的 DOM 结构与忽略判断（与交互逻辑解耦，便于复用与测试）。

import { t } from '../i18n';

export const PICKER_ID = 'douyin-element-picker';
export const IGNORE_SELECTOR =
  '[data-dy-ignore], #douyin-settings-panel, #douyin-customizer-toggle, #douyin-element-picker';

/** 脚本自身的 UI 不参与拾取，避免用户把面板本身隐藏掉 */
export function isIgnored(element: Element | null): boolean {
  return !element || Boolean(element.closest(IGNORE_SELECTOR));
}

/** 构建拾取器骨架：高亮框、描述提示与操作条 */
export function pickerMarkup(): HTMLElement {
  const root = document.createElement('div');
  root.id = PICKER_ID;
  root.setAttribute('data-dy-ignore', '');

  // 使用 DOM API 构建（不拼 innerHTML），多语言文案不参与 HTML 解析
  const box = document.createElement('div');
  box.id = 'dy-picker-box';
  box.className = 'dy-picker-box';

  const tip = document.createElement('div');
  tip.id = 'dy-picker-tip';
  tip.className = 'dy-picker-tip';

  const bar = document.createElement('div');
  bar.id = 'dy-picker-bar';
  bar.className = 'dy-picker-bar';

  const tipText = document.createElement('span');
  tipText.id = 'dy-picker-tip-text';
  tipText.textContent = t('picker.tip');

  const keys = document.createElement('span');
  keys.id = 'dy-picker-keys';
  keys.className = 'dy-picker-keys';
  keys.textContent = t('picker.keys');

  bar.append(tipText, keys);
  root.append(box, tip, bar);
  return root;
}
