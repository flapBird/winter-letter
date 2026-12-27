/**
 * 《悦笺 · Yayble》单 Worker 全栈服务端（含完整双语 SEO 路由与内页 SSR）
 * - 首页（/ 英文、/zh 中文）：按语言输出纯净中/英文 TDK、Canonical、Hreflang 与 WebApplication JSON-LD；
 *   元旦首页按语言直接渲染，圣诞卡静态壳由 localizeHomeHtml 换回中文正文
 * - /en、/en/* 统一 301 到无前缀的英文规范地址（英文首页唯一地址为 /）
 * - 4 个 SEO 专题内页：直接 SSR 吐出完整语义 HTML + FAQPage JSON-LD，点击按钮直达 3D 制卡台
 * - 自动生成 /sitemap.xml 与 /robots.txt（自动匹配你绑定的任何域名）
 * - 私人收礼短链 (/c/:id)：服务端预注入卡片数据 + 动态 OG 标题 + 强制 noindex 保护隐私
 */

import {
  SEO_PAGES,
  HOME_SEO,
  buildHomeSeoHead,
  buildRecipientSeoHead,
  renderSeoLandingPage,
  renderPricingPage,
  renderLegalPage,
  buildSitemapXml,
  buildRobotsTxt,
} from './seo-pages.js';
import { localizeHomeHtml } from './home-i18n.js';
import { pointsSku, pointUnit, maxUnits, fireworksCost } from './new-year-offer.js';
import { currentWallet, handleWalletAuth, normalizeEmail, sameSiteJson } from './new-year-auth.js';
import {
  nySchema, pointBalance, publishNamed, findReceipt, record, activity, attribution, metrics,
} from './new-year-store.js';
import { newYearResponse } from './new-year.js';

// 公开信息页（定价 / 服务条款 / 隐私政策）：免登录可访问，Waffo 店铺审核要求
const INFO_ROUTES = {
  '/pricing': { kind: 'pricing', lang: 'en' },
  '/zh/pricing': { kind: 'pricing', lang: 'zh' },
  '/terms': { kind: 'terms', lang: 'en' },
  '/zh/terms': { kind: 'terms', lang: 'zh' },
  '/privacy': { kind: 'privacy', lang: 'en' },
  '/zh/privacy': { kind: 'privacy', lang: 'zh' },
};
// 旧英文地址统一 301：/en → /，/en/<path> → /<path>（含 /en/pricing 等），不再保留两个英文首页
const EN_PATH_RE = /^\/en(?:\/(.*))?$/i;

const ID_ALPHABET = '23456789abcdefghjkmnpqrstuvwxyz';
let schemaInitialized = false;

function randomId(len = 8) {
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  let out = '';
  for (let i = 0; i < len; i++) out += ID_ALPHABET[bytes[i] % ID_ALPHABET.length];
  return out;
}

// 元旦积分仅按已支付订单累加，不写入圣诞精致版额度。
// 美元价按汇率约 6.6 CNY/USD 与人民币价对齐（¥19.9≈$2.99、¥79≈$11.99、¥119≈$17.99）
const SKUS = {
  [pointsSku]: pointUnit,
  single: {
    credits: 1,
    price: { cny: 1990, usd: 299 },
    name: { zh: '精致版贺卡 · 单张解锁', en: 'Premium Card · Single Unlock' },
  },
  pack5: {
    credits: 5,
    price: { cny: 7900, usd: 1199 },
    name: { zh: '亲友包 · 5 张精致版', en: 'Friends Pack · 5 Premium Cards' },
  },
  pack10: {
    credits: 10,
    price: { cny: 11900, usd: 1799 },
    name: { zh: '节日包 · 10 张精致版', en: 'Holiday Pack · 10 Premium Cards' },
  },
};
const FREE_PHOTO_LIMIT = 3;
const PREMIUM_PHOTO_LIMIT = 12;
const DEVICE_COOKIE = 'wl_did';
const DEVICE_MAX_AGE = 31536000; // 1 年

function publicSkus() {
  return Object.entries(SKUS).filter(([id]) => id !== pointsSku).map(([id, s]) => ({ id, credits: s.credits, price: s.price }));
}

function formatMoney(amount, currency) {
  if (currency === 'usd') return '$' + (amount / 100).toFixed(2);
  return '¥' + String(amount / 100);
}

function getDevice(request) {
  const raw = request.headers.get('Cookie') || '';
  const m = raw.match(new RegExp('(?:^|;\\s*)' + DEVICE_COOKIE + '=([a-zA-Z0-9-]{16,64})'));
  return m ? m[1] : '';
}

function deviceCookie(did, url) {
  const secure = url.protocol === 'https:' ? '; Secure' : '';
  return `${DEVICE_COOKIE}=${did}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${DEVICE_MAX_AGE}${secure}`;
}

function payProvider(env) {
  if (['waffo', 'stripe', 'mock'].includes(env.PAY_PROVIDER)) return env.PAY_PROVIDER;
  if (env.WAFFO_MERCHANT_ID && env.WAFFO_PRIVATE_KEY) return 'waffo';
  if (env.STRIPE_SECRET_KEY) return 'stripe';
  return 'mock';
}

// ── Waffo Pancake（MoR 支付）──
// 请求签名：RSA-SHA256(METHOD\nPATH\nTIMESTAMP\nBASE64(SHA256(BODY)))，Web Crypto 直接实现，无需 Node SDK
function pemToArrayBuffer(pem) {
  const clean = String(pem || '')
    .replace(/\\n/g, '\n')
    .replace(/-----BEGIN [^-]+-----/g, '')
    .replace(/-----END [^-]+-----/g, '')
    .replace(/\s+/g, '');
  const bin = atob(clean);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out.buffer;
}

function bytesToBase64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function base64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function waffoRequest(env, method, path, body) {
  const bodyStr = body === undefined ? '' : JSON.stringify(body);
  const ts = String(Math.floor(Date.now() / 1000));
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(bodyStr));
  const canonical = `${method}\n${path}\n${ts}\n${bytesToBase64(new Uint8Array(digest))}`;
  const key = await crypto.subtle.importKey(
    'pkcs8',
    pemToArrayBuffer(env.WAFFO_PRIVATE_KEY),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(canonical));
  const baseUrl = (env.WAFFO_BASE_URL || 'https://api.waffo.ai').replace(/\/+$/, '');
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'X-Merchant-Id': env.WAFFO_MERCHANT_ID,
      'X-Timestamp': ts,
      'X-Signature': bytesToBase64(new Uint8Array(sig)),
    },
    body: bodyStr || undefined,
  });
  let data = null;
  try {
    data = await res.json();
  } catch {}
  return { ok: res.ok, status: res.status, data };
}

function checkoutReturn(origin, lang, sku, id, cancel = false) {
  if (sku === pointsSku) return origin + (lang === 'en' ? '/' : '/zh') + '?points=' + encodeURIComponent(id) + (cancel ? '&cancel=1' : '');
  return origin + '/?lang=' + lang + (cancel ? '' : '&paid=1&order=' + encodeURIComponent(id));
}

function waffoProductId(env, sku) {
  if (sku === pointsSku) return env.WAFFO_PRODUCT_POINTS || '';
  // 亲友包可单独配 WAFFO_PRODUCT_PACK5；未配置时回退到单张产品（金额仍由下方 priceSnapshot 锁定）
  const fallback = env.WAFFO_PRODUCT_ID || '';
  if (sku === 'pack10') return env.WAFFO_PRODUCT_PACK10 || fallback;
  if (sku === 'pack5' && env.WAFFO_PRODUCT_PACK5) return env.WAFFO_PRODUCT_PACK5;
  return env.WAFFO_PRODUCT_SINGLE || fallback;
}

