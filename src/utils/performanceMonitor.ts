// src/utils/performanceMonitor.ts v2.3.4
// 性能监控器实现：FPS / 内存 / 执行时间采集与健康检查。
// 采样循环、有界历史与读数拆分至 ./performanceSampling。

import logger from './logger';
import type {
  PerformanceMonitorOptions,
  MemoryInfo,
  PerformanceHealth,
  WatchResult,
  PerformanceMetrics
} from './performanceTypes';
import { computeHealth, createWatcher, averageOf, buildMetricsSnapshot, emptyMetrics, formatReport } from './performanceReporting';
import {
  MAX_TIMING_HISTORY,
  createFpsRecord,
  createMemoryRecord,
  pushBounded,
  readMemory,
  startFpsLoop,
} from './performanceSampling';

class PerformanceMonitor {
  private enableFpsMonitor: boolean;
  private enableMemoryMonitor: boolean;
  private sampleInterval: number;
  private metrics: PerformanceMetrics;
  private isMonitoring: boolean;
  private fpsMonitorId: number | null;
  private memoryMonitorId: ReturnType<typeof setInterval> | null;
  private fpsHistory: number[];
  private maxFpsHistory: number;

  constructor(options: PerformanceMonitorOptions = {}) {
    this.enableFpsMonitor = options.enableFpsMonitor !== false;
    this.enableMemoryMonitor = options.enableMemoryMonitor !== false;
    this.sampleInterval = options.sampleInterval || 1000;

    this.metrics = {
      fps: [],
      memory: [],
      executionTimes: {},
      renderTimes: []
    };

    this.isMonitoring = false;
    this.fpsMonitorId = null;
    this.memoryMonitorId = null;
    this.fpsHistory = [];
    this.maxFpsHistory = 60;
  }

  startMonitoring(): void {
    if (this.isMonitoring) return;
    this.isMonitoring = true;

    if (this.enableFpsMonitor) {
      this.fpsMonitorId = startFpsLoop({
        isActive: () => this.isMonitoring,
        onSample: fps => this._recordFps(fps),
      });
    }

    if (this.enableMemoryMonitor && readMemory()) {
      this.memoryMonitorId = setInterval(() => {
        this._collectMemoryMetrics();
      }, this.sampleInterval);
    }
  }

  stopMonitoring(): void {
    if (!this.isMonitoring) return;

    this.isMonitoring = false;

    if (this.fpsMonitorId !== null) {
      cancelAnimationFrame(this.fpsMonitorId);
      this.fpsMonitorId = null;
    }

    if (this.memoryMonitorId !== null) {
      clearInterval(this.memoryMonitorId);
      this.memoryMonitorId = null;
    }
  }

  private _recordFps(fps: number): void {
    pushBounded(this.fpsHistory, fps, this.maxFpsHistory);
    pushBounded(this.metrics.fps, createFpsRecord(fps));
  }

  private _collectMemoryMetrics(): void {
    const info = readMemory();
    if (!info) return;
    pushBounded(this.metrics.memory, createMemoryRecord(info));
  }

  measureExecutionTime<T>(id: string, fn: () => T): T {
    const startTime = performance.now();

    try {
      const result = fn();
      const duration = performance.now() - startTime;

      if (!this.metrics.executionTimes[id]) {
        this.metrics.executionTimes[id] = [];
      }
      pushBounded(this.metrics.executionTimes[id], { timestamp: Date.now(), duration }, MAX_TIMING_HISTORY);

      return result;
    } catch (error) {
      logger.error(`测量执行时间出错 [${id}]:`, error);
      throw error;
    }
  }

  startRenderMeasurement(): () => number {
    const startTime = performance.now();

    return (): number => {
      const duration = performance.now() - startTime;
      pushBounded(this.metrics.renderTimes, { timestamp: Date.now(), duration }, MAX_TIMING_HISTORY);
      return duration;
    };
  }

  getCurrentFps(): number {
    if (this.fpsHistory.length === 0) return 0;
    return this.fpsHistory[this.fpsHistory.length - 1];
  }

  getAverageFps(samples: number = 10): number {
    return averageOf(this.fpsHistory, samples);
  }

  getMemoryInfo(): MemoryInfo | null {
    const memory = readMemory();
    if (!memory) return null;

    return {
      usedJSHeapSize: memory.usedJSHeapSize,
      totalJSHeapSize: memory.totalJSHeapSize,
      jsHeapSizeLimit: memory.jsHeapSizeLimit,
      usedPercent: Math.round((memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100)
    };
  }

  getMetrics() {
    return buildMetricsSnapshot(
      this.metrics,
      this.getCurrentFps(),
      this.getAverageFps(),
      this.getMemoryInfo()
    );
  }

  clearMetrics(): void {
    this.metrics = emptyMetrics();
    this.fpsHistory = [];
  }

  exportReport(): string {
    return formatReport(this.getMetrics());
  }

  checkPerformanceHealth(): PerformanceHealth {
    return computeHealth(this.getAverageFps(), this.getMemoryInfo());
  }

  watchPerformance(callback: (health: PerformanceHealth) => void): WatchResult {
    const stop = createWatcher(() => this.checkPerformanceHealth(), callback);
    return { stop };
  }
}

const defaultPerformanceMonitor = new PerformanceMonitor();

export { PerformanceMonitor, defaultPerformanceMonitor };
export default defaultPerformanceMonitor;
