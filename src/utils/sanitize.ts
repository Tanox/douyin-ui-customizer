// src/utils/sanitize.ts v2.3.3
// 输入清洗：数值范围收敛、CSS 颜色与变量值白名单。
// 目的：导入的配置 / 主题 JSON 属于不可信数据，直接拼进 CSS 会造成样式注入（可覆盖全站样式），
// 所有进入样式表的动态值必须先经过本模块校验。

const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const RGB_COLOR = /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(?:,\s*(?:0|1|0?\.\d+)\s*)?\)$/;
const HSL_COLOR = /^hsla?\(\s*\d{1,3}(?:\.\d+)?(?:deg)?\s*,\s*\d{1,3}%\s*,\s*\d{1,3}%\s*(?:,\s*(?:0|1|0?\.\d+)\s*)?\)$/;
const NAMED_COLOR = /^[a-zA-Z]{3,20}$/;

/** 数值收敛：非有限数回退默认值，并夹在 [min, max] 区间内 */
export function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  let num: number;
  if (typeof value === 'number') {
    num = value;
  } else if (typeof value === 'string' && value.trim() !== '') {
    num = Number(value);
  } else {
    // 清空的输入框（'' / null / undefined）按非法值处理，回退到默认值
    num = Number.NaN;
  }
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

/** 颜色白名单：十六进制 / rgb(a) / hsl(a) / 命名颜色，其余一律回退 */
export function sanitizeCssColor(value: unknown, fallback = '#FFFFFF'): string {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text || text.length > 64) return fallback;
  if (HEX_COLOR.test(text) || RGB_COLOR.test(text) || HSL_COLOR.test(text) || NAMED_COLOR.test(text)) {
    return text;
  }
  return fallback;
}

/** CSS 变量 / 主题名：仅允许字母开头，字母数字下划线短横线 */
const CSS_IDENTIFIER = /^[A-Za-z][\w-]{0,39}$/;

export function isSafeCssIdentifier(value: unknown): value is string {
  return typeof value === 'string' && CSS_IDENTIFIER.test(value);
}

/**
 * CSS 值安全性判断：主题变量值允许颜色、字体栈、长度等单位，
 * 但不允许出现能提前闭合声明 / 规则块的字符，也不允许 url()、@import、expression()。
 */
export function isSafeCssValue(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const text = value.trim();
  if (!text || text.length > 160) return false;
  if (/[{}<>;\\]/.test(text)) return false;
  if (/url\s*\(|expression\s*\(|@import|javascript:/i.test(text)) return false;
  return true;
}

/** 主题变量键名：--color-primary 这类自定义属性 */
export function isSafeCssVariableName(value: unknown): value is string {
  return typeof value === 'string' && /^--[A-Za-z][\w-]{0,39}$/.test(value);
}
