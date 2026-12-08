// src/ui_manager/panel/advancedTab.ts v2.3.5
// 「高级」标签页：自定义 CSS / 脚本、配置导入导出、重置与自检。

import { t, setLocale } from '../../i18n';
import { exportConfig, getConfig, importConfig, resetConfig } from '../../config';
import visibilityEngine from '../../visibility/engine';
import type { SettingsHost } from '../../ui/types';
import { buttonField, buttonRow, checkboxField, createEl, sectionBlock, textareaField } from './uiHelpers';

export interface AdvancedTabOptions {
  uiManager: SettingsHost;
  setStatus: (message: string) => void;
  rerender: () => void;
}

function download(filename: string, content: string, type = 'application/json'): void {
  try {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    // 忽略下载失败
  }
}

export function createAdvancedTab(options: AdvancedTabOptions): HTMLElement {
  const root = createEl('div', 'dy-advanced-tab', 'dy-tab-body dy-advanced-tab');
  const config = getConfig();

  const cssEnabled = checkboxField('customStylesEnabled', t('settings.advanced.enableCss'), Boolean(config.customStylesEnabled));
  const css = textareaField('advanced-customCSS', t('settings.customStyles'), config.customStyles || '', 5);
  const jsEnabled = checkboxField('customScriptsEnabled', t('settings.advanced.enableScripts'), Boolean(config.customScriptsEnabled));
  const js = textareaField('advanced-customScripts', t('settings.customScripts'), config.customScripts || '', 4);

  const exportBtn = buttonField('dy-export-config', t('settings.advanced.exportConfig'), 'ghost');
  const importBtn = buttonField('dy-import-config', t('settings.advanced.importConfig'), 'ghost');
  const resetBtn = buttonField('dy-reset-config', t('settings.advanced.resetConfig'), 'danger');
  const fileInput = createEl('input', 'dy-import-config-file', 'dy-hidden-input');
  fileInput.type = 'file';
  fileInput.accept = 'application/json,.json';

  const testBtn = buttonField('dy-run-test-btn', t('settings.testing.autoTest'), 'primary');
  const testStatus = createEl('span', 'dy-test-status', 'dy-test-status');

  exportBtn.addEventListener('click', () => {
    download('douyin-ui-config.json', exportConfig());
    options.setStatus(t('status.exported'));
  });

  importBtn.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      if (!importConfig(text)) {
        options.setStatus(t('status.invalidSelector'));
        return;
      }
      const imported = getConfig();
      setLocale(imported.language.startsWith('en') ? 'en-US' : 'zh-CN');
      options.uiManager.applyAllCustomizations();
      options.rerender();
      options.setStatus(t('status.saved'));
    } finally {
      fileInput.value = '';
    }
  });

  resetBtn.addEventListener('click', () => {
    if (typeof confirm === 'function' && !confirm(t('settings.confirm.resetConfig'))) return;
    resetConfig();
    visibilityEngine.resetRules();
    const reset = getConfig();
    setLocale(reset.language.startsWith('en') ? 'en-US' : 'zh-CN');
    options.uiManager.applyAllCustomizations();
    options.rerender();
    options.setStatus(t('status.reset'));
  });

  testBtn.addEventListener('click', async () => {
    testBtn.disabled = true;
    testStatus.textContent = t('test.running');
    try {
      const result = await options.uiManager.runAutoTest();
      testStatus.textContent = result.success ? t('test.passed') : t('test.failed');
    } catch {
      testStatus.textContent = t('test.failed');
    } finally {
      testBtn.disabled = false;
    }
  });

  const ioRow = buttonRow([exportBtn, importBtn, resetBtn], 'dy-config-io');
  ioRow.appendChild(fileInput);

  root.append(
    sectionBlock('custom-assets', t('settings.advanced.styleTitle'), [
      cssEnabled.wrap,
      css.wrap,
    ]),
    sectionBlock('custom-scripts', t('settings.advanced.scriptTitle'), [
      jsEnabled.wrap,
      js.wrap,
    ]),
    sectionBlock('config-io', t('settings.advanced.configTitle'), [ioRow]),
    sectionBlock('testing', t('settings.testing.title'), [
      buttonRow([testBtn], 'dy-testing-actions'),
      testStatus,
    ])
  );

  return root;
}
