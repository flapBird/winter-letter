import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';

test('Waffo rejects unconfigured plans before inserting pending orders', async () => {
  const inserts = [];
  const DB = {
    async batch() {},
    prepare(sql) {
      return {
        bind() { return this; },
        async run() {
          if (/INSERT INTO orders/i.test(sql)) inserts.push(sql);
        },
      };
    },
  };
  const env = { DB, WAFFO_MERCHANT_ID: 'merchant', WAFFO_PRIVATE_KEY: 'test' };
  for (const sku of ['single', 'pack5', 'pack10']) {
    const request = new Request('https://yayble.com/api/orders', {
      method: 'POST',
      body: JSON.stringify({ sku, email: 'test@example.org' }),
    });
    const response = await worker.fetch(request, env, {});
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { error: 'product_not_configured' });
  }
  assert.equal(inserts.length, 0);
});
