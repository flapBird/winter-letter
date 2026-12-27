import { fireworksCost, maxUnits, pointUnit, pointTerms, pointsSku } from './new-year-offer.js';
import { ANALYTICS_HEAD_HTML, buildHomeSeoHead, buildRecipientSeoHead } from './seo-pages.js';

const paths = {
  mail: '<rect x="2" y="6" width="20" height="15" rx="2"/><path d="m3 8 9 7 9-7M3 20l6-6m12 6-6-6"/>',
  sound: '<path d="M11 4 5.5 9H2v6h3.5l5.5 5zM15 8a5 5 0 0 1 0 8m3-11a9 9 0 0 1 0 14"/>',
  mute: '<path d="M11 4 5.5 9H2v6h3.5l5.5 5zM16 9l6 6m0-6-6 6"/>',
  globe: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M3 12h18"/>',
  pen: '<path d="M12 20H4v-7L15 2l7 7L12 20Zm0-15 7 7M4 20l6-6M3 21h17"/><circle cx="11.6" cy="12.3" r="2.4"/>',
  play: '<path d="M6 3.8v16.4a1 1 0 0 0 1.5.84l13-8.2a1 1 0 0 0 0-1.68l-13-8.2A1 1 0 0 0 6 3.8Z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="3"/>',
  close: '<path d="M5 5l14 14M5 19 19 5"/>',
  menu: '<path d="M3 8h18M3 16h18"/>',
  arrow: '<path d="M3 12h17M13 5l7 7-7 7"/>',
  down: '<path d="M5 9l7 7 7-7"/>',
  replay: '<path d="M3 4v6h6M3 10a9 9 0 1 1 1 7"/>',
  image:
    '<rect x="2" y="4" width="20" height="16" rx="2"/><circle cx="8" cy="9.5" r="1.5"/><path d="M2 18l6-5 3 3 5-6 6 7"/>',
  link: '<path d="m10 13 4-4m-6 1-3 3a4 4 0 0 0 6 6l3-3m-4-8 3-3a4 4 0 0 1 6 6l-3 3"/>',
  send: '<path d="m21 3-7 18-4-7-7-4zM10 14 21 3"/>',
  star: '<path d="M12 1c1 8 3 10 11 11-8 1-10 3-11 11C11 15 9 13 1 12 9 11 11 9 12 1Z" fill="currentColor" stroke="none"/>',
  spark: '<path d="M4 3l-2 2m9-4v4m7-2 3 3M1 12h4m12 0h5M4 19l3-3m4 1v5m5-6 4 4M8 8l1 1m5 0 1-1"/>',
};
const icon = (name) =>
  `<svg aria-hidden="true" class="icon i-${name}" viewBox="0 0 24 24">${paths[name]}</svg>`;
const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function homeContent(t, root, faq) {
  const steps = [
    [
      'pen',
      t('写下心意', 'Write a wish'),
      t('填上彼此的名字，写一句想和对方说的话。', 'Add your names and a few words for the year ahead.'),
    ],
    [
      'image',
      t('藏一点回忆', 'Tuck in a memory'),
      t(
        '可以附上长信或三张合照，开卡后慢慢看。',
        'Include a letter or up to three photos for them to open after the show.',
      ),
    ],
    [
      'send',
      t('寄出烟花', 'Send the fireworks'),
      t(
        '预览满意后，复制专属链接，发给想念的人。',
        'Preview the countdown, then send a personal link to someone special.',
      ),
    ],
  ];
  return `<section id="how" class="section">
    <h2>${t('怎样寄出新年贺卡？', 'How it works')}</h2>
    <ol>${steps.map(([ico, title, desc]) => `<li>${icon(ico)}<h3>${title}</h3><p>${desc}</p></li>`).join('')}</ol>
    <button class="primary" data-write>${t('免费制作贺卡', 'Create a free card')}${icon('arrow')}</button>
  </section>
  <section id="myCards" class="section" hidden>
    <h2>${t('我寄出的贺卡', 'My cards')}</h2>
    <p>${t('这里保留了在此浏览器生成的最近 8 个链接。', 'The last eight links created in this browser are saved here.')}</p>
    <div id="recent"></div>
  </section>
  <section id="faq" class="section">
    <h2>${t('常见问题', 'Frequently asked questions')}</h2>
    ${faq.map(([q, a]) => `<details><summary>${q}${icon('down')}</summary><p>${a}</p></details>`).join('')}
  </section>
  <footer>
    <span>© 2026 Yayble</span>
    <a href="${root}?theme=christmas#homeFeedback">${t('留言板', 'Feedback')}</a>
    <a href="${root}/3d-christmas-card">${t('圣诞贺卡指南', 'Christmas guide')}</a>
    <a href="${root}/pricing">${t('定价', 'Pricing')}</a>
    <a href="${root}/terms">${t('服务条款', 'Terms')}</a>
    <a href="${root}/privacy">${t('隐私政策', 'Privacy')}</a>
    <a href="mailto:support@yayble.com">support@yayble.com</a>
  </footer>`;
}

