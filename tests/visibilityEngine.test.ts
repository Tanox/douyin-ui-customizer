// tests/visibilityEngine.test.ts v2.3.0
// 显隐引擎集成测试：样式注入、内置规则开关、页面切换、自定义规则生命周期。

import assert from 'node:assert/strict';
import { resetConfig } from '../src/config';
import visibilityEngine from '../src/visibility/engine';

const STYLE_ID = 'douyin-visibility-rules';

function styleText(): string {
  return document.getElementById(STYLE_ID)?.textContent || '';
}

describe('visibilityEngine', () => {
  beforeEach(() => {
    visibilityEngine.stop();
    resetConfig();
    localStorage.clear();
    document.body.innerHTML = '';
    window.history.replaceState({}, '', '/');
  });

  afterAll(() => {
    visibilityEngine.stop();
  });

  it('启动后注入单一规则样式并同步页面标记', () => {
    visibilityEngine.start();
    assert.ok(document.getElementById(STYLE_ID));
    assert.equal(document.documentElement.getAttribute('data-dy-page'), 'feed');
    assert.ok(document.documentElement.classList.contains('dy-page-feed'));
  });

  it('内置规则默认关闭，启用后只输出当前页面适用的 CSS', () => {
    visibilityEngine.start();
    assert.equal(styleText().includes('display:none'), false);

    visibilityEngine.setRuleEnabled('site.ad', true);
    visibilityEngine.setRuleEnabled('video.like', true);

    const css = styleText();
    assert.match(css, /\[data-e2e="ad-banner"\]/);
    assert.doesNotMatch(css, /\[data-e2e="video-like"\]/);
    assert.ok(visibilityEngine.getRule('site.ad')?.enabled);
  });

  it('SPA 切换到视频页后自动纳入视频规则', () => {
    visibilityEngine.start();
    visibilityEngine.setRuleEnabled('video.like', true);
    window.history.pushState({}, '', '/video/123456');

    const snapshot = visibilityEngine.getSnapshot(true);
    assert.equal(snapshot.page, 'video');
    assert.match(styleText(), /\[data-e2e="video-like"\]/);
  });

  it('自定义规则支持新增、显示、删除并立即生效', () => {
    visibilityEngine.start();
    document.body.innerHTML = '<div class="dy-test-target">x</div>';

    const rule = visibilityEngine.addCustomRule({
      label: '测试元素',
      selector: '.dy-test-target',
      pages: ['*'],
      action: 'hide',
    });
    assert.ok(rule);
    assert.match(styleText(), /\.dy-test-target\{display:none!important;\}/);

    const shown = visibilityEngine.updateCustomRule(rule!.id, { action: 'show', display: 'flex' });
    assert.equal(shown?.action, 'show');
    assert.match(styleText(), /display:flex!important/);

    assert.equal(visibilityEngine.removeCustomRule(rule!.id), true);
    assert.equal(styleText().includes('.dy-test-target'), false);
  });

  it('导入规则后自动应用并支持导出', () => {
    visibilityEngine.start();
    const payload = JSON.stringify({ rules: [{ selector: '.imported', pages: ['*'] }] });
    const result = visibilityEngine.importRules(payload);
    assert.equal(result.added, 1);
    assert.match(styleText(), /\.imported\{display:none!important;\}/);
    const exported = JSON.parse(visibilityEngine.exportRules()) as { rules: unknown[] };
    assert.equal(exported.rules.length, 1);
  });
});
