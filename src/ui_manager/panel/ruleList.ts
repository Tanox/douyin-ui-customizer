// src/ui_manager/panel/ruleList.ts v2.3.5
// 规则列表渲染：按分组展示内置/自定义规则，提供开关、命中数、高亮预览、编辑与删除。

import { t, getLocale } from '../../i18n';
import { groupLabel } from '../../visibility/catalog';
import { highlightMatches } from '../../visibility/selector';
import visibilityEngine from '../../visibility/engine';
import type { PageType, ResolvedRule } from '../../visibility/types';
import { createEl } from './uiHelpers';

export interface RuleFilter {
  mode: 'all' | 'current' | 'page';
  page?: PageType;
  search: string;
}

export interface RuleListOptions {
  onChange: () => void;
  onEdit: (rule: ResolvedRule) => void;
}

const GROUP_ORDER = ['site', 'feed', 'video', 'live', 'user', 'search', 'message', 'music', 'topic', 'mall', 'creator', 'custom'];

function safeId(id: string): string {
  return id.replace(/[^A-Za-z0-9_-]/g, '-');
}

function ruleMatchesFilter(rule: ResolvedRule, page: PageType, filter: RuleFilter): boolean {
  const targetPage = filter.mode === 'page' && filter.page ? filter.page : page;
  if (filter.mode !== 'all' && !rule.pages.includes('*') && !rule.pages.includes(targetPage)) {
    return false;
  }
  const keyword = filter.search.trim().toLowerCase();
  if (!keyword) return true;
  return (
    rule.label.toLowerCase().includes(keyword) ||
    (rule.labelEn || '').toLowerCase().includes(keyword) ||
    rule.selector.toLowerCase().includes(keyword) ||
    rule.id.toLowerCase().includes(keyword)
  );
}

function buildRow(rule: ResolvedRule, options: RuleListOptions): HTMLElement {
  const locale = getLocale();
  const row = createEl('div', `dy-rule-row-${safeId(rule.id)}`, 'dy-rule-row');
  row.dataset.ruleId = rule.id;
  if (!rule.enabled) row.classList.add('is-off');
  if (!rule.valid) row.classList.add('is-invalid');

  const toggle = createEl('input', `dy-rule-toggle-${safeId(rule.id)}`, 'dy-checkbox dy-rule-toggle');
  toggle.type = 'checkbox';
  toggle.checked = rule.enabled;
  toggle.setAttribute('aria-label', locale.startsWith('en') ? rule.labelEn || rule.label : rule.label);
  if (rule.source === 'builtin') {
    toggle.dataset.ruleId = rule.id;
    toggle.dataset.ruleInvert = '0';
  }
  toggle.addEventListener('change', () => {
    visibilityEngine.setRuleEnabled(rule.id, toggle.checked);
    row.classList.toggle('is-off', !toggle.checked);
    options.onChange();
  });

  const textWrap = createEl('div', `dy-rule-text-${safeId(rule.id)}`, 'dy-rule-text');
  const name = createEl('span', `dy-rule-name-${safeId(rule.id)}`, 'dy-rule-name');
  name.textContent = locale.startsWith('en') ? rule.labelEn || rule.label : rule.label;
  const selector = createEl('code', `dy-rule-selector-${safeId(rule.id)}`, 'dy-rule-selector');
  selector.textContent = rule.selector;
  selector.title = rule.selector;
  textWrap.append(name, selector);
  row.append(toggle, textWrap);

  const badge = createEl('span', `dy-rule-match-${safeId(rule.id)}`, 'dy-rule-match');
  if (!rule.valid) {
    badge.textContent = t('settings.visibility.invalid');
    badge.dataset.state = 'error';
  } else if (rule.matched > 0) {
    badge.textContent = t('settings.visibility.matched', { count: rule.matched });
    badge.dataset.state = 'ok';
  } else {
    badge.textContent = t('settings.visibility.noMatch');
    badge.dataset.state = 'idle';
  }
  row.appendChild(badge);

  const actions = createEl('div', `dy-rule-actions-${safeId(rule.id)}`, 'dy-rule-actions');

  if (rule.valid && rule.matched > 0) {
    const preview = createEl('button', `dy-rule-preview-${safeId(rule.id)}`, 'dy-icon-btn');
    preview.type = 'button';
    preview.textContent = '👁';
    preview.title = t('settings.visibility.preview');
    preview.addEventListener('click', () => highlightMatches(rule.selector));
    actions.appendChild(preview);
  }

  if (rule.source === 'custom') {
    const edit = createEl('button', `dy-rule-edit-${safeId(rule.id)}`, 'dy-icon-btn');
    edit.type = 'button';
    edit.textContent = '✎';
    edit.title = t('settings.visibility.edit');
    edit.addEventListener('click', () => options.onEdit(rule));
    actions.appendChild(edit);

    const remove = createEl('button', `dy-rule-delete-${safeId(rule.id)}`, 'dy-icon-btn dy-icon-danger');
    remove.type = 'button';
    remove.textContent = '✕';
    remove.title = t('settings.visibility.delete');
    remove.addEventListener('click', () => {
      if (typeof confirm === 'function' && !confirm(t('settings.confirm.deleteRule', { name: rule.label }))) {
        return;
      }
      visibilityEngine.removeCustomRule(rule.id);
      options.onChange();
    });
    actions.appendChild(remove);
  }

  row.appendChild(actions);
  return row;
}

/** 渲染完整规则列表（按分组标题） */
export function renderRuleList(
  container: HTMLElement,
  rules: ResolvedRule[],
  page: PageType,
  filter: RuleFilter,
  options: RuleListOptions
): void {
  const locale = getLocale();
  container.innerHTML = '';

  const visible = rules.filter(rule => ruleMatchesFilter(rule, page, filter));
  if (visible.length === 0) {
    const empty = createEl('div', 'dy-rule-empty', 'dy-rule-empty');
    empty.textContent = t('settings.visibility.noResults');
    container.appendChild(empty);
    return;
  }

  const groups = new Map<string, ResolvedRule[]>();
  for (const rule of visible) {
    const key = rule.source === 'custom' ? 'custom' : rule.group;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(rule);
  }

  const orderedKeys = [
    ...GROUP_ORDER.filter(key => groups.has(key)),
    ...Array.from(groups.keys()).filter(key => !GROUP_ORDER.includes(key)),
  ];

  for (const key of orderedKeys) {
    const items = groups.get(key) || [];
    if (items.length === 0) continue;
    const group = createEl('div', `dy-rule-group-${safeId(key)}`, 'dy-rule-group');
    const heading = createEl('div', `dy-rule-group-${safeId(key)}-title`, 'dy-rule-group-title');
    heading.textContent = `${groupLabel(key as Parameters<typeof groupLabel>[0], locale)} · ${items.length}`;
    group.appendChild(heading);
    items.forEach(rule => group.appendChild(buildRow(rule, options)));
    container.appendChild(group);
  }

  if (!groups.has('custom')) {
    const group = createEl('div', 'dy-rule-group-custom-empty', 'dy-rule-group');
    const heading = createEl('div', 'dy-rule-group-custom-empty-title', 'dy-rule-group-title');
    heading.textContent = groupLabel('custom', locale);
    const empty = createEl('div', 'dy-rule-empty', 'dy-rule-empty');
    empty.textContent = t('settings.visibility.empty');
    group.append(heading, empty);
    container.appendChild(group);
  }
}
