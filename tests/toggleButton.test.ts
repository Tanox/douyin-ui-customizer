// tests/toggleButton.test.ts v2.3.5
// 悬浮按钮文案：语言切换后标题与短名称同步刷新。

import assert from 'node:assert/strict';
import { createToggleButton, refreshToggleButton } from '../src/ui_manager/toggleButton';
import { setLocale } from '../src/i18n';

describe('悬浮按钮文案', () => {
  afterEach(() => {
    setLocale('zh-CN');
    document.body.innerHTML = '';
  });

  it('切换英文后刷新标题与短名称', () => {
    const button = createToggleButton(() => undefined);
    setLocale('en-US');
    refreshToggleButton(button);
    assert.equal(button.title, 'Douyin UI Customizer');
    assert.equal(button.textContent, 'Douyin UI');
  });
});
