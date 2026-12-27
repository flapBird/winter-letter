import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac, generateKeyPairSync, sign } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from '../src/worker.js';

// Use real SQLite constraints / transactions, including concurrent retries,
// without a live D1 binding or a payment provider.
function setup() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'));
  const DB = {
    prepare(sql) {
      let args = {};
      return {
        bind(...values) {
          args = Object.fromEntries(values.map((v, i) => [i + 1, v]));
          return this;
        },
        run: () => Promise.resolve({ meta: db.prepare(sql).run(args) }),
        first: () => db.prepare(sql).get(args),
        all: () => ({ results: db.prepare(sql).all(args) }),
      };
    },
    batch(statements) {
      db.exec('BEGIN');
      try {
        const result = statements.map((s) => s.run());
        db.exec('COMMIT');
        return result;
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
    },
  };
  const env = { DB, PAY_PROVIDER: 'mock', FEEDBACK_ADMIN_KEY: 'test-only' };
  function browser(name) {
    const cookie = 'wl_did=' + name.repeat(20);
    return (url, body, headers = {}) =>
      worker.fetch(
        new Request(new URL(url, 'http://localhost:8787'), {
          method: body ? 'POST' : 'GET',
          headers: { cookie, 'content-type': 'application/json', ...headers },
          body: typeof body === 'string' ? body : JSON.stringify(body),
        }),
        env,
        {},
      );
  }
  return { db, browser, env };
}

const order = { sku: 'ny_points', lang: 'zh', email: 'test@example.org', quantity: 1 };
const card = { occasion: 'ny2027', t: '小雨', nameFireworks: true, requestId: 'this-is-a-new-key' };
const pay = (client, id) => client('/api/pay/mock/confirm', 'order=' + id);
const points = async (client) => (await (await client('/api/ny/wallet')).json()).points;

test('both editors advertise the checkout price and keep billing out of recipient pages', async () => {
  const { browser } = setup();
  const sender = browser('s'),
    recipient = browser('r');
  for (const [lang, path, price] of [
    ['zh', '/zh', '¥6.9'],
    ['en', '/', '$0.99'],
  ]) {
    const html = await (await sender(path)).text();
    const orderData = await (await sender('/api/orders', { ...order, lang })).json();
    assert.match(html, /id="pointsMenu"[^>]*aria-controls="checkout"/);
    assert.match(html, /data-sku="ny_points" data-cost="10"/);
    assert.ok(html.includes('data-credits="' + orderData.credits + '"'));
    assert.ok(html.includes('data-price="' + orderData.amount + '"'));
    assert.ok(html.includes(price));
    await pay(sender, orderData.orderId);
    const { shareUrl } = await (
      await sender('/api/cards', { ...card, l: lang, requestId: card.requestId + lang })
    ).json();
    const gift = await (await recipient(shareUrl)).text();
    assert.match(gift, /"nameFireworks":true/);
    assert.match(gift, /id="forward"/);
    assert.doesNotMatch(gift, /id="(?:purchase|pointsMenu|checkout|editor|wallet)"/);
    assert.equal(await points(sender), 0);
    assert.equal(await points(recipient), 0);
  }
});

test('only paid points can publish a named card, atomically and once per key', async () => {
  const { browser, db } = setup();
  const a = browser('a'),
    b = browser('b');
  const purchase = await (await a('/api/orders', { ...order, credits: 800, amount: 0 })).json();
  assert.equal(purchase.amount, 690);
  assert.equal(purchase.credits, 10);
  assert.equal(await points(a), 0);
  assert.equal((await a('/api/cards', { ...card, premium: true })).status, 402);
  assert.equal((await b('/api/orders/' + purchase.orderId)).status, 404);
  assert.equal((await pay(b, purchase.orderId)).status, 404);
  const success = await pay(a, purchase.orderId);
  assert.match(success.headers.get('location'), /\/zh\?points=ord_/);
  await pay(a, purchase.orderId);
  assert.equal(await points(a), 10);
  assert.equal(await points(b), 0);
  const legacy = await (await a('/api/wallet')).json();
  assert.equal(legacy.credits, 0);
  assert.deepEqual(
    legacy.skus.map((s) => s.id),
    ['single', 'pack5', 'pack10'],
  );
  for (const bad of [{ t: '   ' }, { t: '!!' }, { th: 1 }, { ph: Array(4).fill({ url: '/media/t.webp' }) }])
    assert.equal((await a('/api/cards', { ...card, ...bad })).status, 400);
  assert.equal((await a('/api/cards', { ...card, expectedPoints: 5 })).status, 409);
  assert.equal(await points(a), 10);
  const [first, retry, second] = await Promise.all([
    a('/api/cards', card),
    a('/api/cards', card),
    a('/api/cards', { ...card, requestId: card.requestId + '-two' }),
  ]);
  const result = await first.json();
  assert.equal(first.status, 201);
  assert.equal((await retry.json()).id, result.id);
  assert.equal((await (await a('/api/cards', { ...card, expectedPoints: 5 })).json()).id, result.id);
  assert.equal(second.status, 402);
  const receipt = async (who) =>
    (await who('/api/ny/wallet', undefined, { 'X-Publish-Key': card.requestId })).json();
  assert.equal((await receipt(a)).receipt, result.id);
  assert.equal((await receipt(b)).receipt, undefined);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM cards').get().n, 1);
  assert.equal(await points(a), 0);
  assert.equal((await (await b('/api/cards/' + result.id)).json()).data.nameFireworks, true);
  assert.equal((await b('/api/cards', { ...card, reuse: result.id })).status, 402);
});

