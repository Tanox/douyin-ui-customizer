// src/ui_manager/panel/liveTab.ts v2.3.4
// 「直播」标签页：直播间元素开关与弹幕样式 / 音量设置。

import { t } from '../../i18n';
import { getConfig } from '../../config';
import visibilityEngine from '../../visibility/engine';
import { checkboxField, createEl, inputField, sectionBlock } from './uiHelpers';

function ruleToggle(id: string, label: string, ruleId: string, invert = false): HTMLElement {
  const enabled = visibilityEngine.getRule(ruleId)?.enabled ?? false;
  const field = checkboxField(id, label, invert ? !enabled : enabled);
  field.input.dataset.ruleId = ruleId;
  field.input.dataset.ruleInvert = invert ? '1' : '0';
  field.input.addEventListener('change', () => {
    visibilityEngine.setRuleEnabled(ruleId, invert ? !field.input.checked : field.input.checked);
  });
  return field.wrap;
}

export function createLiveTab(): HTMLElement {
  const root = createEl('div', 'dy-live-tab', 'dy-tab-body dy-live-tab');
  const config = getConfig();
  const danmaku = config.liveUI?.danmaku;

  root.append(
    sectionBlock('live-elements', t('settings.tab.live'), [
      ruleToggle('live-showTopBar', t('settings.live.showTopBar'), 'live.topBar', true),
      ruleToggle('live-showGift', t('settings.live.showGift'), 'live.gift', true),
      ruleToggle('live-showGiftBar', t('settings.live.showGiftBar'), 'live.giftBar', true),
      ruleToggle('live-showChat', t('settings.live.showChat'), 'live.chat', true),
      ruleToggle('live-showDanmaku', t('settings.live.showDanmaku'), 'live.danmaku', true),
      ruleToggle('live-showRecommend', t('settings.live.showRecommend'), 'live.recommend', true),
      ruleToggle('live-showStats', t('settings.live.showStats'), 'live.stats', true),
    ]),
    sectionBlock('live-danmaku', t('settings.live.danmaku'), [
      inputField('danmaku-fontSize', t('settings.live.fontSize'), 'number', danmaku?.fontSize ?? 16, {
        min: 12,
        max: 36,
        step: 1,
      }).wrap,
      inputField('danmaku-color', t('settings.live.color'), 'color', danmaku?.color || '#ffffff').wrap,
      inputField('danmaku-opacity', t('settings.live.opacity'), 'range', danmaku?.opacity ?? 0.8, {
        min: 0.1,
        max: 1,
        step: 0.1,
      }).wrap,
      inputField('danmaku-maxLines', t('settings.live.maxLines'), 'number', danmaku?.maxLines ?? 5, {
        min: 1,
        max: 10,
        step: 1,
      }).wrap,
    ]),
    sectionBlock('live-volume', t('settings.live.volumeTitle'), [
      (() => {
        const field = inputField('live-volume', '', 'range', config.liveUI?.volume ?? 100, {
          min: 0,
          max: 100,
          step: 1,
        });
        field.input.setAttribute('aria-label', t('settings.live.volume'));
        field.wrap.querySelector('.dy-field-label')?.remove();
        return field.wrap;
      })(),
    ])
  );

  return root;
}
