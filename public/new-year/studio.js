import { setupPoints } from './points.js';
const $ = (id) => document.getElementById(id);
const historyKey = 'winter-letter-my-cards';
const pendingPublish = 'yayble-name-publish';

async function photo(file) {
  const image = new Image();
  image.src = URL.createObjectURL(file);
  try {
    await image.decode();
    const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(image.naturalWidth * scale));
    c.height = Math.max(1, Math.round(image.naturalHeight * scale));
    c.getContext('2d').drawImage(image, 0, 0, c.width, c.height);
    const encode = (type) => new Promise((resolve) => c.toBlob(resolve, type, 0.84));
    let blob = await encode('image/webp');
    // Some browsers decode WebP but fall back to PNG for canvas.toBlob.
    if (blob?.type === 'image/png' && blob.size > 2.2 * 1024 * 1024) blob = await encode('image/jpeg');
    if (!blob || blob.size > 2.2 * 1024 * 1024) throw new Error('photo');
    return { blob, url: URL.createObjectURL(blob) };
  } finally {
    URL.revokeObjectURL(image.src);
  }
}
async function post(path, body, type = 'application/json') {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const res = await fetch('/api/' + path, {
      method: 'POST',
      headers: { 'Content-Type': type },
      body,
      signal: controller.signal,
    });
    if (!res.ok) throw Object.assign(new Error('publish'), { status: res.status });
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function poster(t, card) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  const cover = $('cover').querySelector('img'),
    lake = new Image();
  lake.src = '/new-year/lake.webp';
  await Promise.all([cover.decode(), lake.decode()]);
  ctx.drawImage(lake, -1340, 0, 3420, 1920);
  const fade = ctx.createLinearGradient(0, 1070, 0, 1920);
  fade.addColorStop(0, '#01081d00');
  fade.addColorStop(1, '#01081ddb');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 1070, 1080, 850);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe5aa';
  // Fit long names by reducing the type size without squeezing the glyphs.
  function line(text, size, baseline) {
    const font = 'px Georgia, "Songti SC", serif';
    ctx.font = size + font;
    const width = ctx.measureText(text).width;
    if (width > 940) ctx.font = (size * 940) / width + font;
    ctx.fillText(text, 540, baseline);
  }
  line(t('致 ', 'For ') + (card.t || t('亲爱的你', 'you')), 50, 138);
  ctx.drawImage(cover, 180, 222, 720, 960);
  line(t('来自 ', 'From ') + (card.f || t('一位朋友', 'a friend')), 42, 1300);
  ctx.drawImage($('qr'), 360, 1370);
  line(t('扫码打开新年贺卡  ·  悦笺', 'Scan to open your New Year card  ·  Yayble'), 36, 1836);
  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/jpeg', 0.94);
  a.download = 'Yayble-2027.jpg';
  a.click();
}