test('a failed card insert rolls back the spend and leaves the request available to retry', async () => {
  const { browser, db } = setup();
  const client = browser('s');
  const { orderId } = await (await client('/api/orders', order)).json();
  await pay(client, orderId);
  db.exec(
    "CREATE TRIGGER reject_insert BEFORE INSERT ON cards BEGIN SELECT RAISE(ABORT, 'insert failed'); END",
  );
  await assert.rejects(client('/api/cards', card), /insert failed/);
  assert.equal(await points(client), 10);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM ny_spends').get().n, 0);
  db.exec('DROP TRIGGER reject_insert');
  assert.equal((await client('/api/cards', card)).status, 201);
  assert.equal(await points(client), 0);
});

test('points pricing, provider gates and legacy balances stay separate', async () => {
  const { browser } = setup();
  const a = browser('c');
  for (const quantity of [-1, 0, 0.5, '10', 51]) {
    assert.equal((await a('/api/orders', { ...order, quantity })).status, 400);
  }
  assert.equal((await a('/api/orders', { ...order, expectedAmount: 1 })).status, 409);
  assert.equal((await a('https://yayble.com/api/orders', order)).status, 503);
  const en = await (await a('/api/orders', { ...order, lang: 'en', quantity: 3 })).json();
  assert.equal(en.amount, 297);
  assert.equal(en.currency, 'usd');
  assert.equal(en.credits, 30);
  const legacy = await (await a('/api/orders', { ...order, sku: 'single', quantity: 8 })).json();
  assert.equal(legacy.amount, 1990);
  const checkout = await pay(a, legacy.orderId);
  assert.match(checkout.headers.get('location'), /lang=zh&paid=1/);
  assert.equal((await (await a('/api/wallet')).json()).credits, 1);
  assert.equal(await points(a), 0);
  assert.equal((await a('/api/cards', card)).status, 402);
  assert.equal((await a('/api/cards', { occasion: 'ny2027', th: 1 })).status, 402);
  assert.equal((await (await a('/api/wallet')).json()).credits, 1);
  assert.equal((await a('/api/cards', { ...card, nameFireworks: false })).status, 201);
});

test('analytics excludes link fetches and owner opens, separates forwarding from replies and contains no private data', async () => {
  const { browser } = setup();
  const a = browser('a'),
    b = browser('b'),
    c = browser('c');
  const event = (who, kind, id, source) => who('/api/ny/event', { kind, id, source });
  const stats = async () => (await a('/api/ny/stats', undefined, { 'X-Admin-Key': 'test-only' })).json();
  const publish = async (who, ref) =>
    (await (await who('/api/cards', { ...card, nameFireworks: false, ref })).json()).id;
  assert.equal((await b('/api/ny/stats')).status, 403);
  for (const source of ['demo', 'name', 'name']) await event(a, 'preview', '', source);
  const parent = await publish(a);
  await event(a, 'open', parent, 'link');
  await b('/c/' + parent);
  assert.equal(
    (await stats()).rows.some((row) => row.kind === 'open'),
    false,
  );
  await event(b, 'open', parent, 'link');
  await event(b, 'open', parent, 'link');
  await event(b, 'start', parent, 'forward');
  await event(a, 'share', parent, 'qr');
  const id = await publish(b, { source: 'forward', parent });
  await event(c, 'open', id, 'qr');
  const reply = await publish(c, { source: 'reply', parent: id });
  await event(b, 'open', reply, 'native');
  const report = await stats();
  assert.equal(report.newcomers, 1);
  assert.equal(report.rows.find((r) => r.kind === 'preview' && r.source === 'demo').actions, 1);
  assert.equal(report.rows.find((r) => r.kind === 'preview' && r.source === 'name').actions, 1);
  assert.equal(report.rows.find((r) => r.kind === 'open' && r.source === 'all').people, 2);
  assert.equal(report.rows.find((r) => r.kind === 'open' && r.source === 'link').actions, 1);
  assert.equal(report.rows.find((r) => r.kind === 'create' && r.source === 'reply').actions, 1);
  assert.ok(!JSON.stringify(report).includes('小雨'));
  assert.ok(!JSON.stringify(report).includes(parent));
  const gift = await (await c('/api/cards/' + id)).json();
  assert.ok(!JSON.stringify(gift).includes(parent));
});

