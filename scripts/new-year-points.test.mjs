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
        return Promise.all(result);
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
    },
  };
  const mail = [];
  const env = {
    DB,
    PAY_PROVIDER: 'mock',
    FEEDBACK_ADMIN_KEY: 'test-only',
    NY_EMAIL_FROM: 'hello@notifications.example.org',
    NY_EMAIL: {
      async send(message) {
        mail.push(message);
        return { messageId: 'test' };
      },
    },
  };
  function browser(name, origin = 'http://localhost:8787') {
    const cookies = new Map([['wl_did', name.repeat(20)]]);
    const client = async (url, body, headers = {}) => {
      const cookie = [...cookies].map(([k, v]) => k + '=' + v).join('; ');
      if (body?.sku === 'ny_points' || body?.nameFireworks) body = { walletId: client.walletId, ...body };
      const res = await worker.fetch(
        new Request(new URL(url, origin), {
          method: body ? 'POST' : 'GET',
          headers: { cookie, 'content-type': 'application/json', ...headers },
          body: typeof body === 'string' ? body : JSON.stringify(body),
        }),
        env,
        {},
      );
      for (const c of res.headers.getSetCookie()) {
        const [key, value] = c.split(';')[0].split('=');
        if (value) cookies.set(key, value);
        else cookies.delete(key);
      }
      return res;
    };
    client.cookies = cookies;
    client.send = async (email, lang = 'zh') => {
      const res = await client('/api/ny/request-code', { email, lang });
      assert.equal(res.status, 200);
      const code = mail.at(-1).text.match(/\b\d{6}\b/)[0];
      assert.deepEqual(await res.json(), { sent: true, retryAfter: 60 });
      return code;
    };
    client.login = async (email = order.email) => {
      const code = await client.send(email);
      const res = await client('/api/ny/verify', { email, code });
      assert.equal(res.status, 200);
      const wallet = await (await client('/api/ny/wallet')).json();
      assert.equal(wallet.email, email.trim().toLowerCase());
      assert.ok(wallet.walletId);
      client.walletId = wallet.walletId;
      return wallet;
    };
    return client;
  }
  return { db, browser, env, mail };
}

const order = { sku: 'ny_points', lang: 'zh', email: 'test@example.org', quantity: 1 };
const card = { occasion: 'ny2027', t: '小雨', nameFireworks: true, requestId: 'this-is-a-new-key' };
const pay = (client, id) => client('/api/pay/mock/confirm', 'order=' + id);
const points = async (client) => (await (await client('/api/ny/wallet')).json()).points;

test('both editors advertise the checkout price and keep billing out of recipient pages', async () => {
  const { browser } = setup();
  const sender = browser('s'),
    recipient = browser('r');
  await sender.login();
  for (const [lang, path, price] of [
    ['zh', '/zh', '¥6.68'],
    ['en', '/', '$1.00'],
  ]) {
    const html = await (await sender(path)).text();
    const orderData = await (await sender('/api/orders', { ...order, lang })).json();
    const pricing = path === '/' ? '/pricing' : '/zh/pricing';
    assert.ok(html.includes('id="pointsMenu" href="' + pricing + '"'));
    assert.doesNotMatch(html, /id="(?:sendCode|checkout|purchase)"/);
    const page = await (await sender(pricing)).text();
    assert.match(page, /data-sku="ny_points" data-cost="10"/);
    assert.ok(page.includes('data-credits="' + orderData.credits + '"'));
    assert.ok(page.includes('data-price="' + orderData.amount + '"'));
    assert.ok(page.includes('data-premium="30"'));
    assert.ok(html.includes('data-price="' + orderData.amount + '"'));
    assert.ok(html.includes(price));
    assert.ok(page.includes(price));
    assert.doesNotMatch(page, /id="(?:quantity|less|more)"|data-limit=/);
    assert.deepEqual(Array.from(page.matchAll(/data-units="(\d+)"/g), m => Number(m[1])), [1, 3, 10]);
    await pay(sender, orderData.orderId);
    const { shareUrl } = await (
      await sender('/api/cards', { ...card, l: lang, requestId: card.requestId + lang })
    ).json();
    const gift = await (await recipient(shareUrl)).text();
    assert.match(gift, /"nameFireworks":true/);
    assert.match(gift, /id="forward"/);
    assert.doesNotMatch(gift, /id="(?:purchase|pointsMenu|checkout|editor|wallet)"/);
    assert.equal(await points(sender), 0);
    assert.equal(await points(recipient), null);
  }
});

