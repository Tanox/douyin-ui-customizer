// src/ui_manager/settingsSaver.ts v2.3.4
// 面板表单 -> 配置：收集字段、校验、持久化、同步规则开关并立即应用。

import logger from '../utils/logger';
import { getConfig, setConfig } from '../config';
import type { Config } from '../config';
import type { SettingsHost } from '../ui/types';
import visibilityEngine from '../visibility/engine';
import { validateConfig } from '../configCore';
import { t } from '../i18n';
import { clampNumber } from '../utils/sanitize';
import { isDangerousScript } from './customAsset';

function readCheckbox(panel: HTMLElement, id: string): boolean | null {
  const el = panel.querySelector(`#${id}`) as HTMLInputElement | null;
  return el ? el.checked : null;
}

function readValue(panel: HTMLElement, id: string): string | null {
  const el = panel.querySelector(`#${id}`) as HTMLInputElement | HTMLTextAreaElement | null;
  return el ? el.value : null;
}

/** 收集面板中的规则开关：data-rule-id + data-rule-invert */
export function collectRuleOverrides(panel: HTMLElement): Record<string, boolean> {
  const overrides: Record<string, boolean> = {};
  panel.querySelectorAll<HTMLInputElement>('input[type="checkbox"][data-rule-id]').forEach(input => {
    const id = input.dataset.ruleId;
    if (!id) return;
    overrides[id] = input.dataset.ruleInvert === '1' ? !input.checked : input.checked;
  });
  return overrides;
}

/** 从面板表单读取所有配置项并写入 config 对象 */
export function collectSettingsFromPanel(panel: HTMLElement, config: Config): void {
  const themeRadio = panel.querySelector('input[type="radio"][name="theme"]:checked') as HTMLInputElement | null;
  if (themeRadio) config.theme = themeRadio.value as Config['theme'];
  // darkMode 由主题派生，兼容旧配置字段，避免两个开关互相矛盾
  config.darkMode = config.theme === 'dark';

  const language = readValue(panel, 'language');
  if (language) {
    config.language = language;
    if (!config.general) config.general = {} as Config['general'];
    config.general.language = language;
  }

  const autoApply = readCheckbox(panel, 'autoApply');
  if (autoApply !== null) config.autoApply = autoApply;

  const autoPlay = readCheckbox(panel, 'autoPlay');
  if (autoPlay !== null) config.autoPlay = autoPlay;
  const autoMute = readCheckbox(panel, 'autoMute');
  if (autoMute !== null) config.autoMute = autoMute;

  const customStylesEnabled = readCheckbox(panel, 'customStylesEnabled');
  if (customStylesEnabled !== null) config.customStylesEnabled = customStylesEnabled;
  const customStyles = readValue(panel, 'advanced-customCSS');
  if (customStyles !== null) {
    config.customStyles = customStyles;
    if (!config.advanced) config.advanced = {} as Config['advanced'];
    config.advanced.customCSS = customStyles;
  }

  const customScriptsEnabled = readCheckbox(panel, 'customScriptsEnabled');
  if (customScriptsEnabled !== null) config.customScriptsEnabled = customScriptsEnabled;
  const customScripts = readValue(panel, 'advanced-customScripts');
  if (customScripts !== null) {
    config.customScripts = customScripts;
    if (!config.advanced) config.advanced = {} as Config['advanced'];
    config.advanced.customScripts = customScripts.split('\n').map(item => item.trim()).filter(Boolean);
  }

  if (!config.liveUI) config.liveUI = {} as Config['liveUI'];
  if (!config.liveUI.danmaku) config.liveUI.danmaku = {} as Config['liveUI']['danmaku'];
  const fontSize = readValue(panel, 'danmaku-fontSize');
  const color = readValue(panel, 'danmaku-color');
  const opacity = readValue(panel, 'danmaku-opacity');
  const maxLines = readValue(panel, 'danmaku-maxLines');
  // 输入框可能被清空：统一收敛到合法区间，避免写入 NaN 造成样式失效
  config.liveUI.danmaku.fontSize = clampNumber(fontSize, 12, 36, config.liveUI.danmaku.fontSize ?? 16);
  if (color !== null) config.liveUI.danmaku.color = color.toUpperCase();
  config.liveUI.danmaku.opacity = clampNumber(opacity, 0.1, 1, config.liveUI.danmaku.opacity ?? 0.8);
  config.liveUI.danmaku.maxLines = clampNumber(maxLines, 1, 10, config.liveUI.danmaku.maxLines ?? 5);

  const volume = readValue(panel, 'live-volume');
  if (volume !== null) {
    config.liveUI.volume = clampNumber(volume, 0, 100, config.liveUI.volume ?? 100);
  }

  if (!config.videoUI) config.videoUI = {} as Config['videoUI'];
  if (!config.videoUI.playback) config.videoUI.playback = {} as Config['videoUI']['playback'];
  config.videoUI.playback.autoPlay = config.autoPlay !== false;
}

/** 基础配置校验统一委托给 configCore，避免面板与配置模块各持一套规则 */
export { validateConfig as basicValidateConfig } from '../configCore';

function confirmScripts(scriptText: string): boolean {
  if (!scriptText.trim()) return true;
  if (typeof confirm !== 'function') return true;
  if (isDangerousScript(scriptText)) {
    return confirm(t('settings.confirm.dangerousScript'));
  }
  return true;
}

/** 从面板保存设置：收集 -> 校验 -> 落库 -> 应用，返回是否成功 */
export async function saveSettings(uiManager: SettingsHost, panel: HTMLElement): Promise<boolean> {
  try {
    const config = getConfig();
    collectSettingsFromPanel(panel, config);
    const overrides = collectRuleOverrides(panel);

    const result = validateConfig(config);
    if (!result.valid) {
      if (typeof alert === 'function') alert(`${t('settings.error.invalidConfig')}\n${result.issues.join('\n')}`);
      return false;
    }

    if (config.customScriptsEnabled && !confirmScripts(config.customScripts || '')) {
      return false;
    }

    setConfig(config);
    visibilityEngine.setBuiltinEnabled(overrides);
    uiManager.applyAllCustomizations();
    window.dispatchEvent(new CustomEvent('config-changed'));
    logger.info('Settings saved from panel');
    return true;
  } catch (error) {
    logger.error('保存设置失败:', error);
    if (typeof alert === 'function') alert(t('settings.error.saveFailed'));
    return false;
  }
}