async function createWaffoCheckout(env, order, productId) {
  const payload = {
    productId,
    currency: String(order.currency || 'usd').toUpperCase(), // USD / CNY
    successUrl: checkoutReturn(order.origin, order.lang, order.sku, order.orderId),
    metadata: { orderId: order.orderId, sku: order.sku },
    orderMerchantExternalId: order.orderId,
    language: order.lang === 'en' ? 'en' : 'zh-Hans',
    darkMode: true,
    expiresInSeconds: 3600,
    // 金额由服务端价目表锁定，避免依赖 Dashboard 里的产品定价
    priceSnapshot: { amount: (order.amount / 100).toFixed(2), taxIncluded: false, taxCategory: 'digital_goods' },
  };
  const email = String(order.email || '').trim().toLowerCase();
  if (email && email.length <= 64) payload.buyerEmail = email;
  try {
    const res = await waffoRequest(env, 'POST', '/v1/actions/checkout/create-session', payload);
    if (!res.ok) return null;
    const s = res.data?.checkoutUrl ? res.data : res.data?.data || res.data?.session || {};
    const checkoutUrl = s.checkoutUrl || s.checkout_url || s.url || '';
    const sessionId = s.sessionId || s.session_id || s.id || '';
    if (!checkoutUrl) return null;
    return { checkoutUrl, sessionId };
  } catch {
    return null;
  }
}

async function verifyWaffoWebhook(env, rawBody, signatureHeader) {
  if (!signatureHeader || !env.WAFFO_WEBHOOK_PUBLIC_KEY) return false;
  let t = '';
  const v1s = [];
  for (const part of signatureHeader.split(',')) {
    const idx = part.indexOf('=');
    if (idx < 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k === 't') t = v;
    else if (k === 'v1') v1s.push(v);
  }
  if (!t || !v1s.length) return false;
  const ts = Number(t);
  // 文档建议容忍 45 分钟：重试会复用原始签名与时间戳
  if (!Number.isFinite(ts) || Math.abs(Date.now() - ts) > 45 * 60 * 1000) return false;
  const key = await crypto.subtle.importKey(
    'spki',
    pemToArrayBuffer(env.WAFFO_WEBHOOK_PUBLIC_KEY),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify'],
  );
  const data = new TextEncoder().encode(`${t}.${rawBody}`);
  for (const v1 of v1s) {
    try {
      if (await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, base64ToBytes(v1), data)) return true;
    } catch {}
  }
  return false;
}

async function walletCredits(env, did) {
  if (!did) return 0;
  const row = await env.DB.prepare(
    `SELECT (SELECT COALESCE(SUM(credits), 0) FROM credit_grants WHERE device_id = ?1)
          - (SELECT COUNT(*) FROM card_unlocks WHERE device_id = ?1) AS credits`,
  )
    .bind(did)
    .first();
  return Math.max(0, Number(row?.credits) || 0);
}

// 幂等入账：订单从 pending → paid 只生效一次；额度发放以 order_id 为主键去重
async function markOrderPaid(env, orderId, providerOrderId = '', provider, payment) {
  if (!orderId) return false;
  const purchase = await env.DB.prepare('SELECT provider, provider_order_id, device_id, sku, amount, currency FROM orders WHERE id = ?1').bind(orderId).first();
  if (!purchase || purchase.provider !== provider) return false;
  if (purchase.sku === pointsSku && provider === 'stripe' &&
      (payment?.payment_status !== 'paid' || payment.id !== purchase.provider_order_id ||
       payment.currency !== purchase.currency || payment.amount_total !== purchase.amount)) return false;
  const now = Date.now();
  const upd = await env.DB.prepare(
    "UPDATE orders SET status = 'paid', paid_at = ?2, provider_order_id = CASE WHEN ?3 != '' THEN ?3 ELSE provider_order_id END WHERE id = ?1 AND status = 'pending'",
  )
    .bind(orderId, now, String(providerOrderId || ''))
    .run();
  if (purchase.sku === pointsSku) {
    await record(env.DB, provider === 'mock' ? 'test_paid' : 'paid', orderId, purchase.device_id, provider);
    return true;
  }
  await env.DB.prepare(
    "INSERT OR IGNORE INTO credit_grants (order_id, device_id, credits, created_at) SELECT id, device_id, credits, ?2 FROM orders WHERE id = ?1 AND status = 'paid'",
  )
    .bind(orderId, now)
    .run();
  return (upd?.meta?.changes || 0) > 0;
}

