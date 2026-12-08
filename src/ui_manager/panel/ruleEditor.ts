// src/ui_manager/panel/ruleEditor.ts v2.3.5
// 自定义规则编辑器：名称 / 页面 / 动作 / 隐藏方式 / 显示方式 / 选择器，支持拾取结果预填与实时命中提示。

import { t, getLocale } from '../../i18n';
import { PAGE_SCOPES, getCurrentPage, pageLabel } from '../../visibility/pages';
import { validateSelector, countMatches } from '../../visibility/selector';
import { ALLOWED_DISPLAY } from '../../visibility/css';
import visibilityEngine from '../../visibility/engine';
import type { CustomRule, PageScope, RuleAction } from '../../visibility/types';
import {
  buttonField,
  buttonRow,
  createEl,
  inputField,
  selectField,
  textareaField,
} from './uiHelpers';

export interface RuleEditorPreset {
  label?: string;
  selector?: string;
  pages?: PageScope[];
  action?: RuleAction;
}

export interface RuleEditorOptions {
  onSaved: () => void;
  setStatus: (message: string) => void;
}

export interface RuleEditorHandle {
  element: HTMLElement;
  open: (rule?: CustomRule, preset?: RuleEditorPreset) => void;
  close: () => void;
}

const HIDE_MODES = [
  { value: 'remove', key: 'settings.hideMode.remove' },
  { value: 'invisible', key: 'settings.hideMode.invisible' },
];

const DISPLAY_LABELS: Record<string, string> = {
  revert: 'settings.display.auto',
};

function pageOptions(): Array<{ value: string; label: string }> {
  const locale = getLocale();
  return PAGE_SCOPES.map(scope => ({
    value: scope,
    label: pageLabel(scope, locale),
  }));
}

function displayOptions(): Array<{ value: string; label: string }> {
  return ALLOWED_DISPLAY.map(value => ({
    value,
    label: DISPLAY_LABELS[value] ? t(DISPLAY_LABELS[value]) : value,
  }));
}

export function createRuleEditor(options: RuleEditorOptions): RuleEditorHandle {
  const root = createEl('div', 'dy-rule-editor', 'dy-rule-editor');
  root.hidden = true;

  const title = createEl('h4', 'dy-rule-editor-title', 'dy-rule-editor-title');
  const name = inputField('dy-rule-name', t('settings.rule.name'), 'text', '', {
    placeholder: t('settings.rule.namePlaceholder'),
    maxLength: 40,
  });
  const page = selectField('dy-rule-page', t('settings.rule.page'), pageOptions(), '*');
  const action = selectField(
    'dy-rule-action',
    t('settings.rule.action'),
    [
      { value: 'hide', label: t('settings.action.hide') },
      { value: 'show', label: t('settings.action.show') },
    ],
    'hide'
  );
  const hideMode = selectField(
    'dy-rule-hideMode',
    t('settings.rule.hideMode'),
    HIDE_MODES.map(item => ({ value: item.value, label: t(item.key) })),
    'remove'
  );
  const display = selectField('dy-rule-display', t('settings.rule.display'), displayOptions(), 'revert');
  const selector = textareaField('dy-rule-selector', t('settings.rule.selector'), '', 3);
  selector.textarea.placeholder = t('settings.rule.selectorPlaceholder');

  const hint = createEl('div', 'dy-rule-match-hint', 'dy-rule-match-hint');
  const saveBtn = buttonField('dy-rule-save', t('settings.rule.save'), 'primary');
  const cancelBtn = buttonField('dy-rule-cancel', t('settings.rule.cancel'), 'ghost');
  const actions = buttonRow([saveBtn, cancelBtn], 'dy-rule-editor-actions');

  root.append(
    title,
    name.wrap,
    page.wrap,
    action.wrap,
    hideMode.wrap,
    display.wrap,
    selector.wrap,
    hint,
    actions
  );

  let editingId: string | null = null;

  const toggleFields = (): void => {
    const isShow = action.select.value === 'show';
    hideMode.wrap.hidden = isShow;
    display.wrap.hidden = !isShow;
  };

  const updateHint = (): void => {
    const value = selector.textarea.value.trim();
    if (!value) {
      hint.textContent = t('settings.rule.pickHint');
      hint.dataset.state = 'hint';
      return;
    }
    const validation = validateSelector(value);
    if (!validation.valid) {
      hint.textContent = t('settings.visibility.invalid');
      hint.dataset.state = 'error';
      return;
    }
    hint.textContent = t('settings.rule.matchHint', { count: Math.max(0, countMatches(value)) });
    hint.dataset.state = 'ok';
  };

  const open = (rule?: CustomRule, preset?: RuleEditorPreset): void => {
    editingId = rule ? rule.id : null;
    title.textContent = rule ? t('settings.rule.editTitle') : t('settings.rule.addTitle');
    name.input.value = rule?.label || preset?.label || '';
    selector.textarea.value = rule?.selector || preset?.selector || '';
    page.select.value = rule?.pages?.[0] || preset?.pages?.[0] || getCurrentPage();
    action.select.value = rule?.action || preset?.action || 'hide';
    hideMode.select.value = rule?.hideMode || 'remove';
    display.select.value = rule?.display || 'revert';
    root.hidden = false;
    toggleFields();
    updateHint();
    root.scrollIntoView({ block: 'nearest' });
    setTimeout(() => selector.textarea.focus(), 60);
  };

  const close = (): void => {
    root.hidden = true;
    editingId = null;
  };

  action.select.addEventListener('change', toggleFields);
  selector.textarea.addEventListener('input', updateHint);
  cancelBtn.addEventListener('click', close);

  saveBtn.addEventListener('click', () => {
    const selectorValue = selector.textarea.value.trim();
    if (!validateSelector(selectorValue).valid) {
      options.setStatus(t('status.invalidSelector'));
      updateHint();
      return;
    }

    const payload = {
      label: name.input.value.trim() || selectorValue.slice(0, 40),
      selector: selectorValue,
      pages: [page.select.value as PageScope],
      action: action.select.value as RuleAction,
      hideMode: hideMode.select.value as 'remove' | 'invisible',
      display: display.select.value,
    };

    const saved = editingId
      ? visibilityEngine.updateCustomRule(editingId, payload)
      : visibilityEngine.addCustomRule(payload);

    if (!saved) {
      options.setStatus(t('status.invalidSelector'));
      return;
    }
    options.setStatus(editingId ? t('status.ruleSaved') : t('status.ruleAdded'));
    close();
    options.onSaved();
  });

  return { element: root, open, close };
}
