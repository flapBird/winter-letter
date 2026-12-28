// Site points have their own session. The device cookie is only used
// for card attribution and never proves ownership of an email address.
import { pointsSku } from './new-year-offer.js';

const minute = 60_000;
const lifetime = 10 * minute;
const sessionLifetime = 30 * 86400_000;
const encoder = new TextEncoder();
const hex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
const token = () => hex(crypto.getRandomValues(new Uint8Array(32)));
async function digest(value) {
  return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value))));
}

function randomCode() {
  const r = new Uint32Array(1);
  do crypto.getRandomValues(r);
  while (r[0] >= 4294_000_000);
  return String(r[0] % 1_000_000).padStart(6, '0');
}

export function normalizeEmail(value) {
  if (typeof value !== 'string') return '';
  const email = value.trim().toLowerCase();
  if (email.length > 120 || /[\s<>,";:()[\]\\\x00-\x1f\x7f]/u.test(email)) return '';
  return /^[^@]+@[^@.]+(?:\.[^@.]+)+$/u.test(email) ? email : '';
}

function cookieName(url, name) {
  return (url.protocol === 'https:' ? '__Host-' : '') + 'ny_' + name;
}

function cookie(url, name, value, maxAge) {
  return (
    cookieName(url, name) +
    '=' +
    value +
    '; HttpOnly; SameSite=Lax; Path=/; Max-Age=' +
    Math.floor(maxAge / 1000) +
    (url.protocol === 'https:' ? '; Secure' : '')
  );
}

function readCookie(request, name) {
  const prefix = cookieName(new URL(request.url), name) + '=';
  const entry = (request.headers.get('Cookie') || '')
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(prefix));
  const value = entry?.slice(prefix.length);
  return /^[a-f0-9]{64}$/.test(value || '') ? value : null;
}

export function sameSiteJson(request) {
  const origin = request.headers.get('Origin');
  return (
    (!origin || origin === new URL(request.url).origin) &&
    request.headers.get('Sec-Fetch-Site') !== 'cross-site' &&
    request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() === 'application/json'
  );
}

export async function currentWallet(db, request) {
  const raw = readCookie(request, 'session');
  if (!raw) return null;
  const hash = await digest(raw);
  const row = await db
    .prepare(
      `SELECT s.wallet_id AS id, w.email, (
      SELECT o.email FROM ny_guest_orders g JOIN orders o ON o.id = g.order_id
      WHERE g.wallet_id = s.wallet_id LIMIT 1
    ) AS guest_email FROM ny_sessions AS s
    LEFT JOIN ny_wallets AS w ON w.id = s.wallet_id WHERE s.token_hash = ?1 AND s.expires_at > ?2`,
    )
    .bind(hash, Date.now())
    .first();
  if (!row?.email && !row?.guest_email) return null;
  return { id: row.id, email: row.email || row.guest_email, guest: !row.email, hash };
}

// A receipt email is not proof of ownership. Give a new browser a random
// session scoped to its own purchases, even if that address is already in use.
export async function savePointOrder(db, request, wallet, insert, orderId) {
  if (wallet && !wallet.guest) {
    await insert.run();
    return {};
  }
  const raw = token();
  const now = Date.now();
  const id = wallet?.id || crypto.randomUUID();
  const lifetime = 365 * 86400_000;
  const hash = wallet?.hash || await digest(raw);
  const results = await db.batch([
    insert,
    ...(!wallet ? [
      db.prepare('DELETE FROM ny_sessions WHERE expires_at <= ?1').bind(now),
      db.prepare('INSERT INTO ny_sessions (token_hash, wallet_id, expires_at) VALUES (?1, ?2, ?3)')
        .bind(hash, id, now + lifetime),
    ] : []),
    db.prepare(`INSERT INTO ny_guest_orders (order_id, wallet_id)
      SELECT ?1, wallet_id FROM ny_sessions WHERE token_hash = ?2 AND expires_at > ?3`)
      .bind(orderId, hash, now),
  ]);
  if (!results.at(-1).meta.changes) return null;
  return wallet ? {} : { 'Set-Cookie': cookie(new URL(request.url), 'session', raw, lifetime) };
}

export async function ownsPointOrder(db, request, order) {
  const wallet = await currentWallet(db, request);
  if (!wallet || wallet.email !== normalizeEmail(order.email)) return false;
  const guest = await db.prepare('SELECT wallet_id FROM ny_guest_orders WHERE order_id = ?1').bind(order.id).first();
  return guest ? guest.wallet_id === wallet.id : !wallet.guest;
}

function codeMessage(to, from, code, en) {
  const title = en ? 'Verify your email' : '验证你的邮箱';
  const description = en
    ? 'Enter this code in Yayble to recover your points.'
    : '在悦笺输入以下验证码，查看和使用你的积分。';
  const note = en
    ? 'This code expires in 10 minutes. Never share it. If you didn’t request it, ignore this message.'
    : '验证码 10 分钟内有效，请勿转发。如非本人操作，忽略此邮件即可。';
  return {
    from: { email: from, name: en ? 'Yayble' : '悦笺 Yayble' },
    to,
    subject: en ? 'Your Yayble verification code' : '悦笺 · 积分验证码',
    text: [title, description, code, note].join('\n\n'),
    html: `<!doctype html><html lang="${en ? 'en' : 'zh-CN'}"><body style="margin:0;padding:28px 16px;background:#f4f3ef;color:#15213c;font:16px/1.65 system-ui,sans-serif">
    <div style="max-width:440px;margin:auto;padding:30px;border-radius:18px;background:#fff">
      <div style="color:#916127;font:20px Georgia,serif">✧ Yayble · 2027</div>
      <h1 style="font-size:24px;margin:18px 0 0">${title}</h1><p>${description}</p>
      <p style="margin:24px 0;font:32px/1.5 monospace;letter-spacing:6px;color:#142e54">${code}</p>
      <p style="font-size:14px;color:#58657a">${note}</p>
    </div></body></html>`,
  };
}

// Reserve the quota atomically before the external call. A mailbox does not
// need to exist in our database for its owner to request a code.
async function sendCode(request, env, email, en, json) {
  const from = normalizeEmail(env.NY_EMAIL_FROM);
  if (!env.NY_EMAIL?.send || !from) return json({ error: 'email_unavailable' }, 503);
  const now = Date.now();
  const raw = token(),
    code = randomCode();
  const [id, address, ip, verifier] = await Promise.all([
    digest(raw),
    digest('address:' + email),
    digest('ip:' + (request.headers.get('CF-Connecting-IP') || 'local')),
    digest('verify:' + raw + ':' + code),
  ]);
  const db = env.DB;
  const [, , reservation] = await db.batch([
    db.prepare('DELETE FROM ny_codes WHERE created_at <= ?1').bind(now - 60 * minute),
    db.prepare('DELETE FROM ny_sessions WHERE expires_at <= ?1').bind(now),
    db
      .prepare(
        `INSERT INTO ny_codes (id, address_hash, ip_hash, verifier, created_at)
      SELECT ?1, ?2, ?3, ?4, ?5
      WHERE NOT EXISTS (SELECT 1 FROM ny_codes WHERE address_hash = ?2 AND used = 0 AND created_at > ?6)
        AND (SELECT COUNT(*) FROM ny_codes WHERE address_hash = ?2) < 5
        AND (SELECT COUNT(*) FROM ny_codes WHERE ip_hash = ?3) < 30`,
      )
      .bind(id, address, ip, verifier, now, now - minute),
  ]);
  if (!reservation.meta?.changes) return json({ error: 'too_many_codes' }, 429);
  try {
    await env.NY_EMAIL.send(codeMessage(email, from, code, en));
  } catch {
    // Free the short retry delay without dropping the hourly limit, even
    // for rejected recipients. A previous delivered code is still valid.
    await db.prepare('UPDATE ny_codes SET used = 1 WHERE id = ?1').bind(id).run();
    return json({ error: 'email_unavailable' }, 503);
  }
  // Rotate this browser's previous challenge only after successful delivery.
  // Another device midway through sign-in keeps its own code.
  const previous = readCookie(request, 'challenge');
  if (previous)
    await db
      .prepare('UPDATE ny_codes SET used = 1 WHERE id = ?1')
      .bind(await digest(previous))
      .run();
  return json({ sent: true, retryAfter: 60 }, 200, {
    'Set-Cookie': cookie(new URL(request.url), 'challenge', raw, lifetime),
  });
}

// The original device wallet pooled all paid orders. On first verification
// only, assign old debits to that device's earliest paid lots first. This
// keeps the total intact even when a shared device paid with several emails.
// ny_spends is frozen. Payments that settle later add their full face value.
const createWalletSQL = `INSERT INTO ny_wallets (id, email, legacy_debit, created_at)
  SELECT ?1, ?2, (
    SELECT COALESCE(SUM(MIN(credits, MAX(0, used - prior))), 0)
    FROM (
      SELECT lower(trim(o.email)) AS owner, o.credits, old.used,
        SUM(o.credits) OVER (PARTITION BY o.device_id ORDER BY COALESCE(o.paid_at, o.created_at), o.id
          ROWS UNBOUNDED PRECEDING) - o.credits AS prior
      FROM orders AS o JOIN (
        SELECT device_id, SUM(points) AS used FROM ny_spends
        WHERE device_id IN (SELECT device_id FROM orders WHERE lower(trim(email)) = ?2 AND sku = '${pointsSku}' AND status = 'paid')
        GROUP BY device_id
      ) AS old ON old.device_id = o.device_id
      WHERE o.sku = '${pointsSku}' AND o.status = 'paid'
    ) WHERE owner = ?2
  ), ?3 WHERE NOT EXISTS (SELECT 1 FROM ny_wallets WHERE email = ?2)
  ON CONFLICT(email) DO NOTHING`;

async function verifyCode(request, db, email, code, json) {
  const raw = readCookie(request, 'challenge');
  const invalid = () => json({ error: 'invalid_or_expired_code' }, 400);
  if (!raw || typeof code !== 'string' || !/^\d{6}$/.test(code)) return invalid();
  const now = Date.now();
  // A single conditional update counts a guess or consumes the code. Even
  // two correct concurrent requests can only create one session.
  const result = await db
    .prepare(
      `UPDATE ny_codes SET attempts = attempts + 1,
    used = CASE WHEN verifier = ?1 AND address_hash = ?2 THEN 1 ELSE 0 END
    WHERE id = ?3 AND used = 0 AND attempts < 5 AND created_at > ?4 RETURNING used`,
    )
    .bind(
      await digest('verify:' + raw + ':' + code),
      await digest('address:' + email),
      await digest(raw),
      now - lifetime,
    )
    .first();
  if (result?.used !== 1) return invalid();
  const old = readCookie(request, 'session');
  const session = token();
  // Each guest wallet has one receipt address. Revoke its sessions and
  // transfer orders (including pending ones) and debits in one transaction.
  // Namespace old request IDs to prevent collisions between guest wallets.
  const guests = `SELECT g.wallet_id FROM ny_guest_orders g JOIN orders o
    ON g.order_id = o.id WHERE lower(trim(o.email)) = ?1`;
  await db.batch([
    db.prepare(createWalletSQL).bind(crypto.randomUUID(), email, now),
    db.prepare(`DELETE FROM ny_sessions WHERE wallet_id IN (${guests})`).bind(email),
    db.prepare(`UPDATE ny_wallet_spends SET request_id = wallet_id || ':' || request_id,
      wallet_id = (SELECT id FROM ny_wallets WHERE email = ?1)
      WHERE wallet_id IN (${guests})`).bind(email),
    db.prepare(`DELETE FROM ny_guest_orders WHERE wallet_id IN (${guests})`).bind(email),
    db
      .prepare(
        `INSERT INTO ny_sessions (token_hash, wallet_id, expires_at)
      SELECT ?1, id, ?2 FROM ny_wallets WHERE email = ?3`,
      )
      .bind(await digest(session), now + sessionLifetime, email),
    ...(old ? [db.prepare('DELETE FROM ny_sessions WHERE token_hash = ?1').bind(await digest(old))] : []),
  ]);
  return json({ verified: true }, 200, {
    'Set-Cookie': cookie(new URL(request.url), 'session', session, sessionLifetime),
  });
}

export async function handleWalletAuth(request, env, action, json) {
  if (!sameSiteJson(request)) return json({ error: 'same_origin_json_required' }, 403);
  const url = new URL(request.url);
  if (url.protocol !== 'https:' && !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname))
    return json({ error: 'https_required' }, 403);
  if (action === 'logout') {
    const session = readCookie(request, 'session');
    if (session)
      await env.DB.prepare('DELETE FROM ny_sessions WHERE token_hash = ?1')
        .bind(await digest(session))
        .run();
    return json({ signedOut: true }, 200, { 'Set-Cookie': cookie(url, 'session', '', 0) });
  }
  const body = await request.json().catch(() => null);
  const email = normalizeEmail(body?.email);
  if (!email) return json({ error: 'invalid_email' }, 400);
  if (action === 'request-code') return sendCode(request, env, email, body.lang === 'en', json);
  return verifyCode(request, env.DB, email, body.code, json);
}