function studio(t, close) {
  return `<dialog id="editor" aria-labelledby="editorTitle">
    ${close}
    <form id="create">
      <span class="kicker">2027 · ${t('元旦', 'NEW YEAR')}</span>
      <h2 id="editorTitle">${t('写一张新年贺卡', 'New Year card')}</h2>
      <p role="status" id="notice"></p>
      <div class="pair">
        <label>${t('收件人', 'To')}<input name="to" maxlength="24" placeholder="${t('亲爱的你', 'Name')}" autofocus></label>
        <label>${t('署名', 'From')}<input name="from" maxlength="24" placeholder="${t('你的名字', 'Your name')}"></label>
      </div>
      <label id="nameOption">
        ${icon('spark')}<span>${t('姓名烟花', 'Name in fireworks')}<small>${t('让收件人的名字在夜空绽放', 'Light up the sky with their name')}</small></span>
        <strong>${fireworksCost + t(' 积分', ' pts')}</strong><input id="named" type="checkbox" role="switch" aria-label="${t('姓名烟花', 'Name in fireworks')}">
      </label>
      <label>${t('新年祝福', 'Your wish')}<textarea name="wish" rows="3" maxlength="80" required>${t('新年快乐！愿新的一年，我们常见面，常欢笑。', 'Happy New Year! Here’s to more late nights talking and more mornings together.')}</textarea></label>
      <div class="meta"><button type="button" id="inspire">${icon('replay')}${t('换一句', 'Try another wish')}</button><span id="count"></span></div>
      <details id="extra">
        <summary>${icon('mail')}<span id="attachments">${t('附上长信或照片（选填）', 'Add a letter or photos (optional)')}</span>${icon('down')}</summary>
        <label>${t('写封信', 'Letter')}<textarea name="letter" rows="4" maxlength="600" placeholder="${t('还有一些话，想悄悄说给你听……', 'Something just for you…')}"></textarea></label>
        <div id="thumbnails"></div>
        <input id="photos" type="file" accept="image/*" multiple hidden>
        <button type="button" id="choose">${icon('image')}${t('添加照片 · 最多 3 张', 'Add up to 3 photos')}</button>
      </details>
      <div id="offer"><span id="offerNote">${t('标准版免费 · 预览免费', 'Free standard card & previews')}</span>
        <button type="button" id="wallet" aria-haspopup="dialog" aria-controls="checkout">${t('我的积分', 'My points')}${icon('arrow')}</button></div>
      <p class="error" role="alert"></p>
      <div class="actions"><button type="button" id="preview">${icon('play')}${t('免费预览', 'Free preview')}</button><button class="primary" type="submit">${icon('link')}<span>${t('生成分享链接', 'Create link')}</span></button></div>
    </form>
  </dialog>
  <dialog id="checkout" aria-labelledby="checkoutTitle">
    ${close}
    <span class="kicker">${icon('spark')} 2027</span>
    <h2 id="checkoutTitle">${t('元旦积分', 'New Year points')}</h2>
    <div id="walletLoading">
      <p role="status"></p>
      <button type="button" class="primary" hidden>${t('重新查询','Try again')}</button>
    </div>
    <form id="access" hidden>
      <div id="emailStep">
        <p>${t('用邮箱验证码查看或充值积分。换设备或清除 Cookie 后，验证原充值邮箱就能找回余额。', 'Verify your email to check or top up your balance. Use the same address on any device to recover your points.')}</p>
        <label>${t('邮箱地址', 'Email address')}<input id="walletEmail" name="email" type="email" maxlength="120" autocomplete="email" autocapitalize="none" spellcheck="false" placeholder="you@example.com" required></label>
        <p class="fine" id="accessPrice"></p>
      </div>
      <div id="codeStep" hidden>
        <p role="status">${t('验证码已发送至', 'We sent a code to')} <bdi id="sentTo"></bdi></p>
        <label>${t('6 位验证码', '6-digit code')}<input id="walletCode" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required disabled></label>
        <div class="code-tools"><span>${t('10 分钟内有效', 'Valid for 10 minutes')}</span><button id="resend" type="button">${t('重新发送', 'Resend')}</button></div>
      </div>
      <p role="alert" class="error"></p>
      <div class="actions">
        <button type="button" id="changeEmail" hidden>${t('换个邮箱', 'Edit email')}</button>
        <button type="submit" class="primary" id="sendCode">${t('发送验证码', 'Send code')}</button>
      </div>
    </form>
    <form id="purchase" hidden data-sku="${pointsSku}" data-cost="${fireworksCost}" data-credits="${pointUnit.credits}"
        data-price="${pointUnit.price[t('cny','usd')]}" data-limit="${maxUnits}">
      <div class="wallet-user">${icon('mail')}<bdi id="activeEmail"></bdi><button type="button" id="signOut">${t('退出', 'Sign out')}</button></div>
      <p class="points-line"><span id="currentBalance" aria-live="polite"></span>
        <span>${t('姓名烟花每张 ', 'Name fireworks · ') + fireworksCost + t(' 积分', ' pts')}</span>
      </p>
      <div class="topup">
        <div><strong id="quantity"></strong><small id="cardCount"></small></div>
        <button type="button" id="less" aria-label="${t('减少 ' + pointUnit.credits + ' 积分', 'Remove ' + pointUnit.credits + ' points')}">−</button>
        <button type="button" id="more" aria-label="${t('增加 ' + pointUnit.credits + ' 积分', 'Add ' + pointUnit.credits + ' points')}">+</button>
      </div>
      <p class="fine">${t('积分将存入上方邮箱对应的账户，仅生成姓名烟花链接时扣分。单次充值，不自动续费。', 'Points are linked to the email above. Only name fireworks links cost points. No subscription.')}</p>
      <p role="alert" class="error"></p>
      <div class="actions">
        <button type="button" id="addPoints" hidden>${t('充值积分', 'Top up')}</button>
        <button type="button" id="backEdit">${t('返回编辑', 'Edit card')}</button>
        <button type="submit" id="payButton" class="primary"><span id="payLabel"></span></button>
      </div>
    </form>
  </dialog>
  <dialog id="confirming" aria-labelledby="confirmTitle">
    ${close}
    <h2 id="confirmTitle">${t('姓名烟花', 'Name fireworks')}</h2>
    <p role="status"></p>
    <div class="actions"><button id="retry" class="primary">${t('重新查询', 'Check again')}</button></div>
  </dialog>
  <dialog id="share" aria-labelledby="shareTitle">
    ${close}
    <span class="kicker">2027 · ${t('元旦', 'NEW YEAR')}</span>
    <h2 id="shareTitle">${t('贺卡已准备好', 'Your card is ready')}</h2>
    <canvas id="qr" width="360" height="360" aria-label="${t('收礼二维码', 'Card QR code')}"></canvas>
    <p id="shareMessage"></p>
    <input id="url" readonly aria-label="${t('专属链接', 'Gift link')}">
    <div class="actions"><a id="check" target="_blank" rel="noopener">${t('打开贺卡', 'Open card')}</a><button id="copy" class="primary">${t('复制链接', 'Copy link')}</button></div>
    <div class="actions"><button id="poster">${t('保存扫码海报', 'Save QR poster')}</button><button id="native" hidden>${t('系统分享', 'Share…')}</button></div>
    <p role="status"></p>
  </dialog>`;
}

