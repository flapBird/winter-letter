import { localizeHomeHtml } from './home-i18n.js';
import { CHRISTMAS_SEO, buildHomeSeoHead, buildRecipientSeoHead } from './seo-pages.js';
import { siteHeader } from './site-header.js';

const editorTabs = new Set(['photos', 'letter', 'music']);

// Remove only the old page selectors. In particular, keep order identifiers,
// campaign tags and the browser's original #gift fragment on recipient links.
export function legacyChristmasTarget(url, lang, onChristmasPage) {
  const target = new URL(url);
  const params = target.searchParams;
  const theme = params.get('theme') === 'christmas';
  const gift = params.get('mode') === 'gift';
  const editor = params.get('openStudio') === '1';
  const returning = params.has('paid') || params.get('view') === 'recipient';
  if (!theme && !gift && !editor && (onChristmasPage || !returning)) return null;

  target.pathname = lang === 'zh' ? '/zh/christmas' : '/christmas';
  if (theme) params.delete('theme');
  if (gift) params.delete('mode');
  if (editor) {
    const tab = params.get('tab');
    if (!returning) target.hash = editorTabs.has(tab) ? tab : 'write';
    params.delete('openStudio');
    params.delete('tab');
  }
  return Response.redirect(target, returning ? 302 : 301);
}

const jsonForScript = (value) => JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');

export async function christmasResponse(request, env, lang, record = null) {
  const { origin } = new URL(request.url);
  const asset = await env.ASSETS.fetch(new Request(new URL('/index.html', origin), request));
  if (!asset.ok) return asset;
  const t = (zh, en) => lang === 'zh' ? zh : en;
  const seo = record
    ? buildRecipientSeoHead(origin, record.id, record.data)
    : buildHomeSeoHead(origin, lang, t('/zh/christmas', '/christmas'));
  const route = { lang, seo: CHRISTMAS_SEO };
  const preload = `${record ? '' : '<link rel="preload" as="image" href="/new-year/lake.webp">'}
    <script>window.__INITIAL_ROUTE__=${jsonForScript(route)};${
    record ? 'window.__PRELOADED_CARD__=' + jsonForScript(record) + ';' : ''
  }</script>`;
  // Keep the standalone file:// fallback independent of the shared web header.
  const html = localizeHomeHtml(await asset.text(), lang)
    .replace(/<html lang="[^"]*">/, `<html lang="${t('zh-CN', 'en')}">`)
    .replace('src="./qr.js"', 'src="/qr.js"')
    .replace('href="./site.css"', 'href="/site.css"')
    .replace('href="./christmas.css"', 'href="/christmas.css"')
    .replace(/<!-- __CF_SEO_HEAD_START__ -->[\s\S]*?<!-- __CF_SEO_HEAD_END__ -->/, () => seo)
    .replace('<!-- __CF_SSR_PRELOAD__ -->', () => preload)
    .replace('<!-- __CF_SITE_HEADER__ -->', () => siteHeader(t, 'christmas') + `
    <script type="module">
      import { setupHeader } from '/site-header.js?v=2';
      setupHeader(document.getElementById('homeLanding'));
    </script>`);

  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': record ? 'private, no-store' : 'no-cache',
      ...(record && { 'X-Robots-Tag': 'noindex, nofollow' }),
    },
  });
}
