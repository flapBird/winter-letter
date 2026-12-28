import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';

test('Waffo rejects missing points products and retired plans before inserting pending orders', async () => {
  const inserts = [];
  const DB = {
    async batch(statements) { return Promise.all(statements.map(s => s.run())); },
    prepare(sql) {
      return {
        bind() { return this; },
        async run() {
          if (/INSERT INTO orders/i.test(sql)) inserts.push(sql);
        },
      };
    },
  };
  const env = { DB, WAFFO_MERCHANT_ID: 'merchant', WAFFO_PRIVATE_KEY: 'test', WAFFO_WEBHOOK_PUBLIC_KEY: 'fixture' };
  for (const sku of ['ny_points', 'single', 'pack5', 'pack10']) {
    const request = new Request('https://yayble.com/api/orders', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ sku, quantity: 1, email: 'test@example.org' }),
    });
    const response = await worker.fetch(request, env, {});
    assert.equal(response.status, sku === 'ny_points' ? 503 : 400);
    assert.deepEqual(await response.json(), { error: sku === 'ny_points' ? 'product_not_configured' : 'unknown_sku' });
  }
  assert.equal(inserts.length, 0);
});
