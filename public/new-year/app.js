import { createNight, smooth, clamp } from './night.js';
import { setupStudio, track } from './studio.js';
import { createSound } from './sound.js';

// Some early offline Christmas links only carried a fragment. The server
// cannot see it, so hand it to the original decoder without sending its data.
if (!document.getElementById('giftData')) {
  if (/^#gift=[\w-]+$/.test(location.hash)) {
    location.replace(location.pathname + '?view=recipient' + location.hash);
  } else if (['#homeFeedback', '#features'].includes(location.hash)) {
    location.replace(location.pathname + '?theme=christmas' + location.hash);
  }
}

const $ = (id) => document.getElementById(id);
const t = (cn, en) => (document.documentElement.lang === 'en' ? en : cn);
const hero = $('hero'),
  cover = $('cover'),
  show = $('show');
const display = cover.parentElement;
const book = cover.querySelector('.book'),
  leaf = cover.querySelector('.leaf');
const face = leaf.querySelector('.face'),
  reverse = leaf.querySelector('.reverse');
const glints = [...leaf.querySelectorAll('i')],
  shine = leaf.querySelector('.shine');
const clock = $('clock'),
  number = clock.firstElementChild;
const message = $('message'),
  year = message.querySelector('.year');
const dedication = [$('salute'), $('wish'), $('signature')];
const finale = $('finale'),
  actions = finale.querySelector('.actions');
const intro = document.querySelectorAll('.intro,.dedication,#unseal,.scroll');
const night = createNight($('sky'), $('dust'), year);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const received = $('giftData') ? JSON.parse($('giftData').textContent) : null;
const demo = {
  nameFireworks: true,
  t: t('小雨', 'Sophie'),
  f: t('阿远', 'Alex'),
  h: t('新年快乐！\n愿你岁岁欢愉，常安常乐。', 'Happy New Year! Here’s to more time together.'),
};
let active,
  studio,
  fromEditor = false,
  replaying = false,
  skipped = false,
  returnFocus;
let width,
  height,
  center,
  target,
  mobile,
  time = 0,
  age = -1,
  last = 0,
  next = 0,
  cue = 0;
let frameId = 0,
  paused = motion.matches,
  visible = true;
let px = 0,
  py = 0,
  tiltX = 0,
  tiltY = 0,
  pageX = 0;
const perspective = parseFloat(getComputedStyle(display).perspective);
const sound = createSound($('score'), $('music'));

function sizeMessage() {
  // Fit even a full-length wish and two names above the controls on short screens.
  if (active === demo) $('wish').style.whiteSpace = mobile ? 'pre-line' : 'normal';
  const stillName = !!(paused && skipped && active.nameFireworks);
  if (active.nameFireworks) $('salute').textContent = stillName ? '2027' : t('致 ', 'For ') + active.t;
  year.setAttribute('aria-label', stillName ? active.t : '2027');
  year.style.fontSize = '';
  for (const el of dedication) el.style.fontSize = '';
  const limit = height * (width <= 760 && show.classList.contains('attached') ? 0.49 : 0.54);
  const base = parseFloat(getComputedStyle(year).fontSize);
  if (message.offsetHeight > limit) {
    year.style.fontSize = base * 0.72 + 'px';
    const sizes = dedication.map((el) => parseFloat(getComputedStyle(el).fontSize));
    for (let i = 1; i <= 12 && message.offsetHeight > limit; i++) {
      dedication.forEach((el, j) => (el.style.fontSize = Math.max(14, sizes[j] * (1 - i * 0.055)) + 'px'));
    }
  }
  const box = year.getBoundingClientRect();
  const range = document.createRange();
  const lineWidth = Math.max(
    ...dedication.map((el) => {
      range.selectNodeContents(el);
      return range.getBoundingClientRect().width;
    }),
  );
  const bottom = message.getBoundingClientRect().bottom;
  target = {
    stillName,
    cy: box.top + box.height * 0.5,
    font: parseFloat(getComputedStyle(year).fontSize),
    textY: (box.bottom + bottom) * 0.5,
    textH: bottom - box.bottom,
    textW: lineWidth,
  };
  if (stillName) {
    // Recompose a motion-free card on rotation. Keep the two bursts in the
    // space between the top bar and the actual first line, even on short phones.
    const top = height < 620 ? 52 : 64;
    const clearance = Math.max(0, box.top - top);
    const radius = mobile ? Math.max(0.08, Math.min(0.18, (clearance * 0.54) / width)) : 0.17;
    const y = mobile ? Math.min(0.19, (top + clearance * 0.45) / height) : 0.32;
    night.reset();
    night.launch(age - 0.89, 0.18, y, radius, 0, 0);
    night.launch(age - 0.65, 0.82, y + 0.012, radius, 2, 0);
  }
}
function resize() {
  width = hero.clientWidth;
  height = hero.clientHeight;
  mobile = matchMedia('(max-width:760px) and (orientation:portrait), (max-aspect-ratio:4/5)').matches;
  const box = cover.getBoundingClientRect();
  center = {
    x: box.left + box.width / 2,
    y: box.top + box.height / 2 - hero.getBoundingClientRect().top,
    r: box.width,
    mobile,
  };
  night.resize(width, height, center);
  if (active) sizeMessage();
  paint();
}
hero.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || active) return;
  px = clamp(0.5 + (e.clientX - center.x) / (2 * center.r)) - 0.5;
  py = clamp(0.5 + (e.clientY - center.y) / (2 * center.r)) - 0.5;
});
hero.addEventListener('pointerleave', () => {
  px = py = 0;
});