async function createStripeCheckout(env, order) {
  const params = new URLSearchParams();
  params.set('mode', 'payment');
  params.set('success_url', checkoutReturn(order.origin, order.lang, order.sku, order.orderId));
  params.set('cancel_url', checkoutReturn(order.origin, order.lang, order.sku, order.orderId, true));
  params.set('customer_email', order.email);
  params.set('client_reference_id', order.orderId);
  params.set('metadata[order_id]', order.orderId);
  params.set('line_items[0][quantity]', '1');
  params.set('line_items[0][price_data][currency]', order.currency);
  params.set('line_items[0][price_data][unit_amount]', String(order.amount));
  params.set('line_items[0][price_data][product_data][name]', SKUS[order.sku].name[order.lang] || SKUS[order.sku].name.en);
  try {
    const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function verifyStripeSignature(payload, header, secret) {
  if (!header || !secret) return false;
  let timestamp = '';
  const signatures = [];
  for (const part of header.split(',')) {
    const idx = part.indexOf('=');
    if (idx < 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k === 't') timestamp = v;
    else if (k === 'v1') signatures.push(v);
  }
  if (!timestamp || !signatures.length) return false;
  // 容忍 5 分钟时钟偏差，防重放
  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || Math.abs(Date.now() / 1000 - ts) > 300) return false;
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${timestamp}.${payload}`));
  const hex = [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return signatures.some((v1) => {
    if (v1.length !== hex.length) return false;
    let diff = 0;
    for (let i = 0; i < hex.length; i++) diff |= hex.charCodeAt(i) ^ v1.charCodeAt(i);
    return diff === 0;
  });
}

function mockCheckoutHtml(order) {
  const en = order.lang === 'en';
  const sku = SKUS[order.sku] || SKUS.single;
  const price = formatMoney(order.amount, order.currency);
  const esc = (s) =>
    String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const title = en ? 'Mock Checkout · Yayble' : '模拟收银台 · 悦笺';
  const cancelHref = checkoutReturn('', order.lang, order.sku, order.id, true);
  return `<!DOCTYPE html>
<html lang="${en ? 'en' : 'zh-CN'}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex, nofollow" />
<title>${title}</title>
<style>
  :root { color-scheme: dark; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 20px; box-sizing: border-box;
    background: radial-gradient(circle at 50% 20%, #173042, #071018 70%); color: #eef1eb;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; }
  .pay-card { width: min(100%, 420px); background: rgba(16, 30, 42, 0.96); border: 1px solid rgba(230, 199, 140, 0.36);
    border-radius: 22px; padding: 22px; box-shadow: 0 20px 56px rgba(0, 0, 0, 0.55); }
  .tag { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 11px; letter-spacing: 0.08em;
    color: #f5d9a8; background: rgba(230, 199, 140, 0.14); border: 1px solid rgba(230, 199, 140, 0.4); margin-bottom: 12px; }
  h1 { margin: 0 0 4px; font-size: 19px; color: #e6c78c; letter-spacing: 0.04em; }
  p.sub { margin: 0 0 16px; font-size: 12.5px; color: #9fb0b4; line-height: 1.6; }
  .row { display: flex; justify-content: space-between; gap: 12px; padding: 10px 0; border-top: 1px solid rgba(255, 255, 255, 0.08); font-size: 13px; }
  .row span:first-child { color: #9fb0b4; }
  .row.total { font-size: 15px; font-weight: 700; color: #e6c78c; }
  .actions { display: flex; flex-direction: column; gap: 9px; margin-top: 18px; }
  button, a.btn { display: flex; align-items: center; justify-content: center; min-height: 42px; border-radius: 999px;
    font-size: 14px; font-weight: 600; cursor: pointer; text-decoration: none; border: 0; }
  button.pay { background: linear-gradient(135deg, #f0d6a2, #c99a55); color: #23150c; }
  a.btn { border: 1px solid rgba(230, 199, 140, 0.4); color: #d9e2e2; background: transparent; }
  .fine { margin: 14px 0 0; font-size: 11px; color: #7f9196; line-height: 1.6; text-align: center; }
</style>
</head>
<body>
  <main class="pay-card">
    <span class="tag">${en ? 'TEST MODE · NO REAL CHARGE' : '测试模式 · 不会真实扣款'}</span>
    <h1>${en ? 'Confirm your order' : '确认支付订单'}</h1>
    <p class="sub">${en ? 'This is the built-in mock checkout used when no payment provider is configured.' : '当前未配置真实支付通道，使用内置模拟收银台完成流程测试。'}</p>
    <div class="row"><span>${en ? 'Item' : '商品'}</span><strong>${esc(sku.name[order.lang] || sku.name.zh)}</strong></div>
    <div class="row"><span>${order.sku === pointsSku ? (en ? 'Points' : '积分') : (en ? 'Premium unlocks' : '精致额度')}</span><strong>× ${order.credits}</strong></div>
    <div class="row"><span>${en ? 'Receipt email' : '收据邮箱'}</span><strong>${esc(order.email)}</strong></div>
    <div class="row total"><span>${en ? 'Total' : '合计'}</span><span>${price}</span></div>
    <form class="actions" method="POST" action="/api/pay/mock/confirm">
      <input type="hidden" name="order" value="${esc(order.id)}" />
      <button type="submit" class="pay">${en ? 'Pay ' + price + ' (mock)' : '模拟支付 ' + price}</button>
      <a class="btn" href="${cancelHref}">${en ? 'Cancel' : '取消支付'}</a>
    </form>
    <p class="fine">${en ? 'Order ' + esc(order.id) + ' · After payment you will return to Yayble automatically.' : '订单 ' + esc(order.id) + ' · 支付完成后自动跳回悦笺。'}</p>
  </main>
</body>
</html>`;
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
        premium INTEGER NOT NULL DEFAULT 0,
        owner_did TEXT NOT NULL DEFAULT '',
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
    env.DB.prepare(
      `CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        provider TEXT NOT NULL DEFAULT 'mock',
        provider_order_id TEXT NOT NULL DEFAULT '',
        device_id TEXT NOT NULL,
        email TEXT NOT NULL DEFAULT '',
        sku TEXT NOT NULL,
        amount INTEGER NOT NULL,
        currency TEXT NOT NULL DEFAULT 'usd',
        credits INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        lang TEXT NOT NULL DEFAULT 'zh',
        created_at INTEGER NOT NULL,
        paid_at INTEGER
      )`,
    ),
    env.DB.prepare(
      `CREATE TABLE IF NOT EXISTS credit_grants (
        order_id TEXT PRIMARY KEY,
        device_id TEXT NOT NULL,
        credits INTEGER NOT NULL,
        created_at INTEGER NOT NULL
      )`,
    ),
    env.DB.prepare(
      `CREATE TABLE IF NOT EXISTS card_unlocks (
        card_id TEXT PRIMARY KEY,
        device_id TEXT NOT NULL,
        created_at INTEGER NOT NULL
      )`,
    ),
    env.DB.prepare(
      `CREATE TABLE IF NOT EXISTS feedback (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL DEFAULT '',
        message TEXT NOT NULL,
        contact TEXT NOT NULL DEFAULT '',
        category TEXT NOT NULL DEFAULT 'idea',
        lang TEXT NOT NULL DEFAULT 'zh',
        status TEXT NOT NULL DEFAULT 'visible',
        device_id TEXT NOT NULL DEFAULT '',
        created_at INTEGER NOT NULL
      )`,
    ),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_credit_grants_did ON credit_grants (device_id)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_card_unlocks_did ON card_unlocks (device_id)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_orders_did ON orders (device_id, created_at)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_feedback_created ON feedback (created_at)'),
    ...nySchema.map((sql) => env.DB.prepare(sql)),
  ]);
  // 兼容已存在的旧库：补列（列已存在时 D1 会抛错，直接忽略）
  for (const sql of [
    'ALTER TABLE cards ADD COLUMN premium INTEGER NOT NULL DEFAULT 0',
    "ALTER TABLE cards ADD COLUMN owner_did TEXT NOT NULL DEFAULT ''",
  ]) {
    try {
      await env.DB.prepare(sql).run();
    } catch {}
  }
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
  // The standalone Christmas page also works via file://. Deep links need the root asset URL.
  out = out.replace('src="./qr.js"', 'src="/qr.js"');
  out = out.replace(/<!-- __CF_SEO_HEAD_START__ -->[\s\S]*?<!-- __CF_SEO_HEAD_END__ -->/, seoHeadHtml);
  if (preloadScript) {
    out = out.replace('<!-- __CF_SSR_PRELOAD__ -->', preloadScript);
  }
  return out;
}

async function loadCard(env, cardId, incrementView = false) {
  if (!env.DB) return null;
  await ensureSchema(env);
  const row = await env.DB.prepare('SELECT id, payload_json, views, premium FROM cards WHERE id = ?1')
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
  return { id: row.id, views: (row.views || 0) + (incrementView ? 1 : 0), premium: !!row.premium, data };
}

// 站长留言管理页：纯静态壳，数据接口需 Worker secret FEEDBACK_ADMIN_KEY（请求头 X-Admin-Key）
function feedbackAdminPage() {
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<meta name="robots" content="noindex,nofollow" />
<link rel="icon" href="/favicon.ico" sizes="any" />
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<title>留言管理 · 悦笺</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #0a1622; color: #eef2ee; font: 14px/1.6 -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif; }
  header.bar { display: flex; align-items: center; gap: 10px; padding: 14px 20px; border-bottom: 1px solid rgba(232,198,139,.2); background: #08131f; position: sticky; top: 0; z-index: 5; }
  header.bar strong { color: #e8c68b; font-size: 15px; letter-spacing: .04em; }
  header.bar .sub { color: #7f9499; font-size: 12px; }
  main { max-width: 920px; margin: 0 auto; padding: 22px 16px 60px; }
  .card { background: rgba(16,34,50,.85); border: 1px solid rgba(232,198,139,.22); border-radius: 16px; padding: 20px; }
  h1 { margin: 0 0 8px; font-size: 18px; color: #fff6e5; }
  .hint { margin: 0 0 12px; color: #93a7ac; font-size: 12.5px; }
  code { background: rgba(255,255,255,.08); padding: 1px 5px; border-radius: 5px; }
  .row { display: flex; gap: 8px; }
  input { flex: 1; padding: 10px 12px; border-radius: 10px; border: 1px solid rgba(255,255,255,.16); background: #07111b; color: #f4efe4; font-size: 14px; }
  button { cursor: pointer; border-radius: 10px; padding: 9px 14px; font-size: 13px; font-weight: 600; border: 1px solid transparent; }
  button.primary { background: linear-gradient(135deg,#963b4e,#712638); color: #fff8ea; border-color: rgba(232,198,139,.55); }
  button.ghost { background: rgba(255,255,255,.05); color: #dbe6e2; border-color: rgba(255,255,255,.14); }
  button.danger { background: rgba(248,113,113,.12); color: #fecaca; border-color: rgba(248,113,113,.4); }
  .msg { margin: 10px 0 0; color: #fca5a5; font-size: 12.5px; }
  .toolbar { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; }
  .tabs { display: flex; gap: 6px; flex-wrap: wrap; }
  .tab { background: rgba(255,255,255,.04); color: #b9c9cc; border-color: rgba(255,255,255,.12); }
  .tab.on { background: rgba(232,198,139,.18); color: #f3d9a8; border-color: rgba(232,198,139,.5); }
  .toolbar-right { display: flex; align-items: center; gap: 8px; }
  .count { color: #8fa3a8; font-size: 12px; }
  .item { background: rgba(16,34,50,.85); border: 1px solid rgba(255,255,255,.09); border-radius: 14px; padding: 14px 16px; margin-bottom: 10px; }
  .item.hidden { opacity: .55; }
  .meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12.5px; }
  .meta strong { color: #fff6e5; }
  .muted { color: #8fa3a8; }
  .tag { padding: 2px 8px; border-radius: 999px; font-size: 11px; background: rgba(255,255,255,.07); color: #cfe0dc; }
  .tag.off { background: rgba(255,255,255,.1); color: #9fb2b6; }
  .text { margin: 10px 0; white-space: pre-wrap; overflow-wrap: anywhere; color: #dbe6e2; }
  .actions { display: flex; gap: 8px; }
  .empty { text-align: center; color: #8fa3a8; padding: 40px 0; border: 1px dashed rgba(255,255,255,.12); border-radius: 14px; }
  @media (max-width: 560px) { .row { flex-direction: column; } }
</style>
</head>
<body>
<header class="bar"><strong>✦ 悦笺 · 留言管理</strong><span class="sub">仅站长可见 · 不收录</span></header>
<main>
  <section id="auth" class="card">
    <h1>首页留言管理</h1>
    <p class="hint">输入 Worker secret <code>FEEDBACK_ADMIN_KEY</code> 的值（<code>npx wrangler secret put FEEDBACK_ADMIN_KEY</code>）。密钥只保存在当前标签页，关闭即失效。</p>
    <div class="row">
      <input id="key" type="password" autocomplete="off" placeholder="FEEDBACK_ADMIN_KEY" />
      <button id="loginBtn" class="primary">进入</button>
    </div>
    <p id="authMsg" class="msg" hidden></p>
  </section>
  <section id="panel" hidden>
    <div class="toolbar">
      <div class="tabs" id="tabs">
        <button data-f="all" class="tab on">全部</button>
        <button data-f="hidden" class="tab">已隐藏</button>
      </div>
      <div class="toolbar-right"><span id="count" class="count"></span><button id="refreshBtn" class="ghost">刷新</button><button id="logoutBtn" class="ghost">退出</button></div>
    </div>
    <div id="list"></div>
  </section>
</main>
<script>
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var key = sessionStorage.getItem('yayble_fb_key') || '';
  var items = [];
  var filter = 'all';
  var fmt = function (ts) { try { return new Date(ts).toLocaleString('zh-CN', { hour12: false }); } catch (e) { return ''; } };
  function setAuthMsg(t) { var el = $('authMsg'); el.textContent = t || ''; el.hidden = !t; }

  async function api(path, opts) {
    opts = opts || {};
    var headers = Object.assign({ 'X-Admin-Key': key, 'Content-Type': 'application/json' }, opts.headers || {});
    var res = await fetch(path, Object.assign({}, opts, { headers: headers }));
    var data = await res.json().catch(function () { return {}; });
    return { res: res, data: data };
  }

  function render() {
    var list = items.filter(function (it) {
      if (filter === 'hidden') return it.status === 'hidden';
      return true;
    });
    $('count').textContent = '共 ' + items.length + ' 条' + (filter === 'all' ? '' : ' · 当前 ' + list.length + ' 条');
    if (!list.length) { $('list').innerHTML = '<div class="empty">暂无留言</div>'; return; }
    $('list').innerHTML = list.map(function (it) {
      return '<article class="item' + (it.status === 'hidden' ? ' hidden' : '') + '" data-id="' + esc(it.id) + '">' +
        '<div class="meta">' +
        (it.status === 'hidden' ? '<span class="tag off">已隐藏</span>' : '') +
        '<strong>' + esc(it.name || '匿名访客') + '</strong><span class="muted">' + (it.lang === 'en' ? 'EN' : '中文') + ' · ' + esc(fmt(it.createdAt)) + '</span></div>' +
        '<p class="text">' + esc(it.message) + '</p>' +
        '<div class="actions"><button class="ghost" data-act="toggle">' + (it.status === 'hidden' ? '恢复显示' : '隐藏') + '</button><button class="danger" data-act="delete">删除</button></div>' +
        '</article>';
    }).join('');
  }

  async function load() {
    var r = await api('/api/feedback/admin');
    if (r.res.status === 503) { $('panel').hidden = true; $('auth').hidden = false; setAuthMsg('尚未配置 Worker secret FEEDBACK_ADMIN_KEY：执行 npx wrangler secret put FEEDBACK_ADMIN_KEY 后重新部署。'); return; }
    if (r.res.status === 403) { $('panel').hidden = true; $('auth').hidden = false; sessionStorage.removeItem('yayble_fb_key'); setAuthMsg('密钥不正确，请重新输入。'); return; }
    if (!r.res.ok) { setAuthMsg('加载失败：' + (r.data.error || r.res.status)); return; }
    items = r.data.items || [];
    $('auth').hidden = true;
    $('panel').hidden = false;
    setAuthMsg('');
    render();
  }

  $('loginBtn').onclick = function () {
    key = $('key').value.trim();
    if (!key) { setAuthMsg('请输入密钥'); return; }
    sessionStorage.setItem('yayble_fb_key', key);
    load();
  };
  $('key').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('loginBtn').click(); });
  $('refreshBtn').onclick = function () { load(); };
  $('logoutBtn').onclick = function () {
    sessionStorage.removeItem('yayble_fb_key');
    key = '';
    $('panel').hidden = true;
    $('auth').hidden = false;
    $('key').value = '';
    setAuthMsg('');
  };
  $('tabs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-f]');
    if (!b) return;
    filter = b.dataset.f;
    Array.prototype.forEach.call($('tabs').children, function (x) { x.classList.toggle('on', x === b); });
    render();
  });
  $('list').addEventListener('click', async function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var card = b.closest('[data-id]');
    var id = card.dataset.id;
    var it = items.filter(function (x) { return x.id === id; })[0];
    if (!it) return;
    if (b.dataset.act === 'toggle') {
      var status = it.status === 'hidden' ? 'visible' : 'hidden';
      var r = await api('/api/feedback/' + id, { method: 'PATCH', body: JSON.stringify({ status: status }) });
      if (r.res.ok) { it.status = status; render(); }
    }
    if (b.dataset.act === 'delete') {
      if (!confirm('确定删除这条留言？删除后不可恢复。')) return;
      var d = await api('/api/feedback/' + id, { method: 'DELETE' });
      if (d.res.ok) { items = items.filter(function (x) { return x.id !== id; }); render(); }
    }
  });
  if (key) load();
})();
</script>
</body>
</html>`;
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

    // ── 0.45 旧专题路径 301 到保留专题 ──
    const LEGACY_REDIRECTS = {
      '/deco-my-tree-alternative': '/3d-christmas-card',
      '/digital-gift-card-wrapper': '/3d-christmas-card',
      '/zh/friend-wish-tree': '/zh/3d-christmas-card',
    };
    if (request.method === 'GET' && LEGACY_REDIRECTS[pathname]) {
      return Response.redirect(`${url.origin}${LEGACY_REDIRECTS[pathname]}`, 301);
    }

    // ── 0.5 旧英文地址 301 到规范地址：/en、/en/ → /，/en/<path> → /<path>（保留其余查询参数） ──
    const enMatch = request.method === 'GET' ? pathname.match(EN_PATH_RE) : null;
    if (enMatch) {
      const target = enMatch[1] ? `/${enMatch[1].replace(/^\/+|\/+$/g, '')}` : '/';
      return Response.redirect(`${url.origin}${target}${url.search}`, 301);
    }

    // ── 0.55 统一 URL 形态：页面路径带尾斜杠（/zh/、/pricing/ 等）301 到无尾斜杠版本 ──
    const isPageRoute = pathname === '/zh' || SEO_PAGES[pathname] || INFO_ROUTES[pathname];
    if (request.method === 'GET' && isPageRoute && rawPath !== pathname) {
      return Response.redirect(`${url.origin}${pathname}${url.search}`, 301);
    }

    // ── 0.6 首页语言参数收口：/?lang=zh → /zh、/?lang=en → /（首页本身不再按 ?lang= 输出另一语言） ──
    if (request.method === 'GET' && pathname === '/' && url.searchParams.has('lang')) {
      const lang = url.searchParams.get('lang');
      if (lang === 'zh' || lang === 'en') {
        url.searchParams.delete('lang');
        return Response.redirect(`${url.origin}${lang === 'zh' ? '/zh' : '/'}${url.searchParams.toString() ? `?${url.searchParams}` : ''}`, 301);
      }
    }

    // ── 0.7 公开信息页：定价 / 服务条款 / 隐私政策（Waffo 审核要求免登录可见）──
    const infoRoute = request.method === 'GET' ? INFO_ROUTES[pathname] : null;
    if (infoRoute) {
      const html =
        infoRoute.kind === 'pricing'
          ? renderPricingPage(infoRoute.lang, url.origin)
          : renderLegalPage(infoRoute.kind, infoRoute.lang, url.origin);
      return new Response(html, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=600',
        },
      });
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

    // ── 2. 首页：/ 为唯一英文首页（服务端直接输出英文正文），/zh 为中文首页（服务端换回中文正文）──
    if (request.method === 'GET' && (pathname === '/' || pathname === '/zh')) {
      const lang = pathname === '/zh' ? 'zh' : 'en';
      const params = url.searchParams;
      const cardId = params.get('id');
      if (cardId && /^[a-z0-9_-]{4,24}$/i.test(cardId)) {
        return Response.redirect(`${url.origin}/c/${cardId}`, 302);
      }
      // 圣诞专题入口、历史离线链接和支付回跳继续使用原来的制卡器。
      const winter =
        params.get('theme') === 'christmas' ||
        params.get('mode') === 'gift' ||
        params.get('openStudio') === '1' ||
        params.get('view') === 'recipient' ||
        params.has('paid');
      if (!winter) return newYearResponse(url.origin, lang);

      const assetReq = new Request(new URL('/index.html', url.origin), request);
      const assetRes = await env.ASSETS.fetch(assetReq);
      if (!assetRes.ok) return assetRes;

      // 语言只由路径决定：/ 恒英文、/zh 恒中文，不再按 ?lang= 在同一地址输出另一种语言
      const canonicalPath = pathname === '/zh' ? '/zh' : '/';
      const seoHead = buildHomeSeoHead(url.origin, lang, canonicalPath);
      const initRoute = {
        lang,
        mode: url.searchParams.get('mode') || '',
        // 供前端语言切换时同步 <title>/描述/OG，避免「UI 英文但 head 仍是中文」
        seo: {
          zh: { title: HOME_SEO.zh.title, description: HOME_SEO.zh.description, ogTitle: HOME_SEO.zh.ogTitle, ogDesc: HOME_SEO.zh.ogDesc },
          en: { title: HOME_SEO.en.title, description: HOME_SEO.en.description, ogTitle: HOME_SEO.en.ogTitle, ogDesc: HOME_SEO.en.ogDesc },
        },
      };
      const preload = `<script>window.__INITIAL_ROUTE__=${safeJsonForScript(initRoute)};</script>`;

      const rawHtml = await assetRes.text();
      // 静态壳默认英文；中文页在服务端把正文换回中文，保证不执行 JS 抓到的也是纯中文
      const localizedHtml = localizeHomeHtml(rawHtml, lang);
      const html = injectSeoHead(localizedHtml, seoHead, lang === 'zh' ? 'zh-CN' : 'en', preload);
      return new Response(html, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache',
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

    // ── 4.5 精致版付费：钱包 / 订单 / 模拟收银台 / Stripe Webhook ──

    if (pathname === '/admin/ny2027' && request.method === 'GET')
      return env.ASSETS.fetch(new Request(new URL('/new-year/stats.html', url.origin)));
    if (pathname === '/api/ny/stats' && request.method === 'GET') {
      if (!env.FEEDBACK_ADMIN_KEY || request.headers.get('X-Admin-Key') !== env.FEEDBACK_ADMIN_KEY)
        return jsonResp({ error: 'forbidden' }, 403);
      await ensureSchema(env);
      const days = Number(url.searchParams.get('days'));
      return jsonResp(await metrics(env.DB, [1, 7, 30, 90].includes(days) ? days : 7));
    }
    const authRoute = pathname.match(/^\/api\/ny\/(request-code|verify|logout)$/);
    if (authRoute && request.method === 'POST') {
      if (!env.DB) return jsonResp({ error: 'missing_db' }, 500);
      await ensureSchema(env);
      return handleWalletAuth(request, env, authRoute[1], jsonResp);
    }
    if ((pathname === '/api/ny/wallet' && request.method === 'GET') ||
        (pathname === '/api/ny/event' && request.method === 'POST')) {
      if (!env.DB) return jsonResp({ error: 'missing_db' }, 500);
      await ensureSchema(env);
      const did = getDevice(request) || crypto.randomUUID();
      const headers = getDevice(request) ? {} : { 'Set-Cookie': deviceCookie(did, url) };
      if (pathname.endsWith('/wallet')) {
        const wallet = await currentWallet(env.DB, request);
        if (!wallet) return jsonResp({ points: null }, 200, headers);
        const key = request.headers.get('X-Publish-Key');
        const receipt = /^[a-z0-9-]{16,64}$/i.test(key || '') ? await findReceipt(env.DB, wallet.id, key) : undefined;
        const points = await pointBalance(env.DB, wallet.id);
        return jsonResp({ points, email: wallet.email, walletId: wallet.id, receipt }, 200, headers);
      }
      if (!request.headers.get('content-type')?.startsWith('application/json')) return jsonResp({}, 415);
      const ok = await activity(env.DB, did, await request.json().catch(() => null));
      return jsonResp({ ok }, ok ? 200 : 400, headers);
    }

    // 读取当前匿名设备的精致额度（首次访问下发 HttpOnly 设备 Cookie）
    if (pathname === '/api/wallet' && request.method === 'GET') {
      if (!env.DB) return jsonResp({ error: 'D1 database binding DB is missing' }, 500);
      await ensureSchema(env);
      let did = getDevice(request);
      const freshDid = did ? '' : crypto.randomUUID();
      if (!did) did = freshDid;
      const credits = await walletCredits(env, did);
      const emailRow = await env.DB.prepare(
        "SELECT email FROM orders WHERE device_id = ?1 AND sku != 'ny_points' ORDER BY created_at DESC LIMIT 1",
      )
        .bind(did)
        .first();
      const headers = freshDid ? { 'Set-Cookie': deviceCookie(freshDid, url) } : {};
      return jsonResp({ credits, email: emailRow?.email || '', skus: publicSkus() }, 200, headers);
    }

    // 创建订单：返回收银台地址（mock 走内置测试页；配置 STRIPE_SECRET_KEY 后走 Stripe Checkout）
    if (pathname === '/api/orders' && request.method === 'POST') {
      if (!env.DB) return jsonResp({ error: 'D1 database binding DB is missing' }, 500);
      await ensureSchema(env);
      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResp({ error: 'Invalid JSON' }, 400);
      }
      const sku = typeof body?.sku === 'string' && Object.hasOwn(SKUS, body.sku) && SKUS[body.sku];
      if (!sku) return jsonResp({ error: 'unknown_sku' }, 400);
      const points = body.sku === pointsSku;
      let email = String(body.email || '').trim().toLowerCase().slice(0, 120);
      if (points) {
        if (!sameSiteJson(request)) return jsonResp({ error: 'same_origin_json_required' }, 403);
        const wallet = await currentWallet(env.DB, request);
        if (!wallet) return jsonResp({ error: 'verification_required' }, 401);
        if (wallet.id !== body.walletId || (body.email !== undefined && normalizeEmail(body.email) !== wallet.email))
          return jsonResp({ error: 'wallet_changed' }, 403);
        email = wallet.email;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return jsonResp({ error: 'invalid_email' }, 400);
      const lang = body.lang === 'en' ? 'en' : 'zh';
      const currency = lang === 'en' ? 'usd' : 'cny';
      const quantity = points ? body.quantity : 1;
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > maxUnits) return jsonResp({ error: 'invalid_quantity' }, 400);
      const amount = sku.price[currency] * quantity;
      const credits = sku.credits * quantity;
      let did = getDevice(request);
      const freshDid = did ? '' : crypto.randomUUID();
      if (!did) did = freshDid;

      const orderId = 'ord_' + randomId(12);
      const now = Date.now();
      const provider = payProvider(env);
      if (points && body.expectedAmount !== undefined && body.expectedAmount !== amount)
        return jsonResp({ error: 'price_changed' }, 409);
      if (points && provider === 'mock' && !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) {
        return jsonResp({ error: 'payments_unavailable' }, 503);
      }
      if (points && ((provider === 'waffo' && !env.WAFFO_WEBHOOK_PUBLIC_KEY) ||
                     (provider === 'stripe' && !env.STRIPE_WEBHOOK_SECRET)))
        return jsonResp({ error: 'webhook_not_configured' }, 503);
      const productId = provider === 'waffo' ? waffoProductId(env, body.sku) : '';
      if (provider === 'waffo' && !productId) {
        return jsonResp({ error: 'product_not_configured' }, 503);
      }
      await env.DB.prepare(
        'INSERT INTO orders (id, provider, provider_order_id, device_id, email, sku, amount, currency, credits, status, lang, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)',
      )
        .bind(orderId, provider, '', did, email, body.sku, amount, currency, credits, 'pending', lang, now)
        .run();

      let checkoutUrl = '';
      if (provider === 'stripe') {
        const session = await createStripeCheckout(env, {
          orderId,
          sku: body.sku,
          amount,
          currency,
          email,
          lang,
          origin: url.origin,
        });
        if (!session?.url) return jsonResp({ error: 'checkout_failed' }, 502);
        checkoutUrl = session.url;
        await env.DB.prepare('UPDATE orders SET provider_order_id = ?2 WHERE id = ?1')
          .bind(orderId, session.id || '')
          .run();
      } else if (provider === 'waffo') {
        const session = await createWaffoCheckout(env, {
          orderId,
          sku: body.sku,
          amount,
          currency,
          email,
          lang,
          origin: url.origin,
        }, productId);
        if (!session?.checkoutUrl) return jsonResp({ error: 'checkout_failed' }, 502);
        checkoutUrl = session.checkoutUrl;
        await env.DB.prepare('UPDATE orders SET provider_order_id = ?2 WHERE id = ?1')
          .bind(orderId, session.sessionId || '')
          .run();
      } else {
        checkoutUrl = `${url.origin}/pay/mock?order=${orderId}`;
      }

      const headers = freshDid ? { 'Set-Cookie': deviceCookie(freshDid, url) } : {};
      if (points) {
        const [source, parent] = await attribution(env.DB, did, body.ref);
        await record(env.DB, provider === 'mock' ? 'test_checkout' : 'checkout', orderId, did, source, parent);
      }
      return jsonResp({ orderId, checkoutUrl, credits, amount, currency }, 201, headers);
    }

    // 元旦积分订单按已验证邮箱查询，圣诞额度沿用原下单设备。
    const orderMatch = pathname.match(/^\/api\/orders\/([a-z0-9_]{6,40})$/i);
    if (orderMatch && request.method === 'GET') {
      if (!env.DB) return jsonResp({ error: 'D1 database binding DB is missing' }, 500);
      await ensureSchema(env);
      const did = getDevice(request);
      const row = await env.DB.prepare(
        'SELECT id, device_id, sku, amount, currency, credits, status, email, lang FROM orders WHERE id = ?1',
      )
        .bind(orderMatch[1])
        .first();
      if (!row || (row.sku === pointsSku
        ? (await currentWallet(env.DB, request))?.email !== normalizeEmail(row.email)
        : !did || row.device_id !== did)) return jsonResp({ error: 'order_not_found' }, 404);
      return jsonResp({
        id: row.id,
        sku: row.sku,
        credits: row.credits,
        amount: row.amount,
        currency: row.currency,
        status: row.status,
      });
    }

    // 内置模拟收银台（未配置真实支付商时用于本地/测试闭环，不产生真实扣款）
    if (pathname === '/pay/mock' && request.method === 'GET') {
      if (!env.DB) return new Response('D1 database binding DB is missing', { status: 500 });
      await ensureSchema(env);
      const orderId = url.searchParams.get('order') || '';
      const row = await env.DB.prepare(
        'SELECT id, provider, device_id, email, sku, amount, currency, credits, status, lang FROM orders WHERE id = ?1',
      )
        .bind(orderId)
        .first();
      if (!row || row.provider !== 'mock' || (row.sku === pointsSku && (await currentWallet(env.DB, request))?.email !== normalizeEmail(row.email)))
        return new Response('Order not found', { status: 404 });
      if (row.status === 'paid') {
        return Response.redirect(checkoutReturn(url.origin, row.lang, row.sku, row.id), 303);
      }
      return new Response(mockCheckoutHtml(row), {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
      });
    }

    // 模拟支付成功（仅 mock 订单可用；幂等入账）
    if (pathname === '/api/pay/mock/confirm' && request.method === 'POST') {
      if (!env.DB) return new Response('D1 database binding DB is missing', { status: 500 });
      await ensureSchema(env);
      const params = new URLSearchParams(await request.text());
      const orderId = params.get('order') || '';
      const row = await env.DB.prepare('SELECT id, provider, lang, sku, device_id, email FROM orders WHERE id = ?1').bind(orderId).first();
      if (!row || row.provider !== 'mock' || (row.sku === pointsSku && (await currentWallet(env.DB, request))?.email !== normalizeEmail(row.email)))
        return new Response('Order not found', { status: 404 });
      await markOrderPaid(env, orderId, '', 'mock');
      return Response.redirect(
        checkoutReturn(url.origin, row.lang, row.sku, orderId),
        303,
      );
    }

    // Stripe Webhook：验签后幂等入账（需配置 STRIPE_WEBHOOK_SECRET）
    if (pathname === '/api/webhooks/stripe' && request.method === 'POST') {
      if (!env.DB || !env.STRIPE_WEBHOOK_SECRET) return jsonResp({ error: 'webhook_not_configured' }, 500);
      await ensureSchema(env);
      const raw = await request.text();
      const ok = await verifyStripeSignature(raw, request.headers.get('stripe-signature'), env.STRIPE_WEBHOOK_SECRET);
      if (!ok) return jsonResp({ error: 'invalid_signature' }, 400);
      let evt;
      try {
        evt = JSON.parse(raw);
      } catch {
        return jsonResp({ error: 'bad_json' }, 400);
      }
      const session = evt?.data?.object || {};
      if (evt?.type === 'checkout.session.completed' || evt?.type === 'checkout.session.async_payment_succeeded') {
        const orderId = session?.metadata?.order_id || session?.client_reference_id || '';
        if (orderId) await markOrderPaid(env, orderId, session?.id || '', 'stripe', session);
      }
      return jsonResp({ received: true });
    }

    // Waffo Pancake Webhook：RSA-SHA256 验签 + 幂等入账（事件 order.completed）
    if (pathname === '/api/webhooks/waffo' && request.method === 'POST') {
      if (!env.DB || !env.WAFFO_WEBHOOK_PUBLIC_KEY) return jsonResp({ error: 'webhook_not_configured' }, 500);
      await ensureSchema(env);
      const raw = await request.text();
      const ok = await verifyWaffoWebhook(env, raw, request.headers.get('X-Waffo-Signature') || '');
      if (!ok) return jsonResp({ error: 'invalid_signature' }, 401);
      let evt;
      try {
        evt = JSON.parse(raw);
      } catch {
        return jsonResp({ error: 'bad_json' }, 400);
      }
      if (env.WAFFO_STORE_ID && evt?.storeId && evt.storeId !== env.WAFFO_STORE_ID) {
        return jsonResp({ error: 'store_mismatch' }, 403);
      }
      if (env.WAFFO_ENV && evt?.mode && evt.mode !== env.WAFFO_ENV) {
        return jsonResp({ error: 'mode_mismatch' }, 403);
      }
      if (evt?.eventType === 'order.completed') {
        const d = evt.data || {};
        const orderId = d.orderMetadata?.orderId || d.orderMerchantExternalId || '';
        if (orderId) await markOrderPaid(env, orderId, d.orderId || evt.eventId || '', 'waffo');
      }
      return jsonResp({ received: true });
    }

    // ── 4.9 首页留言板：公开读取 + 发布反馈（蜜罐 / 链接拦截 / 设备频控）+ 站长管理 ──
    if (pathname === '/api/feedback' && request.method === 'GET') {
      if (!env.DB) return jsonResp({ error: 'D1 database binding DB is missing' }, 500);
      await ensureSchema(env);
      const limit = Math.min(20, Math.max(1, parseInt(url.searchParams.get('limit') || '6', 10) || 6));
      const before = Number(url.searchParams.get('before') || 0) || 9999999999999;
      const rows = await env.DB.prepare(
        "SELECT id, name, message, lang, created_at FROM feedback WHERE status = 'visible' AND created_at < ?1 ORDER BY created_at DESC LIMIT ?2",
      )
        .bind(before, limit + 1)
        .all();
      const list = rows?.results || [];
      const items = list.slice(0, limit).map((r) => ({
        id: r.id,
        name: r.name || '',
        message: r.message || '',
        lang: r.lang || 'zh',
        createdAt: Number(r.created_at) || 0,
      }));
      return jsonResp({ items, hasMore: list.length > limit }, 200, { 'Cache-Control': 'no-store' });
    }

    if (pathname === '/api/feedback' && request.method === 'POST') {
      if (!env.DB) return jsonResp({ error: 'D1 database binding DB is missing' }, 500);
      await ensureSchema(env);
      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResp({ error: 'bad_json' }, 400);
      }
      // 蜜罐字段被填写 → 视为机器人：返回成功但不落库
      if (String(body.hp || '').trim()) return jsonResp({ ok: true }, 201);
      const message = String(body.message || '')
        .replace(/\r\n?/g, '\n')
        .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
        .replace(/\n{4,}/g, '\n\n\n')
        .trim()
        .slice(0, 320);
      const len = [...message].length;
      if (len < 2) return jsonResp({ error: 'too_short' }, 400);
      if (len > 300) return jsonResp({ error: 'too_long' }, 400);
      // 公开留言不允许夹带网址 / 域名，降低垃圾引流
      if (/(https?:\/\/|www\.|\b[a-z0-9-]{1,30}\.(com|cn|net|org|xyz|top|vip|shop|link|cc|icu)\b)/i.test(message)) {
        return jsonResp({ error: 'has_link' }, 400);
      }
      const name = String(body.name || '').replace(/\s+/g, ' ').trim().slice(0, 20);
      const lang = body.lang === 'en' ? 'en' : 'zh';
      let did = getDevice(request);
      const freshDid = did ? '' : crypto.randomUUID();
      if (!did) did = freshDid;
      const now = Date.now();
      const headers = freshDid ? { 'Set-Cookie': deviceCookie(freshDid, url) } : {};
      const recent = await env.DB.prepare('SELECT COUNT(*) AS n FROM feedback WHERE device_id = ?1 AND created_at > ?2')
        .bind(did, now - 10 * 60 * 1000)
        .first();
      if ((Number(recent?.n) || 0) >= 3) return jsonResp({ error: 'rate_limited' }, 429, headers);
      const id = 'fb_' + randomId(10);
      // contact / category 列保留以兼容既有表结构，不再接收用户输入（恒为空 / 默认值）
      await env.DB.prepare(
        'INSERT INTO feedback (id, name, message, contact, category, lang, status, device_id, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)',
      )
        .bind(id, name, message, '', 'idea', lang, 'visible', did, now)
        .run();
      return jsonResp({ item: { id, name, message, lang, createdAt: now } }, 201, headers);
    }

    // 站长留言管理（需 Worker secret FEEDBACK_ADMIN_KEY，请求头 X-Admin-Key）
    if (pathname === '/api/feedback/admin' && request.method === 'GET') {
      if (!env.DB) return jsonResp({ error: 'D1 database binding DB is missing' }, 500);
      if (!env.FEEDBACK_ADMIN_KEY) return jsonResp({ error: 'admin_not_configured' }, 503);
      if ((request.headers.get('X-Admin-Key') || '') !== env.FEEDBACK_ADMIN_KEY) return jsonResp({ error: 'forbidden' }, 403);
      await ensureSchema(env);
      const rows = await env.DB.prepare(
        'SELECT id, name, message, lang, status, created_at FROM feedback ORDER BY created_at DESC LIMIT ?1',
      )
        .bind(200)
        .all();
      const items = (rows?.results || []).map((r) => ({
        id: r.id,
        name: r.name || '',
        message: r.message || '',
        lang: r.lang || 'zh',
        status: r.status || 'visible',
        createdAt: Number(r.created_at) || 0,
      }));
      return jsonResp({ items }, 200, { 'Cache-Control': 'no-store' });
    }

    const fbAdminMatch = pathname.match(/^\/api\/feedback\/([a-z0-9_]{6,40})$/i);
    if (fbAdminMatch && (request.method === 'PATCH' || request.method === 'DELETE')) {
      if (!env.DB) return jsonResp({ error: 'D1 database binding DB is missing' }, 500);
      if (!env.FEEDBACK_ADMIN_KEY) return jsonResp({ error: 'admin_not_configured' }, 503);
      if ((request.headers.get('X-Admin-Key') || '') !== env.FEEDBACK_ADMIN_KEY) return jsonResp({ error: 'forbidden' }, 403);
      await ensureSchema(env);
      const id = fbAdminMatch[1];
      if (request.method === 'PATCH') {
        let body;
        try {
          body = await request.json();
        } catch {
          return jsonResp({ error: 'bad_json' }, 400);
        }
        const status = body.status === 'hidden' ? 'hidden' : 'visible';
        await env.DB.prepare('UPDATE feedback SET status = ?2 WHERE id = ?1').bind(id, status).run();
        return jsonResp({ ok: true, id, status });
      }
      await env.DB.prepare('DELETE FROM feedback WHERE id = ?1').bind(id).run();
      return jsonResp({ ok: true, id });
    }

    // 站长留言管理页（纯静态壳，数据接口仍需密钥；noindex 不入搜索引擎）
    if (pathname === '/admin/feedback' && request.method === 'GET') {
      return new Response(feedbackAdminPage(), {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
          'X-Robots-Tag': 'noindex, nofollow',
        },
      });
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

      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return jsonResp({ error: 'Invalid card' }, 400);
      }
      const clean = {
        ...(body.occasion === 'ny2027' ? { occasion: 'ny2027' } : {}),
        l: body.l === 'en' ? 'en' : 'zh',
        t: String(body.t || '').slice(0, 32),
        f: String(body.f || '').slice(0, 32),
        th: Number.isInteger(body.th) ? Math.max(0, Math.min(3, body.th)) : 0,
        mu: ['box', 'silent', 'wish'].includes(body.mu) ? body.mu : 'silent',
        h: String(body.h || '').slice(0, 80),
        lt: String(body.lt || '').slice(0, 1200),
        ph: Array.isArray(body.ph)
          ? body.ph
              .slice(0, PREMIUM_PHOTO_LIMIT)
              .filter((p) => p && typeof p.url === 'string' && p.url.startsWith('/media/'))
              .map((p) => ({ url: p.url.slice(0, 96), caption: String(p.caption || '').slice(0, 60) }))
          : [],
      };

      if (clean.occasion && body.nameFireworks === true) {
        clean.t = clean.t.trim();
        if (!/[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(clean.t) || clean.t.length > 24 ||
            clean.th || clean.ph.length > FREE_PHOTO_LIMIT)
          return jsonResp({ error: 'invalid_name_card' }, 400);
        if (!sameSiteJson(request)) return jsonResp({ error: 'same_origin_json_required' }, 403);
        const wallet = await currentWallet(env.DB, request);
        if (!wallet) return jsonResp({ error: 'verification_required' }, 401);
        if (wallet.id !== body.walletId) return jsonResp({ error: 'wallet_changed' }, 403);
        const did = getDevice(request) || crypto.randomUUID();
        if (typeof body.requestId !== 'string' || !/^[a-z0-9-]{16,64}$/i.test(body.requestId))
          return jsonResp({ error: 'request_key_required' }, 400);
        clean.nameFireworks = true;
        // An older tab can recover a receipt, but must not spend at a different price.
        const priceChanged = body.expectedPoints !== undefined && body.expectedPoints !== fireworksCost;
        const id = priceChanged
          ? await findReceipt(env.DB, wallet.id, body.requestId)
          : await publishNamed(env.DB, wallet, did, body.requestId, randomId(10), clean, Date.now());
        if (!id && priceChanged) return jsonResp({ error: 'points_cost_changed' }, 409);
        if (!id) return jsonResp({ error: 'points_required' }, 402);
        const [source, parent] = await attribution(env.DB, did, body.ref);
        await record(env.DB, 'create', id, did, source, parent);
        await record(env.DB, 'named', id, did, source, parent);
        const headers = getDevice(request) ? {} : { 'Set-Cookie': deviceCookie(did, url) };
        return jsonResp({ id, shareUrl: url.origin + '/c/' + id, premium: true, points: await pointBalance(env.DB, wallet.id) }, 201, headers);
      }

      // 精致版素材判定（服务端强制校验，不信任前端）：非经典主题 或 照片超过 3 张
      const needsPremium = clean.th > 0 || clean.ph.length > FREE_PHOTO_LIMIT;
      // A New Year card must never consume a Christmas unlock.
      if (clean.occasion && needsPremium) return jsonResp({ error: 'unsupported_new_year_upgrade' }, 402);
      let did = getDevice(request);
      const freshDid = did ? '' : crypto.randomUUID();
      if (!did) did = freshDid;
      const id = randomId(8);
      const now = Date.now();
      let premium = false;
      let cardInserted = false;

      if (needsPremium) {
        // 同一张已付费贺卡在本次会话内反复修改文案重发，不重复扣额度（仅当主题与照片等精致素材未变时才复用）
        const reuseId = typeof body.reuse === 'string' && /^[a-z0-9]{4,24}$/i.test(body.reuse) ? body.reuse : '';
        if (reuseId) {
          const prev = await env.DB.prepare('SELECT id, owner_did, premium, payload_json FROM cards WHERE id = ?1')
            .bind(reuseId)
            .first();
          if (prev && prev.premium && prev.owner_did && prev.owner_did === did) {
            try {
              const prevPayload = JSON.parse(prev.payload_json || '{}');
              const prevPhotos = JSON.stringify((prevPayload.ph || []).map((p) => p && p.url));
              const nextPhotos = JSON.stringify(clean.ph.map((p) => p.url));
              if (prevPayload.th === clean.th && prevPhotos === nextPhotos) premium = true;
            } catch {}
          }
        }
        if (!premium) {
          // 先落卡再原子扣额度；额度不足则回滚并返回 402 让前端弹付费墙
          await env.DB.prepare(
            'INSERT INTO cards (id, mode, lang, sender, recipient, payload_json, views, premium, owner_did, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, 0, ?7, ?8, ?9)',
          )
            .bind(id, 'gift', clean.l, clean.f, clean.t, JSON.stringify(clean), 1, did, now)
            .run();
          cardInserted = true;
          const unlock = await env.DB.prepare(
            'INSERT OR IGNORE INTO card_unlocks (card_id, device_id, created_at) SELECT ?1, ?2, ?3 WHERE (SELECT COALESCE(SUM(credits), 0) FROM credit_grants WHERE device_id = ?2) > (SELECT COUNT(*) FROM card_unlocks WHERE device_id = ?2)',
          )
            .bind(id, did, now)
            .run();
          if (!(unlock?.meta?.changes > 0)) {
            await env.DB.prepare('DELETE FROM cards WHERE id = ?1').bind(id).run().catch(() => {});
            const headers = freshDid ? { 'Set-Cookie': deviceCookie(freshDid, url) } : {};
            return jsonResp({ error: 'premium_required', code: 'no_credits' }, 402, headers);
          }
          premium = true;
        }
      }

      if (!cardInserted) {
        await env.DB.prepare(
          'INSERT INTO cards (id, mode, lang, sender, recipient, payload_json, views, premium, owner_did, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, 0, ?7, ?8, ?9)',
        )
          .bind(id, 'gift', clean.l, clean.f, clean.t, JSON.stringify(clean), premium ? 1 : 0, did, now)
          .run();
      }

      if (clean.occasion) {
        const [source, parent] = await attribution(env.DB, did, body.ref);
        await record(env.DB, 'create', id, did, source, parent);
      }
      const credits = await walletCredits(env, did);
      const headers = freshDid ? { 'Set-Cookie': deviceCookie(freshDid, url) } : {};
      return jsonResp({ id, shareUrl: `${url.origin}/c/${id}`, premium, credits }, 201, headers);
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
      const record = await loadCard(env, cardId, true);
      if (record?.data?.occasion === 'ny2027') {
        return newYearResponse(url.origin, record.data.l, record);
      }
      const assetReq = new Request(new URL('/index.html', url.origin), request);
      const assetRes = await env.ASSETS.fetch(assetReq);
      if (!record) return assetRes;

      const cardLang = record.data?.l === 'en' ? 'en' : 'zh';
      const rawHtml = await assetRes.text();
      const seoHead = buildRecipientSeoHead(url.origin, cardId, record.data);
      const preload = `<script>window.__PRELOADED_CARD__=${safeJsonForScript(record)};</script>`;
      const html = injectSeoHead(localizeHomeHtml(rawHtml, cardLang), seoHead, cardLang === 'en' ? 'en' : 'zh-CN', preload);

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
