import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createSound } from '../public/new-year/sound.js';
import worker from '../src/worker.js';

globalThis.crypto ??= webcrypto;
const origin = 'https://yayble.com';
const asset = (path) => new URL('../public' + path, import.meta.url);
const winter = readFileSync(asset('/index.html'), 'utf8');

// Exercise the Worker including the serialized payload round trip, without a
// local database or billing provider. This device has no premium credits.
function fixture() {
  const cards = new Map();
  const env = {
    ASSETS: {
      async fetch(req) {
        assert.equal(new URL(req.url).pathname, '/index.html');
        return new Response(winter);
      },
    },
    DB: {
      async batch() {},
      prepare(sql) {
        let args;
        return {
          bind(...values) {
            args = values;
            return this;
          },
          async run() {
            if (sql.startsWith('INSERT INTO cards')) {
              const [id, , , , , payload_json, premium] = args;
              cards.set(id, { id, payload_json, premium, views: 0 });
            }
            if (sql.startsWith('DELETE FROM cards')) cards.delete(args[0]);
            if (sql.startsWith('UPDATE cards SET views')) cards.get(args[0]).views++;
            return { meta: { changes: 0 } };
          },
          async first() {
            if (sql.includes('AS credits')) return { credits: 0 };
            if (sql.includes('FROM cards')) return cards.get(args[0]);
            assert.fail(sql);
          },
        };
      },
    },
  };
  const get = (path) => worker.fetch(new Request(new URL(path, origin)), env, {});
  const post = (card) =>
    worker.fetch(
      new Request(origin + '/api/cards', {
        method: 'POST',
        body: JSON.stringify(card),
      }),
      env,
      {},
    );
  return { get, post, cards };
}

for (const [path, lang] of [
  ['/', 'en'],
  ['/zh', 'zh-CN'],
]) {
  test(lang + ' New Year homepage includes its FAQ, local assets and the Christmas entry', async () => {
    const { get } = fixture();
    const res = await get(path);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.ok(html.includes('<html lang="' + lang + '">'));
    assert.ok(html.includes('rel="canonical" href="' + origin + path + '"'));
    const christmas = lang === 'en' ? '/christmas' : '/zh/christmas';
    assert.ok(html.includes(`href="${christmas}"`));
    assert.ok(html.includes(`href="${christmas}#homeFeedback"`));
    assert.doesNotMatch(html, /theme=christmas|openStudio=1/);
    assert.ok(html.includes(lang === 'en' ? 'Create a card' : '制作我的贺卡'));
    assert.match(html, /id="editor"/);
    const pricing = lang === 'en' ? '/pricing' : '/zh/pricing';
    assert.ok(html.includes(`id="pointsMenu" href="${pricing}">${lang === 'en' ? 'Pricing' : '定价'}</a>`));
    assert.ok(html.includes(lang === 'en' ? 'Pricing → Recover points' : '「定价」→「找回积分」'));
    assert.ok(html.includes('rel="manifest" href="/site.webmanifest"'));
    const image = '/new-year/' + (lang === 'en' ? 'share.jpg' : 'share-zh.jpg');
    assert.ok(existsSync(asset(image)));
    for (const tag of ['og:image', 'twitter:image']) {
      assert.ok(html.includes('"' + tag + '" content="' + origin + image + '"'));
    }
    assert.doesNotMatch(html, /three\.module|id="giftData"/);
    const ld = Array.from(html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g), (m) =>
      JSON.parse(m[1]),
    );
    const faq = ld.find((item) => item['@type'] === 'FAQPage');
    assert.equal(faq.mainEntity.length, 4);
    for (const { name, acceptedAnswer } of faq.mainEntity) {
      assert.ok(html.includes('<summary>' + name));
      assert.ok(html.includes('<p>' + acceptedAnswer.text + '</p>'));
    }
    for (const file of [
      'app.js',
      'night.js',
      'studio.js',
      'sound.js',
      'style.css',
      'cover.webp',
      'lake.webp',
      'midnight.mp3',
      'sparks.mp3',
    ]) {
      assert.ok(existsSync(asset('/new-year/' + file)), file);
    }
    assert.ok(existsSync(asset('/qr.js')));
  });
}

test('home screen metadata and icons apply to both greeting cards', () => {
  const manifest = JSON.parse(readFileSync(asset('/site.webmanifest'), 'utf8'));
  assert.equal(manifest.start_url, '/');
  assert.match(manifest.name, /悦笺/);
  assert.match(manifest.description, /烟花/);
  assert.match(manifest.description, /圣诞/);
  for (const icon of manifest.icons) assert.ok(existsSync(asset(icon.src)));
});

