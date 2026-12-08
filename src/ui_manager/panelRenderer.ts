// src/ui_manager/panelRenderer.ts v2.3.3
// 设置面板外壳：页签切换、通用/视频/直播/页面元素/高级五个标签页、保存与状态提示。

import type { SettingsHost } from '../ui/types';
import { t } from '../i18n';
import { getConfig } from '../config';
import visibilityEngine from '../visibility/engine';
import { saveSettings } from './settingsSaver';
import { createAdvancedTab } from './panel/advancedTab';
import { createElementsTab, type ElementsTabHandle } from './panel/elementsTab';
import { createGeneralTab } from './panel/generalTab';
import { createLiveTab } from './panel/liveTab';
import { createVideoTab } from './panel/videoTab';
import { buttonField, createEl } from './panel/uiHelpers';

// 面板级规则开关同步：同一个内置规则可能在「视频/直播」与「页面元素」两个标签各有一个复选框，
// 任一开关变化后把其余副本的勾选状态、置灰样式对齐，避免保存时互相覆盖。
const syncedPanels = new WeakSet<HTMLElement>();

function syncRuleToggles(panel: HTMLElement): void {
  panel.querySelectorAll<HTMLInputElement>('input[type="checkbox"][data-rule-id]').forEach(input => {
    const id = input.dataset.ruleId;
    if (!id) return;
    const rule = visibilityEngine.getRule(id);
    if (!rule) return;
    const checked = input.dataset.ruleInvert === '1' ? !rule.enabled : rule.enabled;
    if (input.checked !== checked) input.checked = checked;
    input.closest('.dy-rule-row')?.classList.toggle('is-off', !rule.enabled);
  });
}

function ensureRuleSync(panel: HTMLElement): void {
  if (syncedPanels.has(panel)) return;
  syncedPanels.add(panel);
  window.addEventListener('dy-visibility-changed', () => syncRuleToggles(panel));
}


const TABS = [
  { id: 'general', key: 'settings.tab.general' },
  { id: 'video', key: 'settings.tab.video' },
  { id: 'live', key: 'settings.tab.live' },
  { id: 'elements', key: 'settings.tab.elements' },
  { id: 'advanced', key: 'settings.tab.advanced' },
] as const;

type TabId = (typeof TABS)[number]['id'];
let activeTab: TabId = 'general';

function setStatus(panel: HTMLElement, message: string): void {
  const status = panel.querySelector('#dy-status') as HTMLElement | null;
  if (status) status.textContent = message;
}

/** 渲染完整设置面板（幂等：重复调用会重建内容并保留当前标签页） */
export function renderSettingsPanel(panel: HTMLElement, uiManager: SettingsHost, statusMessage?: string): void {
  ensureRuleSync(panel);
  panel.innerHTML = '';
  panel.classList.add('dy-settings-panel');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', t('settings.title'));
  const config = getConfig();
  panel.setAttribute('data-dy-theme', config.theme === 'dark' ? 'dark' : 'light');

  const header = createEl('div', 'dy-panel-header', 'dy-panel-header');
  const title = createEl('h2', 'dy-panel-title', 'dy-panel-title');
  title.textContent = t('settings.title');
  const closeBtn = buttonField('dy-panel-close', '✕', 'ghost');
  closeBtn.classList.add('dy-panel-close');
  closeBtn.setAttribute('aria-label', t('settings.close'));
  closeBtn.addEventListener('click', () => {
    panel.style.display = 'none';
  });
  header.append(title, closeBtn);

  const tabsBar = createEl('div', 'dy-panel-tabs', 'dy-tabs');
  const content = createEl('div', 'dy-panel-content', 'dy-panel-content');
  const footer = createEl('div', 'dy-panel-footer', 'dy-panel-footer');
  const saveBtn = buttonField('dy-save-btn', t('settings.save'), 'primary');
  const status = createEl('span', 'dy-status', 'dy-status');

  const tabButtons = new Map<TabId, HTMLButtonElement>();
  for (const tab of TABS) {
    const btn = createEl('button', `dy-tab-${tab.id}`, 'dy-tab-btn');
    btn.type = 'button';
    btn.textContent = t(tab.key);
    btn.dataset.tab = tab.id;
    btn.addEventListener('click', () => switchTab(tab.id));
    tabsBar.appendChild(btn);
    tabButtons.set(tab.id, btn);
  }

  const general = createGeneralTab(config);
  const video = createVideoTab();
  const live = createLiveTab();
  const advanced = createAdvancedTab({
    uiManager,
    setStatus: message => setStatus(panel, message),
    rerender: () => renderSettingsPanel(panel, uiManager),
  });
  const elements: ElementsTabHandle = createElementsTab({
    panel,
    setStatus: message => setStatus(panel, message),
  });

  const tabPanels: Record<TabId, HTMLElement> = {
    general,
    video,
    live,
    elements: elements.element,
    advanced,
  };

  function switchTab(id: TabId): void {
    activeTab = id;
    tabButtons.forEach((btn, key) => btn.classList.toggle('is-active', key === id));
    Object.entries(tabPanels).forEach(([key, element]) => {
      element.hidden = key !== id;
      element.classList.toggle('is-active', key === id);
    });
    if (id === 'elements') elements.refresh();
  }

  Object.values(tabPanels).forEach(element => content.appendChild(element));
  footer.append(saveBtn, status);
  panel.append(header, tabsBar, content, footer);

  saveBtn.addEventListener('click', async () => {
    saveBtn.disabled = true;
    try {
      const ok = await saveSettings(uiManager, panel);
      if (ok) {
        // 重建面板会重置状态栏，这里把「已保存」作为重渲染的初始提示传入
        renderSettingsPanel(panel, uiManager, t('status.saved'));
      }
    } finally {
      saveBtn.disabled = false;
    }
  });

  switchTab(activeTab);
  setStatus(panel, statusMessage ?? `${t('app.version')} ${getConfig().version}`);
}
