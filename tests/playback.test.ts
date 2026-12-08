// tests/playback.test.ts v2.3.5
// 播放偏好测试：视频详情页自动播放 / 静音，以及直播间音量映射。

import assert from 'node:assert/strict';
import { DEFAULT_CONFIG } from '../src/configDefaults';
import { clonePlain } from '../src/configCore';
import { applyPlaybackPreferences } from '../src/ui/customizations/playback';

function config() {
  const value = clonePlain(DEFAULT_CONFIG);
  value.autoPlay = true;
  value.autoMute = true;
  return value;
}

describe('播放偏好', () => {
  afterEach(() => {
    window.history.pushState({}, '', '/');
    document.body.innerHTML = '';
  });

  it('视频详情页应用自动播放与静音', () => {
    window.history.pushState({}, '', '/video/123456');
    document.body.innerHTML = '<video id="v"></video>';
    const video = document.getElementById('v') as HTMLVideoElement;
    let played = 0;
    Object.defineProperty(video, 'play', {
      value: () => {
        played += 1;
        return Promise.resolve();
      },
      configurable: true,
    });

    applyPlaybackPreferences(config());

    assert.equal(video.muted, true);
    assert.equal(video.autoplay, true);
    assert.equal(played, 1);
  });

  it('直播间按百分比映射音量', () => {
    window.history.pushState({}, '', '/live/888');
    document.body.innerHTML = '<video id="v"></video>';
    const video = document.getElementById('v') as HTMLVideoElement;
    video.muted = true;
    const value = config();
    value.liveUI.volume = 35;

    applyPlaybackPreferences(value);

    assert.equal(video.muted, false);
    assert.ok(Math.abs(video.volume - 0.35) < 0.0001);
  });
});
