const $ = (id) => document.getElementById(id);
const historyKey = 'winter-letter-my-cards';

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
    if (!res.ok) throw new Error('publish');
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
            await navigator.clipboard.writeText(a.href);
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
      { id, to: card.t, from: card.f, at: Date.now() },
      ...loadCards().filter((item) => item.id !== id),
    ].slice(0, 8);
    try {
      localStorage.setItem(historyKey, JSON.stringify(cards));
    } catch {}
    renderCards(cards);
  }
  function open() {
    editor.showModal();
    editor.scrollTop = 0;
    fields.to.focus({ preventScroll: true });
  }
  function update() {
    $('count').textContent = fields.wish.value.length + '/80';
    fields.wish.setCustomValidity(fields.wish.value.trim() ? '' : t('请写一句祝福。', 'Please write a wish.'));
  }
  function draft() {
    return {
      occasion: 'ny2027',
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
    if (!on) label.textContent = readyLabel;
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
  fields.wish.oninput = update;
  update();
  editor.addEventListener('cancel', (e) => {
    if (busy) e.preventDefault();
  });
  $('preview').onclick = () => {
    if (!form.reportValidity()) return;
    editor.close();
    preview(draft());
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const card = draft();
    lock(true);
    label.textContent = t('生成中…', 'Creating…');
    error.textContent = '';
    try {
      card.ph = [];
      for (const p of photos) {
        if (!p.remote) p.remote = (await post('upload', p.blob, p.blob.type)).url;
        if (!p.remote) throw new Error('upload');
        card.ph.push({ url: p.remote });
      }
      const { id, shareUrl } = await post('cards', JSON.stringify(card));
      if (!id || !shareUrl) throw new Error('link');
      published = card;
      remember(card, id);
      $('url').value = $('check').href = shareUrl;
      $('qr').hidden = !window.drawQrToCanvas?.($('qr'), shareUrl);
      $('poster').hidden = $('qr').hidden;
      $('shareMessage').textContent = $('qr').hidden
        ? t('将下方链接发给对方，收到链接的人都能查看。', 'Anyone with the link can open your card.')
        : t(
            '扫码或发送下方链接，收到链接的人都能查看。',
            'Scan or share the link. Anyone with it can open the card.',
          );
      $('native').hidden = !navigator.share;
      status.textContent = '';
      editor.close();
      share.showModal();
    } catch {
      error.textContent = t(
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
      status.textContent = t('链接已复制', 'Link copied');
    } catch {
      $('url').focus();
      $('url').select();
      status.textContent = t('请选择并复制上方链接。', 'Select and copy the link above.');
    }
  };
  $('native').onclick = async () => {
    try {
      await navigator.share({ title: t('新年快乐 · 悦笺', 'Happy New Year · Yayble'), url: $('url').value });
    } catch (err) {
      if (err.name !== 'AbortError')
        status.textContent = t('请改用复制链接。', 'Try copying the link instead.');
    }
  };
  $('poster').onclick = async () => {
    try {
      await poster(t, published);
    } catch {
      status.textContent = t('海报生成失败，请稍后再试。', 'Couldn’t create the poster. Please try again.');
    }
  };
  for (const b of document.querySelectorAll('[data-write]')) b.onclick = open;
  renderCards(loadCards());
  if (location.hash === '#reply' || location.hash === '#write') {
    if (location.hash === '#reply') {
      try {
        const reply = JSON.parse(sessionStorage.getItem('yayble-reply'));
        sessionStorage.removeItem('yayble-reply');
        fields.to.value = reply?.t || '';
        fields.from.value = reply?.f || '';
      } catch {}
    }
    history.replaceState(null, '', location.pathname + location.search);
    open();
  }
  return { open };
}
