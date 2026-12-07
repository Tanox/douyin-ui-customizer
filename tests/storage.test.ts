// tests/storage.test.ts v2.3.0
// 命名空间存储测试：JSON 读写、缺失回退、移除与命名空间隔离。

import assert from 'node:assert/strict';
import { NamespacedStorage } from '../src/utils/storage';

describe('storage 存储', () => {
  it('setJSON 后 getJSON 能取回并保持类型', () => {
    const storage = new NamespacedStorage('test_basic');
    storage.setJSON('k1', { a: 1 });
    assert.deepEqual(storage.getJSON('k1', null), { a: 1 });
    storage.removeItem('k1');
  });

  it('缺失 key 返回默认值', () => {
    const storage = new NamespacedStorage('test_missing');
    assert.equal(storage.getJSON('nope', 'default'), 'default');
  });

  it('损坏的 JSON 回退默认值', () => {
    const storage = new NamespacedStorage('test_corrupt');
    storage.setItem('bad', '{not-json');
    assert.equal(storage.getJSON('bad', 'fallback'), 'fallback');
    storage.removeItem('bad');
  });

  it('removeItem 移除数据', () => {
    const storage = new NamespacedStorage('test_remove');
    storage.setJSON('k2', 123);
    storage.removeItem('k2');
    assert.equal(storage.getJSON('k2', null), null);
  });

  it('NamespacedStorage 命名空间隔离', () => {
    const ns1 = new NamespacedStorage('ns_a');
    const ns2 = new NamespacedStorage('ns_b');
    ns1.setJSON('x', { value: 1 });
    ns2.setJSON('x', { value: 2 });
    assert.deepEqual(ns1.getJSON('x', null), { value: 1 });
    assert.deepEqual(ns2.getJSON('x', null), { value: 2 });
    ns1.removeItem('x');
    assert.equal(ns1.getJSON('x', null), null);
    assert.deepEqual(ns2.getJSON('x', null), { value: 2 });
    ns2.removeItem('x');
  });
});