export function newYearResponse(origin, lang, record = null) {
  const zh = lang === 'zh';
  const t = (cn, en) => (zh ? cn : en);
  const root = t('/zh', '');
  const home = root || '/';
  const card = record?.data;
  const faq = [
    [
      t('这张贺卡免费吗？', 'Is the New Year card free?'),
      t(
        '标准贺卡、长信和最多 3 张照片都免费。' + pointTerms.zh + '换设备后，点「积分」验证充值邮箱即可找回余额。收件人观看免费。',
        'Standard cards include a letter and up to three photos for free. ' + pointTerms.en + ' On another device, open Points and verify your top-up email to recover your balance. Viewing is always free.',
      ),
    ],
    [
      t('对方怎么打开贺卡？', 'How do they open it?'),
      t(
        '在手机或电脑浏览器里打开链接，轻点封面就能倒数迎新。烟花升起后，点夜空还能自己放烟花，无需注册或下载。',
        'Open the link in a phone or desktop browser and tap the cover for the countdown. Tap the night sky to launch fireworks. No app or account needed.',
      ),
    ],
    [
      t('谁能看到我的内容？', 'Who can see my card?'),
      t(
        '预览只在本机进行。生成链接后，拿到链接的人都能看到祝福、信件和照片，请只分享给信任的人。',
        'Previews stay on your device. Once you create a link, anyone with it can see the message, letter and photos. Only share it with people you trust.',
      ),
    ],
    [
      t('可以找回链接吗？', 'Can I find a link again?'),
      t(
        '用同一浏览器回到首页，在「我寄出的贺卡」中可以找到最近 8 个链接。清除浏览器数据会移除这份记录。',
        'Return here in the same browser to find your last eight links under My cards. Clearing browser data removes this list.',
      ),
    ],
  ];
  const seo = card ? buildRecipientSeoHead(origin, record.id, card) : buildHomeSeoHead(origin, lang, home, faq);
  const close = `<button type="button" class="round close" aria-label="${t('关闭', 'Close')}">${icon('close')}</button>`;
  const open = t('打开新年贺卡', 'Open the New Year card');
  const html = `<!doctype html>
<html lang="${t('zh-CN', 'en')}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta name="theme-color" content="#040c23">
  ${seo}
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="preload" as="image" href="/new-year/lake.webp">
  <link rel="preload" as="image" href="/new-year/cover.webp">
  <link rel="stylesheet" href="/new-year/style.css">
  ${ANALYTICS_HEAD_HTML}
  ${card ? `<script type="application/json" id="giftData">${JSON.stringify(card).replace(/</g, '\\u003c')}</script>` : '<script defer src="/qr.js"></script>'}
  <script type="module" src="/new-year/app.js"></script>
</head>
<body${card ? ' class="recipient"' : ''}>
  <header>
    <a class="brand" href="${home}"><span>${icon('mail')}${icon('star')}${icon('star')}</span>${t('悦笺', 'Yayble')}</a>
    ${
      card
        ? ''
        : `<nav id="nav" aria-label="${t('主导航', 'Main')}">
      <a href="${home}" aria-current="page">${t('新年贺卡', 'New Year')}</a>
      <a href="${home}?theme=christmas">${t('圣诞贺卡', 'Christmas')}</a>
      <a href="#how">${t('制作指南', 'How it works')}</a>
      <button id="pointsMenu" aria-haspopup="dialog" aria-controls="checkout">${t('积分', 'Points')}</button>
      <a id="history" hidden href="#myCards">${t('我的贺卡', 'My cards')}</a>
    </nav>`
    }
    <div class="tools">
      ${!card ? `<a id="language" hreflang="${t('en', 'zh-CN')}" href="${t('/', '/zh')}">${icon('globe')}${t('EN', '中文')}</a>` : ''}
      <button class="round" id="music" aria-label="${t('背景音乐', 'Music')}" aria-pressed="false">${icon('sound')}${icon('mute')}</button>
      <button class="round" id="motion" aria-label="${t('暂停动画', 'Pause motion')}" aria-pressed="false">${icon('pause')}${icon('play')}</button>
      ${card ? '' : `<button class="round" id="menu" aria-label="${t('菜单', 'Menu')}" aria-controls="nav" aria-expanded="false">${icon('menu')}${icon('close')}</button>`}
      <button class="round" id="exit" hidden aria-label="${t('返回', 'Back')}">${icon('close')}</button>
    </div>
  </header>
  <main>
    <section id="hero">
      <canvas id="sky" aria-hidden="true"></canvas>
      <div class="spread">
        ${
          card
            ? `<div class="dedication"><h1>${t('致 ', 'For ')}${esc(card.t || t('亲爱的你', 'you'))}</h1><p>${t('来自 ', 'From ')}${esc(card.f || t('一位朋友', 'a friend'))}</p></div>`
            : `<div class="intro">
          <div class="edition">${icon('star')}${t('2027 元旦限定', 'NEW YEAR’S EDITION · 2027')}</div>
          <h1>${t('送你一场', 'Send a little')}<br><em>${t('新年烟花', 'midnight magic')}</em></h1>
          <p>${t('让名字在夜空绽放，把祝福和照片藏进贺卡。<br>分享一个链接，和想念的人一起倒数迎新年。', 'Light up the sky with their name. Send your wish and favorite photos in a single link.')}</p>
          <div class="actions"><button class="primary" data-write>${icon('pen')}${t('制作我的贺卡', 'Create a card')}</button>
          <button id="demo"><span>${icon('play')}</span>${t('预览动画', 'Play preview')}</button></div>
        </div>`
        }
        <div class="display">
          <button id="cover" aria-label="${open}">
            <span class="book">
              <span class="inside">${icon('star')}</span>
              <span class="leaf"><span class="reverse" hidden>${icon('star')}</span><span class="face">
                <img src="/new-year/cover.webp" alt="" width="1086" height="1448" fetchpriority="high" draggable="false">
                <span class="shine"></span>
                <i></i><i></i><i></i><i></i><i></i></span>
              </span>
            </span>
          </button>
          ${card ? `<button id="unseal" class="primary">${icon('mail')}${open}</button>` : ''}
        </div>
      </div>
      <canvas id="dust" aria-hidden="true"></canvas>
      ${!card ? `<a class="scroll" href="#how">${t('探索制作步骤', 'How it works')}${icon('down')}</a>` : ''}
      <div id="show" hidden>
        <div id="clock" aria-hidden="true"><span></span></div>
        <div id="message" aria-live="polite">
          <canvas class="year" role="img" aria-label="2027">2027</canvas>
          <p id="salute"></p><h2 id="wish"></h2><p id="signature"></p>
        </div>
        <button id="skip">${t('跳过倒数', 'Skip countdown')}${icon('arrow')}</button>
        <div id="finale" hidden>
          <button id="launch">${icon('spark')}${t('轻点夜空，绽放烟花', 'Tap the sky for fireworks')}</button>
          <div class="actions">
            <button id="replay" class="round" aria-label="${t('重播', 'Replay')}">${icon('replay')}</button>
            <button id="read" hidden>${icon('mail')}<span></span></button>
            <button id="reply" class="primary">${icon('pen')}<span></span></button>
            ${card ? `<button id="forward">${icon('send')}${t('我也送一场烟花', 'Send to a friend')}</button>` : ''}
            ${card ? '' : `<button id="unlock" hidden class="primary"></button>`}
          </div>
        </div>
      </div>
    </section>
    ${card ? '' : homeContent(t, root, faq)}
  </main>
  ${card ? '' : studio(t, close)}
  <dialog id="letter" aria-labelledby="dear">
    ${close}
    <article class="paper" tabindex="0">
      <div class="dateline">${icon('star')}<time datetime="2027-01-01">${t('二〇二七年 · 元旦', '1 JANUARY 2027')}</time>${icon('star')}</div>
      <h2 id="dear"></h2><p id="bodyText"></p><p id="signed"></p><div id="album"></div>
    </article>
  </dialog>
  <audio id="score" preload="none" loop src="/new-year/midnight.mp3"></audio>
  <noscript>${t('请启用 JavaScript 打开动态贺卡。', 'Enable JavaScript to open your card.')}</noscript>
</body></html>`;
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': card ? 'private, no-store' : 'no-cache',
      ...(card ? { 'X-Robots-Tag': 'noindex, nofollow' } : {}),
    },
  });
}
