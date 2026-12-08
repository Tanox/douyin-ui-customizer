// src/ui_manager/panel/elementsTab.ts v2.3.1
// 「页面元素」标签页：当前页面信息、拾取/添加/导入导出工具栏、筛选、规则列表与编辑器。

import { t, getLocale } from '../../i18n';
import { getCurrentPage, isPageType, pageLabel, PAGE_SCOPES } from '../../visibility/pages';
import visibilityEngine from '../../visibility/engine';
import { readVisibility } from '../../visibility/store';
import { startPicker } from '../../visibility/picker';
import type { ResolvedRule } from '../../visibility/types';
import { debounce } from '../../utils/dom';
import { renderRuleList, type RuleFilter } from './ruleList';
import { createRuleEditor } from './ruleEditor';
import {
  buttonField,
  buttonRow,
  createEl,
  selectField,
} from './uiHelpers';

export interface ElementsTabOptions {
  panel: HTMLElement;
  setStatus: (message: string) => void;
}

export interface ElementsTabHandle {
  element: HTMLElement;
  refresh: (force?: boolean) => void;
}

function downloadRules(json: string): void {
  try {
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'douyin-ui-rules.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    // 下载失败时忽略，剪贴板路径仍然可用
  }
}

export function createElementsTab(options: ElementsTabOptions): ElementsTabHandle {
  const root = createEl('div', 'dy-elements-tab', 'dy-tab-body dy-elements-tab');

  const pageInfo = createEl('div', 'dy-current-page', 'dy-current-page');
  const pageName = createEl('strong', 'dy-current-page-name', 'dy-current-page-name');
  const hint = createEl('p', 'dy-elements-hint', 'dy-hint');
  hint.textContent = t('settings.visibility.hint');
  pageInfo.append(pageName, hint);

  const pickBtn = buttonField('dy-pick-element', t('settings.visibility.pick'), 'primary');
  const addBtn = buttonField('dy-add-rule', t('settings.visibility.add'), 'ghost');
  const exportBtn = buttonField('dy-export-rules', t('settings.visibility.export'), 'ghost');
  const importBtn = buttonField('dy-import-rules', t('settings.visibility.import'), 'ghost');
  const resetBtn = buttonField('dy-reset-rules', t('settings.visibility.reset'), 'danger');
  const importInput = createEl('input', 'dy-import-rules-file', 'dy-hidden-input');
  importInput.type = 'file';
  importInput.accept = 'application/json,.json';

  const toolbar = buttonRow([pickBtn, addBtn, exportBtn, importBtn, resetBtn], 'dy-elements-toolbar');
  toolbar.appendChild(importInput);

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

  pickBtn.addEventListener('click', () => {
    options.panel.style.display = 'none';
    startPicker({
      onPick: result => {
        options.panel.style.display = 'flex';
        editor.open(undefined, {
          label: result.label,
          selector: result.selector,
          pages: [getCurrentPage()],
          action: 'hide',
        });
      },
      onCancel: () => {
        options.panel.style.display = 'flex';
        options.setStatus(t('status.pickCanceled'));
      },
    });
  });

  addBtn.addEventListener('click', () => editor.open());

  exportBtn.addEventListener('click', () => {
    const json = visibilityEngine.exportRules();
    const clipboard = navigator.clipboard;
    if (clipboard && typeof clipboard.writeText === 'function') {
      clipboard.writeText(json).then(
        () => options.setStatus(t('status.exported')),
        () => downloadRules(json)
      );
    } else {
      downloadRules(json);
    }
  });

  importBtn.addEventListener('click', () => importInput.click());
  importInput.addEventListener('change', async () => {
    const file = importInput.files && importInput.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = visibilityEngine.importRules(text);
      options.setStatus(t('status.imported', { added: result.added, skipped: result.skipped }));
      refresh(true);
    } catch {
      options.setStatus(t('status.invalidSelector'));
    } finally {
      importInput.value = '';
    }
  });

  resetBtn.addEventListener('click', () => {
    if (typeof confirm === 'function' && !confirm(t('settings.visibility.reset'))) return;
    visibilityEngine.resetRules();
    options.setStatus(t('status.rulesReset'));
    refresh(true);
  });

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
