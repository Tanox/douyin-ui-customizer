// src/ui_manager/panel/generalTab.ts v2.3.4
// 「通用」标签页：主题、语言与自动应用设置。

import { t } from '../../i18n';
import type { Config } from '../../config';
import { checkboxField, createEl, sectionBlock } from './uiHelpers';

export function createGeneralTab(config: Config): HTMLElement {
  const root = createEl('div', 'dy-general-tab', 'dy-tab-body dy-general-tab');

  const themeWrap = createEl('div', 'dy-theme-wrap', 'dy-choice-row');
  (['light', 'dark'] as const).forEach(value => {
    const label = createEl('label', `dy-theme-label-${value}`, 'dy-choice');
    const input = createEl('input', `theme-${value}`, 'dy-radio');
    input.type = 'radio';
    input.name = 'theme';
    input.value = value;
    input.checked = config.theme === value;
    const text = createEl('span', `dy-theme-text-${value}`);
    text.textContent = value === 'light' ? t('theme.light') : t('theme.dark');
    label.append(input, text);
    themeWrap.appendChild(label);
  });

  const languageWrap = createEl('div', 'dy-language-wrap', 'dy-field');
  const language = createEl('select', 'language', 'dy-select');
  language.setAttribute('aria-label', t('settings.language'));
  [
    { value: 'zh-CN', label: t('lang.zh') },
    { value: 'en-US', label: t('lang.en') },
  ].forEach(option => {
    const item = createEl('option');
    item.value = option.value;
    item.textContent = option.label;
    if ((config.language || 'zh-CN').startsWith(option.value.slice(0, 2))) item.selected = true;
    language.appendChild(item);
  });
  languageWrap.append(language);

  const autoApply = checkboxField('autoApply', t('settings.testing.autoApply'), config.autoApply !== false);

  root.append(
    sectionBlock('theme', t('settings.theme'), [themeWrap]),
    sectionBlock('language', t('settings.language'), [languageWrap]),
    sectionBlock('behavior', t('settings.behavior'), [autoApply.wrap])
  );

  return root;
}
