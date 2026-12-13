-- Cloudflare D1 初始化建表脚本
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
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS wishes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  card_id TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT '🌟',
  author TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_wishes_card_id ON wishes(card_id, id DESC);

-- 当未配置 R2 BUCKET 时，自动使用此表兜底存储前端压缩后的 WebP 拍立得照片（单张仅约 45KB）
CREATE TABLE IF NOT EXISTS media (
  key TEXT PRIMARY KEY,
  mime TEXT NOT NULL DEFAULT 'image/webp',
  data BLOB NOT NULL,
  created_at INTEGER NOT NULL
);
