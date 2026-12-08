// src/visibility/selector.ts v2.3.1
// 选择器工具：校验、命中统计、从页面元素反推稳定选择器、元素描述与高亮预览。

import logger from '../utils/logger';

export const MAX_SELECTOR_LENGTH = 600;
const MAX_GROUP_MATCHES = 400;

const INVALID_SELECTOR_CHARS = /[{};]/;
const PROTECTED_SELECTOR = /douyin-settings-panel|douyin-customizer-toggle|douyin-element-picker|dy-settings-panel|dy-toggle-btn/i;
// 过于宽泛的选择器会连脚本自身的面板一起隐藏，导致用户无法恢复，直接拒绝
const TOO_BROAD_SELECTOR = /^(?:html|body|:root|\*|html\s*\*|body\s*\*|body\s*>\s*\*)$/i;
// 单个裸标签（如 div）会命中页面绝大多数元素，同样视为过宽
const TAG_ONLY_SELECTOR = /^[a-zA-Z][\w-]*$/;
const STATE_CLASSES = new Set([
  'active',
  'hover',
  'focus',
  'selected',
  'playing',
  'show',
  'open',
  'disabled',
  'loaded',
]);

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

function escapeAttr(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\a ');
}

function isProtectedElement(element: Element): boolean {
  return Boolean(
    element.closest(
      '[data-dy-ignore], #douyin-settings-panel, #douyin-customizer-toggle, #douyin-element-picker'
    )
  );
}

function isStableClass(cls: string): boolean {
  if (!cls || cls.length > 40) return false;
  if (!/^[A-Za-z_][\w-]*$/.test(cls)) return false;
  if (/^css-/.test(cls)) return false;
  if (/\d{3,}/.test(cls)) return false;
  if (STATE_CLASSES.has(cls.toLowerCase())) return false;
  return true;
}

function stableClasses(element: Element, limit = 2): string[] {
  const classes = Array.from(element.classList).filter(isStableClass);
  return classes.slice(0, limit);
}

function nthOfType(element: Element): string {
  const parent = element.parentElement;
  if (!parent) return '';
  const sameTag = Array.from(parent.children).filter(child => child.tagName === element.tagName);
  if (sameTag.length <= 1) return '';
  return `:nth-of-type(${sameTag.indexOf(element) + 1})`;
}

/** 语义锚点：data-e2e / data-testid / 稳定 id */
function semanticSegment(element: Element): string {
  const e2e = element.getAttribute('data-e2e');
  if (e2e && e2e.length <= 80) {
    return `[data-e2e="${escapeAttr(e2e)}"]`;
  }
  const testId = element.getAttribute('data-testid');
  if (testId && testId.length <= 80) {
    return `[data-testid="${escapeAttr(testId)}"]`;
  }
  const id = element.id;
  if (id && id.length >= 3 && id.length <= 50 && /^[A-Za-z][\w-]*$/.test(id) && !/\d{3,}/.test(id)) {
    return `#${id}`;
  }
  return '';
}

function tagSegment(element: Element, withNth: boolean): string {
  const tag = element.tagName.toLowerCase();
  const classes = stableClasses(element);
  const base = tag + classes.map(cls => `.${cls}`).join('');
  return withNth ? base + nthOfType(element) : base;
}

/** 从元素生成可复用的 CSS 选择器：优先语义属性，其次稳定路径 */
export function generateSelector(element: HTMLElement): string {
  if (!element || element.nodeType !== 1 || isProtectedElement(element)) return '';

  const anchor = semanticSegment(element);
  if (anchor) {
    const count = countMatches(anchor);
    if (count > 0 && count <= MAX_GROUP_MATCHES) return anchor;
  }

  // 自身没有语义属性时，优先借用最近语义祖先（data-e2e 容器），避免生成脆弱的标签路径
  let parent = element.parentElement;
  let up = 0;
  while (parent && up < 5) {
    const parentAnchor = semanticSegment(parent);
    if (parentAnchor) {
      const count = countMatches(parentAnchor);
      if (count > 0 && count <= MAX_GROUP_MATCHES) return parentAnchor;
    }
    parent = parent.parentElement;
    up += 1;
  }

  let current: HTMLElement | null = element;
  let path = '';
  let depth = 0;

  while (current && depth < 6) {
    const seg = semanticSegment(current) || tagSegment(current, false);
    path = path ? `${seg} > ${path}` : seg;

    const count = countMatches(path);
    if (count === 1 || (semanticSegment(current) && count > 1)) {
      return path;
    }
    current = current.parentElement;
    depth += 1;
  }

  // 兜底：自下而上补全到 body，并强制 nth-of-type 保证唯一
  current = element;
  path = '';
  while (current && current !== document.documentElement) {
    path = path ? `${tagSegment(current, true)} > ${path}` : tagSegment(current, true);
    if (current === document.body) break;
    current = current.parentElement;
  }

  if (countMatches(path) > 0) return path;

  // 最后兜底：返回首个语义锚点或带序号的标签，保证不产生非法/过宽选择器
  return anchor || tagSegment(element, true) || element.tagName.toLowerCase();
}

/** 页面元素的简短描述，用于自动命名规则 */
export function describeElement(element: HTMLElement): string {
  if (!element) return '';
  const aria = element.getAttribute('aria-label');
  if (aria) return aria.trim().slice(0, 30);
  const title = element.getAttribute('title');
  if (title) return title.trim().slice(0, 30);
  const e2e = element.getAttribute('data-e2e');
  if (e2e) return e2e.slice(0, 30);
  const text = (element.textContent || '').replace(/\s+/g, ' ').trim();
  if (text) return text.slice(0, 24);
  return element.tagName.toLowerCase();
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
