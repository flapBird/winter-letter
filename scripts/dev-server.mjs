#!/usr/bin/env node
/**
 * 零依赖本地全栈开发服务器（无需 npm install 下载 80MB workerd 二进制，解压直接 `npm run dev` 秒启动！）
 * - 100% 直接加载并运行真实的 `src/worker.js` 业务逻辑
 * - 本地将贺卡、好友祝福与 WebP 照片持久化保存在 `.local-db/` 目录下，重启不丢失
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { webcrypto } from 'node:crypto';
import worker from '../src/worker.js';
import { devPoints } from './dev-points.mjs';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const DATA_DIR = path.join(ROOT, '.local-db');
const MEDIA_DIR = path.join(DATA_DIR, 'media');
const DB_JSON = path.join(DATA_DIR, 'db.json');

fs.mkdirSync(MEDIA_DIR, { recursive: true });

let store = { cards: {}, wishes: [], mediaMeta: {}, orders: {}, creditGrants: [], cardUnlocks: [], feedback: [] };
if (fs.existsSync(DB_JSON)) {
  try {
    store = { ...store, ...JSON.parse(fs.readFileSync(DB_JSON, 'utf8')) };
  } catch {}
}
store.cards ||= {};
store.orders ||= {};
store.creditGrants ||= [];
store.cardUnlocks ||= [];
store.mediaMeta ||= {};
store.feedback ||= [];
store.nyEvents ||= [];
let batching = false;
const walletDB = devPoints(store, persistStore);
function persistStore() {
  if (batching) return;
  fs.writeFileSync(DB_JSON, JSON.stringify(store, null, 2), 'utf8');
}

// 兼容 Cloudflare D1 API 的本地持久化适配器
const localDB = {
  prepare(sql) {
    const norm = sql.replace(/\s+/g, ' ').trim();
    return {
      _args: [],
      bind(...args) {
        this._args = args;
        return this;
      },
      async run() { return this.execute(); },
      execute() {
        const a = this._args;
        const ok = (changes = 0) => ({ success: true, meta: { changes } });
        if (/^CREATE /i.test(norm) || /^ALTER /i.test(norm)) return ok();
        const changes = walletDB.run(norm, a);
        if (changes !== undefined) return ok(changes);
        if (norm.startsWith('INSERT OR IGNORE INTO ny_events')) {
          const [kind, item_id, device_id, source, parent_id, created_at] = a;
          if (store.nyEvents.some(e => e.kind === kind && e.item_id === item_id && e.device_id === device_id && e.source === source)) return ok();
          store.nyEvents.push({ kind, item_id, device_id, source, parent_id, created_at });
          persistStore();
          return ok(1);
        }
        if (/^INSERT INTO media/i.test(norm)) {
          const [key, mime, buf, createdAt] = a;
          const bytes = buf instanceof ArrayBuffer ? Buffer.from(buf) : Buffer.from(buf);
          fs.writeFileSync(path.join(MEDIA_DIR, key), bytes);
          store.mediaMeta[key] = { mime, createdAt };
          persistStore();
          return ok(1);
        } else if (/^INSERT INTO cards/i.test(norm)) {
          const [id, mode, lang, sender, recipient, payload_json, premium, owner_did, created_at] = a;
          if (norm.includes('FROM ny_wallet_spends') &&
              !store.nyWalletSpends.some(s => s.wallet_id === a[10] && s.card_id === id && s.request_id === a[9])) return ok();
          store.cards[id] = {
            id, mode, lang, sender, recipient, payload_json, views: 0,
            premium: premium ? 1 : 0, owner_did: owner_did || '', created_at,
          };
          persistStore();
          return ok(1);
        } else if (/^DELETE FROM cards/i.test(norm)) {
          delete store.cards[a[0]];
          persistStore();
          return ok(1);
        } else if (/^UPDATE cards SET views/i.test(norm)) {
          const c = store.cards[a[0]];
          if (c) {
            c.views = (c.views || 0) + 1;
            persistStore();
            return ok(1);
          }
          return ok(0);
        } else if (/^INSERT INTO wishes/i.test(norm)) {
          const [card_id, icon, author, content, created_at] = a;
          store.wishes.push({ id: store.wishes.length + 1, card_id, icon, author, content, created_at });
          persistStore();
          return ok(1);
        } else if (/^INSERT INTO orders/i.test(norm)) {
          const [id, provider, provider_order_id, device_id, email, sku, amount, currency, credits, status, lang, created_at] = a;
          store.orders[id] = {
            id, provider, provider_order_id, device_id, email, sku, amount, currency, credits, status, lang, created_at, paid_at: null,
          };
          persistStore();
          return ok(1);
        } else if (/^UPDATE orders SET provider_order_id/i.test(norm)) {
          const o = store.orders[a[0]];
          if (!o) return ok(0);
          o.provider_order_id = a[1] || '';
          persistStore();
          return ok(1);
        } else if (/^UPDATE orders SET status = 'paid'/i.test(norm)) {
          const [id, paidAt, providerOrderId] = a;
          const o = store.orders[id];
          if (!o || o.status !== 'pending') return ok(0);
          o.status = 'paid';
          o.paid_at = paidAt;
          if (providerOrderId) o.provider_order_id = providerOrderId;
          persistStore();
          return ok(1);
        } else if (/^INSERT OR IGNORE INTO credit_grants/i.test(norm)) {
          const [orderId, createdAt] = a;
          const o = store.orders[orderId];
          if (!o || o.status !== 'paid') return ok(0);
          if (store.creditGrants.some((g) => g.order_id === orderId)) return ok(0);
          store.creditGrants.push({ order_id: orderId, device_id: o.device_id, credits: o.credits, created_at: createdAt });
          persistStore();
          return ok(1);
        } else if (/^INSERT OR IGNORE INTO card_unlocks/i.test(norm)) {
          const [cardId, did, createdAt] = a;
          if (store.cardUnlocks.some((u) => u.card_id === cardId)) return ok(0);
          const granted = store.creditGrants.filter((g) => g.device_id === did).reduce((s, g) => s + g.credits, 0);
          const used = store.cardUnlocks.filter((u) => u.device_id === did).length;
          if (granted <= used) return ok(0);
          store.cardUnlocks.push({ card_id: cardId, device_id: did, created_at: createdAt });
          persistStore();
          return ok(1);
        } else if (/^DELETE FROM card_unlocks/i.test(norm)) {
          store.cardUnlocks = store.cardUnlocks.filter((u) => u.card_id !== a[0]);
          persistStore();
          return ok(1);
        } else if (/^INSERT INTO feedback/i.test(norm)) {
          const [id, name, message, contact, category, lang, status, device_id, created_at] = a;
          store.feedback.push({ id, name, message, contact, category, lang, status, device_id, created_at });
          persistStore();
          return ok(1);
        } else if (/^UPDATE feedback SET status/i.test(norm)) {
          const [id, status] = a;
          const f = store.feedback.find((x) => x.id === id);
          if (!f) return ok(0);
          f.status = status;
          persistStore();
          return ok(1);
        } else if (/^DELETE FROM feedback/i.test(norm)) {
          const before = store.feedback.length;
          store.feedback = store.feedback.filter((x) => x.id !== a[0]);
          persistStore();
          return ok(before - store.feedback.length);
        }
        return ok();
      },
      async first() {
        const a = this._args;
        const walletRow = walletDB.first(norm, a);
        if (walletRow !== undefined) return walletRow;
        if (norm.startsWith('SELECT 1 AS ok FROM ny_events'))
          return store.nyEvents.find(e => e.kind === 'open' && e.item_id === a[0] && e.device_id === a[1]);
        if (norm.includes('AS newcomers')) {
          const seen = new Set(), forwards = new Set(store.nyEvents.filter(e => e.kind === 'create' && e.source === 'forward').map(e => e.item_id));
          let newcomers = 0;
          for (const e of store.nyEvents) {
            if (e.kind !== 'open' || seen.has(e.device_id)) continue;
            seen.add(e.device_id);
            if (e.created_at >= a[0] && forwards.has(e.item_id)) newcomers++;
          }
          return { newcomers };
        }
        if (/FROM media/i.test(norm)) {
          const key = a[0];
          const meta = store.mediaMeta[key];
          const filePath = path.join(MEDIA_DIR, key);
          if (!meta || !fs.existsSync(filePath)) return null;
          return { mime: meta.mime, data: fs.readFileSync(filePath) };
        }
        if (/SUM\(credits\)/i.test(norm) && /FROM credit_grants/i.test(norm)) {
          const did = a[0];
          const granted = store.creditGrants.filter((g) => g.device_id === did).reduce((s, g) => s + g.credits, 0);
          const used = store.cardUnlocks.filter((u) => u.device_id === did).length;
          return { credits: granted - used };
        }
        if (/COUNT\(\*\) AS n FROM feedback/i.test(norm)) {
          const [did, since] = a;
          return { n: store.feedback.filter((f) => f.device_id === did && f.created_at > since).length };
        }
        if (/FROM orders WHERE id/i.test(norm)) {
          return store.orders[a[0]] || null;
        }
        if (/FROM cards/i.test(norm)) {
          return store.cards[a[0]] || null;
        }
        return null;
      },
      async all() {
        const a = this._args;
        if (norm.includes('FROM ny_events')) {
          const groups = new Map();
          for (const { kind, source: channel, created_at, device_id } of store.nyEvents) {
            if (created_at < a[0]) continue;
            for (const source of [channel, 'all']) {
              const key = kind + '/' + source;
              if (!groups.has(key)) groups.set(key, { kind, source, actions: 0, devices: new Set() });
              const row = groups.get(key);
              row.actions++;
              row.devices.add(device_id);
            }
          }
          return { results: [...groups.values()].map(({ devices, ...row }) => ({ ...row, people: devices.size })) };
        }
        if (/FROM feedback WHERE status = 'visible'/i.test(norm)) {
          const [before, limit] = a;
          const results = store.feedback
            .filter((f) => f.status === 'visible' && f.created_at < before)
            .sort((x, y) => y.created_at - x.created_at)
            .slice(0, limit);
          return { results };
        }
        if (/FROM feedback ORDER BY/i.test(norm)) {
          const [limit] = a;
          const results = store.feedback
            .slice()
            .sort((x, y) => y.created_at - x.created_at)
            .slice(0, limit);
          return { results };
        }
        const cardId = a[0];
        const results = store.wishes
          .filter((w) => w.card_id === cardId)
          .slice()
          .reverse()
          .slice(0, 50);
        return { results };
      },
    };
  },
  async batch(stmts) {
    // Run checks and writes without yielding between statements, matching D1 batch().
    if (stmts.every(s => s._args.length === 0)) return stmts.map(s => s.execute());
    const snapshot = structuredClone(store);
    batching = true;
    try {
      const result = stmts.map(s => s.execute());
      batching = false;
      persistStore();
      return result;
    } catch (error) {
      Object.assign(store, snapshot);
      throw error;
    } finally {
      batching = false;
    }
  },
};

const MIME_MAP = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const localAssets = {
  async fetch(req) {
    const u = new URL(req.url);
    let relPath = decodeURIComponent(u.pathname);
    if (relPath === '/' || relPath === '') relPath = '/index.html';
    const safePath = path.normalize(path.join(PUBLIC_DIR, relPath));
    if (!safePath.startsWith(PUBLIC_DIR) || !fs.existsSync(safePath) || fs.statSync(safePath).isDirectory()) {
      return new Response('Not Found', { status: 404 });
    }
    const ext = path.extname(safePath).toLowerCase();
    return new Response(fs.readFileSync(safePath), {
      status: 200,
      headers: { 'Content-Type': MIME_MAP[ext] || 'application/octet-stream' },
    });
  },
};

const env = {
  DB: localDB,
  ASSETS: localAssets,
  // Terminal-only simulation. The deployed Worker has no local mail fallback.
  NY_EMAIL_FROM: 'verify@notify.example.org',
  NY_EMAIL: {
    async send(message) {
      const code = message.text.match(/\b\d{6}\b/)[0];
      console.log('[悦笺 · 本地模拟邮件] %s  验证码 %s', message.to, code);
    },
  },
};
// 本地联调时透传可选的支付环境变量（如 Waffo Pancake 测试模式密钥）
for (const k of [
  'PAY_PROVIDER',
  'STRIPE_SECRET_KEY',
  'STRIPE_WEBHOOK_SECRET',
  'WAFFO_MERCHANT_ID',
  'WAFFO_PRIVATE_KEY',
  'WAFFO_PRODUCT_POINTS',
  'WAFFO_PRODUCT_POINTS_10',
  'WAFFO_PRODUCT_POINTS_30',
  'WAFFO_PRODUCT_POINTS_100',
  'WAFFO_RENAMED_POINTS_PRODUCTS',
  'WAFFO_PRODUCT_SINGLE',
  'WAFFO_PRODUCT_PACK5',
  'WAFFO_PRODUCT_PACK10',
  'WAFFO_WEBHOOK_PUBLIC_KEY',
  'WAFFO_STORE_ID',
  'WAFFO_ENV',
  'WAFFO_BASE_URL',
  'FEEDBACK_ADMIN_KEY',
]) {
  if (process.env[k]) env[k] = process.env[k];
}
const ctx = { waitUntil(p) { Promise.resolve(p).catch(() => {}); } };

function startServer(port) {
  const server = http.createServer(async (req, res) => {
    try {
      const host = req.headers.host || `localhost:${port}`;
      const fullUrl = `http://${host}${req.url || '/'}`;
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const bodyBuf = Buffer.concat(chunks);

      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) {
        if (Array.isArray(v)) v.forEach((item) => headers.append(k, item));
        else if (typeof v === 'string') headers.set(k, v);
      }

      const hasBody = !['GET', 'HEAD'].includes(req.method || 'GET') && bodyBuf.length > 0;
      const webReq = new Request(fullUrl, {
        method: req.method || 'GET',
        headers,
        body: hasBody ? bodyBuf : undefined,
      });

      // 与 Cloudflare `run_worker_first` 规则一致：仅对非 `/` 的真实静态文件直接返回，其余全进 Worker 处理动态 SEO 与 API
      const u = new URL(fullUrl);
      const candidateFile = path.normalize(path.join(PUBLIC_DIR, u.pathname));
      let webRes;
      if (
        (req.method === 'GET' || req.method === 'HEAD') &&
        u.pathname !== '/' &&
        u.pathname !== '/index.html' &&
        !u.pathname.startsWith('/api/') &&
        !u.pathname.startsWith('/c/') &&
        !u.pathname.startsWith('/media/') &&
        candidateFile.startsWith(PUBLIC_DIR) &&
        fs.existsSync(candidateFile) &&
        fs.statSync(candidateFile).isFile()
      ) {
        webRes = await localAssets.fetch(webReq);
      } else {
        webRes = await worker.fetch(webReq, env, ctx);
      }

      res.statusCode = webRes.status;
      webRes.headers.forEach((val, key) => res.setHeader(key, val));
      // Do not mix cached templates with scripts read live from disk.
      if (/^(text\/(html|css|javascript)|application\/javascript)\b/.test(webRes.headers.get('content-type') || ''))
        res.setHeader('Cache-Control', 'no-store');
      const outBuf = Buffer.from(await webRes.arrayBuffer());
      res.end(outBuf);
    } catch (err) {
      console.error('[DevServer Error]', err);
      res.statusCode = 500;
      res.end('Internal Server Error: ' + (err?.message || err));
    }
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE' && port < 8800) {
      startServer(port + 1);
    } else {
      console.error(err);
      process.exit(1);
    }
  });

  server.listen(port, process.env.HOST, () => {
    console.log('\n🎄 《悦笺 · Yayble》本地全栈服务已启动！');
    console.log(`👉 制卡首页（中文）：    http://127.0.0.1:${port}/zh`);
    console.log(`👉 制卡首页（英文）：    http://127.0.0.1:${port}/`);
    console.log(`🎄 圣诞贺卡（中文）：    http://127.0.0.1:${port}/zh/christmas`);
    console.log(`🎄 圣诞贺卡（英文）：    http://127.0.0.1:${port}/christmas`);
    console.log(`👉 英文 SEO 专题示例：   http://127.0.0.1:${port}/3d-christmas-card`);
    console.log(`👉 照片树专题示例：      http://127.0.0.1:${port}/online-christmas-tree`);
    console.log(`👉 中文 SEO 专题示例：   http://127.0.0.1:${port}/zh/3d-christmas-card`);
    console.log(`🗺️  全站 Sitemap：       http://127.0.0.1:${port}/sitemap.xml`);
    console.log(`💾 本地数据库与上传照片保存在 ./.local-db/ 目录（按 Ctrl+C 停止）\n`);
  });
}

startServer(Number(process.env.PORT) || 8787);
