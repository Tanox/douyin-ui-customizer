// tests/sanitize.test.ts v2.3.2
// 输入清洗单元测试：数值收敛、颜色白名单、CSS 变量键值安全判断。

import assert from 'node:assert/strict';
import {
  clampNumber,
  isSafeCssIdentifier,
  isSafeCssValue,
  isSafeCssVariableName,
  sanitizeCssColor,
} from '../src/utils/sanitize';

describe('sanitize 输入清洗', () => {
  test('clampNumber 收敛区间并处理非法值', () => {
    assert.equal(clampNumber(20, 12, 36, 16), 20);
    assert.equal(clampNumber(5, 12, 36, 16), 12);
    assert.equal(clampNumber(99, 12, 36, 16), 36);
    assert.equal(clampNumber('18', 12, 36, 16), 18);
    assert.equal(clampNumber('', 12, 36, 16), 16);
    assert.equal(clampNumber(Number.NaN, 0, 1, 0.8), 0.8);
  });

  test('sanitizeCssColor 仅放行合法颜色', () => {
    assert.equal(sanitizeCssColor('#fff'), '#fff');
    assert.equal(sanitizeCssColor('#A1B2C3'), '#A1B2C3');
    assert.equal(sanitizeCssColor('rgba(255, 0, 0, 0.5)'), 'rgba(255, 0, 0, 0.5)');
    assert.equal(sanitizeCssColor('red'), 'red');
    assert.equal(sanitizeCssColor('red;} body{display:none', '#FFF'), '#FFF');
    assert.equal(sanitizeCssColor('url(javascript:alert(1))', '#FFF'), '#FFF');
    assert.equal(sanitizeCssColor('', '#FFF'), '#FFF');
  });

  test('isSafeCssValue 阻止提前闭合声明与 url/import', () => {
    assert.equal(isSafeCssValue('#ffffff'), true);
    assert.equal(isSafeCssValue('"PingFang SC", sans-serif'), true);
    assert.equal(isSafeCssValue('0 1px 2px rgba(0, 0, 0, 0.05)'), true);
    assert.equal(isSafeCssValue('red;} body{display:none'), false);
    assert.equal(isSafeCssValue('url(https://evil.example/x.css)'), false);
    assert.equal(isSafeCssValue('@import "x.css"'), false);
    assert.equal(isSafeCssValue('expression(alert(1))'), false);
  });

  test('变量名与主题名只接受安全标识符', () => {
    assert.equal(isSafeCssVariableName('--accent-color'), true);
    assert.equal(isSafeCssVariableName('--x'), true);
    assert.equal(isSafeCssVariableName('color'), false);
    assert.equal(isSafeCssVariableName('--a;b'), false);
    assert.equal(isSafeCssIdentifier('dark'), true);
    assert.equal(isSafeCssIdentifier('my-theme_2'), true);
    assert.equal(isSafeCssIdentifier('1dark'), false);
    assert.equal(isSafeCssIdentifier('dark theme'), false);
  });
});
