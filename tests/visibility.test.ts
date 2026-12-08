// tests/visibility.test.ts v2.3.0
// 全站显隐引擎单元测试：页面识别、选择器安全、CSS 生成、规则整形与旧配置迁移。

import assert from 'node:assert/strict';
import { detectPage, matchPage, pageLabel, resolvePage } from '../src/visibility/pages';
import { countMatches, generateSelector, validateSelector } from '../src/visibility/selector';
import { buildVisibilityCss, normalizeDisplay } from '../src/visibility/css';
import { BUILTIN_RULES } from '../src/visibility/catalog';
import type { ResolvedRule } from '../src/visibility/types';
import {
  legacyRuleOverrides,
  normalizeCustomRule,
  normalizeVisibility,
  importCustomRules,
  exportCustomRules,
  emptyVisibility,
} from '../src/visibility/store';

function rule(partial: Partial<ResolvedRule> & Pick<ResolvedRule, 'id' | 'selector'>): ResolvedRule {
  return {
    id: partial.id,
    label: partial.label || partial.id,
    selector: partial.selector,
    pages: partial.pages || ['*'],
    action: partial.action || 'hide',
    hideMode: partial.hideMode || 'remove',
    display: partial.display || 'revert',
    enabled: partial.enabled !== false,
    source: partial.source || 'builtin',
    group: partial.group || 'site',
    valid: partial.valid !== false,
    matched: partial.matched || 0,
  };
}

describe('页面识别', () => {
  it('按路由识别常见页面', () => {
    assert.equal(detectPage('/'), 'feed');
    assert.equal(detectPage('/discover'), 'feed');
    assert.equal(detectPage('/jingxuan'), 'feed');
    assert.equal(detectPage('/video/123456'), 'video');
    assert.equal(detectPage('/note/abc'), 'note');
    assert.equal(detectPage('/live/888'), 'live');
    assert.equal(detectPage('/live'), 'liveList');
    assert.equal(detectPage('/user/self'), 'user');
    assert.equal(detectPage('/search/%E5%92%92'), 'search');
    assert.equal(detectPage('/message'), 'message');
    assert.equal(detectPage('/music/999'), 'music');
    assert.equal(detectPage('/hashtag/热门'), 'topic');
    assert.equal(detectPage('/mall'), 'mall');
    assert.equal(detectPage('/creator'), 'creator');
    assert.equal(detectPage('/following'), 'following');
    assert.equal(detectPage('/collection'), 'collection');
  });

  it('未知路径与空路径回到兜底页面', () => {
    assert.equal(detectPage('/foo/bar'), 'other');
    assert.equal(detectPage(''), 'feed');
  });

  it('独立直播域名区分直播广场与直播间', () => {
    assert.equal(resolvePage('live.douyin.com', '/'), 'liveList');
    assert.equal(resolvePage('live.douyin.com', '/748191146731'), 'live');
    assert.equal(resolvePage('www.douyin.com', '/jingxuan'), 'feed');
  });

  it('页面范围匹配支持通配与多选', () => {
    assert.equal(matchPage(['*'], 'video'), true);
    assert.equal(matchPage(['video', 'live'], 'live'), true);
    assert.equal(matchPage(['video'], 'search'), false);
    assert.equal(matchPage(undefined, 'other'), true);
  });

  it('页面标签支持中英文', () => {
    assert.equal(pageLabel('video', 'zh-CN'), '视频详情页');
    assert.equal(pageLabel('video', 'en-US'), 'Video detail');
  });
});

describe('内置规则库', () => {
  it('包含可独立启用的直播底部礼物栏规则', () => {
    const rule = BUILTIN_RULES.find(item => item.id === 'live.giftBar');
    assert.ok(rule);
    assert.equal(rule!.label, '隐藏底部礼物栏');
    assert.deepEqual(rule!.pages, ['live']);
    assert.equal(validateSelector(rule!.selector).valid, true);
    assert.match(rule!.selector, /gifts-container/);
  });
});

describe('选择器安全与生成', () => {
  it('拒绝空值、CSS 注入与自有 UI 选择器', () => {
    assert.equal(validateSelector('').valid, false);
    assert.equal(validateSelector('div{display:none}').valid, false);
    assert.equal(validateSelector('div;body').valid, false);
    assert.equal(validateSelector('#douyin-settings-panel').valid, false);
    assert.equal(validateSelector('div[').valid, false);
  });

  it('拒绝可能连面板一起隐藏的过宽选择器', () => {
    assert.equal(validateSelector('*').valid, false);
    assert.equal(validateSelector('body').valid, false);
    assert.equal(validateSelector('div').valid, false);
    assert.equal(validateSelector('div.item').valid, true);
  });

  it('接受合法选择器并可统计命中', () => {
    document.body.innerHTML = '<div class="box"></div><div class="box"></div>';
    assert.equal(validateSelector('.box').valid, true);
    assert.equal(countMatches('.box'), 2);
    assert.equal(countMatches('.none'), 0);
  });

  it('优先用 data-e2e 生成稳定选择器', () => {
    document.body.innerHTML = '<div data-e2e="like-icon"><span></span></div>';
    const span = document.querySelector('span') as HTMLElement;
    assert.equal(generateSelector(span), '[data-e2e="like-icon"]');
  });

  it('无语义属性时生成可定位的路径', () => {
    document.body.innerHTML = '<div class="wrap"><div class="target"></div></div>';
    const target = document.querySelector('.target') as HTMLElement;
    const selector = generateSelector(target);
    assert.ok(selector.length > 0);
    assert.equal(countMatches(selector), 1);
  });
});

