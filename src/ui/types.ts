// src/ui/types.ts v2.3.3
// UI 子模块所需的最小宿主接口：避免子模块反向依赖 UIManager 具体类，
// 调用方（UIManager）可按结构类型直接传入 this，无需 as unknown as 强制转换。

import type { Config } from '../config';

/** 视频 / 直播定制所需的宿主能力 */
export interface CustomizationHost {
  readonly config: Config;
  customizeControlBar(config: Config['videoUI']['controlBar']): void;
  customizeDanmaku(config: Config['liveUI']['danmaku']): void;
  applyLayout(type: string, layout: string): void;
}

/** 主题应用所需的宿主能力 */
export interface PanelHost {
  getSettingsPanel(): HTMLElement | null;
}

/** 设置面板保存与自检所需的宿主能力 */
export interface SettingsHost {
  applyAllCustomizations(): void;
  runAutoTest(): Promise<{ success: boolean; steps: string[] }>;
}
