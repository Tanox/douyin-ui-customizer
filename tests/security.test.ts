// tests/security.test.ts v2.3.2
// 安全回归测试：导入主题 / 自定义脚本 / 导入布局不可信数据的注入防护。

import assert from 'node:assert/strict';
import { DEFAULT_CONFIG } from '../src/configDefaults';
import { clonePlain } from '../src/configCore';
import { applyCustomScripts, clearCustomScripts, isDangerousScript } from '../src/ui_manager/customAsset';
import { applyCustomStyles, clearCustomStyles } from '../src/ui_manager/customAsset';
import { buildThemeCss, applyThemeStylesToElement } from '../src/styles/themeOperations';
import { normalizeTheme, registerThemeInto } from '../src/styles/themeCatalog';
import { normalizeLayout, parseImportedLayout } from '../src/controllers/layoutPersistence';
import { DEFAULT_THEMES } from '../src/styles/defaultThemes';

function enabledConfig() {
  const config = clonePlain(DEFAULT_CONFIG);
  config.customScriptsEnabled = true;
  return config;
}

describe('自定义脚本注入', () => {
  beforeEach(() => clearCustomScripts());

  test('危险片段被拒绝', () => {
    assert.equal(isDangerousScript('eval("1")'), true);
    assert.equal(isDangerousScript('document.write("x")'), true);
    assert.equal(isDangerousScript('console.info("ok")'), false);
  });

  test('重复应用不会叠加脚本节点，重复行只执行一次', () => {
    const config = enabledConfig();
    applyCustomScripts('console.info("a")\nconsole.info("a")', config);
    applyCustomScripts('console.info("a")\nconsole.info("a")', config);
    const nodes = document.querySelectorAll('script[data-douyin-custom="true"]');
    assert.equal(nodes.length, 1);
    assert.equal(nodes[0].textContent, 'console.info("a")');
  });

  test('危险脚本不会生成节点', () => {
    applyCustomScripts('eval("1")', enabledConfig());
    assert.equal(document.querySelectorAll('script[data-douyin-custom="true"]').length, 0);
  });
});

describe('自定义样式注入', () => {
  beforeEach(() => clearCustomStyles());

  test('自定义 CSS 写入独立样式标签并可完全移除', () => {
    const config = clonePlain(DEFAULT_CONFIG);
    applyCustomStyles('.test { color: red; }', config);
    assert.equal(document.getElementById('douyin-custom-styles')?.textContent, '.test { color: red; }');
    clearCustomStyles();
    assert.equal(document.getElementById('douyin-custom-styles'), null);
  });
});

describe('主题 CSS 注入防护', () => {
  test('非法变量键值被丢弃', () => {
    const css = buildThemeCss({
      name: 'evil',
      label: 'evil',
      variables: {
        '--ok': '#ffffff',
        '--bad': 'red;} body{display:none',
        'not-a-var': '#000000',
      },
    });
    assert.ok(css.includes('--ok: #ffffff;'));
    assert.ok(!css.includes('body{display:none'));
    assert.ok(!css.includes('not-a-var'));
  });

  test('非法主题名不会进入 class 选择器', () => {
    const theme = normalizeTheme({ name: 'x} body{display:none', label: 'x', variables: {} });
    assert.equal(theme, null);
  });

  test('registerThemeInto 拒绝非法主题并保留默认主题', () => {
    const themes = { ...DEFAULT_THEMES };
    assert.equal(registerThemeInto(themes, { name: 'a b', label: 'bad', variables: {} }), false);
    assert.equal(registerThemeInto(themes, { name: 'custom-ok', label: 'ok', variables: { '--x': '#fff' } }), true);
    assert.ok(themes['custom-ok']);
  });

  test('applyThemeStylesToElement 跳过危险样式值', () => {
    const el = document.createElement('div');
    applyThemeStylesToElement(el, {
      name: 'safe',
      label: 'safe',
      variables: { '--ok': '#fff', '--bad': 'red;}body{opacity:0' },
    });
    assert.equal(el.style.getPropertyValue('--ok'), '#fff');
    assert.equal(el.style.getPropertyValue('--bad'), '');
  });
});

describe('布局导入整形', () => {
  test('丢弃非法规则与非字符串样式', () => {
    const layout = normalizeLayout({
      name: ' imported ',
      rules: [
        { selector: '.ok', styles: { height: '40px', bad: 42 } },
        { selector: '', styles: { height: '1px' } },
        { action: 'hide' },
        null,
      ],
    });
    assert.ok(layout);
    assert.equal(layout?.name, 'imported');
    assert.equal(layout?.rules.length, 1);
    assert.deepEqual(layout?.rules[0].styles, { height: '40px' });
  });

  test('非法 JSON 返回 null', () => {
    assert.equal(parseImportedLayout('{not-json'), null);
    assert.equal(parseImportedLayout('{"name":"x"}'), null);
  });
});
