/**
 * 《冬日贺卡 · Winter Card》单 Worker 全栈服务端（含完整双语 SEO 路由与内页 SSR）
 * - 首页（/、/en、/zh）：按语言自动输出纯净中/英文 TDK、Canonical、Hreflang 与 WebApplication JSON-LD
 * - 4 个 SEO 专题内页：直接 SSR 吐出完整语义 HTML + FAQPage JSON-LD，点击按钮直达 3D 制卡台
 * - 自动生成 /sitemap.xml 与 /robots.txt（自动匹配你绑定的任何域名）
 * - 私人收礼短链 (/c/:id)：服务端预注入卡片数据 + 动态 OG 标题 + 强制 noindex 保护隐私
 */

import {
  SEO_PAGES,
  buildHomeSeoHead,
  buildRecipientSeoHead,
  renderSeoLandingPage,
  buildSitemapXml,
  buildRobotsTxt,
} from './seo-pages.js';

const ID_ALPHABET = '23456789abcdefghjkmnpqrstuvwxyz';
let schemaInitialized = false;

function randomId(len = 8) {
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  let out = '';
  for (let i = 0; i < len; i++) out += ID_ALPHABET[bytes[i] % ID_ALPHABET.length];
  return out;
}

async function ensureSchema(env) {
  if (schemaInitialized || !env.DB) return;
  await env.DB.batch([
    env.DB.prepare(
      `CREATE TABLE IF NOT EXISTS cards (
        id TEXT PRIMARY KEY,
        mode TEXT NOT NULL DEFAULT 'gift',
        lang TEXT NOT NULL DEFAULT 'zh',
        sender TEXT NOT NULL DEFAULT '',
        recipient TEXT NOT NULL DEFAULT '',
        payload_json TEXT NOT NULL,
        views INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL
      )`,
    ),
    env.DB.prepare(
      `CREATE TABLE IF NOT EXISTS media (
        key TEXT PRIMARY KEY,
        mime TEXT NOT NULL DEFAULT 'image/webp',
        data BLOB NOT NULL,
        created_at INTEGER NOT NULL
      )`,
    ),
  ]);
  schemaInitialized = true;
}