export function setupStudio(t, preview) {
  const editor = $('editor'),
    form = $('create'),
    fields = form.elements;
  const share = $('share'),
    status = share.querySelector('[role=status]');
  const error = form.querySelector('.error'),
    label = form.querySelector('[type=submit] span');
  const readyLabel = label.textContent;
  const freeNote = $('offerNote').textContent;
  const emptyAttachments = $('attachments').textContent;
  const photos = [];
  const presets = [
    fields.wish.value,
    t(
      '想和你一起，把新一年的每一天都过得闪闪发亮。',
      'Let’s make some very good ordinary days together this year.',
    ),
    t(
      '愿你有说走就走的勇气，也有随时回家的底气。',
      'May you find the courage to go far and a warm light to come home to.',
    ),
    t(
      '新的一年，别只在朋友圈见。老地方，等你吃饭。',
      'Less catching up by text this year. More dinners at our favorite table.',
    ),
  ];
  let index = 0,
    busy = false,
    published;
  function loadCards() {
    try {
      const entries = JSON.parse(localStorage.getItem(historyKey) || '[]');
      return entries.filter((item) => /^[a-z0-9_-]{4,24}$/i.test(item?.id || '')).slice(0, 8);
    } catch {
      return [];
    }
  }
  function renderCards(cards) {
    $('history').hidden = $('myCards').hidden = !cards.length;
    $('recent').replaceChildren(
      ...cards.map((item) => {
        const row = document.createElement('div');
        const a = document.createElement('a');
        a.href = '/c/' + item.id;
        a.textContent = t('致 ', 'For ') + (item.to || t('亲爱的你', 'you')) + ' ↗';
        const detail = document.createElement('small');
        const date = new Date(item.at);
        const stamp = Number.isNaN(date.getTime())
          ? ''
          : date.toLocaleDateString(t('zh-CN', 'en-US'), { month: 'short', day: 'numeric' }) + ' · ';
        detail.textContent = stamp + a.pathname;
        a.append(detail);
        const copy = document.createElement('button');
        copy.textContent = t('复制链接', 'Copy link');
        copy.onclick = async () => {
          try {
            await navigator.clipboard.writeText(item.ny ? a.href + '?via=link' : a.href);
            if (item.ny) track('share', item.id, 'link');
            copy.textContent = t('已复制', 'Copied');
            setTimeout(() => (copy.textContent = t('复制链接', 'Copy link')), 1800);
          } catch {
            window.prompt(t('请复制这张贺卡的链接', 'Copy the card link'), a.href);
          }
        };
        row.append(a, copy);
        return row;
      }),
    );
  }
  function remember(card, id) {
    const cards = [
      { id, ny: true, to: card.t, from: card.f, at: Date.now() },
      ...loadCards().filter((item) => item.id !== id),
    ].slice(0, 8);
    try {
      localStorage.setItem(historyKey, JSON.stringify(cards));
    } catch {}
    renderCards(cards);
  }
  let ref, request, publishedId;
  const wallet = setupPoints(t, {
    post,
    open,
    update,
    recoverLink,
    accountChanged() {
      request = null;
      $('notice').textContent = '';
      status.textContent = '';
    },
    // Browsers can back a Blob from IndexedDB with the old record's file.
    // Snapshot its bytes so cancelling and opening checkout again is safe.
    async save() {
      const card = draft();
      card.ph = [];
      const files = await Promise.all(
        photos.map(async ({ blob }) => ({
          type: blob.type,
          bytes: await blob.arrayBuffer(),
        })),
      );
      return { card, files };
    },
    restore({ card, files }) {
      ref = card.ref;
      fields.to.value = card.t;
      fields.from.value = card.f;
      fields.wish.value = card.h;
      fields.letter.value = card.lt;
      $('named').checked = card.nameFireworks;
      $('extra').open = false;
      for (const p of photos) URL.revokeObjectURL(p.url);
      photos.length = 0;
      for (const file of files) {
        const blob = new Blob([file.bytes], { type: file.type });
        photos.push({ blob, url: URL.createObjectURL(blob) });
      }
      thumbs();
      update();
    },
  });
  function open(notice = '') {
    $('notice').textContent = typeof notice === 'string' ? notice : '';
    wallet.refresh();
    editor.showModal();
    editor.scrollTop = 0;
    fields.to.focus({ preventScroll: true });
  }
  function update() {
    const named = $('named').checked;
    const address = named && Number.isInteger(wallet.points) && wallet.email;
    $('offerNote').textContent = address || freeNote;
    $('offerNote').title = address || '';
    fields.to.setCustomValidity(
      named && !/[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(fields.to.value)
        ? t('请填写要在夜空中绽放的名字。', 'Enter a name for the fireworks.')
        : '',
    );
    const attached = [];
    if (fields.letter.value.trim()) attached.push(t('长信', 'Letter'));
    if (photos.length)
      attached.push(
        t(photos.length + ' 张照片', photos.length + (photos.length === 1 ? ' photo' : ' photos')),
      );
    $('attachments').textContent = attached.length
      ? t('已附', '') + attached.join(t('、', ' + '))
      : emptyAttachments;
    const same = request && request.local === JSON.stringify(draft());
    let action = t('生成 · ', 'Create · ') + wallet.costLabel;
    if (same) action = request.sent ? t('查看链接', 'View link') : t('重试生成', 'Retry');
    else if (wallet.points === null) action = t('验证邮箱', 'Verify email');
    else if (!Number.isInteger(wallet.points)) action = t('查询积分', 'Check points');
    else if (wallet.points < wallet.cost) action = t('充值 · ', 'Top up · ') + wallet.price;
    $('unlock').textContent = action;
    if (!busy) label.textContent = named ? action : readyLabel;
    $('count').textContent = fields.wish.value.length + '/80';
    fields.wish.setCustomValidity(
      fields.wish.value.trim() ? '' : t('请写一句祝福。', 'Please write a wish.'),
    );
  }
  function draft() {
    return {
      occasion: 'ny2027',
      ref,
      nameFireworks: $('named').checked,
      l: t('zh', 'en'),
      t: fields.to.value.trim(),
      f: fields.from.value.trim(),
      h: fields.wish.value.trim(),
      lt: fields.letter.value.trim(),
      ph: photos.map((p) => ({ url: p.url })),
    };
  }
  function lock(on) {
    busy = on;
    form.setAttribute('aria-busy', String(on));
    for (const el of fields) el.disabled = on;
    editor.querySelector('.close').disabled = on;
    if (!on) update();
  }
  function thumbs() {
    $('thumbnails').replaceChildren(
      ...photos.map((p, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', t('移除照片 ', 'Remove photo ') + (i + 1));
        const img = new Image();
        img.src = p.url;
        img.alt = '';
        b.append(img);
        b.onclick = () => {
          URL.revokeObjectURL(p.url);
          photos.splice(i, 1);
          error.textContent = '';
          thumbs();
        };
        return b;
      }),
    );
    $('choose').hidden = photos.length === 3;
    update();
  }
  $('choose').onclick = () => $('photos').click();
  $('photos').onchange = async (e) => {
    const files = Array.from(e.target.files);
    e.target.value = '';
    error.textContent = '';
    if (files.length + photos.length > 3) {
      error.textContent = t('最多添加 3 张照片，请重新选择。', 'Please select up to three photos in total.');
      return;
    }
    lock(true);
    try {
      for (const file of files) photos.push(await photo(file));
    } catch {
      error.textContent = t(
        '照片读取失败，请换一张 JPG 或 PNG 图片。',
        'Couldn’t read the photo. Try a JPG or PNG instead.',
      );
    } finally {
      lock(false);
      thumbs();
    }
  };
  $('inspire').onclick = () => {
    fields.wish.value = presets[++index % presets.length];
    update();
  };
  fields.letter.oninput =
    fields.from.oninput =
    fields.wish.oninput =
    fields.to.oninput =
    $('named').onchange =
      update;
  form.addEventListener('input', () => {
    $('notice').textContent = '';
  });
  update();
  editor.addEventListener('cancel', (e) => {
    if (busy) e.preventDefault();
  });
  $('preview').onclick = () => {
    if (!form.reportValidity()) return;
    track('preview', '', $('named').checked ? 'name' : 'standard');
    editor.close();
    preview(draft());
  };
  function showLink(card, id, shareUrl, notice = '') {
    published = card;
    publishedId = id;
    $('check').href = shareUrl;
    $('url').value = shareUrl + '?via=link';
    $('qr').hidden = !window.drawQrToCanvas?.($('qr'), shareUrl + '?via=qr');
    $('poster').hidden = $('qr').hidden;
    $('shareMessage').textContent = $('qr').hidden
      ? t('将下方链接发给对方，收到链接的人都能查看。', 'Anyone with the link can open your card.')
      : t(
          '扫码或发送下方链接，收到链接的人都能查看。',
          'Scan or share the link. Anyone with it can open the card.',
        );
    $('native').hidden = !navigator.share;
    status.textContent = notice;
    if (editor.open) editor.close();
    share.showModal();
  }
  function clearPending() {
    try {
      sessionStorage.removeItem(pendingPublish);
    } catch {}
  }
  // An interrupted POST can commit before the browser sees the response.
  // Only look up its receipt on reload. Never re-submit a paid action.
  async function recoverLink(afterLogin = false) {
    if (busy) return;
    try {
      const pending = JSON.parse(sessionStorage.getItem(pendingPublish));
      if (!pending?.key) return;
      if (afterLogin && pending.walletId !== wallet.id) return;
      const res = await fetch('/api/ny/wallet', { headers: { 'X-Publish-Key': pending.key } });
      if (!res.ok) return;
      const data = await res.json();
      const id = data.receipt;
      if (!id || JSON.parse(sessionStorage.getItem(pendingPublish))?.key !== pending.key) return;
      remember(pending, id);
      clearPending();
      wallet.apply(data);
      if (
        afterLogin ||
        (!document.querySelector('dialog[open]') && !document.body.classList.contains('playing'))
      ) {
        if (afterLogin) $('checkout').close();
        showLink(
          pending,
          id,
          location.origin + '/c/' + id,
          t('已找回上次生成的链接，没有重复扣分。', 'Recovered your last link. No extra points were used.'),
        );
        return true;
      }
    } catch {}
  }
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const card = draft();
    const local = JSON.stringify(card);
    lock(true);
    label.textContent = t('生成中…', 'Creating…');
    error.textContent = '';
    try {
      if (card.nameFireworks) {
        const previousWallet = wallet.id;
        const canSpend = wallet.points >= wallet.cost;
        const balance = await wallet.refresh();
        if (balance === null) return wallet.topup(true);
        if (!Number.isInteger(balance)) throw new Error('balance');
        if (previousWallet !== wallet.id) {
          $('notice').textContent = t(
            '积分账户已更新，请确认后再生成。',
            'Your points account changed. Check it before creating a link.',
          );
          return;
        }
        if (request?.sent && request.local === local) {
          editor.close();
          share.showModal();
          return;
        }
        if (balance < wallet.cost && request?.local !== local) return wallet.topup(true);
        // Don't spend if a different tab just paid and this button still said “Top up”.
        if (!canSpend && balance >= wallet.cost && request?.local !== local) return;
        card.walletId = wallet.id;
      }
      card.ph = [];
      for (const p of photos) {
        if (!p.remote) p.remote = (await post('upload', p.blob, p.blob.type)).url;
        if (!p.remote) throw new Error('upload');
        card.ph.push({ url: p.remote });
      }
      if (card.nameFireworks) {
        const fingerprint = JSON.stringify(card);
        if (fingerprint !== request?.fingerprint) {
          if (wallet.points < wallet.cost) return wallet.topup(true);
          request = { fingerprint, key: crypto.randomUUID(), local };
        }
        card.requestId = request.key;
        card.expectedPoints = wallet.cost;
        try {
          sessionStorage.setItem(
            pendingPublish,
            JSON.stringify({ walletId: card.walletId, key: request.key, t: card.t, f: card.f }),
          );
        } catch {}
      }
      const { id, shareUrl, points } = await post('cards', JSON.stringify(card));
      if (!id || !shareUrl) throw new Error('link');
      if (card.nameFireworks) {
        request.sent = true;
        wallet.set(points);
      } else request = null;
      remember(card, id);
      if (card.nameFireworks) clearPending();
      showLink(card, id, shareUrl, card.nameFireworks ? wallet.receipt : '');
    } catch (err) {
      if ((err.status === 401 || err.status === 403) && card.requestId) {
        await wallet.refresh(true);
        if (!wallet.id) return wallet.topup(true);
        error.textContent = t(
          '积分账户已变更，本次未扣分。请核对邮箱。',
          'Your points account changed. Check the email. No points were spent.',
        );
        return;
      }
      if (err.status === 402 && card.nameFireworks) {
        clearPending();
        request = null;
        await wallet.refresh();
        return wallet.topup(true);
      }
      if (err.status === 409 && card.requestId) {
        clearPending();
        request = null;
        error.textContent = t(
          '所需积分已变动，本次未扣分。请保存文案并刷新页面。',
          'The points cost changed. No points were spent. Save your text and refresh.',
        );
        editor.scrollTop = editor.scrollHeight;
        return;
      }
      error.textContent = card.requestId
        ? t(
            '未收到生成结果。请保持内容不变并重试，不会重复扣分。',
            'No response yet. Retry without editing to avoid spending twice.',
          )
        : t(
            '没有生成链接。内容还在，请检查网络后重试。',
            'Link not created. Your work is here. Check your connection and try again.',
          );
      editor.scrollTop = editor.scrollHeight;
    } finally {
      lock(false);
    }
  };
  $('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('url').value);
      track('share', publishedId, 'link');
      status.textContent = t('链接已复制', 'Link copied');
    } catch {
      $('url').focus();
      $('url').select();
      status.textContent = t('请选择并复制上方链接。', 'Select and copy the link above.');
    }
  };
  $('native').onclick = async () => {
    try {
      await navigator.share({
        title: t('新年快乐 · 悦笺', 'Happy New Year · Yayble'),
        url: $('check').href + '?via=native',
      });
      track('share', publishedId, 'native');
    } catch (err) {
      if (err.name !== 'AbortError')
        status.textContent = t('请改用复制链接。', 'Try copying the link instead.');
    }
  };
  $('poster').onclick = async () => {
    try {
      await poster(t, published);
      track('share', publishedId, 'qr');
    } catch {
      status.textContent = t('海报生成失败，请稍后再试。', 'Couldn’t create the poster. Please try again.');
    }
  };
  for (const b of document.querySelectorAll('[data-write]')) b.onclick = () => open();
  window.addEventListener('focus', () => {
    if (editor.open && !$('checkout').open && !busy) wallet.refresh();
  });
  renderCards(loadCards());
  recoverLink();
  function openPoints() {
    history.replaceState(null, '', location.pathname + location.search);
    if (!$('checkout').open) wallet.topup();
  }
  window.addEventListener('hashchange', () => {
    if (location.hash === '#points') openPoints();
  });
  const resuming = wallet.resume();
  if (!resuming && location.hash === '#points') {
    openPoints();
  } else if (!resuming && (location.hash === '#reply' || location.hash === '#write')) {
    if (location.hash === '#reply') {
      try {
        const reply = JSON.parse(sessionStorage.getItem('yayble-reply'));
        sessionStorage.removeItem('yayble-reply');
        ref = reply?.ref;
        fields.to.value = reply?.t || '';
        fields.from.value = reply?.f || '';
      } catch {}
    }
    history.replaceState(null, '', location.pathname + location.search);
    open();
  }
  return {
    open,
    submit: () => form.requestSubmit(),
    selectNameEffect() {
      $('named').checked = true;
      update();
    },
  };
}

export function track(kind, id, source) {
  fetch('/api/ny/event', {
    method: 'POST',
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind, id, source }),
  }).catch(() => {});
}
