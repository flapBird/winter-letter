// Only confirmed purchases count. Old device debits are attributed once
// when creating a wallet. All subsequent spending belongs to that wallet.
import { pointsSku } from './new-year-offer.js';

export const nySchema = [
  `CREATE TABLE IF NOT EXISTS ny_guest_orders (
    order_id TEXT PRIMARY KEY,
    wallet_id TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_ny_guest_wallet ON ny_guest_orders(wallet_id)`,
  `CREATE TABLE IF NOT EXISTS ny_spends (
    device_id TEXT NOT NULL,
    request_id TEXT NOT NULL,
    card_id TEXT NOT NULL UNIQUE,
    points INTEGER NOT NULL,
    created_at INTEGER NOT NULL,
    PRIMARY KEY(device_id, request_id)
  )`,
  `CREATE TABLE IF NOT EXISTS ny_events (
    kind TEXT NOT NULL,
    item_id TEXT NOT NULL,
    device_id TEXT NOT NULL,
    source TEXT NOT NULL,
    parent_id TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL,
    PRIMARY KEY(kind, item_id, device_id, source)
  )`,
  'CREATE INDEX IF NOT EXISTS idx_ny_events_time ON ny_events(created_at)',
  `CREATE TABLE IF NOT EXISTS ny_wallets (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    legacy_debit INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS ny_wallet_spends (
    wallet_id TEXT NOT NULL,
    request_id TEXT NOT NULL,
    card_id TEXT NOT NULL UNIQUE,
    points INTEGER NOT NULL,
    created_at INTEGER NOT NULL,
    PRIMARY KEY(wallet_id, request_id)
  )`,
  `CREATE TABLE IF NOT EXISTS ny_sessions (
    token_hash TEXT PRIMARY KEY,
    wallet_id TEXT NOT NULL,
    expires_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS ny_codes (
    id TEXT PRIMARY KEY,
    address_hash TEXT NOT NULL,
    ip_hash TEXT NOT NULL,
    verifier TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    used INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE INDEX IF NOT EXISTS idx_ny_order_email ON orders(lower(trim(email)), sku, status)`,
  `CREATE INDEX IF NOT EXISTS idx_ny_sessions_expiry ON ny_sessions(expires_at)`,
  `CREATE INDEX IF NOT EXISTS idx_ny_codes_addr ON ny_codes(address_hash, created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_ny_codes_ip ON ny_codes(ip_hash)`,
  `CREATE INDEX IF NOT EXISTS idx_ny_codes_time ON ny_codes(created_at)`,
];

// Guest sessions can only use their own orders. A verified wallet sees
// historical orders plus purchases explicitly recovered by verifying email.
const balanceSQL = `(SELECT COALESCE(SUM(credits), 0) FROM orders
    WHERE id IN (SELECT order_id FROM ny_guest_orders WHERE wallet_id = ?1)
      AND sku = '${pointsSku}' AND status = 'paid')
  + (SELECT COALESCE(SUM(credits), 0) FROM orders
    WHERE lower(trim(email)) = (SELECT email FROM ny_wallets WHERE id = ?1)
      AND sku = '${pointsSku}' AND status = 'paid'
      AND NOT EXISTS (SELECT 1 FROM ny_guest_orders WHERE order_id = orders.id))
  - COALESCE((SELECT legacy_debit FROM ny_wallets WHERE id = ?1), 0)
  - (SELECT COALESCE(SUM(points), 0) FROM ny_wallet_spends WHERE wallet_id = ?1)`;

export async function pointBalance(db, walletId) {
  const row = await db
    .prepare('SELECT ' + balanceSQL + ' AS points')
    .bind(walletId)
    .first();
  return row.points;
}

export async function findReceipt(db, walletId, key) {
  const spent = await db
    .prepare('SELECT card_id FROM ny_wallet_spends WHERE wallet_id = ?1 AND request_id = ?2')
    .bind(walletId, key)
    .first();
  return spent?.card_id;
}