function coverPose() {
  if (age > 1.4 && cover.style.visibility === 'hidden') return;
  cover.style.visibility = age > 1.4 ? 'hidden' : '';
  const move = replaying ? 1 : smooth(age / 0.59),
    fold = smooth((age - 0.31) / 0.75);
  // In portrait, make room for both leaves, then follow the star from
  // the right-hand page into the centre of the countdown.
  const spread = mobile ? smooth((age - 0.46) / 0.38) : 0;
  pageX = Math.min(width * 0.205, center.r * 0.48) * spread * (1 - smooth((age - 0.94) / 0.37));
  const zoom = mobile
    ? 1 - spread * (1 - Math.min(1, (width * 0.408) / center.r))
    : 1 + 0.48 * smooth((age - 0.67) / 0.7);
  const fade = 1 - smooth((age - (mobile ? 0.92 : 0.78)) / (mobile ? 0.37 : 0.46));
  for (const el of intro) el.style.opacity = replaying ? 0 : 1 - smooth(age / 0.39);
  hero.style.setProperty('--veil', 1 - 0.85 * smooth(age / 0.76));
  const x = (width * 0.5 - center.x) * move + pageX;
  const y = (height * 0.5 - center.y) * move + Math.sin(time * 0.95) * 6 * (1 - move);
  const turn = (6 + Math.sin(time * 0.79) * 1.2 + tiltX * 3) * (1 - move);
  const side = (-9 + Math.cos(time * 0.73) * 3 + tiltX * 15) * (1 - move);
  const pitch = (3 + Math.sin(time * 0.63) * 1.8 - tiltY * 12) * (1 - move);
  book.style.transform = `translate3d(${x}px,${y}px,0) rotateZ(${turn}deg) rotateY(${side}deg) rotateX(${pitch}deg) scale(${zoom})`;
  leaf.style.transform = `rotateY(${-fold * 163}deg)`;
  // Nested 3D elements can leak their mirrored front image in Firefox.
  // Switch at the edge-on angle, accounting for the off-centre viewpoint.
  const back = (fold * 163 * Math.PI) / 180 > Math.atan2(perspective, (center.r * zoom) / 2 - x);
  if (face.hidden !== back) {
    face.hidden = back;
    reverse.hidden = !back;
  }
  display.style.opacity = fade * (replaying ? smooth(age / 0.24) : 1);
  const sheen = (time / 7 + 0.26) % 1;
  shine.style.backgroundPosition = 144 - 220 * smooth(sheen) - tiltX * 46 + '% 50%';
  glints.forEach((el, i) => {
    const glow = Math.max(0, Math.sin(time * 2.1 + i * 2.5)) ** 10;
    el.style.opacity = glow;
    el.style.transform = `rotate(${i * 13 + glow * 12}deg) scale(${0.5 + 0.62 * glow})`;
  });
}