describe('CSS 生成', () => {
  it('只输出匹配当前页面且启用的规则', () => {
    const rules = [
      rule({ id: 'a', selector: '.a', action: 'hide' }),
      rule({ id: 'b', selector: '.b', action: 'hide', pages: ['video'] }),
      rule({ id: 'c', selector: '.c', action: 'hide', enabled: false }),
    ];
    const css = buildVisibilityCss(rules, 'feed');
    assert.match(css, /.a\{display:none!important;\}/);
    assert.doesNotMatch(css, /.b\{/);
    assert.doesNotMatch(css, /.c\{/);
  });

  it('隐藏规则排在显示规则之前，显示可覆盖隐藏', () => {
    const rules = [
      rule({ id: 'show', selector: '.x', action: 'show', display: 'flex' }),
      rule({ id: 'hide', selector: '.x', action: 'hide' }),
    ];
    const css = buildVisibilityCss(rules, 'feed');
    assert.ok(css.indexOf('display:none') < css.indexOf('display:flex'));
    assert.match(css, /visibility:visible!important/);
  });

  it('不可见模式保留占位并禁用交互', () => {
    const css = buildVisibilityCss(
      [rule({ id: 'ghost', selector: '.ghost', hideMode: 'invisible' })],
      'feed'
    );
    assert.match(css, /visibility:hidden!important/);
    assert.match(css, /pointer-events:none!important/);
  });

  it('非法显示值回退为 revert', () => {
    assert.equal(normalizeDisplay('position'), 'revert');
    assert.equal(normalizeDisplay('grid'), 'grid');
  });
});

describe('规则整形与迁移', () => {
  it('自定义规则拒绝非法选择器并裁剪超长名称', () => {
    assert.equal(normalizeCustomRule({ selector: 'div{}' }), null);
    const longName = 'a'.repeat(80);
    const parsed = normalizeCustomRule({ selector: '.ok', label: longName });
    assert.ok(parsed);
    assert.equal(parsed!.label.length, 40);
  });

  it('页面范围去重，包含通配时归一为全站', () => {
    const parsed = normalizeCustomRule({ selector: '.ok', pages: ['video', 'video', '*'] });
    assert.deepEqual(parsed!.pages, ['*']);
  });

  it('持久化数据丢弃未知内置规则与非法自定义规则', () => {
    const normalized = normalizeVisibility({
      builtin: { 'video.like': true, 'unknown.rule': true },
      custom: [{ selector: '.ok' }, { selector: 'bad{}' }],
      legacyMigrated: true,
    });
    assert.equal(normalized.builtin['video.like'], true);
    assert.equal('unknown.rule' in normalized.builtin, false);
    assert.equal(normalized.custom.length, 1);
    assert.equal(normalized.legacyMigrated, true);
  });

  it('旧版隐藏开关映射为内置规则且只在需要隐藏时启用', () => {
    const overrides = legacyRuleOverrides({
      videoUI: { showLikeButton: false, showCommentButton: true },
      liveUI: { showGifts: false },
      hideTopBar: true,
    });
    assert.equal(overrides['video.like'], true);
    assert.equal(overrides['live.gift'], true);
    assert.equal(overrides['video.topBar'], true);
    assert.equal('video.comment' in overrides, false);
  });

  it('导入规则去重并跳过非法项', () => {
    const settings = emptyVisibility();
    const json = JSON.stringify({
      rules: [
        { selector: '.dup', action: 'hide' },
        { selector: '.dup', action: 'hide' },
        { selector: 'bad{}' },
      ],
    });
    const result = importCustomRules(json, settings);
    assert.equal(result.added, 1);
    assert.equal(result.skipped, 2);
    assert.equal(result.settings.custom.length, 1);
  });

  it('导出结构包含版本与规则数组', () => {
    const settings = emptyVisibility();
    settings.custom.push(normalizeCustomRule({ selector: '.ok' })!);
    const parsed = JSON.parse(exportCustomRules(settings)) as { rules: unknown[]; version: string };
    assert.equal(parsed.rules.length, 1);
    assert.ok(parsed.version);
  });
});
