// src/ui_manager/panel/generalTab.ts v2.3.0
// 「通用」标签页：主题、语言、暗黑模式、自动应用与版本信息。

import { t } from '../../i18n';
import { version } from '../../version';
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
  const languageLabel = createEl('label', 'dy-language-label', 'dy-field-label');
  languageLabel.textContent = t('settings.language');
  languageLabel.htmlFor = 'language';
  const language = createEl('select', 'language', 'dy-select');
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
  languageWrap.append(languageLabel, language);

  const dark = checkboxField('darkMode', t('settings.darkMode'), Boolean(config.darkMode));
  const autoApply = checkboxField('autoApply', t('settings.testing.autoApply'), config.autoApply !== false);

  const footer = createEl('p', 'dy-version-info', 'dy-hint dy-version-info');
  footer.textContent = `${t('app.name')} · ${t('app.version')} ${version}`;

  root.append(
    sectionBlock('theme', t('settings.theme'), [themeWrap]),
    sectionBlock('language', t('settings.language'), [languageWrap]),
    sectionBlock('behavior', t('settings.tab.general'), [dark.wrap, autoApply.wrap]),
    footer
  );

  return root;
}
