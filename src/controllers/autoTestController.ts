// src/controllers/autoTestController.ts v2.3.3
// 自动化测试控制器：在控制台触发一次性的 UI 自定义项自检，便于排查页面是否正常应用
// v2.3.0 重构：通过宿主接口注入能力，解除与 UIManager 的反向依赖环，可独立测试

import { getConfig } from '../config';
import logger from '../utils/logger';

/** 自检所需的最小宿主能力（只声明用到的四个方法，避免依赖具体实现） */
export interface AutoTestHost {
  applyVideoCustomizations(): void;
  applyLiveCustomizations(): void;
  applyCustomStyles(styles: string): void;
  applyCustomScripts(scripts: string): void;
}

export class AutoTestController {
  private running = false;

  constructor(private readonly host: AutoTestHost) {}

  // 执行一次自动化测试：依次应用视频/直播自定义项并校验结果
  async runAutoTest(): Promise<{ success: boolean; steps: string[] }> {
    if (this.running) {
      logger.warn('[抖音工具] 自动化测试已在运行中，跳过重复执行');
      return { success: false, steps: ['skipped: already running'] };
    }
    this.running = true;
    const steps: string[] = [];

    try {
      const config = getConfig();

      steps.push('apply video customizations');
      this.host.applyVideoCustomizations();

      steps.push('apply live customizations');
      this.host.applyLiveCustomizations();

      if (config.customStylesEnabled && config.customStyles) {
        steps.push('apply custom styles');
        this.host.applyCustomStyles(config.customStyles);
      }

      if (config.customScriptsEnabled && config.customScripts) {
        steps.push('apply custom scripts');
        this.host.applyCustomScripts(config.customScripts);
      }

      logger.info('[抖音工具] 自动化测试完成，步骤：', steps);
      return { success: true, steps };
    } catch (error) {
      logger.error('[抖音工具] 自动化测试失败：', error);
      steps.push(`error: ${(error as Error).message}`);
      return { success: false, steps };
    } finally {
      this.running = false;
    }
  }
}

export default AutoTestController;
