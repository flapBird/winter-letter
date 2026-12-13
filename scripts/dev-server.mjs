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

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const DATA_DIR = path.join(ROOT, '.local-db');
const MEDIA_DIR = path.join(DATA_DIR, 'media');
const DB_JSON = path.join(DATA_DIR, 'db.json');

fs.mkdirSync(MEDIA_DIR, { recursive: true });

let store = { cards: {}, wishes: [], mediaMeta: {} };
if (fs.existsSync(DB_JSON)) {
  try {
    store = JSON.parse(fs.readFileSync(DB_JSON, 'utf8'));
  } catch {}
}
function persistStore() {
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
      async run() {
        const a = this._args;
        if (/^CREATE /i.test(norm)) return { success: true };
        if (/^INSERT INTO media/i.test(norm)) {
          const [key, mime, buf, createdAt] = a;
          const bytes = buf instanceof ArrayBuffer ? Buffer.from(buf) : Buffer.from(buf);
          fs.writeFileSync(path.join(MEDIA_DIR, key), bytes);
          store.mediaMeta[key] = { mime, createdAt };
          persistStore();
        } else if (/^INSERT INTO cards/i.test(norm)) {
          const [id, mode, lang, sender, recipient, payload_json, created_at] = a;
          store.cards[id] = { id, mode, lang, sender, recipient, payload_json, views: 0, created_at };
          persistStore();
        } else if (/^UPDATE cards SET views/i.test(norm)) {
          const c = store.cards[a[0]];
          if (c) {
            c.views = (c.views || 0) + 1;
            persistStore();
          }
        } else if (/^INSERT INTO wishes/i.test(norm)) {
          const [card_id, icon, author, content, created_at] = a;
          store.wishes.push({ id: store.wishes.length + 1, card_id, icon, author, content, created_at });
          persistStore();
        }
        return { success: true };
      },
      async first() {
        const a = this._args;
        if (/FROM media/i.test(norm)) {
          const key = a[0];
          const meta = store.mediaMeta[key];
          const filePath = path.join(MEDIA_DIR, key);
          if (!meta || !fs.existsSync(filePath)) return null;
          return { mime: meta.mime, data: fs.readFileSync(filePath) };
        }
        if (/FROM cards/i.test(norm)) {
          return store.cards[a[0]] || null;
        }
        return null;
      },
      async all() {
        const cardId = this._args[0];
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
    const out = [];
    for (const s of stmts) out.push(await s.run());
    return out;
  },
};

const MIME_MAP = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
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

const env = { DB: localDB, ASSETS: localAssets };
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

  server.listen(port, () => {
    console.log('\n🎄 《冬夜来信 · Winter Night Letter》本地全栈服务已启动！');
    console.log(`👉 制卡首页（中文）：    http://127.0.0.1:${port}/zh`);
    console.log(`👉 制卡首页（英文）：    http://127.0.0.1:${port}/en`);
    console.log(`👉 英文 SEO 专题示例：   http://127.0.0.1:${port}/3d-christmas-card`);
    console.log(`👉 裂变截流专题示例：    http://127.0.0.1:${port}/deco-my-tree-alternative`);
    console.log(`👉 中文 SEO 专题示例：   http://127.0.0.1:${port}/zh/3d-christmas-card`);
    console.log(`🗺️  全站 Sitemap：       http://127.0.0.1:${port}/sitemap.xml`);
    console.log(`💾 本地数据库与上传照片保存在 ./.local-db/ 目录（按 Ctrl+C 停止）\n`);
  });
}

startServer(Number(process.env.PORT) || 8787);