test('only paid points can publish a named card, atomically and once per key', async () => {
  const { browser, db } = setup();
  const a = browser('a'),
    b = browser('b');
  await a.login();
  await b.login('other@example.org');
  const purchase = await (await a('/api/orders', { ...order, credits: 800, amount: 0 })).json();
  assert.equal(purchase.amount, 668);
  assert.equal(purchase.credits, 10);
  assert.equal(await points(a), 0);
  assert.equal((await a('/api/cards', { ...card, premium: true })).status, 402);
  assert.equal((await b('/api/orders/' + purchase.orderId)).status, 404);
  assert.equal((await pay(b, purchase.orderId)).status, 404);
  const success = await pay(a, purchase.orderId);
  assert.match(success.headers.get('location'), /\/zh\/pricing\?points=ord_/);
  await pay(a, purchase.orderId);
  assert.equal(await points(a), 10);
  assert.equal(await points(b), 0);
  const legacy = await (await a('/api/wallet')).json();
  assert.equal(legacy.credits, 0);
  assert.equal(legacy.points, 10);
  assert.equal(legacy.premiumCost, 30);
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
  await client.login();
  const { orderId } = await (await client('/api/orders', order)).json();
  await pay(client, orderId);
  db.exec(
    "CREATE TRIGGER reject_insert BEFORE INSERT ON cards BEGIN SELECT RAISE(ABORT, 'insert failed'); END",
  );
  await assert.rejects(client('/api/cards', card), /insert failed/);
  assert.equal(await points(client), 10);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM ny_wallet_spends').get().n, 0);
  db.exec('DROP TRIGGER reject_insert');
  assert.equal((await client('/api/cards', card)).status, 201);
  assert.equal(await points(client), 0);
});

