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

test('pricing blocks unavailable packs before asking for a receipt email', async () => {
  const request = new Request('https://yayble.com/zh/pricing');
  const env = {
    PAY_PROVIDER: 'waffo',
    WAFFO_MERCHANT_ID: 'merchant',
    WAFFO_PRIVATE_KEY: 'test',
    WAFFO_PRODUCT_POINTS_30: 'only-the-middle-pack',
  };
  const page = async () => (await worker.fetch(request, env, {})).text();
  const closed = await page();
  assert.equal(closed.match(/data-unavailable="true"/g).length, 3);
  assert.match(closed, /id="receiptEmail"[^>]+disabled/);
  assert.match(closed, /id="payButton"[^>]+disabled><span[^>]+>暂时无法充值/);
  assert.match(closed, /id="recover">找回积分/);
  env.WAFFO_WEBHOOK_PUBLIC_KEY = 'test';
  const partial = await page();
  assert.equal(partial.match(/data-unavailable="true"/g).length, 2);
  assert.match(partial, /data-units="3"[^>]+aria-pressed="true" disabled>/);
  assert.match(partial, /id="payButton"[^>]+><span[^>]+>支付 ¥20\.03/);
  assert.doesNotMatch(partial, /only-the-middle-pack|WAFFO_/);
});