test('a free New Year card opens as a private recipient page with unmodified, inert message data', async () => {
  const { post, get, cards } = fixture();
  const card = {
    occasion: 'ny2027',
    l: 'zh',
    t: '<小雨 & 小雪>',
    f: '阿锦',
    h: '你要的烟花在这里',
    lt: '信件</script><p> & "新年"\n2027',
    ph: [{ url: '/media/photo.webp' }, { url: 'https://example.com/private.jpg' }],
  };
  const sent = await post(card);
  assert.equal(sent.status, 201);
  const { id, shareUrl, premium } = await sent.json();
  assert.equal(premium, false);
  assert.equal(shareUrl, origin + '/c/' + id);
  const res = await get(shareUrl);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('cache-control'), /private, no-store/);
  assert.match(res.headers.get('x-robots-tag'), /noindex/);
  const html = await res.text();
  assert.match(html, /致 &lt;小雨 &amp; 小雪&gt;/);
  assert.match(html, /新年烟花贺卡/);
  assert.match(html, /new-year\/share-zh\.jpg/);
  assert.doesNotMatch(html, /id="editor"|three\.module|信件<\/script>|id="myCards"/);
  assert.doesNotMatch(html.match(/<meta property="og:description"[^>]+>/)[0], /你要的烟花/);
  const data = JSON.parse(html.match(/id="giftData">([\s\S]*?)<\/script>/)[1]);
  for (const k of ['occasion', 'lt', 't', 'f', 'l', 'h']) assert.equal(data[k], card[k]);
  assert.deepEqual(data.ph, [{ url: '/media/photo.webp', caption: '' }]);
  assert.equal(cards.get(id).views, 1);
  const redirect = await get('/zh?id=' + id);
  assert.equal(redirect.status, 302);
  assert.equal(redirect.headers.get('location'), shareUrl);
});

for (const root of ['', '/zh']) {
  const path = root + '/christmas';
  test(path + ' renders an independent, localized card maker with the shared navigation', async () => {
    const { get } = fixture();
    const res = await get(path);
    assert.equal(res.status, 200);
    const html = await res.text();
    const head = html.slice(0, html.indexOf('</head>'));
    const body = html.slice(html.indexOf('<body>'), html.indexOf('<script src="/qr.js"'));
    assert.ok(html.includes(`<html lang="${root ? 'zh-CN' : 'en'}">`));
    assert.match(head, root ? /<title>[^<]*圣诞贺卡/ : /<title>[^<]*Christmas Card/);
    assert.ok(head.includes(`rel="canonical" href="${origin}${path}"`));
    assert.ok(head.includes(`property="og:url" content="${origin}${path}"`));
    assert.ok(head.includes(`hreflang="en" href="${origin}/christmas"`));
    assert.ok(head.includes(`hreflang="zh-CN" href="${origin}/zh/christmas"`));
    const [app, faq] = Array.from(head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),
      (match) => JSON.parse(match[1]));
    assert.equal(app.url, origin + path);
    assert.equal(app.inLanguage, root ? 'zh-CN' : 'en');
    assert.equal(faq['@type'], 'FAQPage');
    assert.ok(faq.mainEntity.some((item) => item.acceptedAnswer.text.includes(root ? '30 积分' : '30 points')));
    for (const { name, acceptedAnswer } of faq.mainEntity) {
      assert.ok(body.includes(`<summary>${name}</summary><p>${acceptedAnswer.text.replaceAll('&', '&amp;')}</p>`), name);
    }
    assert.ok(body.includes(`href="${path}" aria-current="page">${root ? '圣诞贺卡' : 'Christmas'}</a>`));
    assert.equal(body.match(/aria-current="page"/g).length, 1);
    assert.ok(body.includes(`href="${root ? '/christmas' : '/zh/christmas'}"`));
    assert.ok(body.includes(`id="pointsMenu" href="${root}/pricing"`));
    assert.equal(body.match(/<h1\b/g).length, 1);
    assert.match(body, root ? /id="homeTitleEnd">圣诞树/ : /id="homeTitleEnd">Christmas tree/);
    assert.ok(body.includes(`id="cardBrandBadge" href="${path}#write"`));
    assert.ok(body.includes(`id="drawerTitle">${root ? '制作圣诞贺卡' : 'Christmas card'}</h2>`));
    assert.ok(body.includes(`id="sealShareBtn">${root ? '生成链接' : 'Create link'}</button>`));
    assert.match(html, /window\.__INITIAL_ROUTE__=/);
    assert.doesNotMatch(html, /new-year\/app.js|theme=christmas|openStudio=1/);
    for (const file of ['site.css', 'christmas.css', 'site-header.js', 'qr.js', 'new-year/lake.webp']) {
      assert.ok(html.includes('/' + file), file);
      assert.ok(existsSync(asset('/' + file)));
    }
    const sitemap = await (await get('/sitemap.xml')).text();
    assert.ok(sitemap.includes(`<loc>${origin}${path}</loc>`));
    assert.doesNotMatch(sitemap, /theme=christmas|openStudio=1/);
    for (const [guide, anchor] of [
      [root + '/3d-christmas-card', 'write'],
      [root ? '/zh/christmas-tree-album' : '/online-christmas-tree', 'photos'],
    ]) {
      const page = await (await get(guide)).text();
      assert.ok(page.includes(`href="${path}#${anchor}"`));
      if (anchor === 'write') assert.ok(page.includes(`href="${path}#preview"`));
    }
  });
}

