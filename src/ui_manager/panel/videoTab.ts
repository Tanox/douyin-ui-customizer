// src/ui_manager/panel/videoTab.ts v2.3.4
// 「视频」标签页：视频/图文页常用元素开关，全部映射到全站规则引擎的内置规则。

import { t } from '../../i18n';
import { getConfig } from '../../config';
import visibilityEngine from '../../visibility/engine';
import { checkboxField, createEl, sectionBlock } from './uiHelpers';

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

export function createVideoTab(): HTMLElement {
  const root = createEl('div', 'dy-video-tab', 'dy-tab-body dy-video-tab');
  const config = getConfig();

  root.append(
    sectionBlock('video-display', t('settings.video.showTitle'), [
      ruleToggle('video-showLike', t('settings.video.showLike'), 'video.like', true),
      ruleToggle('video-showComment', t('settings.video.showComment'), 'video.comment', true),
      ruleToggle('video-showShare', t('settings.video.showShare'), 'video.share', true),
      ruleToggle('video-showCollect', t('settings.video.showCollect'), 'video.collect', true),
      ruleToggle('video-showAuthor', t('settings.video.showAuthor'), 'video.author', true),
      ruleToggle('video-showMusic', t('settings.video.showMusic'), 'video.music', true),
      ruleToggle('video-showDescription', t('settings.video.showDescription'), 'video.desc', true),
      ruleToggle('video-showRecommend', t('settings.video.showRecommend'), 'video.recommend', true),
    ]),
    sectionBlock('video-layout', t('settings.video.hideTitle'), [
      ruleToggle('video-hideTopBar', t('settings.hideTopBar'), 'video.topBar'),
      ruleToggle('video-hideSidebar', t('settings.hideSidebar'), 'video.sidebar'),
      ruleToggle('video-hideComments', t('settings.hideComments'), 'video.commentPanel'),
      ruleToggle('video-hideActionBar', t('settings.video.hideActionBar'), 'video.actionBar'),
      ruleToggle('video-hideControlBar', t('settings.video.hideControlBar'), 'video.controlBar'),
    ]),
    sectionBlock('video-playback', t('settings.video.playbackTitle'), [
      (() => {
        const field = checkboxField('autoPlay', t('settings.autoPlay'), config.autoPlay !== false);
        return field.wrap;
      })(),
      (() => {
        const field = checkboxField('autoMute', t('settings.autoMute'), Boolean(config.autoMute));
        return field.wrap;
      })(),
    ])
  );

  const hint = createEl('p', 'dy-video-hint', 'dy-hint');
  hint.textContent = t('settings.elementsHint');
  root.appendChild(hint);
  return root;
}