// The count lasts exactly three seconds. Overlapping shells usher in the
// year, then leave room in the centre for the personal dedication.
const sequence = [
  [4.3, 0.28, 0.32, 0.29, 0, 0],
  [4.42, 0.74, 0.27, 0.31, 0, 0],
  [4.84, 0.11, 0.51, 0.16, 2, 1],
  [4.99, 0.91, 0.46, 0.18, 3, 1],
  [5.35, 0.47, 0.18, 0.14, 1, 1],
  [5.8, 0.82, 0.29, 0.19, 4, 1],
  [6.13, 0.17, 0.31, 0.21, 5, 1],
  [7.05, 0.25, 0.42, 0.21, 0, 0],
  [7.22, 0.78, 0.4, 0.23, 0, 0],
  [8.38, 0.12, 0.22, 0.13, 2, 1],
  [8.55, 0.89, 0.21, 0.16, 1, 1],
];
const nameSequence = [
  ...sequence.slice(0, 7),
  [7.3, 0.155, 0.27, 0.195, 2, 0, 0.18, 0.21],
  [7.58, 0.85, 0.24, 0.212, 0, 0, 0.82, 0.255],
  [8.32, 0.29, 0.18, 0.132, 1, 1, 0.424, 0.119],
  [8.62, 0.74, 0.16, 0.146, 2, 1, 0.629, 0.149],
  [9.52, 0.14, 0.42, 0.197, 0, 0, 0.18, 0.24],
  [9.63, 0.86, 0.39, 0.203, 0, 0, 0.82, 0.2],
  [10.72, 0.22, 0.22, 0.18, 3, 1],
  [10.91, 0.78, 0.2, 0.152, 2, 1],
];
function scoreShow() {
  const score = active.nameFireworks ? nameSequence : sequence;
  while (cue < score.length && score[cue][0] <= age + 0.87) {
    const [at, x, y, r, color, style, portraitX, portraitY] = score[cue++];
    if (age - at >= 2.8) continue;
    if (mobile && portraitX !== undefined) {
      night.launch(at, portraitX, portraitY, r * (style ? 0.79 : 0.99), color, style);
    } else if (mobile && at >= 5.8) {
      const safeY = Math.max(0.15, (target.cy - target.font * 0.48) / height - 0.09);
      night.launch(
        at,
        Math.max(0.18, Math.min(0.82, x)),
        Math.min(at < 7 ? 0.195 : 0.224, safeY),
        r * 0.92,
        color,
        style,
      );
    } else night.launch(at, x, mobile ? y * 0.8 : y, mobile ? r * 1.18 : r, color, style);
  }
  if (age >= next) {
    const i = cue++;
    const x = (mobile ? 0.19 : 0.12) + Math.random() * 0.16;
    night.launch(
      age + 0.86,
      i % 2 === 0 ? x : 1 - x,
      0.14 + Math.random() * (mobile ? 0.09 : 0.34),
      0.13 + Math.random() * (mobile ? 0.065 : 0.12),
      [0, 3, 1, 2, 0, 5, 4][i % 7],
      i % 3 === 0 ? 0 : 1,
    );
    next = age + 1.23 + Math.random() * 1.3;
  }
}
function paint() {
  coverPose();
  if (active) {
    scoreShow();
    sound.tick(age);
    const count = age - 1.3;
    const phase = clamp(count % 1);
    const digit = 3 - Math.floor(count);
    const countText = count >= 0 && digit > 0 ? String(digit) : '';
    if (number.textContent !== countText) number.textContent = countText;
    number.style.opacity = smooth(phase * 10) * smooth((1 - phase) * 6.5);
    number.style.transform = 'scale(' + (1.065 - 0.13 * smooth(phase)) + ')';
    const reveal = active.nameFireworks ? age - 4.4 : age;
    year.style.opacity = target.stillName
      ? 0
      : active.nameFireworks
        ? smooth((age - 5.55) / 0.68) * (1 - smooth((age - 6.3) / 0.51)) + smooth((reveal - 5.87) / 0.81)
        : smooth((age - 5.55) / 0.96);
    for (const [i, el] of dedication.entries()) {
      const p = smooth((reveal - 6.26 - i * 0.37) / 1.08);
      el.style.opacity = p;
      el.style.transform = 'translateY(' + (1 - p) * 15 + 'px)';
    }
    // Let the dedication hold before the controls invite a reply.
    const ready = skipped || reveal >= 9.42;
    const skip = $('skip');
    skip.hidden = paused ? ready : age < 1.12 || age >= 4.28;
    skip.style.opacity = paused ? 1 : smooth((age - 1.12) / 0.32) * smooth((4.28 - age) / 0.3);
    finale.hidden = !skipped && reveal < 8.86;
    $('launch').style.opacity = skipped ? 1 : smooth((reveal - 8.86) / 0.62);
    actions.style.opacity = skipped || (paused && ready) ? 1 : smooth((reveal - 9.42) / 0.64);
    actions.inert = !ready;
  }
  night.draw(time, age, target, replaying, pageX);
}
function animate(stamp) {
  frameId = 0;
  if (document.hidden || !visible || paused || document.querySelector('dialog[open]')) return;
  const dt = last ? Math.min((stamp - last) / 1000, 0.125) : 0;
  last = stamp;
  time += dt;
  if (active) age += dt;
  tiltX += (px - tiltX) * (1 - Math.exp(-dt * 5));
  tiltY += (py - tiltY) * (1 - Math.exp(-dt * 5));
  paint();
  frameId = requestAnimationFrame(animate);
}
function wake() {
  if (!frameId) {
    last = 0;
    frameId = requestAnimationFrame(animate);
  }
}
function pause(value) {
  paused = value;
  if (active?.nameFireworks && skipped) sizeMessage();
  $('motion').setAttribute('aria-pressed', String(paused));
  if (!paused) wake();
  else if (active) paint();
}
$('motion').onclick = () => pause(!paused);
motion.addEventListener('change', (e) => {
  pause(e.matches);
  if (active && paused) finish();
});
document.addEventListener('visibilitychange', () => {
  last = 0;
  wake();
});
new IntersectionObserver((entries) => {
  visible = entries[0].isIntersecting;
  if (visible) wake();
}).observe(hero);
new ResizeObserver(resize).observe(hero);
window.addEventListener('resize', resize);
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog || dialog.querySelector('.close').disabled) return;
    const b = dialog.getBoundingClientRect();
    if (e.clientX < b.left || e.clientY < b.top || e.clientX > b.right || e.clientY > b.bottom)
      dialog.close();
  });
  dialog.addEventListener('close', wake);
}
function finish() {
  sound.stopEffects();
  age = active.nameFireworks ? 13.02 : 8.62;
  skipped = true;
  cue = 0;
  next = active.nameFireworks ? 13.46 : 9.1;
  night.reset();
  if (active.nameFireworks) sizeMessage();
  paint();
}
function start(data, editor = false) {
  replaying = !!active;
  skipped = false;
  if (!active) returnFocus = document.activeElement;
  active = data;
  fromEditor = editor;
  px = py = 0;
  age = cue = 0;
  next = active.nameFireworks ? 11.44 : 9.1;
  night.setName(data.nameFireworks ? data.t : '');
  night.reset();
  window.scrollTo({ top: 0, behavior: 'instant' });
  document.body.classList.remove('scrolled');
  document.body.classList.add('playing');
  $('exit').hidden = show.hidden = false;
  if (!received) document.querySelector('.brand').inert = true;
  document.querySelector('.spread').inert = true;
  if (!received) document.querySelector('.scroll').inert = true;
  const name = data.t || t('亲爱的你', 'you');
  const sender = data.f || t('一位朋友', 'a friend');
  $('salute').textContent = t('致 ', 'For ') + name;
  $('wish').textContent = data.h?.trim() || t('新年快乐！', 'Happy New Year!');
  $('wish').style.whiteSpace = data.h?.split('\n').length > 3 ? 'normal' : 'pre-line';
  $('signature').textContent = t('—— ', 'From ') + sender;
  show.classList.toggle('attached', !!(data.lt || data.ph?.length));
  $('read').hidden = !data.lt && !data.ph?.length;
  if (!replaying) {
    $('read').classList.toggle('primary', !$('read').hidden && (received || !data.nameFireworks));
    $('reply').classList.toggle('primary', $('read').hidden);
  }
  $('read').querySelector('span').textContent = data.lt ? t('读信', 'Read letter') : t('看照片', 'Photos');
  $('reply').querySelector('span').textContent = received
    ? t('回赠贺卡', 'Send one back')
    : editor
      ? t('继续编辑', 'Edit card')
      : t('试试姓名烟花', 'Try a name');
  $('exit').focus({ preventScroll: true });
  if (!received) {
    // Only a sender previewing their own draft can initiate a paid action.
    $('unlock').hidden = !editor || !data.nameFireworks;
    if (!$('unlock').hidden) $('reply').classList.remove('primary');
  }
  sound.start(data.nameFireworks);
  resize();
  if (paused) finish();
  else wake();
}
function leave(edit = false) {
  active = null;
  replaying = false;
  age = -1;
  night.reset();
  show.querySelectorAll('.ripple').forEach((el) => el.remove());
  document.body.classList.remove('playing');
  $('exit').hidden = show.hidden = true;
  document.querySelector('.brand').inert = false;
  document.querySelector('.spread').inert = false;
  if (!received) document.querySelector('.scroll').inert = false;
  sound.stop();
  resize();
  if (edit || fromEditor) studio?.open();
  else returnFocus?.focus({ preventScroll: true });
}
function fire(x, y) {
  const tint = Math.floor(Math.random() * 6);
  if (!paused && !motion.matches) {
    const ring = document.createElement('span');
    ring.className = 'ripple';
    ring.style.left = x * 100 + '%';
    ring.style.top = y * 100 + '%';
    show.append(ring);
    ring.addEventListener('animationend', () => ring.remove(), { once: true });
  }
  if (paused) night.reset();
  else sound.manual(age, x);
  night.launch(
    age + (paused ? -0.76 : 0.86),
    x,
    Math.min(0.73, y),
    0.18 + Math.random() * 0.15,
    tint,
    tint < 2 ? 0 : 1,
  );
  if (paused) paint();
}
show.onclick = (e) => {
  if (age > 4.25 && !e.target.closest('button')) fire(e.clientX / width, e.clientY / height);
};
$('launch').onclick = () => fire(0.13 + Math.random() * 0.74, 0.12 + Math.random() * 0.38);
$('skip').onclick = () => {
  if (!active.nameFireworks || paused) return finish();
  age = 4.26;
  paint();
};
$('replay').onclick = () => {
  if (paused) pause(false);
  start(active, fromEditor);
};
$('exit').onclick = () => leave();
const cardId = location.pathname.split('/')[2];
function sendAnother(source) {
  track('start', cardId, source);
  const data = { t: source === 'reply' ? received.f : '', f: received.t, ref: { source, parent: cardId } };
  try {
    sessionStorage.setItem('yayble-reply', JSON.stringify(data));
  } catch {}
  location.assign(t('/zh#reply', '/#reply'));
}
$('reply').onclick = () => {
  if (received) return sendAnother('reply');
  if (active === demo) studio.selectNameEffect();
  leave(true);
};
if (received) $('forward').onclick = () => sendAnother('forward');
else
  $('unlock').onclick = () => {
    leave(true);
    studio.submit();
  };