test('old Christmas links preserve editor targets, language, attribution and checkout state', async () => {
  const { get } = fixture();
  for (const [from, to, status = 301] of [
    ['/?theme=christmas', '/christmas'],
    ['/zh?theme=christmas&utm_source=card', '/zh/christmas?utm_source=card'],
    ['/zh?mode=gift', '/zh/christmas'],
    ['/?openStudio=1&tab=photos', '/christmas#photos'],
    ['/zh?mode=gift&openStudio=1&tab=cover', '/zh/christmas#write'],
    ['/zh?theme=christmas&openStudio=1&tab=letter', '/zh/christmas#letter'],
    ['/christmas?openStudio=1&tab=music', '/christmas#music'],
    ['/christmas?openStudio=1&tab=unknown', '/christmas#write'],
    ['/christmas/', '/christmas'],
    ['/zh/christmas/', '/zh/christmas'],
    ['/en/christmas', '/christmas'],
    ['/zh?view=recipient', '/zh/christmas?view=recipient', 302],
    ['/?paid=1&order=demo', '/christmas?paid=1&order=demo', 302],
    ['/zh?theme=christmas&paid=1&order=demo', '/zh/christmas?paid=1&order=demo', 302],
    ['/zh/christmas?id=card1234', '/c/card1234', 302],
  ]) {
    const res = await get(from);
    assert.equal(res.status, status, from);
    assert.equal(res.headers.get('Location'), origin + to, from);
    if (!to.startsWith('/c/')) assert.equal((await get(to)).status, 200, to);
  }
  assert.match(await (await get('/?theme=other')).text(), /new-year\/app.js/);
});

test('legacy Christmas cards still open as private recipient pages', async () => {
  const { post, get } = fixture();
  for (const occasion of [undefined, 'unknown']) {
    const { shareUrl } = await (await post({ l: 'en', t: 'Kim', occasion })).json();
    const res = await get(shareUrl);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('cache-control'), /private, no-store/);
    assert.match(res.headers.get('x-robots-tag'), /noindex/);
    const html = await res.text();
    assert.ok(html.includes(`property="og:url" content="${shareUrl}"`));
    assert.match(html, /window\.__PRELOADED_CARD__=/);
    assert.match(html, /src="\/qr.js"/);
    assert.doesNotMatch(html, /"occasion":|new-year\/app.js/);
  }
});

test('a seasonal marker cannot bypass photo or theme limits', async () => {
  const { post, cards } = fixture();
  for (const options of [{ th: 2 }, { ph: Array(4).fill({ url: '/media/photo.webp' }) }]) {
    const response = await post({ occasion: 'ny2027', ...options });
    assert.equal(response.status, 402);
    assert.equal(cards.size, 0);
  }
  assert.equal((await post(null)).status, 400);
});

test('pricing shows both editors using one points offer', async () => {
  const { get } = fixture();
  for (const root of ['', '/zh']) {
    const res = await get(root + '/pricing');
    assert.equal(res.headers.get('Cache-Control'), 'no-store');
    const html = await res.text();
    assert.ok(html.includes(`href="${root}/pricing" aria-current="page">${root ? '定价' : 'Pricing'}</a>`));
    assert.ok(html.includes(`href="${root || '/'}#how"`));
    assert.ok(html.includes(`href="${root}/christmas"`));
    assert.ok(html.includes('href="/new-year/style.css"'));
    assert.match(html, /href="\/pricing\.css\?v=\d+"/);
    assert.ok(html.includes('href="' + (root || '/') + '#write"'));
    assert.ok(html.includes(`href="${root}/christmas#write"`));
    assert.doesNotMatch(html, /theme=christmas|openStudio=1/);
    assert.match(html, root ? /圣诞精致版.*30 积分/ : /Christmas Premium.*30 points/);
    assert.match(html, root ? /姓名烟花.*10 积分/ : /Name fireworks.*10 points/);
    assert.doesNotMatch(html, /Friends Pack|Holiday Pack|亲友包|节日包/);
    assert.match(html, /id="receiptEmail"/);
    assert.match(html, /src="\/pricing\.js\?v=\d+"/);
  }
});

