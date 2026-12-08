// tests/toggleDrag.test.ts v2.3.3
// 悬浮按钮坐标限制逻辑：确保拖拽与窗口缩放后按钮始终完整留在视口内。

import assert from 'node:assert/strict';
import { clampTogglePosition, makeToggleButtonDraggable } from '../src/ui/core/toggleDrag';

describe('toggleDrag.clampTogglePosition', () => {
  it('正常坐标保持整数结果', () => {
    assert.deepEqual(clampTogglePosition(120.4, 88.6, 96, 36, 1280, 720), { x: 120, y: 89 });
  });

  it('超出左上边界时归零', () => {
    assert.deepEqual(clampTogglePosition(-30, -12, 96, 36, 1280, 720), { x: 0, y: 0 });
  });

  it('超出右下边界时贴边', () => {
    assert.deepEqual(clampTogglePosition(2000, 900, 96, 36, 1280, 720), { x: 1184, y: 684 });
  });

  it('视口小于按钮尺寸时返回零', () => {
    assert.deepEqual(clampTogglePosition(50, 40, 420, 120, 300, 100), { x: 0, y: 0 });
  });
});

describe('toggleDrag.makeToggleButtonDraggable', () => {
  it('拖动超过阈值后写入坐标并标记抑制点击', () => {
    localStorage.clear();
    const button = document.createElement('button');
    button.style.position = 'fixed';
    button.style.left = '20px';
    button.style.top = '20px';
    document.body.appendChild(button);

    Object.defineProperty(button, 'offsetWidth', { configurable: true, value: 96 });
    Object.defineProperty(button, 'offsetHeight', { configurable: true, value: 36 });
    button.getBoundingClientRect = () => {
      const left = parseFloat(button.style.left) || 20;
      const top = parseFloat(button.style.top) || 20;
      return {
        left, top, right: left + 96, bottom: top + 36, width: 96, height: 36,
        x: left, y: top, toJSON: () => ({ left, top, width: 96, height: 36 }),
      };
    };
    button.setPointerCapture = () => undefined;
    button.releasePointerCapture = () => undefined;
    button.hasPointerCapture = () => false;

    makeToggleButtonDraggable(button);

    button.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, clientX: 40, clientY: 40, button: 0 }));
    button.dispatchEvent(new MouseEvent('pointermove', { bubbles: true, clientX: 100, clientY: 120 }));
    button.dispatchEvent(new MouseEvent('pointerup', { bubbles: true, clientX: 100, clientY: 120 }));

    assert.equal(button.style.left, '80px');
    assert.equal(button.style.top, '100px');
    assert.equal(button.dataset.dragged, '1');
    const saved = localStorage.getItem('douyin_tool:toggle_position');
    assert.deepEqual(JSON.parse(saved || '{}'), { x: 80, y: 100 });
  });
});
