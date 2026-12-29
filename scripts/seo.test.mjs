import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import * as seo from '../src/seo-pages.js';

const origin = 'https://yayble.com';
const asset = path => new URL('../public' + path, import.meta.url);

for (const lang of ['en', 'zh']) {
  test(lang + ' pricing and public previews', () => {
    const pricing = seo.renderPricingPage(lang, origin);
    const pages = [
      pricing, seo.buildHomeSeoHead(origin, lang, lang === 'zh' ? '/zh' : '/'),
      seo.buildRecipientSeoHead(origin, 'example', { l: lang }),
      ...['terms', 'privacy'].map(kind => seo.renderLegalPage(kind, lang, origin)),
      ...Object.keys(seo.SEO_PAGES).filter(path => seo.SEO_PAGES[path].lang === lang)
        .map(path => seo.renderSeoLandingPage(path, origin)),
    ];
    for (const html of pages) {
      const image = '/img/how-step3-' + lang + '.webp';
      assert.ok(existsSync(asset(image)));
      for (const tag of ['og:image', 'twitter:image']) {
        assert.ok(html.includes('"' + tag + '" content="' + origin + image + '"'));
      }
      assert.doesNotMatch(html, /"@type":"Product"/);
      for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
        JSON.parse(match[1]);
      }
    }
    const service = JSON.parse(pricing.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.equal(service['@type'], 'Service');
    const offers = service.hasOfferCatalog.itemListElement;
    assert.deepEqual(offers.map(o => Number(o.price)), lang === 'zh' ? [0, 6.68, 20.03, 66.76] : [0, 1, 3, 10]);
    for (const offer of offers) {
      assert.equal(offer.priceCurrency, lang === 'zh' ? 'CNY' : 'USD');
      assert.ok(pricing.includes('id="' + new URL(offer.url).hash.slice(1) + '"'));
    }
  });
}

test('recipient loads same-origin Three.js and sitemap omits synthetic dates', () => {
  const html = readFileSync(asset('/index.html'), 'utf8');
  const map = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  const root = '/runtime/three-0.170.0/';
  assert.ok(html.includes("new URL('/runtime/', location.origin)"));
  const scope = map.scopes[root];
  assert.ok(existsSync(asset(scope.three)));
  for (const name of ['EffectComposer', 'RenderPass', 'UnrealBloomPass', 'OutputPass', 'ShaderPass']) {
    assert.ok(existsSync(asset(scope['three/addons/'] + 'postprocessing/' + name + '.js')));
  }
  assert.doesNotMatch(seo.buildSitemapXml(origin), /<lastmod>/);
});
