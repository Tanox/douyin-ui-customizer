// src/ui_manager/panel/uiHelpers.ts v2.3.2
// 面板通用 UI 构件：区块、字段、复选框、下拉、按钮，统一带语义化 id。

export type FieldOption = { value: string; label: string };

export function createEl<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  id?: string,
  className?: string
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (id) element.id = id;
  if (className) element.className = className;
  return element;
}

/** 带标题的区块 */
export function sectionBlock(id: string, title: string, children: HTMLElement[]): HTMLElement {
  const section = createEl('div', `dy-section-${id}`, 'dy-section');
  const heading = createEl('h3', `dy-section-${id}-title`, 'dy-section-title');
  heading.textContent = title;
  section.appendChild(heading);
  children.forEach(child => section.appendChild(child));
  return section;
}

/** 复选框字段，返回 label 与 input，便于调用方绑定事件 */
export function checkboxField(
  id: string,
  labelText: string,
  checked: boolean
): { wrap: HTMLLabelElement; input: HTMLInputElement } {
  const wrap = createEl('label', `dy-field-${id}`, 'dy-field dy-field-checkbox');
  const input = createEl('input', id, 'dy-checkbox');
  input.type = 'checkbox';
  input.checked = checked;
  const text = createEl('span', `dy-field-${id}-text`, 'dy-field-text');
  text.textContent = labelText;
  wrap.appendChild(input);
  wrap.appendChild(text);
  return { wrap, input };
}

/** 下拉字段 */
export function selectField(
  id: string,
  labelText: string,
  options: FieldOption[],
  value: string
): { wrap: HTMLElement; select: HTMLSelectElement } {
  const wrap = createEl('div', `dy-field-${id}`, 'dy-field');
  const label = createEl('label', `dy-field-${id}-label`, 'dy-field-label');
  label.textContent = labelText;
  label.htmlFor = id;
  const select = createEl('select', id, 'dy-select');
  for (const option of options) {
    const item = createEl('option');
    item.value = option.value;
    item.textContent = option.label;
    if (option.value === value) item.selected = true;
    select.appendChild(item);
  }
  wrap.appendChild(label);
  wrap.appendChild(select);
  return { wrap, select };
}

/** 输入字段（text / number / color / range） */
export function inputField(
  id: string,
  labelText: string,
  type: string,
  value: string | number,
  extra: Record<string, string | number | boolean> = {}
): { wrap: HTMLElement; input: HTMLInputElement } {
  const wrap = createEl('div', `dy-field-${id}`, 'dy-field');
  const label = createEl('label', `dy-field-${id}-label`, 'dy-field-label');
  label.textContent = labelText;
  label.htmlFor = id;
  const input = createEl('input', id, 'dy-input');
  input.type = type;
  input.value = String(value);
  Object.assign(input, extra);
  wrap.appendChild(label);
  wrap.appendChild(input);
  return { wrap, input };
}

/** 多行文本字段 */
export function textareaField(
  id: string,
  labelText: string,
  value: string,
  rows = 4
): { wrap: HTMLElement; textarea: HTMLTextAreaElement } {
  const wrap = createEl('div', `dy-field-${id}`, 'dy-field dy-field-block');
  const label = createEl('label', `dy-field-${id}-label`, 'dy-field-label');
  label.textContent = labelText;
  label.htmlFor = id;
  const textarea = createEl('textarea', id, 'dy-textarea');
  textarea.value = value;
  textarea.rows = rows;
  wrap.appendChild(label);
  wrap.appendChild(textarea);
  return { wrap, textarea };
}

/** 按钮 */
export function buttonField(
  id: string,
  labelText: string,
  variant: 'primary' | 'ghost' | 'danger' = 'ghost'
): HTMLButtonElement {
  const btn = createEl('button', id, `dy-btn dy-btn-${variant}`);
  btn.type = 'button';
  btn.textContent = labelText;
  return btn;
}

/** 一组横向排列的按钮 */
export function buttonRow(buttons: HTMLElement[], id?: string): HTMLElement {
  const row = createEl('div', id, 'dy-btn-row');
  buttons.forEach(btn => row.appendChild(btn));
  return row;
}
