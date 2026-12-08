// src/ui/customizations/playback.ts v2.3.5
// 播放与音量偏好：把「自动播放 / 自动静音 / 直播音量」配置映射到页面 <video> 元素。

import { getConfig, type Config } from '../../config';
import { getCurrentPage, watchRoute } from '../../visibility/pages';
import { clampNumber } from '../../utils/sanitize';
import logger from '../../utils/logger';

const VIDEO_DETAIL_PAGES = new Set(['video', 'note']);

function applyToVideo(video: HTMLVideoElement, config: Config): void {
  const autoPlay = config.autoPlay !== false;
  const autoMute = config.autoMute === true;
  try {
    const wasAutoplay = video.autoplay;
    video.autoplay = autoPlay;
    if (autoMute) video.muted = true;
    // 仅在页面原本未声明自动播放时补一次 play，避免用户手动暂停后被保存操作重新播放
    if (autoPlay && !wasAutoplay && video.paused) {
      const result = video.play();
      if (result && typeof result.catch === 'function') {
        result.catch(() => {
          // 浏览器自动播放策略可能拒绝，保持页面原状态即可
        });
      }
    }
  } catch (error) {
    logger.debug('[抖音工具] 应用播放偏好失败:', error);
  }
}

function applyLiveVolume(volume: number | undefined): void {
  const level = clampNumber(volume, 0, 100, 100) / 100;
  document.querySelectorAll<HTMLVideoElement>('video').forEach(video => {
    try {
      video.muted = false;
      video.volume = level;
    } catch (error) {
      logger.debug('[抖音工具] 应用直播音量失败:', error);
    }
  });
}

/** 按当前页面应用播放偏好；直播间只调整音量，视频详情页处理自动播放与静音。 */
export function applyPlaybackPreferences(config: Config = getConfig()): void {
  const page = getCurrentPage();
  if (page === 'live') {
    applyLiveVolume(config.liveUI?.volume);
    return;
  }
  if (!VIDEO_DETAIL_PAGES.has(page)) return;

  document.querySelectorAll<HTMLVideoElement>('video').forEach(video => {
    applyToVideo(video, config);
  });
}

let syncInstalled = false;

/** SPA 路由切换后重新应用播放偏好；只注册一次。 */
export function installPlaybackSync(): void {
  if (syncInstalled) return;
  syncInstalled = true;
  watchRoute(() => {
    const config = getConfig();
    if (config.autoApply === false) return;
    applyPlaybackPreferences(config);
  });
}
