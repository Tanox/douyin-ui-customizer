// src/ui_manager/panel/elementsToolbar.ts v2.3.4
// 「页面元素」工具栏：拾取、手动添加、导入、导出与清空规则。
// 交互回调通过参数注入，本模块不持有标签页的列表状态。

import { t } from '../../i18n';
import { getCurrentPage } from '../../visibility/pages';
import visibilityEngine from '../../visibility/engine';
import { startPicker } from '../../visibility/picker';
import type { RuleEditorHandle } from './ruleEditor';
import { buttonField, buttonRow, createEl } from './uiHelpers';

export interface ElementsToolbarOptions {
  panel: HTMLElement;
  setStatus: (message: string) => void;
  editor: RuleEditorHandle;
  onRulesChanged: () => void;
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

export function createElementsToolbar(options: ElementsToolbarOptions): HTMLElement {
  const { panel, setStatus, editor, onRulesChanged } = options;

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

  pickBtn.addEventListener('click', () => {
    panel.style.display = 'none';
    startPicker({
      onPick: result => {
        panel.style.display = 'flex';
        editor.open(undefined, {
          label: result.label,
          selector: result.selector,
          pages: [getCurrentPage()],
          action: 'hide',
        });
      },
      onCancel: () => {
        panel.style.display = 'flex';
        setStatus(t('status.pickCanceled'));
      },
    });
  });

  addBtn.addEventListener('click', () => editor.open());

  exportBtn.addEventListener('click', () => {
    const json = visibilityEngine.exportRules();
    const clipboard = navigator.clipboard;
    if (clipboard && typeof clipboard.writeText === 'function') {
      clipboard.writeText(json).then(
        () => setStatus(t('status.exported')),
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
      setStatus(t('status.imported', { added: result.added, skipped: result.skipped }));
      onRulesChanged();
    } catch {
      setStatus(t('status.invalidSelector'));
    } finally {
      importInput.value = '';
    }
  });

  resetBtn.addEventListener('click', () => {
    if (typeof confirm === 'function' && !confirm(t('settings.confirm.resetRules'))) return;
    visibilityEngine.resetRules();
    setStatus(t('status.rulesReset'));
    onRulesChanged();
  });

  return toolbar;
}