// The conditional debit and publication commit together in D1. A lost HTTP
// response can be retried with the same key, even after the balance hits zero.
export async function publishWithPoints(db, wallet, did, key, id, card, cost, now) {
  await db.batch([
    db
      .prepare(
        `INSERT INTO ny_wallet_spends (wallet_id, request_id, card_id, points, created_at)
      SELECT ?1, ?2, ?3, ?4, ?5 WHERE ${balanceSQL} >= ?4
        AND EXISTS (SELECT 1 FROM ny_sessions WHERE token_hash = ?6 AND wallet_id = ?1 AND expires_at > ?5)
      ON CONFLICT(wallet_id, request_id) DO NOTHING`,
      )
      .bind(wallet.id, key, id, cost, now, wallet.hash),
    db
      .prepare(
        `INSERT INTO cards (id, mode, lang, sender, recipient, payload_json, views, premium, owner_did, created_at)
      SELECT ?1, ?2, ?3, ?4, ?5, ?6, 0, ?7, ?8, ?9
      WHERE EXISTS (SELECT 1 FROM ny_wallet_spends WHERE wallet_id = ?11 AND card_id = ?1 AND request_id = ?10)`,
      )
      .bind(id, 'gift', card.l, card.f, card.t, JSON.stringify(card), 1, did, now, key, wallet.id),
  ]);
  return findReceipt(db, wallet.id, key);
}

// No names, message text, emails, raw URLs or photos in the activity log.
export function record(db, kind, id, did, source, parent = '') {
  return db
    .prepare(
      `INSERT OR IGNORE INTO ny_events (kind,item_id,device_id,source,parent_id,created_at)
    VALUES (?1,?2,?3,?4,?5,?6)`,
    )
    .bind(kind, id, did, source, parent, Date.now())
    .run();
}

export async function attribution(db, did, ref) {
  if (
    ['forward', 'reply'].includes(ref?.source) &&
    typeof ref.parent === 'string' &&
    /^[a-z0-9_-]{4,24}$/i.test(ref.parent || '')
  ) {
    const visited = await db
      .prepare("SELECT 1 AS ok FROM ny_events WHERE kind = 'open' AND item_id = ?1 AND device_id = ?2")
      .bind(ref.parent, did)
      .first();
    if (visited) return [ref.source, ref.parent];
  }
  return ['direct', ''];
}

export async function activity(db, did, body) {
  const { kind, id, source } = body || {};
  if (kind === 'preview' && ['demo', 'name', 'standard'].includes(source)) {
    await record(db, kind, new Date().toISOString().slice(0, 10), did, source);
    return true;
  }
  const channels = {
    open: ['link', 'native', 'qr', 'direct'],
    share: ['link', 'native', 'qr'],
    start: ['reply', 'forward'],
  };
  if (
    typeof id !== 'string' ||
    typeof kind !== 'string' ||
    !Object.hasOwn(channels, kind) ||
    !channels[kind].includes(source) ||
    !/^[a-z0-9_-]{4,24}$/i.test(id || '')
  )
    return false;
  const card = await db.prepare('SELECT owner_did, payload_json FROM cards WHERE id = ?1').bind(id).first();
  if (!card || JSON.parse(card.payload_json).occasion !== 'ny2027') return false;
  // Testing your own link must not inflate the number of recipients.
  if ((kind === 'share') !== (card.owner_did === did)) return true;
  await record(db, kind, id, did, source);
  return true;
}

export async function metrics(db, days) {
  const since = Date.now() - days * 86400000;
  const { results } = await db
    .prepare(
      `SELECT kind,source,COUNT(*) AS actions,COUNT(DISTINCT device_id) AS people
    FROM ny_events WHERE created_at >= ?1 GROUP BY kind,source
    UNION ALL SELECT kind,'all',COUNT(*) AS actions,COUNT(DISTINCT device_id) AS people
    FROM ny_events WHERE created_at >= ?1 GROUP BY kind`,
    )
    .bind(since)
    .all();
  const first = await db
    .prepare(
      `SELECT COUNT(*) AS newcomers FROM (
    SELECT device_id, item_id, MIN(created_at) AS first_seen FROM ny_events WHERE kind='open' GROUP BY device_id
  ) AS visitors JOIN ny_events AS cards ON cards.item_id = visitors.item_id AND cards.kind = 'create'
    WHERE visitors.first_seen >= ?1 AND cards.source = 'forward'`,
    )
    .bind(since)
    .first();
  return { days, newcomers: first.newcomers, rows: results };
}
