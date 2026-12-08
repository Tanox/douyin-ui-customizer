// src/ui_manager/panel/elementsTab.ts v2.3.3
// 「页面元素」标签页：当前页面信息、工具栏、筛选、规则列表与编辑器。
// 工具栏交互拆分至 ./elementsToolbar，列表渲染委托 ./ruleList，编辑器委托 ./ruleEditor。

import { t, getLocale } from '../../i18n';
import { getCurrentPage, isPageType, pageLabel, PAGE_SCOPES } from '../../visibility/pages';
import visibilityEngine from '../../visibility/engine';
import { readVisibility } from '../../visibility/store';
import type { ResolvedRule } from '../../visibility/types';
import { debounce } from '../../utils/dom';
import { renderRuleList, type RuleFilter } from './ruleList';
import { createRuleEditor } from './ruleEditor';
import { createElementsToolbar } from './elementsToolbar';
import { createEl, selectField } from './uiHelpers';

export interface ElementsTabOptions {
  panel: HTMLElement;
  setStatus: (message: string) => void;
}

export interface ElementsTabHandle {
  element: HTMLElement;
  refresh: (force?: boolean) => void;
}

export function createElementsTab(options: ElementsTabOptions): ElementsTabHandle {
  const root = createEl('div', 'dy-elements-tab', 'dy-tab-body dy-elements-tab');

  const pageInfo = createEl('div', 'dy-current-page', 'dy-current-page');
  const pageName = createEl('strong', 'dy-current-page-name', 'dy-current-page-name');
  const hint = createEl('p', 'dy-elements-hint', 'dy-hint');
  hint.textContent = t('settings.visibility.hint');
  pageInfo.append(pageName, hint);

  const pageOptions = PAGE_SCOPES.map(scope => ({ value: scope, label: pageLabel(scope, getLocale()) }));
  const filterField = selectField(
    'dy-rule-filter-page',
    t('settings.rule.page'),
    [
      { value: 'all', label: t('settings.visibility.filterAll') },
      { value: 'current', label: t('settings.visibility.filterCurrent') },
      ...pageOptions,
    ],
    'all'
  );
  const search = createEl('input', 'dy-rule-search', 'dy-input dy-search-input');
  search.type = 'search';
  search.placeholder = t('settings.visibility.search');
  const filterBar = createEl('div', 'dy-rule-filter-bar', 'dy-rule-filter-bar');
  filterBar.append(filterField.wrap, search);

  const summary = createEl('div', 'dy-rule-summary', 'dy-rule-summary');
  const list = createEl('div', 'dy-rule-list', 'dy-rule-list');
  const editor = createRuleEditor({ onSaved: () => refresh(true), setStatus: options.setStatus });
  const toolbar = createElementsToolbar({
    panel: options.panel,
    setStatus: options.setStatus,
    editor,
    onRulesChanged: () => refresh(true),
  });

  root.append(pageInfo, toolbar, filterBar, summary, list, editor.element);

  const filter: RuleFilter = { mode: 'all', search: '' };

  const refresh = (force = false): void => {
    const snapshot = force ? visibilityEngine.refresh(true) : visibilityEngine.getSnapshot();
    const locale = getLocale();
    const page = getCurrentPage();
    pageName.textContent = `${t('settings.visibility.pageNow')}: ${pageLabel(page, locale)}`;

    summary.textContent = t('settings.visibility.rulesCount', {
      active: snapshot.activeCount,
      total: snapshot.totalCount,
    });
    renderRuleList(list, snapshot.rules, page, filter, {
      onChange: () => refresh(true),
      onEdit: rule => openEditor(rule),
    });
  };

  const openEditor = (rule?: ResolvedRule): void => {
    if (!rule) {
      editor.open();
      return;
    }
    if (rule.source === 'custom') {
      const custom = readVisibility().custom.find(item => item.id === rule.id);
      if (custom) editor.open(custom);
      return;
    }
    editor.open(undefined, {
      label: rule.label,
      selector: rule.selector,
      pages: rule.pages,
      action: rule.action,
    });
  };

  filterField.select.addEventListener('change', () => {
    const value = filterField.select.value;
    if (value === 'all' || value === '*') {
      filter.mode = 'all';
      filter.page = undefined;
    } else if (value === 'current') {
      filter.mode = 'current';
      filter.page = undefined;
    } else if (isPageType(value)) {
      filter.mode = 'page';
      filter.page = value;
    }
    refresh();
  });
  search.addEventListener(
    'input',
    debounce(() => {
      filter.search = search.value;
      refresh();
    }, 200)
  );

  refresh(true);
  return { element: root, refresh };
}