test('cached pricing pages without packs cannot submit and refresh at most once', async (t) => {
  // The previous pricing HTML only had a quantity stepper. A newly loaded
  // checkout module must not treat the absent selection as a price.
  const payButton = { querySelector: () => null };
  const purchase = Object.assign(new EventTarget(), {
    dataset: { price: '99', credits: '10' },
    elements: [payButton],
    querySelector: () => null,
    querySelectorAll: () => [],
  });
  const elements = { payButton, purchase, currentBalance: {}, paymentStatus: {}, recover: {}, retry: { hidden: true } };
  const reloads = [];
  const href = origin + '/pricing?from=christmas&points=ord_abcdefghijkl#plan-points';
  globalThis.location = { href, replace: url => reloads.push(url) };
  globalThis.document = { documentElement: { lang: 'en' }, getElementById: id => elements[id] };
  t.after(() => {
    delete globalThis.document;
    delete globalThis.location;
  });

  await import('../public/pricing.js?legacy');
  assert.equal(payButton.disabled, true);
  assert.doesNotMatch(payButton.textContent, /NaN/);
  assert.equal(purchase.dispatchEvent(new Event('submit', { cancelable: true })), false);
  assert.equal(reloads.length, 1);
  const next = new URL(reloads[0]);
  assert.equal(next.searchParams.get('_refreshPricing'), '1');
  next.searchParams.delete('_refreshPricing');
  assert.equal(next.href, href);

  // The next version had three choices but only exposed a unit price.
  // Never multiply that stale price or submit it as a new pack total.
  purchase.dataset.price = '690';
  purchase.querySelectorAll = () => ['1', '3', '10'].map(units => ({ dataset: { units } }));
  payButton.querySelector = () => ({ textContent: '' });
  globalThis.location.href = reloads[0];
  await import('../public/pricing.js?legacy-retry');
  assert.equal(reloads.length, 1);
  assert.equal(elements.retry.hidden, false);
  assert.equal(payButton.disabled, true);
});

test('firework cues follow the visible show clock and respect mute and replay', async (t) => {
  // No actual playback or network access. Model a tab going to the background
  // between the two main shells, followed by several rapid taps on the sky.
  const page = new EventTarget();
  const started = [],
    stopped = [];
  class AudioContext {
    state = 'running';
    async decodeAudioData() {
      return {};
    }
    createGain() {
      return { gain: {}, connect() {} };
    }
    createBufferSource() {
      return {
        playbackRate: {},
        connect() {},
        start() {
          started.push(this.playbackRate.value);
        },
        stop() {
          stopped.push(this.playbackRate.value);
        },
      };
    }
  }
  globalThis.window = { AudioContext };
  globalThis.document = page;
  t.after(() => {
    delete globalThis.window;
    delete globalThis.document;
  });
  t.mock.method(globalThis, 'fetch', async () => new Response('sound'));
  const score = {
    paused: true,
    async play() {
      this.paused = false;
    },
    pause() {
      this.paused = true;
    },
  };
  const button = {
    setAttribute(key, value) {
      this[key] = value;
    },
  };
  const sound = createSound(score, button);
  assert.equal(score.paused, true);
  sound.start();
  await new Promise((resolve) => setImmediate(resolve));
  sound.tick(4.38);
  assert.deepEqual(started, [1]);
  page.hidden = true;
  page.dispatchEvent(new Event('visibilitychange'));
  assert.equal(score.paused, true);
  assert.deepEqual(stopped, [1]);
  sound.tick(7.31);
  assert.deepEqual(started, [1]);
  page.hidden = false;
  page.dispatchEvent(new Event('visibilitychange'));
  sound.tick(7.31);
  assert.deepEqual(started, [1, 0.92]);
  for (let i = 0; i < 10; i++) sound.manual(8, i / 10);
  sound.tick(8.94);
  assert.equal(started.length, 3);
  button.onclick();
  score.currentTime = 9;
  sound.start();
  sound.tick(4.38);
  assert.equal(score.currentTime, 0);
  assert.equal(score.paused, true);
  assert.equal(button['aria-pressed'], 'false');
  button.onclick();
  sound.tick(7.3);
  assert.deepEqual(started.slice(3), [0.92]);
  sound.stop();
  assert.equal(score.paused, true);
});
