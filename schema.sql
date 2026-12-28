-- Cloudflare D1 初始化建表脚本（全新库可直接执行；旧库首次访问时 Worker 会自动 CREATE + ALTER 补列）
-- 本地测试：npx wrangler d1 execute winter-letter-db --local --file=./schema.sql
-- 线上正式：npx wrangler d1 execute winter-letter-db --remote --file=./schema.sql

CREATE TABLE IF NOT EXISTS cards (
  id TEXT PRIMARY KEY,
  mode TEXT NOT NULL DEFAULT 'gift',
  lang TEXT NOT NULL DEFAULT 'zh',
  sender TEXT NOT NULL DEFAULT '',
  recipient TEXT NOT NULL DEFAULT '',
  payload_json TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  premium INTEGER NOT NULL DEFAULT 0,      -- 1 = 精致版贺卡（收礼页去角标）
  owner_did TEXT NOT NULL DEFAULT '',      -- 发卡设备的匿名 ID（用于同一张卡重发不重复扣额度）
  created_at INTEGER NOT NULL
);

-- 当未配置 R2 BUCKET 时，自动使用此表兜底存储前端压缩后的 WebP 拍立得照片（单张仅约 45KB）
CREATE TABLE IF NOT EXISTS media (
  key TEXT PRIMARY KEY,
  mime TEXT NOT NULL DEFAULT 'image/webp',
  data BLOB NOT NULL,
  created_at INTEGER NOT NULL
);

-- 订单（ny_points = 全站积分，single / pack5 / pack10 = 历史圣诞精致版额度）
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  provider TEXT NOT NULL DEFAULT 'mock',        -- mock | stripe
  provider_order_id TEXT NOT NULL DEFAULT '',   -- Stripe Checkout Session ID
  device_id TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',               -- 收据 / 找回凭证
  sku TEXT NOT NULL,
  amount INTEGER NOT NULL,                      -- 最小货币单位：usd 分 / cny 分
  currency TEXT NOT NULL DEFAULT 'usd',
  credits INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',       -- pending | paid
  lang TEXT NOT NULL DEFAULT 'zh',
  created_at INTEGER NOT NULL,
  paid_at INTEGER
);

-- 已到账的精致额度（以 order_id 为主键幂等发放）
CREATE TABLE IF NOT EXISTS credit_grants (
  order_id TEXT PRIMARY KEY,
  device_id TEXT NOT NULL,
  credits INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

-- 已消耗的精致额度（每张精致版贺卡消耗 1 次，以 card_id 为主键）
CREATE TABLE IF NOT EXISTS card_unlocks (
  card_id TEXT PRIMARY KEY,
  device_id TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_credit_grants_did ON credit_grants (device_id);
CREATE INDEX IF NOT EXISTS idx_card_unlocks_did ON card_unlocks (device_id);
CREATE INDEX IF NOT EXISTS idx_orders_did ON orders (device_id, created_at);

-- 首页底部留言板（公开留言；contact 仅站长后台可见）
CREATE TABLE IF NOT EXISTS feedback (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  contact TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'idea',      -- idea | bug | praise
  lang TEXT NOT NULL DEFAULT 'zh',
  status TEXT NOT NULL DEFAULT 'visible',     -- visible | hidden
  device_id TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_feedback_created ON feedback (created_at);

-- 2027 元旦旧设备扣分流水仅供迁移，新消费写入 ny_wallet_spends
CREATE TABLE IF NOT EXISTS ny_spends (
  device_id TEXT NOT NULL,
  request_id TEXT NOT NULL,
  card_id TEXT NOT NULL UNIQUE,
  points INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY(device_id, request_id)
);

CREATE TABLE IF NOT EXISTS ny_events (
  kind TEXT NOT NULL,
  item_id TEXT NOT NULL,
  device_id TEXT NOT NULL,
  source TEXT NOT NULL,
  parent_id TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  PRIMARY KEY(kind, item_id, device_id, source)
);

CREATE INDEX IF NOT EXISTS idx_ny_events_time ON ny_events(created_at);

-- 邮箱积分账户、扣分流水、登录凭据摘要及限流记录
CREATE TABLE IF NOT EXISTS ny_wallets (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  legacy_debit INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS ny_wallet_spends (
  wallet_id TEXT NOT NULL,
  request_id TEXT NOT NULL,
  card_id TEXT NOT NULL UNIQUE,
  points INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY(wallet_id, request_id)
);

CREATE TABLE IF NOT EXISTS ny_sessions (
  token_hash TEXT PRIMARY KEY,
  wallet_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS ny_codes (
  id TEXT PRIMARY KEY,
  address_hash TEXT NOT NULL,
  ip_hash TEXT NOT NULL,
  verifier TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  used INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_ny_order_email ON orders(lower(trim(email)), sku, status);
CREATE INDEX IF NOT EXISTS idx_ny_sessions_expiry ON ny_sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_ny_codes_addr ON ny_codes(address_hash, created_at);
CREATE INDEX IF NOT EXISTS idx_ny_codes_ip ON ny_codes(ip_hash);
CREATE INDEX IF NOT EXISTS idx_ny_codes_time ON ny_codes(created_at);

-- 免验证购买的订单仅授权给对应会话，验证邮箱找回后合并到邮箱账户
CREATE TABLE IF NOT EXISTS ny_guest_orders (
  order_id TEXT PRIMARY KEY,
  wallet_id TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ny_guest_wallet ON ny_guest_orders(wallet_id);
