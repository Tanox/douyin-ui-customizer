// src/utils/performanceSampling.ts v2.3.5
// 采样辅助：FPS 帧循环、内存读取与有界历史写入（防止长时间运行后数组无限增长）。

import type { FpsRecord, MemoryInfo, MemoryRecord } from './performanceTypes';

/** 单个指标最多保留的样本数，约等于 3 分钟（1 秒 1 采样） */
export const MAX_SAMPLE_HISTORY = 180;
/** 单条执行 / 渲染耗时最多保留的样本数 */
export const MAX_TIMING_HISTORY = 60;

/** 有界 push：超出上限时丢弃最旧样本 */
export function pushBounded<T>(list: T[], item: T, max = MAX_SAMPLE_HISTORY): void {
  list.push(item);
  const overflow = list.length - max;
  if (overflow > 0) list.splice(0, overflow);
}

/** 读取 Chrome 的 performance.memory（其他浏览器返回 null） */
export function readMemory(): MemoryInfo | null {
  if (typeof performance === 'undefined') return null;
  const memory = (performance as unknown as { memory?: MemoryInfo }).memory;
  return memory ?? null;
}

export function createFpsRecord(fps: number): FpsRecord {
  return { timestamp: Date.now(), value: fps };
}

export function createMemoryRecord(info: MemoryInfo): MemoryRecord {
  return {
    timestamp: Date.now(),
    usedJSHeapSize: info.usedJSHeapSize,
    totalJSHeapSize: info.totalJSHeapSize,
    jsHeapSizeLimit: info.jsHeapSizeLimit,
  };
}

export interface FpsLoopOptions {
  isActive: () => boolean;
  onSample: (fps: number) => void;
}

/**
 * 启动 FPS 采样循环：每秒统计一次帧数后回调。
 * 循环内检查 isActive()，停止监控后自然退出，不需要逐帧保存 rAF 句柄。
 */
export function startFpsLoop(options: FpsLoopOptions): number | null {
  if (typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') return null;
  let last = performance.now();
  let frames = 0;

  const tick = (now: number): void => {
    if (!options.isActive()) return;
    frames += 1;
    const delta = now - last;
    if (delta >= 1000) {
      options.onSample(Math.round((frames * 1000) / delta));
      frames = 0;
      last = now;
    }
    window.requestAnimationFrame(tick);
  };

  return window.requestAnimationFrame(tick);
}