function jsonResp(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

function safeJsonForScript(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
}

function injectSeoHead(html, seoHeadHtml, htmlLang, preloadScript = '') {
  let out = html.replace(/<html lang="[^"]*">/, `<html lang="${htmlLang}">`);
  out = out.replace(/<!-- __CF_SEO_HEAD_START__ -->[\s\S]*?<!-- __CF_SEO_HEAD_END__ -->/, seoHeadHtml);
  if (preloadScript) {
    out = out.replace('<!-- __CF_SSR_PRELOAD__ -->', preloadScript);
  }
  return out;
}

function detectRequestLang(request, url, forcedLang = '') {
  if (forcedLang === 'en' || forcedLang === 'zh') return forcedLang;
  const qp = url.searchParams.get('lang');
  if (qp === 'en' || qp === 'zh') return qp;
  const accept = (request.headers.get('Accept-Language') || '').toLowerCase();
  // 中文浏览器返回中文 TDK；欧美浏览器及 Googlebot 默认返回纯英文 SEO TDK
  return accept.includes('zh') ? 'zh' : 'en';
}

async function loadCard(env, cardId, incrementView = false) {
  if (!env.DB) return null;
  await ensureSchema(env);
  const row = await env.DB.prepare('SELECT id, payload_json, views FROM cards WHERE id = ?1')
    .bind(cardId)
    .first();
  if (!row) return null;

  if (incrementView) {
    env.DB.prepare('UPDATE cards SET views = views + 1 WHERE id = ?1').bind(cardId).run().catch(() => {});
  }

  let data;
  try {
    data = JSON.parse(row.payload_json);
  } catch {
    return null;
  }
  return { id: row.id, views: (row.views || 0) + (incrementView ? 1 : 0), data };
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const rawPath = url.pathname;
    const pathname = rawPath.length > 1 && rawPath.endsWith('/') ? rawPath.slice(0, -1) : rawPath;

    // ── 0. 动态 SEO 基础设施：/robots.txt & /sitemap.xml ──
    if (pathname === '/robots.txt' && request.method === 'GET') {
      return new Response(buildRobotsTxt(url.origin), {
        status: 200,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
      });
    }
    if (pathname === '/sitemap.xml' && request.method === 'GET') {
      return new Response(buildSitemapXml(url.origin), {
        status: 200,
        headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
      });
    }

    // ── 0.5 旧专题路径 301 到保留专题 ──
    const LEGACY_REDIRECTS = {
      '/deco-my-tree-alternative': '/3d-christmas-card',
      '/digital-gift-card-wrapper': '/3d-christmas-card',
      '/zh/friend-wish-tree': '/zh/3d-christmas-card',
    };
    if (request.method === 'GET' && LEGACY_REDIRECTS[pathname]) {
      return Response.redirect(`${url.origin}${LEGACY_REDIRECTS[pathname]}`, 301);
    }

    // ── 1. SEO 专题内页（中英文共 4 个高转化落地页） ──
    if (request.method === 'GET' && SEO_PAGES[pathname]) {
      const html = renderSeoLandingPage(pathname, url.origin);
      return new Response(html, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=600',
        },
      });
    }

    // ── 2. 首页与语言专属首页（/、/en、/zh）—— 动态注入纯语言 TDK + Hreflang + JSON-LD ──
    if (request.method === 'GET' && (pathname === '/' || pathname === '/en' || pathname === '/zh')) {
      const assetReq = new Request(new URL('/index.html', url.origin), request);
      const assetRes = await env.ASSETS.fetch(assetReq);
      if (!assetRes.ok) return assetRes;

      const forcedLang = pathname === '/en' ? 'en' : pathname === '/zh' ? 'zh' : '';
      const lang = detectRequestLang(request, url, forcedLang);
      const canonicalPath = forcedLang ? `/${forcedLang}` : '/';
      const seoHead = buildHomeSeoHead(url.origin, lang, canonicalPath);
      const initRoute = { lang, mode: url.searchParams.get('mode') || '' };
      const preload = `<script>window.__INITIAL_ROUTE__=${safeJsonForScript(initRoute)};</script>`;

      const rawHtml = await assetRes.text();
      const html = injectSeoHead(rawHtml, seoHead, lang === 'zh' ? 'zh-CN' : 'en', preload);
      return new Response(html, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache',
          Vary: 'Accept-Language',
        },
      });
    }

    // ── 3. 上传前端压缩后的拍立得照片 (POST /api/upload) ──
    if (pathname === '/api/upload' && request.method === 'POST') {
      const contentType = (request.headers.get('Content-Type') || 'image/webp').split(';')[0].trim();
      if (!/^image\/(webp|jpeg|png|gif|avif)$/i.test(contentType)) {
        return jsonResp({ error: 'Unsupported image type' }, 400);
      }
      const buf = await request.arrayBuffer();
      if (!buf.byteLength || buf.byteLength > 2.2 * 1024 * 1024) {
        return jsonResp({ error: 'Image must be under 2.2MB' }, 413);
      }
      const ext = contentType.includes('png') ? 'png' : contentType.includes('jpeg') ? 'jpg' : 'webp';
      const key = `${Date.now().toString(36)}-${randomId(10)}.${ext}`;

      if (env.BUCKET) {
        await env.BUCKET.put(key, buf, { httpMetadata: { contentType } });
      } else if (env.DB) {
        await ensureSchema(env);
        await env.DB.prepare('INSERT INTO media (key, mime, data, created_at) VALUES (?1, ?2, ?3, ?4)')
          .bind(key, contentType, buf, Date.now())
          .run();
      } else {
        return jsonResp({ error: 'Storage binding (DB or BUCKET) not configured' }, 500);
      }
      return jsonResp({ key, url: `/media/${key}` }, 201);
    }

    // ── 4. 读取拍立得照片 + 边缘强缓存 (GET /media/:key) ──
    if (pathname.startsWith('/media/') && request.method === 'GET') {
      const key = pathname.slice('/media/'.length);
      if (!/^[a-z0-9._-]{5,64}$/i.test(key)) return new Response('Not Found', { status: 404 });

      const cache = typeof caches !== 'undefined' ? caches.default : null;
      if (cache) {
        const cached = await cache.match(request);
        if (cached) return cached;
      }

      let body = null;
      let mime = 'image/webp';

      if (env.BUCKET) {
        const obj = await env.BUCKET.get(key);
        if (obj) {
          body = obj.body;
          mime = obj.httpMetadata?.contentType || mime;
        }
      }
      if (!body && env.DB) {
        await ensureSchema(env);
        const row = await env.DB.prepare('SELECT mime, data FROM media WHERE key = ?1').bind(key).first();
        if (row?.data) {
          mime = row.mime || mime;
          body = new Uint8Array(row.data);
        }
      }
      if (!body) return new Response('Not Found', { status: 404 });

      const resp = new Response(body, {
        status: 200,
        headers: {
          'Content-Type': mime,
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      });
      if (cache && ctx?.waitUntil) ctx.waitUntil(cache.put(request, resp.clone()));
      return resp;
    }

    // ── 5. 创建并封存一张专属贺卡 (POST /api/cards) ──
    if (pathname === '/api/cards' && request.method === 'POST') {
      if (!env.DB) return jsonResp({ error: 'D1 database binding DB is missing' }, 500);
      await ensureSchema(env);
      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResp({ error: 'Invalid JSON' }, 400);
      }

      const clean = {
        l: body.l === 'en' ? 'en' : 'zh',
        t: String(body.t || '').slice(0, 32),
        f: String(body.f || '').slice(0, 32),
        th: Number.isInteger(body.th) ? Math.max(0, Math.min(3, body.th)) : 0,
        mu: ['box', 'silent', 'wish'].includes(body.mu) ? body.mu : 'silent',
        h: String(body.h || '').slice(0, 80),
        lt: String(body.lt || '').slice(0, 1200),
        ph: Array.isArray(body.ph)
          ? body.ph
              .slice(0, 20)
              .filter((p) => p && typeof p.url === 'string' && p.url.startsWith('/media/'))
              .map((p) => ({ url: p.url.slice(0, 96), caption: String(p.caption || '').slice(0, 60) }))
          : [],
      };

      const id = randomId(8);
      const now = Date.now();
      await env.DB.prepare(
        'INSERT INTO cards (id, mode, lang, sender, recipient, payload_json, views, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, 0, ?7)',
      )
        .bind(id, 'gift', clean.l, clean.f, clean.t, JSON.stringify(clean), now)
        .run();

      return jsonResp({ id, shareUrl: `${url.origin}/c/${id}` }, 201);
    }

    // ── 6. 查询贺卡详情 (GET /api/cards/:id) ──
    const apiCardMatch = pathname.match(/^\/api\/cards\/([a-z0-9_-]{4,24})(\/wishes)?$/i);
    if (apiCardMatch) {
      await ensureSchema(env);
      const cardId = apiCardMatch[1];
      if (apiCardMatch[2]) return jsonResp({ error: 'Wishes are no longer supported' }, 410);
      if (request.method === 'GET') {
        const record = await loadCard(env, cardId, true);
        if (!record) return jsonResp({ error: 'Card not found' }, 404);
        return jsonResp(record);
      }
    }

    // ── 7. 私人收礼专属短链页 (GET /c/:id) —— 动态 OG + noindex 隐私保护 + 首屏 0 延迟数据预载 ──
    const shortMatch = pathname.match(/^\/c\/([a-z0-9_-]{4,24})$/i);
    if (shortMatch && request.method === 'GET') {
      const cardId = shortMatch[1];
      const assetReq = new Request(new URL('/index.html', url.origin), request);
      const assetRes = await env.ASSETS.fetch(assetReq);
      const record = await loadCard(env, cardId, true);
      if (!record) return assetRes;

      const rawHtml = await assetRes.text();
      const seoHead = buildRecipientSeoHead(url.origin, cardId, record.data);
      const preload = `<script>window.__PRELOADED_CARD__=${safeJsonForScript(record)};</script>`;
      const html = injectSeoHead(rawHtml, seoHead, record.data?.l === 'en' ? 'en' : 'zh-CN', preload);

      return new Response(html, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache',
          'X-Robots-Tag': 'noindex, nofollow',
        },
      });
    }

    // ── 8. 其余静态资源请求交由 Worker Static Assets 托管 ──
    return env.ASSETS.fetch(request);
  },
};
