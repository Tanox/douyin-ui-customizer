// src/visibility/selector.ts v2.3.5
// 选择器工具：校验、命中统计与高亮预览；选择器反推 / 元素描述拆分至 ./selectorGenerate。

import logger from '../utils/logger';

export { generateSelector, describeElement } from './selectorGenerate';

export const MAX_SELECTOR_LENGTH = 600;

const INVALID_SELECTOR_CHARS = /[{};]/;
const PROTECTED_SELECTOR = /douyin-settings-panel|douyin-customizer-toggle|douyin-element-picker|dy-settings-panel|dy-toggle-btn/i;
// 过于宽泛的选择器会连脚本自身的面板一起隐藏，导致用户无法恢复，直接拒绝
const TOO_BROAD_SELECTOR = /^(?:html|body|:root|\*|html\s*\*|body\s*\*|body\s*>\s*\*)$/i;
// 单个裸标签（如 div）会命中页面绝大多数元素，同样视为过宽
const TAG_ONLY_SELECTOR = /^[a-zA-Z][\w-]*$/;

export type SelectorInvalidReason =
  | 'empty'
  | 'too-long'
  | 'css-injection'
  | 'protected-ui'
  | 'too-broad'
  | 'invalid-syntax'
  | 'no-match';

export interface SelectorValidation {
  valid: boolean;
  reason?: SelectorInvalidReason;
}

/** 校验选择器是否可安全注入 CSS，并可被浏览器解析 */
export function validateSelector(selector: string, requireMatch = false): SelectorValidation {
  const value = (selector || '').trim();
  if (!value) return { valid: false, reason: 'empty' };
  if (value.length > MAX_SELECTOR_LENGTH) return { valid: false, reason: 'too-long' };
  if (INVALID_SELECTOR_CHARS.test(value)) return { valid: false, reason: 'css-injection' };
  if (PROTECTED_SELECTOR.test(value)) return { valid: false, reason: 'protected-ui' };
  if (TOO_BROAD_SELECTOR.test(value)) return { valid: false, reason: 'too-broad' };
  if (TAG_ONLY_SELECTOR.test(value)) return { valid: false, reason: 'too-broad' };
  try {
    const matches = document.querySelectorAll(value);
    if (requireMatch && matches.length === 0) return { valid: false, reason: 'no-match' };
    return { valid: true };
  } catch {
    return { valid: false, reason: 'invalid-syntax' };
  }
}

/** 统计选择器当前命中的元素数量（异常时返回 -1） */
export function countMatches(selector: string, root: ParentNode = document): number {
  if (!selector) return 0;
  try {
    return root.querySelectorAll(selector).length;
  } catch {
    return -1;
  }
}

/** 短暂高亮命中的元素，便于用户确认规则是否正确 */
export function highlightMatches(selector: string, duration = 1600): number {
  try {
    const elements = Array.from(document.querySelectorAll(selector)) as HTMLElement[];
    elements.slice(0, 40).forEach(el => el.classList.add('dy-rule-preview'));
    if (elements.length > 0) {
      setTimeout(() => {
        elements.forEach(el => el.classList.remove('dy-rule-preview'));
      }, duration);
    }
    return elements.length;
  } catch (error) {
    logger.warn('[可见性] 高亮元素失败:', error);
    return 0;
  }
}