test('points pricing, provider gates and legacy balances stay separate', async () => {
  const { browser, db } = setup();
  const a = browser('c');
  await a.login();
  for (const quantity of [-1, 0, 0.5, '10', 2, 4, 9, 11, 50, 51]) {
    assert.equal((await a('/api/orders', { ...order, quantity })).status, 400);
  }
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM orders').get().n, 0);
  assert.equal((await a('/api/orders', { ...order, expectedAmount: 1 })).status, 409);
  assert.equal((await a('/api/orders', { ...order, lang: 'en', expectedAmount: 99 })).status, 409);
  const prod = browser('p', 'https://yayble.com');
  await prod.login();
  assert.equal((await prod('/api/orders', order)).status, 503);
  const en = await (await a('/api/orders', { ...order, lang: 'en', quantity: 3 })).json();
  assert.equal(en.amount, 300);
  assert.equal(en.currency, 'usd');
  assert.equal(en.credits, 30);
  // In-flight historical orders can still settle.
  db.prepare("INSERT INTO orders (id, provider, device_id, email, sku, amount, credits, status, lang, created_at) VALUES (?, 'mock', ?, ?, 'single', 1990, 1, 'pending', 'zh', ?)")
    .run('ord_legacy', a.cookies.get('wl_did'), order.email, Date.now());
  const checkout = await pay(a, 'ord_legacy');
  assert.match(checkout.headers.get('location'), /lang=zh&paid=1/);
  assert.equal((await (await a('/api/wallet')).json()).credits, 1);
  assert.equal(await points(a), 0);
  assert.equal((await a('/api/cards', card)).status, 402);
  assert.equal((await a('/api/cards', { occasion: 'ny2027', th: 1 })).status, 402);
  assert.equal((await (await a('/api/wallet')).json()).credits, 1);
  assert.equal((await a('/api/cards', { ...card, nameFireworks: false })).status, 201);
  assert.equal((await a('/api/cards', { th: 2 })).status, 201);
  assert.equal((await (await a('/api/wallet')).json()).credits, 0);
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

test('signed Stripe fixture credits only the correct, settled checkout, and returns to Pricing', async (t) => {
  const { browser, env } = setup();
  Object.assign(env, {
    PAY_PROVIDER: 'stripe',
    STRIPE_SECRET_KEY: 'fixture',
    STRIPE_WEBHOOK_SECRET: 'fixture',
  });
  const user = browser('u');
  await user.login();
  let params;
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(url, 'https://api.stripe.com/v1/checkout/sessions');
    params = new URLSearchParams(init.body);
    return Response.json({ id: 'cs_example', url: 'https://example.org/test' });
  });
  const { orderId } = await (await user('/api/orders', order)).json();
  assert.equal(params.get('success_url'), 'http://localhost:8787/zh/pricing?points=' + orderId);
  assert.equal(params.get('cancel_url'), params.get('success_url') + '&cancel=1');
  assert.equal(params.get('line_items[0][price_data][unit_amount]'), '668');
  const webhook = async (overrides) => {
    const body = JSON.stringify({
      type: 'checkout.session.completed',
      data: {
        object: {
          id: 'cs_example',
          payment_status: 'paid',
          currency: 'cny',
          amount_total: 668,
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
  const user = browser('w', 'https://yayble.com');
  delete env.NY_EMAIL;
  assert.equal((await user('/api/orders', order)).status, 503);
  env.WAFFO_PRODUCT_POINTS = 'points';
  let body;
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    body = JSON.parse(init.body);
    return Response.json({ sessionId: 'waffo-test', checkoutUrl: 'https://example.org/pay' });
  });
  const usd = await browser('usd', 'https://yayble.com')('/api/orders', { ...order, lang: 'en', quantity: 3 });
  assert.equal(usd.status, 201);
  assert.equal(body.productId, 'points');
  assert.equal(body.priceSnapshot.amount, '3.00');
  assert.equal(body.currency, 'USD');
  const checkout = await user('/api/orders', { ...order, quantity: 10 });
  assert.equal(checkout.status, 201);
  assert.match(checkout.headers.get('set-cookie'), /^__Host-ny_session=[a-f0-9]{64}; HttpOnly; SameSite=Lax; Path=\/; Max-Age=31536000; Secure/);
  const { orderId } = await checkout.json();
  assert.equal(body.productId, 'points');
  assert.equal(body.priceSnapshot.amount, '66.76');
  assert.equal(body.currency, 'CNY');
  assert.equal(body.successUrl, 'https://yayble.com/zh/pricing?points=' + orderId);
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
  assert.equal(await points(user), 100);
});

test('fixed pack totals, Waffo products and credited points match across both currencies', async (t) => {
  const { browser, db, env } = setup();
  const keys = generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
  Object.assign(env, {
    PAY_PROVIDER: 'waffo',
    WAFFO_MERCHANT_ID: 'test',
    WAFFO_PRIVATE_KEY: keys.privateKey,
    WAFFO_WEBHOOK_PUBLIC_KEY: keys.publicKey,
    WAFFO_PRODUCT_SINGLE: 'renamed-10',
    WAFFO_PRODUCT_PACK5: 'renamed-30',
    WAFFO_PRODUCT_PACK10: 'renamed-100',
  });
  const origin = 'https://yayble.com';
  const client = browser('s', origin);
  await client.login();
  const sessions = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    sessions.push(JSON.parse(init.body));
    return Response.json({ sessionId: 'session' + sessions.length, checkoutUrl: 'https://example.org/pay' });
  });
  // Unconfirmed legacy bindings may still sell card unlocks, not points.
  assert.equal((await client('/api/orders', order)).status, 503);
  assert.equal(sessions.length, 0);
  env.WAFFO_RENAMED_POINTS_PRODUCTS = '1';
  const packs = [
    { quantity: 1, credits: 10, cny: 668, usd: 100, old: 690 },
    { quantity: 3, credits: 30, cny: 2003, usd: 300, old: 2070 },
    { quantity: 10, credits: 100, cny: 6676, usd: 1000, old: 6900 },
  ];
  for (const { quantity, old } of packs) {
    const stale = await client('/api/orders', { ...order, quantity, expectedAmount: old });
    assert.equal(stale.status, 409);
    assert.deepEqual(await stale.json(), { error: 'price_changed' });
  }
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM orders').get().n, 0);
  assert.equal(sessions.length, 0);
  let balance = 0;
  for (const [lang, currency, path] of [['zh', 'cny', '/zh/pricing'], ['en', 'usd', '/pricing']]) {
    const html = await (await client(path)).text();
    assert.doesNotMatch(html, /data-unavailable|renamed-|WAFFO_/);
    for (const pack of packs) {
      const expectedAmount = pack[currency];
      const { quantity, credits } = pack;
      assert.ok(html.includes(`data-units="${quantity}" data-credits="${credits}" data-price="${expectedAmount}"`));
      const response = await client('/api/orders', {
        ...order, quantity, lang, expectedAmount, productId: 'ignored', credits: 9999, amount: 1,
      });
      assert.equal(response.status, 201);
      const result = await response.json();
      const session = sessions.at(-1);
      assert.equal(session.productId, 'renamed-' + credits);
      assert.equal(session.currency, currency.toUpperCase());
      assert.equal(session.priceSnapshot.amount, (expectedAmount / 100).toFixed(2));
      assert.equal(session.successUrl, origin + path + '?points=' + result.orderId);
      assert.equal(result.credits, credits);
      assert.equal(result.amount, expectedAmount);
      const payload = JSON.stringify({
        eventType: 'order.completed',
        data: { orderMerchantExternalId: result.orderId, orderId: 'remote-' + result.orderId },
      });
      const ts = Date.now();
      const signature = sign('RSA-SHA256', Buffer.from(ts + '.' + payload), keys.privateKey).toString('base64');
      const webhook = await client('/api/webhooks/waffo', payload, { 'X-Waffo-Signature': 't=' + ts + ',v1=' + signature });
      assert.equal(webhook.status, 200);
      balance += credits;
      assert.equal(await points(client), balance);
    }
  }
  assert.equal(sessions.length, 6);

  // A missing binding disables just that pack. Never substitute another pack.
  delete env.WAFFO_PRODUCT_PACK5;
  const partial = await (await client('/pricing')).text();
  assert.equal(partial.match(/data-unavailable/g).length, 1);
  assert.match(partial, /data-units="3"[^>]+data-unavailable="true"/);
  const missing = await client('/api/orders', { ...order, quantity: 3 });
  assert.equal(missing.status, 503);
  assert.deepEqual(await missing.json(), { error: 'product_not_configured' });
  assert.equal(sessions.length, 6);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM orders').get().n, 6);
  env.WAFFO_PRODUCT_POINTS = 'shared';
  env.WAFFO_PRODUCT_POINTS_30 = 'dedicated-30';
  assert.equal((await client('/api/orders', { ...order, quantity: 3 })).status, 201);
  assert.equal(sessions.at(-1).productId, 'dedicated-30');
  assert.equal((await client('/api/orders', order)).status, 201);
  assert.equal(sessions.at(-1).productId, 'shared');
});

test('a receipt address or a matching device cookie alone cannot open a wallet', async () => {
  const { browser, db, mail } = setup();
  const user = browser('a', 'https://yayble.com');
  const guest = browser('a', 'https://yayble.com');
  const send = await user('/api/ny/request-code', { email: ' Test@EXAMPLE.ORG ', lang: 'en' });
  const cookie = send.headers.get('set-cookie');
  assert.match(cookie, /^__Host-ny_challenge=/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /HttpOnly/);
  assert.equal(mail[0].to, order.email);
  assert.match(mail[0].subject, /verification code/);
  const code = mail[0].text.match(/\b\d{6}\b/)[0];
  assert.ok(mail[0].html.includes(code));
  assert.deepEqual(await send.json(), { sent: true, retryAfter: 60 });
  const body = { email: order.email, code };
  assert.equal((await guest('/api/ny/verify', body)).status, 400);
  assert.equal((await user('/api/ny/verify', { ...body, email: 'someone@example.org' })).status, 400);
  const [one, two] = await Promise.all([user('/api/ny/verify', body), user('/api/ny/verify', body)]);
  assert.deepEqual([one.status, two.status].sort(), [200, 400]);
  const session = (one.status === 200 ? one : two).headers.get('set-cookie');
  assert.match(
    session,
    /^__Host-ny_session=[a-f0-9]{64}; HttpOnly; SameSite=Lax; Path=\/; Max-Age=2592000; Secure/,
  );
  assert.notEqual(
    user.cookies.get('__Host-ny_session'),
    db.prepare('SELECT token_hash FROM ny_sessions').get().token_hash,
  );
  assert.equal((await user('/api/ny/verify', body)).status, 400);
  const owner = await (await user('/api/ny/wallet')).json();
  assert.equal(owner.email, order.email);
  assert.deepEqual(await (await guest('/api/ny/wallet')).json(), { points: null });
  assert.equal((await guest('/api/orders', { ...order, walletId: owner.walletId })).status, 401);
  assert.equal((await guest('/api/cards', { ...card, walletId: owner.walletId })).status, 401);
  assert.equal(
    (await user('/api/orders', { ...order, email: 'guest@example.com', walletId: owner.walletId })).status,
    403,
  );
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM orders').get().n, 0);
});

test('clearing cookies and signing in on other devices restores one shared balance and atomic spending', async () => {
  const { browser, db } = setup();
  const laptop = browser('l'),
    phone = browser('p');
  const first = await laptop.login();
  const { orderId } = await (await laptop('/api/orders', { ...order, email: undefined })).json();
  assert.equal(db.prepare('SELECT email FROM orders').get().email, order.email);
  await pay(laptop, orderId);
  const extra = await (await laptop('/api/orders', order)).json();
  await pay(laptop, extra.orderId);
  const second = await phone.login(' TEST@Example.org ');
  assert.equal(second.walletId, first.walletId);
  assert.equal(second.points, 20);
  assert.equal((await phone('/api/orders/' + orderId)).status, 200);
  const sent = await (await phone('/api/cards', card)).json();
  assert.equal(await points(laptop), 10);
  assert.equal((await (await laptop('/api/cards', card)).json()).id, sent.id);
  laptop.cookies.clear();
  assert.equal(await points(laptop), null);
  assert.equal((await laptop('/api/orders/' + orderId)).status, 404);
  assert.equal((await laptop.login()).points, 10);
  const outcomes = await Promise.all([
    phone('/api/cards', { ...card, requestId: card.requestId + '-a' }),
    laptop('/api/cards', { ...card, requestId: card.requestId + '-b' }),
  ]);
  assert.deepEqual(outcomes.map((r) => r.status).sort(), [201, 402]);
  assert.equal(await points(laptop), 0);
  assert.equal(await points(phone), 0);
  assert.equal(db.prepare('SELECT count(*) AS n FROM ny_wallet_spends').get().n, 2);
  assert.equal(db.prepare('SELECT count(*) AS n FROM ny_spends').get().n, 0);
  assert.equal(db.prepare('SELECT count(*) AS n FROM ny_wallets').get().n, 1);
  const gift = JSON.stringify(await (await phone('/api/cards/' + sent.id)).json());
  assert.ok(!gift.includes(first.walletId));
  assert.ok(!gift.includes(order.email));
});

test('logging out revokes this browser only and a stale tab cannot use a different wallet', async () => {
  const { browser, db } = setup();
  const a = browser('a'),
    b = browser('b');
  const orig = await a.login();
  await b.login();
  const old = a.cookies.get('ny_session');
  const logout = await a('/api/ny/logout', {});
  assert.match(logout.headers.get('set-cookie'), /Max-Age=0/);
  assert.equal(await points(a), null);
  a.cookies.set('ny_session', old);
  assert.equal(await points(a), null);
  assert.equal(await points(b), 0);
  await a.login('other@example.org');
  assert.equal((await a('/api/orders', { ...order, email: undefined, walletId: orig.walletId })).status, 403);
  assert.equal((await a('/api/cards', { ...card, walletId: orig.walletId })).status, 403);
  db.exec('UPDATE ny_sessions SET expires_at=0');
  assert.equal(await points(a), null);
  assert.equal((await b('/api/cards', card)).status, 401);
});

test('old device spending uses paid lots in FIFO order, across devices and shared mailboxes, exactly once', async () => {
  const { db, browser } = setup();
  const a = browser('a'),
    b = browser('b'),
    c = browser('c');
  const first = order.email,
    second = 'other@example.org';
  const purchase = db.prepare(
    "INSERT INTO orders (id, device_id, sku, email, amount, currency, credits, status, created_at, paid_at) VALUES (?, ?, ?, ?, 690, 'cny', ?, ?, ?, ?)",
  );
  purchase.run('o1', 'shared', 'ny_points', ' Test@example.org ', 20, 'paid', 1, 2);
  purchase.run('o2', 'shared', 'ny_points', second, 30, 'paid', 2, 3);
  purchase.run('o3', 'shared', 'ny_points', first, 10, 'paid', 3, 4);
  purchase.run('o4', 'old-phone', 'ny_points', second, 20, 'paid', 1, 1);
  purchase.run('o5', 'shared', 'ny_points', first, 50, 'pending', 1, null);
  purchase.run('o6', 'shared', 'pack10', second, 10, 'paid', 1, 1);
  db.exec("INSERT INTO ny_spends VALUES ('shared','old1','paid1',30,5),('old-phone','old2','paid2',10,4)");
  assert.equal(await points(a), null);
  assert.equal((await b.login(second)).points, 30);
  assert.equal((await a.login(first)).points, 10);
  assert.equal((await c.login(first)).points, 10);
  assert.equal(db.prepare('SELECT SUM(legacy_debit) AS used FROM ny_wallets').get().used, 40);
  assert.equal((await a('/api/cards', card)).status, 201);
  assert.equal(await points(c), 0);
  assert.equal(await points(b), 30);
  db.exec("UPDATE orders SET status='paid', paid_at=30 WHERE id='o5'");
  assert.equal(await points(a), 50);
  assert.equal((await c.login()).points, 50);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM ny_spends').get().n, 2);
});

test('email codes have a limited lifetime, attempts, send rate and origin', async () => {
  const { db, browser, mail, env } = setup();
  const a = browser('a');
  const email = order.email;
  for (const invalid of [
    null,
    'a,b@example.org',
    'bad address',
    'a@b.test\nbcc:a@example.org',
    'ab@b..test',
    'a'.repeat(120) + '@test.org',
  ]) {
    assert.equal((await a('/api/ny/request-code', { email: invalid })).status, 400);
  }
  assert.equal(
    (await a('/api/ny/request-code', { email }, { Origin: 'https://other.example.org' })).status,
    403,
  );
  assert.equal((await a('/api/ny/request-code', { email }, { 'Content-Type': 'text/plain' })).status, 403);
  assert.equal(mail.length, 0);
  const code = await a.send(email);
  assert.equal((await a('/api/ny/request-code', { email })).status, 429);
  assert.equal(mail.length, 1);
  const wrong = code === '000000' ? '000001' : '000000';
  for (let j = 0; j < 5; j++) assert.equal((await a('/api/ny/verify', { email, code: wrong })).status, 400);
  assert.equal((await a('/api/ny/verify', { email, code })).status, 400);
  db.exec('UPDATE ny_codes SET created_at = created_at - 61000');
  const expired = await a.send(email);
  db.exec('UPDATE ny_codes SET created_at = created_at - 610000');
  assert.equal((await a('/api/ny/verify', { email, code: expired })).status, 400);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM ny_sessions').get().n, 0);
  for (let j = 0; j < 3; j++) await a.login();
  assert.equal((await a('/api/ny/request-code', { email })).status, 429);
  db.exec('UPDATE ny_codes SET created_at=0');
  await a.login();
  assert.equal(db.prepare('SELECT count(*) AS n FROM ny_codes').get().n, 1);
  env.NY_EMAIL.send = async () => {
    throw Error('private provider detail');
  };
  const failed = await a('/api/ny/request-code', { email });
  assert.equal(failed.status, 503);
  assert.deepEqual(await failed.json(), { error: 'email_unavailable' });
  assert.equal(db.prepare('SELECT count(*) AS n FROM ny_codes WHERE used = 0').get().n, 0);
  delete env.NY_EMAIL;
  assert.equal((await a('/api/ny/request-code', { email })).status, 503);
  assert.equal((await a('/api/cards', { ...card, nameFireworks: false })).status, 201);
});

test('resending revokes the previous challenge in this browser and keeps the other device usable', async () => {
  const { browser, db } = setup();
  const laptop = browser('l'),
    phone = browser('p'),
    email = order.email;
  const original = await laptop.send(email);
  const prior = laptop.cookies.get('ny_challenge');
  db.exec('UPDATE ny_codes SET created_at = created_at - 61000');
  const mobile = await phone.send(email);
  db.exec('UPDATE ny_codes SET created_at = created_at - 61000');
  const replacement = await laptop.send(email);
  const fresh = laptop.cookies.get('ny_challenge');
  assert.notEqual(fresh, prior);
  laptop.cookies.set('ny_challenge', prior);
  assert.equal((await laptop('/api/ny/verify', { email, code: original })).status, 400);
  laptop.cookies.set('ny_challenge', fresh);
  assert.equal((await laptop('/api/ny/verify', { email, code: replacement })).status, 200);
  assert.equal((await phone('/api/ny/verify', { email, code: mobile })).status, 200);
  assert.equal(db.prepare('SELECT COUNT(DISTINCT wallet_id) AS n FROM ny_sessions').get().n, 1);
});

test('failed delivery keeps the last good code usable and respects the hourly quota', async () => {
  const { browser, db, env } = setup();
  const client = browser('s'),
    email = order.email;
  const code = await client.send(email);
  db.exec('UPDATE ny_codes SET created_at = created_at - 61000');
  env.NY_EMAIL.send = async () => {
    throw Error('rejected');
  };
  for (let i = 0; i < 4; i++) assert.equal((await client('/api/ny/request-code', { email })).status, 503);
  assert.equal((await client('/api/ny/request-code', { email })).status, 429);
  assert.equal((await client('/api/ny/verify', { email, code })).status, 200);
});

test('the IP quota spans mailboxes and concurrent requests share the same allowance', async () => {
  const { browser, mail } = setup();
  const client = browser('a');
  const send = (n, ip) =>
    client('/api/ny/request-code', { email: 'person' + n + '@example.org' }, { 'CF-Connecting-IP': ip });
  const results = await Promise.all(Array.from({ length: 32 }, (_, i) => send(i, '192.0.2.1')));
  assert.equal(results.filter((r) => r.status === 200).length, 30);
  assert.equal(results.filter((r) => r.status === 429).length, 2);
  assert.equal(mail.length, 30);
  assert.equal((await send(33, '192.0.2.2')).status, 200);
});

test('checkout without email verification shares one paid balance across both editors', async () => {
  const { browser, env, mail, db } = setup();
  const buyer = browser('x');
  delete env.NY_EMAIL;
  assert.equal((await buyer('/api/orders', { ...order, email: 'bad' })).status, 400);
  assert.equal((await buyer('/api/orders', order, { Origin: 'https://elsewhere.example.org' })).status, 403);
  const result = await buyer('/api/orders', { ...order, quantity: 3 });
  assert.equal(result.status, 201);
  const { orderId, credits, amount } = await result.json();
  assert.equal(credits, 30);
  assert.equal(amount, 2003);
  const initial = await (await buyer('/api/ny/wallet')).json();
  assert.equal(initial.guest, true);
  assert.equal(initial.points, 0);
  buyer.walletId = initial.walletId;
  const premium = { th: 1, walletId: initial.walletId, requestId: card.requestId, expectedPoints: 30 };
  assert.equal((await buyer('/api/cards', premium)).status, 402);
  await pay(buyer, orderId);
  await pay(buyer, orderId);
  assert.equal((await buyer('/api/cards', { ...premium, expectedPoints: 10 })).status, 409);
  assert.equal((await buyer('/api/cards', { th: 1 })).status, 402);
  assert.equal((await buyer('/api/cards', { th: 0 })).status, 201);
  assert.equal(await points(buyer), 30);
  const extra = await (await buyer('/api/orders', order)).json();
  await pay(buyer, extra.orderId);
  assert.equal(await points(buyer), 40);
  const [first, second] = await Promise.all([buyer('/api/cards', premium), buyer('/api/cards', premium)]);
  const published = await first.json();
  assert.ok(published.id);
  assert.equal(published.points, 10);
  assert.equal((await second.json()).id, published.id);
  assert.equal((await buyer('/api/cards', { th: 1, reuse: published.id, lt: 'Edited' })).status, 201);
  assert.equal((await buyer('/api/cards', { ...premium, requestId: card.requestId + '-2', th: 2, reuse: published.id })).status, 402);
  assert.equal((await buyer('/api/cards', card)).status, 201);
  assert.equal(await points(buyer), 0);
  assert.equal(mail.length, 0);
  assert.equal(db.prepare('SELECT count(*) AS n FROM ny_wallet_spends').get().n, 2);
});

test('unverified browsers with the same receipt address stay isolated until recovery', async () => {
  const { browser, mail } = setup();
  const owner = browser('o'), first = browser('a'), second = browser('a');
  await owner.login();
  const purchase = async (who, quantity) => {
    const { orderId } = await (await who('/api/orders', { ...order, quantity })).json();
    assert.ok(orderId);
    who.walletId = (await (await who('/api/ny/wallet')).json()).walletId;
    return orderId;
  };
  const original = await purchase(owner, 1);
  await pay(owner, original);
  const one = await purchase(first, 3);
  await pay(first, one);
  const two = await purchase(second, 3);
  await pay(second, two);
  const pending = await purchase(second, 1);
  assert.equal(mail.length, 1);
  assert.equal((await first('/api/orders/' + original)).status, 404);
  assert.equal((await first('/api/orders/' + two)).status, 404);
  assert.equal((await pay(first, pending)).status, 404);
  assert.equal((await owner('/api/orders/' + one)).status, 404);
  assert.equal(await points(owner), 10);
  assert.equal(await points(first), 30);
  assert.equal(await points(second), 30);
  for (const who of [first, second]) assert.equal((await who('/api/cards', card)).status, 201);
  const recovered = await browser('b').login();
  assert.equal(recovered.points, 50);
  assert.equal(await points(first), null);
  assert.equal(await points(second), null);
  assert.equal(await points(owner), 50);
  await pay(owner, pending);
  assert.equal(await points(owner), 60);
  assert.equal((await first.login()).points, 60);
});

test('a photo upgrade and name fireworks cannot overspend one guest balance', async () => {
  const { browser, db } = setup();
  const buyer = browser('p');
  buyer.cookies.clear();
  const { orderId } = await (await buyer('/api/orders', { ...order, quantity: 3 })).json();
  await pay(buyer, orderId);
  const wallet = await (await buyer('/api/wallet')).json();
  buyer.walletId = wallet.walletId;
  assert.equal(wallet.points, 30);
  const photos = {
    ph: Array.from({ length: 4 }, (_, i) => ({ url: '/media/' + i + '.webp' })),
    walletId: wallet.walletId,
    expectedPoints: wallet.premiumCost,
    requestId: 'four-photos-premium',
  };
  const [tree, fireworks] = await Promise.all([buyer('/api/cards', photos), buyer('/api/cards', card)]);
  assert.deepEqual([tree.status, fireworks.status].sort(), [201, 402]);
  assert.equal(await points(buyer), tree.ok ? 0 : 20);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM cards').get().n, 1);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM ny_wallet_spends').get().n, 1);
});