$('read').onclick = () => {
  $('dear').textContent = t('致 ', 'For ') + (active.t || t('亲爱的你', 'you'));
  $('bodyText').textContent = active.lt || '';
  $('signed').textContent = $('signature').textContent;
  $('album').replaceChildren(
    ...(active.ph || []).map(({ url }, i) => {
      const img = new Image();
      img.src = url;
      img.alt = t('相片 ', 'Photo ') + (i + 1);
      return img;
    }),
  );
  $('letter').showModal();
  $('letter').querySelector('.paper').scrollTop = 0;
  $('read').classList.remove('primary');
  if (received || !active.nameFireworks) $('reply').classList.add('primary');
};
cover.onclick = () => {
  if (received) {
    const via = new URLSearchParams(location.search).get('via');
    track('open', cardId, ['link', 'qr', 'native'].includes(via) ? via : 'direct');
  } else track('preview', '', 'demo');
  start(received || demo);
};
if (received) $('unseal').onclick = cover.onclick;
else {
  $('demo').onclick = cover.onclick;
  studio = setupStudio(t, (data) => start(data, true));
  const menu = $('menu');
  menu.onclick = (e) => {
    const expanded = menu.getAttribute('aria-expanded') === 'false';
    menu.setAttribute('aria-expanded', String(expanded));
    if (expanded && e.detail === 0) $('nav').querySelector('a').focus();
  };
  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target)) menu.setAttribute('aria-expanded', 'false');
  });
  window.addEventListener('scroll', () => document.body.classList.toggle('scrolled', scrollY > 30), {
    passive: true,
  });
}
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return;
  if (active) leave();
  else if ($('menu')?.getAttribute('aria-expanded') === 'true') {
    $('menu').setAttribute('aria-expanded', 'false');
    $('menu').focus();
  }
});
resize();
pause(motion.matches);
