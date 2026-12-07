// tests/autoTestController.test.ts
// 验证自检控制器通过宿主接口注入能力，不再反向依赖 UIManager 单例。

import assert from 'node:assert/strict';
import AutoTestController from '../src/controllers/autoTestController';

class FakeHost {
  calls: string[] = [];
  applyVideoCustomizations(): void {
    this.calls.push('video');
  }
  applyLiveCustomizations(): void {
    this.calls.push('live');
  }
  applyCustomStyles(): void {
    this.calls.push('styles');
  }
  applyCustomScripts(): void {
    this.calls.push('scripts');
  }
}

class BrokenHost extends FakeHost {
  applyVideoCustomizations(): void {
    throw new Error('boom');
  }
}

describe('AutoTestController 宿主注入', () => {
  it('按顺序调用宿主能力并返回步骤', async () => {
    const host = new FakeHost();
    const result = await new AutoTestController(host).runAutoTest();

    assert.equal(result.success, true);
    assert.deepEqual(host.calls, ['video', 'live']);
    assert.deepEqual(result.steps, ['apply video customizations', 'apply live customizations']);
  });

  it('宿主异常时返回失败步骤而不抛出', async () => {
    const result = await new AutoTestController(new BrokenHost()).runAutoTest();

    assert.equal(result.success, false);
    assert.ok(result.steps.some(step => step.startsWith('error: boom')));
  });
});