test('signed Stripe fixture credits only the correct, settled checkout, and returns to the New Year editor', async (t) => {
  const { browser, env } = setup();
  Object.assign(env, {
    PAY_PROVIDER: 'stripe',
    STRIPE_SECRET_KEY: 'fixture',
    STRIPE_WEBHOOK_SECRET: 'fixture',
  });
  const user = browser('u');
  let params;
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(url, 'https://api.stripe.com/v1/checkout/sessions');
    params = new URLSearchParams(init.body);
    return Response.json({ id: 'cs_example', url: 'https://example.org/test' });
  });
  const { orderId } = await (await user('/api/orders', order)).json();
  assert.equal(params.get('success_url'), 'http://localhost:8787/zh?points=' + orderId);
  assert.equal(params.get('cancel_url'), params.get('success_url') + '&cancel=1');
  assert.equal(params.get('line_items[0][price_data][unit_amount]'), '690');
  const webhook = async (overrides) => {
    const body = JSON.stringify({
      type: 'checkout.session.completed',
      data: {
        object: {
          id: 'cs_example',
          payment_status: 'paid',
          currency: 'cny',
          amount_total: 690,
          metadata: { order_id: orderId },
          ...overrides,
        },
      },
    });
    const now = Math.floor(Date.now() / 1000);
    const signature = createHmac('sha256', 'fixture')
      .update(now + '.' + body)
      .digest('hex');
    return user('/api/webhooks/stripe', body, { 'Stripe-Signature': 't=' + now + ',v1=' + signature });
  };
  for (const invalid of [
    { payment_status: 'unpaid' },
    { id: 'other' },
    { currency: 'usd' },
    { amount_total: 1 },
  ]) {
    await webhook(invalid);
    assert.equal(await points(user), 0);
  }
  assert.equal((await webhook()).status, 200);
  await webhook();
  assert.equal(await points(user), 10);
  const stats = await (await user('/api/ny/stats', undefined, { 'X-Admin-Key': 'test-only' })).json();
  assert.equal(stats.rows.find((r) => r.kind === 'paid' && r.source === 'all').actions, 1);
});

test('Waffo uses a dedicated points product and a single paid order regardless of webhook retries', async (t) => {
  const { browser, env } = setup();
  const keys = generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
  Object.assign(env, {
    PAY_PROVIDER: 'waffo',
    WAFFO_MERCHANT_ID: 'test',
    WAFFO_PRODUCT_SINGLE: 'christmas',
    WAFFO_WEBHOOK_PUBLIC_KEY: keys.publicKey,
    WAFFO_PRIVATE_KEY: keys.privateKey,
  });
  const user = browser('w');
  assert.equal((await user('/api/orders', order)).status, 503);
  env.WAFFO_PRODUCT_POINTS = 'points';
  let body;
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    body = JSON.parse(init.body);
    return Response.json({ sessionId: 'waffo-test', checkoutUrl: 'https://example.org/pay' });
  });
  const { orderId } = await (await user('/api/orders', { ...order, quantity: 2 })).json();
  assert.equal(body.productId, 'points');
  assert.equal(body.priceSnapshot.amount, '13.80');
  assert.equal(body.currency, 'CNY');
  assert.equal(body.successUrl, 'http://localhost:8787/zh?points=' + orderId);
  const evt = JSON.stringify({
    eventType: 'order.completed',
    data: { orderMetadata: body.metadata, orderId: 'provider-order' },
  });
  const ts = Date.now();
  const signature = sign('RSA-SHA256', Buffer.from(ts + '.' + evt), keys.privateKey).toString('base64');
  assert.equal((await user('/api/webhooks/waffo', evt)).status, 401);
  assert.equal(await points(user), 0);
  for (let i = 0; i < 2; i++) {
    const result = await user('/api/webhooks/waffo', evt, {
      'X-Waffo-Signature': 't=' + ts + ',v1=' + signature,
    });
    assert.equal(result.status, 200);
  }
  assert.equal(await points(user), 20);
});
