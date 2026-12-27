import { makeSignature, drawSignature } from './signature.js';

// Positions are evaluated from age, not frame count. A hidden tab, a paused
// card and a slow screen all follow the same arcs, with no stale trail buffer.
const TAU = 2 * Math.PI;
export const clamp = (x) => Math.max(0, Math.min(x, 1));
export function smooth(x) {
  x = clamp(x);
  return x * x * (3 - 2 * x);
}
function randomStream(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

const colors = ['#ffb643', '#ffe1a0', '#ff687d', '#64cbff', '#da92ff', '#70ffdb'];
const light = colors.map((hex) => {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 80;
  const g = tile.getContext('2d');
  const glow = g.createRadialGradient(40, 40, 0, 40, 40, 40);
  glow.addColorStop(0, '#fffceb');
  glow.addColorStop(0.05, hex);
  glow.addColorStop(0.16, hex + '72');
  glow.addColorStop(0.42, hex + '21');
  glow.addColorStop(1, hex + '00');
  g.fillStyle = glow;
  g.fillRect(0, 0, 80, 80);
  return tile;
});
function glow(g, x, y, r, color, opacity) {
  if (opacity < 0.008) return;
  g.globalAlpha = Math.min(opacity, 1);
  g.drawImage(light[color], x - r, y - r, r * 2, r * 2);
}
function star(g, x, y, r, alpha, color = 1) {
  glow(g, x, y, r * 1.7, color, alpha);
  g.fillStyle = '#fff2d2';
  g.globalAlpha = alpha;
  g.beginPath();
  g.moveTo(x - r, y);
  g.quadraticCurveTo(x, y, x, y - r * 1.45);
  g.quadraticCurveTo(x, y, x + r, y);
  g.quadraticCurveTo(x, y, x, y + r * 1.45);
  g.quadraticCurveTo(x, y, x - r, y);
  g.fill();
}
function particles(n, seed) {
  const random = randomStream(seed);
  return Array.from({ length: n }, () => ({
    x: random(),
    y: random(),
    z: random(),
    phase: TAU * random(),
    scale: 0.5 + random() * 0.8,
  }));
}

// Project each shell's spherical distribution. A random roll and radial
// scatter break up the regularity of the spiral at the edge of the sphere.
function makeShell(x, y, size, tint, at, seed, style, small) {
  const rand = randomStream(seed);
  const rays = [];
  const willow = style === 0;
  const count = Math.floor((willow ? 145 : 154) * (small ? 0.67 : 1));
  const roll = rand() * TAU;
  for (let i = 0; i < count; i++) {
    const depth = 1 - ((i + 0.5) * 2) / count;
    const a = i * 2.399963 + roll + (rand() - 0.5) * 0.08;
    const core = i % 5 === 0;
    const speed = core ? 0.38 + rand() * 0.18 : (willow ? 0.77 : 0.92) + rand() * 0.2;
    const radius = (speed * Math.sqrt(1 - depth * depth)) / (1 - depth * 0.18);
    rays.push({
      x: Math.cos(a) * radius,
      y: Math.sin(a) * radius,
      life: (willow ? 2.4 : 1.35) * (0.64 + rand() * 0.55) * (core ? 0.7 : 1),
      hue: core ? 1 : tint,
      power: (0.55 + rand() * 0.45) * (1 + depth * 0.14),
      phase: rand() * TAU,
      tail: willow || i % 3 === 0,
    });
  }
  return { x, y, size, at, tint, willow, rays, drift: (rand() - 0.5) * 0.24, offset: (rand() - 0.5) * 0.22 };
}

// Rasterize the brightest sparks in one additive pass. Each small, soft
// footprint covers several pixels and falls off with distance. Fractional
// positions keep the falling embers from jumping from pixel to pixel.
const tones = colors.map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));
// Compute the radial falloff once. During a volley there can be thousands
// of overlapping embers, many of which only touch a pixel at their fringe.
const falloff = Float32Array.from({ length: 3600 }, (_, i) => {
  const d = i / 256;
  return 1.45 / (1 + d + d * d * 0.23) - 0.02;
});
function sparkBuffer() {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  let frame, data, w, h, scale, top, bottom;
  function resize(width, height, ratio) {
    scale = ratio;
    canvas.width = w = Math.round(width * scale);
    canvas.height = h = Math.round(height * scale);
    frame = ctx.createImageData(w, h);
    data = frame.data;
    top = h;
    bottom = -1;
  }
  function point(x, y, size, color, alpha) {
    if (alpha < 0.024) return;
    const u = x * scale - 0.5,
      v = y * scale - 0.5;
    const r = Math.max(0.75, size * scale);
    const extent = r * 1.85;
    const minX = Math.max(0, Math.ceil(u - extent));
    const maxX = Math.min(w - 1, Math.floor(u + extent));
    const minY = Math.max(0, Math.ceil(v - extent));
    const maxY = Math.min(h - 1, Math.floor(v + extent));
    if (minX > maxX || minY > maxY) return;
    top = Math.min(top, minY);
    bottom = Math.max(bottom, maxY);
    const tone = tones[color],
      inv = 1024 / (r * r);
    for (let j = minY; j <= maxY; j++) {
      const yy = (v - j) * (v - j);
      let k = (j * w + minX) * 4;
      for (let i = minX; i <= maxX; i++, k += 4) {
        const d = ((u - i) * (u - i) + yy) * inv;
        if (d >= falloff.length) continue;
        const light = alpha * falloff[d | 0];
        if (light < 0.002) continue;
        const prev = data[k + 3];
        if (prev === 0) {
          data[k] = tone[0];
          data[k + 1] = tone[1];
          data[k + 2] = tone[2];
        } else {
          const hot = prev * light * 0.34;
          data[k] = Math.max(data[k], tone[0]) + hot;
          data[k + 1] = Math.max(data[k + 1], tone[1]) + hot;
          data[k + 2] = Math.max(data[k + 2], tone[2]) + hot;
        }
        data[k + 3] = prev + light * 255;
      }
    }
  }
  function paint(g) {
    if (bottom < top) return;
    const rows = bottom - top + 1;
    ctx.putImageData(frame, 0, 0, 0, top, w, rows);
    g.save();
    g.resetTransform();
    g.globalAlpha = 1;
    g.drawImage(canvas, 0, top, w, rows, 0, top, w, rows);
    g.restore();
    data.fill(0, top * w * 4, (bottom + 1) * w * 4);
    top = h;
    bottom = -1;
  }
  return { resize, point, paint };
}

function ascend(g, buffer, shell, age, w, h, horizon, scale) {
  const endX = w * shell.x,
    endY = h * shell.y;
  const startX = w * (shell.x + shell.offset);
  const p = 1 + age / 0.86;
  g.strokeStyle = '#ffbb62';
  g.lineWidth = scale * 1.1;
  g.beginPath();
  for (let i = 0; i < 80; i++) {
    const q = p - 0.004 * i;
    if (q < 0) break;
    const x = endX + (startX - endX) * (1 - q);
    const y = endY + (horizon - endY) * (1 - q) * (1 - 0.54 * q);
    const heat = (1 - i / 80) ** 2;
    if (i === 0) glow(g, x, y, 19 * scale, 1, 1);
    if (i < 14) g.lineTo(x, y);
    buffer.point(x + Math.sin(i * 17) * i * 0.055, y, scale * (1 + heat), i < 8 ? 1 : 0, heat);
  }
  g.globalAlpha = 0.7;
  g.stroke();
}

// Shoreline coordinates in the lake illustration, including the foreground
// trees. Match the CSS crop, including its off-centre portrait position.
function lakeSurface(w, h, mobile) {
  const artWidth = mobile ? (h * 1672) / 941 : Math.max(w, h * 1.4);
  const x0 = (w - artWidth) * (mobile ? 0.65 : 0.5);
  const horizon = h * 0.841,
    depth = h - horizon;
  const mask = new Path2D();
  const outline = [
    [0.105, 0],
    [0.113, 0.21],
    [0.126, 0.14],
    [0.15, 0.73],
    [0.176, 0.39],
    [0.199, 0.84],
    [0.228, 1],
    [0.816, 1],
    [0.852, 0.75],
    [0.873, 0.39],
    [0.892, 0.84],
    [0.92, 0.19],
    [0.931, 0.58],
    [0.944, 0],
  ];
  for (const [x, y] of outline) mask.lineTo(x0 + x * artWidth, horizon + depth * y);
  mask.closePath();
  const windows = [0.171, 0.205, 0.308, 0.349, 0.521, 0.61, 0.675, 0.723, 0.74, 0.797, 0.835, 0.885].map(
    (u) => x0 + u * artWidth,
  );
  return { horizon, depth, mask, windows };
}
function reflectedWindows(g, lake, time, w) {
  // Slender ripples catching the existing lights of the village.
  g.save();
  g.clip(lake.mask);
  g.fillStyle = '#ffcd89';
  for (const x of lake.windows) {
    if (x < 0 || x > w) continue;
    for (let i = 0; i < 21; i++) {
      const v = i / 21,
        a = x + i * 1.7 + time * 1.8;
      const s = Math.sin(a);
      g.globalAlpha = (0.09 + 0.08 * s) * (1 - v);
      g.fillRect(
        x + v * Math.sin(2 * a) * 8 - 5,
        lake.horizon + ((i + 0.4 * s) * lake.depth) / 32,
        4 + v * 12,
        0.75,
      );
    }
  }
  g.restore();
}
// Reflected light breaks into narrow crests. Cache their tapered profiles:
// bright near the centre with a little colour bleeding into the dark water.
const crests = colors.map((color) => {
  const tile = document.createElement('canvas');
  tile.width = 64;
  tile.height = 12;
  const g = tile.getContext('2d');
  g.scale(32, 6);
  const alpha = g.createRadialGradient(1, 1, 0, 1, 1, 1);
  alpha.addColorStop(0, color);
  alpha.addColorStop(0.25, color + 'd9');
  alpha.addColorStop(0.56, color + '54');
  alpha.addColorStop(1, color + '00');
  g.fillStyle = alpha;
  g.fillRect(0, 0, 2, 2);
  return tile;
});
// Stable phases keep highlights drifting with each wave instead of flickering.
function waterLight(g, fog, lake, age, x, extent, power, color, low = false) {
  if (power < 0.006) return;
  const { horizon, mask } = lake;
  const depth = lake.depth * (low ? 0.46 : 1);
  const r = Math.max(25, extent * (low ? 0.44 : 0.58));
  fog.save();
  fog.clip(mask);
  fog.translate(x, horizon + depth * 0.39);
  fog.scale(1, (depth * 2) / r);
  glow(fog, 0, 0, r, color, power * 0.31);
  fog.restore();
  g.save();
  g.clip(mask);
  const phase = x * 0.06;
  for (let j = 0; j < (low ? 86 : 212); j++) {
    const v = (j * 0.618034) % 1;
    const wave = Math.sin(j * 34.13 + phase);
    const offset = r * (0.22 + 0.5 * v) * wave ** 3 + v * 11 * Math.cos(v * 75 + age * 2 + phase);
    const pulse = Math.sin(phase + j * 77 + age * 2);
    const a = power * (0.41 + 0.36 * pulse) * (1 - v * 0.94) * (1 - Math.abs(wave) * 0.8);
    if (a < 0.015) continue;
    const width = (7 + v * 38) * (0.59 + 0.38 * Math.sin(phase + age * 2.8 + j));
    const height = 2.4 + v * 2.3 + 0.54 * wave;
    g.globalAlpha = clamp(a);
    g.drawImage(
      crests[color],
      x + offset - width / 2,
      horizon + v * depth + pulse * 0.46 - height / 2,
      width,
      height,
    );
  }
  g.restore();
}

function burst(g, fog, buffer, s, age, w, h, lake, unit, scale) {
  const horizon = lake.horizon;
  if (age < -0.86 || age > 3.1) return;
  if (age < 0) return ascend(g, buffer, s, age, w, h, horizon, scale);
  const x0 = s.x * w,
    y0 = s.y * h;
  const radius = unit * s.size;
  const flash = Math.exp(-age * 9);
  const fall = s.willow ? 0.142 : 0.144;
  const drag = s.willow ? 1.92 : 2.38;
  const reach = 1 - Math.exp(-age * drag);
  const strength = smooth(((s.willow ? 2.4 : 1.52) - age) / (s.willow ? 1.95 : 1.12));
  waterLight(g, fog, lake, age, x0, radius, strength * 0.87 + flash * 0.35, s.tint);
  // A diffused cloud of lit smoke keeps the centre alive as the shell spreads.
  glow(fog, x0, y0, radius * 1.6, s.tint, 0.24 * flash + 0.29 * strength);
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4 + s.offset * 21,
      m = radius * reach;
    const power = (0.072 + 0.028 * Math.cos(a * 4)) * strength * (0.15 + 0.85 * reach);
    glow(
      fog,
      x0 + m * (0.38 * Math.cos(a) + age * 0.13),
      y0 + m * (0.31 * Math.sin(a) + 0.06 * age),
      radius * (0.75 + 0.39 * Math.sin(i * 4) + age * 0.1),
      s.tint,
      power,
    );
  }
  glow(fog, x0, y0, radius * 0.29, 1, flash * 0.64);
  if (flash > 0.07) star(g, x0, y0, radius * 0.057, flash);
  g.lineCap = 'round';
  for (const ray of s.rays) {
    if (age > ray.life + 0.42) continue;
    const intensity = ray.power * smooth((ray.life - age) / 0.62) * (0.36 + 0.64 * smooth(age / 0.12));
    const size = scale * (0.64 + 0.46 * ray.power);
    const shimmer = 0.77 + 0.23 * Math.sin(age * 13 + ray.phase);
    const hue = age < 0.11 ? 1 : ray.hue;
    const steps = ray.tail ? 21 : 5;
    const duration = ray.tail ? (s.willow ? 1.26 : 0.56) : 0.21;
    const step = Math.min(age, duration) / steps;
    const decay = Math.exp(drag * step);
    const headX = x0 + radius * (ray.x * reach + s.drift * age * 0.3);
    const headY = y0 + radius * (ray.y * reach + fall * age * age - 0.09 * age);
    let dragFactor = 1 - reach;
    g.lineWidth = size * (s.willow ? 0.94 : 1.17);
    g.strokeStyle = colors[hue];
    g.beginPath();
    g.moveTo(headX, headY);
    for (let j = 1; j <= steps; j++) {
      const t = age - j * step;
      dragFactor *= decay;
      const x = x0 + radius * (ray.x * (1 - dragFactor) + s.drift * t * 0.3);
      const y = y0 + radius * (ray.y * (1 - dragFactor) + fall * t * t - 0.09 * t);
      const v = j / steps;
      if (y >= horizon) break;
      g.lineTo(x, y);
      if (j === steps || j === 7) {
        g.globalAlpha = intensity * shimmer * (j > 7 ? 0.26 : 0.64);
        g.stroke();
        if (j !== steps) {
          g.beginPath();
          g.moveTo(x, y);
          g.lineWidth = size * 0.64;
        }
      }
      if (ray.tail && j % 2 === 0) {
        const a = ray.phase + j * 41;
        const b = (0.94 - 0.85 * v) * ray.power * smooth((ray.life - age + 0.32) / 0.6);
        buffer.point(
          x + Math.cos(a) * v * 4,
          y + v * (3 + 5 * Math.sin(a)),
          size * (1.82 - v * 0.85),
          s.willow ? 0 : hue,
          b * (0.72 + 0.68 * Math.sin(a + t * 10)),
        );
      }
    }
    if (intensity <= 0 || headY > horizon) continue;
    if (ray.phase < 0.65) glow(g, headX, headY, size * 10, hue, intensity * shimmer);
    buffer.point(headX, headY, size * 2, hue, intensity * shimmer);
    buffer.point(headX, headY, size * 1.45, 1, intensity * shimmer * 0.76);
  }
}

// Gold type and its moving particles share the same glyph mask. Sampling a
// second layout would give different baselines on iOS and desktop browsers.
function stampYear(canvas) {
  const width = 570,
    height = 244,
    density = 2;
  canvas.width = width * density;
  canvas.height = height * density;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  g.scale(density, density);
  g.font = '190px "Times New Roman", serif';
  g.textAlign = 'center';
  const metrics = g.measureText('2027');
  const y = (height + metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
  const gold = g.createLinearGradient(120, 38, 370, 296);
  for (const [p, c] of [
    [0, '#ffedbd'],
    [0.2, '#ffd680'],
    [0.42, '#fff7d5'],
    [0.68, '#eab870'],
    [0.92, '#ffedc1'],
  ])
    gold.addColorStop(p, c);
  g.fillStyle = gold;
  g.fillText('2027', width / 2, y);
  const mask = g.getImageData(0, 0, canvas.width, canvas.height);
  const rand = randomStream(703),
    points = [];
  for (let y = 0; y < canvas.height; y++)
    for (let x = 0; x < canvas.width; x++) {
      const i = (y * canvas.width + x) * 4;
      if (!mask.data[i + 3]) continue;
      const grain = (rand() - 0.5) * 38;
      for (let c = 0; c < 3; c++) mask.data[i + c] += grain;
      if (mask.data[i + 3] > 128 && rand() < 0.027) {
        points.push({
          x: x / density - width / 2,
          y: y / density - height / 2,
          dx: rand() - 0.5,
          dy: rand() - 0.5,
          z: rand(),
        });
      }
    }
  g.putImageData(mask, 0, 0);
  return points;
}

export function createNight(sky, dust, year) {
  const points = stampYear(year);
  const buffer = sparkBuffer();
  const haze = document.createElement('canvas');
  haze.id = 'haze';
  sky.before(haze);
  const fog = haze.getContext('2d');
  const g = sky.getContext('2d'),
    front = dust.getContext('2d');
  const stars = particles(450, 932),
    motes = particles(286, 73),
    sparks = particles(300, 707);
  let w, h, lake, unit, small, scale, ratio, aim;
  let shape, signature;
  let shells = [],
    seed = 1;
  function resize(width, height, geometry) {
    const density = Math.min(devicePixelRatio || 1, 2, Math.sqrt((1920 * 1080) / (width * height)));
    const same = w === width && h === height && aim.mobile === geometry.mobile && ratio === density;
    aim = geometry;
    if (same) return;
    w = width;
    h = height;
    small = w < 740;
    // A separate soft-light pass needs fewer pixels than the precise sparks.
    const softness = Math.min(0.44, 320 / w);
    haze.width = Math.ceil(w * softness);
    haze.height = Math.ceil(h * softness);
    fog.setTransform(softness, 0, 0, softness, 0, 0);
    ratio = density;
    buffer.resize(w, h, ratio);
    for (const c of [sky, dust]) {
      c.width = Math.round(w * ratio);
      c.height = Math.round(h * ratio);
      c.getContext('2d').setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    lake = lakeSurface(w, h, aim.mobile);
    unit = Math.min(w, h);
    scale = Math.max(0.72, Math.min(1.4, unit / 800));
  }
  function skyLight(time, age) {
    for (let i = 0; i < (small ? 155 : stars.length); i++) {
      const p = stars[i];
      const nearText = aim.mobile ? p.y > 0.65 : p.x < 0.46 && p.y > 0.23;
      const opacity =
        (0.68 + 0.32 * Math.sin(time * p.scale * 1.8 + p.phase)) *
        (p.z * 0.65 + 0.28) *
        (nearText ? 0.35 + 0.65 * smooth(age) : 1);
      const x = w * p.x,
        y = h * p.y * 0.76;
      if (i % 23 === 0) star(g, x, y, scale * (2 + p.z * 3.8), opacity, p.z < 0.5 ? 3 : 1);
      else {
        const size = scale * (0.55 + p.scale * p.z * 1.55);
        g.fillStyle = p.z > 0.72 ? '#ffeabc' : '#d4e6ff';
        g.globalAlpha = opacity;
        g.fillRect(x, y, size, size);
      }
    }
  }
  function halo(time, open) {
    const { x, y, r } = aim;
    const f = 1 - smooth(open / 0.6);
    if (!f) return;
    for (let i = 0; i < motes.length; i++) {
      const p = motes[i];
      const a = p.phase + time * (0.05 + 0.12 * p.z);
      const d = (0.67 + p.y * 0.25) * r;
      const xx = x + Math.cos(a) * d * 1.08;
      const yy = y + Math.sin(a) * d * 0.97;
      const shimmer = 0.51 + 0.49 * Math.sin(p.x * TAU + time * p.scale * 2);
      const alpha =
        shimmer *
        f *
        (0.24 + p.z * 0.65) *
        (aim.mobile ? smooth((y + r * 0.79 - yy) * 0.055) * smooth((yy - y + r * 0.8) * 0.055) : 1);
      if (i % 29 === 0) star(front, xx, yy, 4 + p.z * 5, alpha);
      else glow(g, xx, yy, 2 + 6 * p.z, p.y > 0.75 ? 1 : 0, alpha);
    }
    // A curved, tapered trail moves continuously behind and in front of the cover.
    for (let i = 0; i < 2; i++) {
      const head = time * 0.55 + i * Math.PI + 2.76;
      for (let j = 0; j < 170; j++) {
        const v = j / 170,
          a = head - v * 1.56;
        const layer = Math.sin(a) > 0 ? front : g;
        const xx = x + Math.cos(a) * Math.min(r * 0.91, w * 0.435, w - x - 18);
        const yy = y + r * (0.37 * Math.sin(a) - 0.29 * Math.cos(a) + 0.12);
        const p = motes[j];
        const opacity = (1 - v) ** 1.7 * f;
        if (j === 0) star(layer, xx, yy, 11 * scale, opacity);
        glow(layer, xx, yy, 4 * scale, 0, opacity * 0.57);
        glow(layer, xx + (p.x - 0.5) * v * 62, yy + (p.y - 0.5) * v * 55, p.scale * 6, 1, opacity);
      }
    }
  }
  function dial(g, age, x) {
    const y = h * 0.5,
      r = Math.min(h * 0.22, w * 0.325) * (0.6 + 0.4 * smooth((age - 0.73) / 0.65));
    const opacity = smooth((age - 0.68) * 4.2) * (1 - smooth((age - 4.08) * 4.7));
    g.strokeStyle = '#ffde99';
    g.globalAlpha = opacity * 0.48;
    for (const factor of [0.83, 1]) {
      g.beginPath();
      g.arc(x, y, r * factor, 0, TAU);
      g.stroke();
    }
    for (let i = 0; i < 60; i++) {
      const a = (i * TAU) / 60;
      const dx = r * Math.sin(a),
        dy = -r * Math.cos(a);
      const major = i % 5 === 0;
      g.globalAlpha = opacity * (major ? 0.97 : 0.47);
      g.beginPath();
      g.moveTo(x + dx * 0.96, y + dy * 0.96);
      g.lineTo(x + dx * (major ? 0.86 : 0.92), y + dy * (major ? 0.86 : 0.92));
      g.stroke();
      if (major) star(g, x + dx, y + dy, r * (i % 15 === 0 ? 0.062 : 0.023), opacity);
    }
    g.lineWidth = 1.8;
    const end = TAU * clamp((age - 1.3) / 3) - Math.PI / 2;
    g.globalAlpha = opacity;
    g.beginPath();
    g.arc(x, y, r, -Math.PI / 2, end);
    g.stroke();
    const xx = x + r * Math.cos(end),
      yy = y + r * Math.sin(end);
    glow(g, xx, yy, r * 0.3, 0, opacity);
    star(g, xx, yy, 14, opacity);
    g.lineWidth = 1;
  }
  function opening(age, source) {
    const u = clamp((age - 0.62) / 1.43);
    for (const p of sparks) {
      const d = (1 - (1 - u) ** 3) * p.z * unit * 0.88;
      const x = source + Math.sin(p.phase) * d;
      const y = h * 0.5 + Math.cos(p.phase) * d + unit * 0.11 * u * u;
      glow(front, x, y, scale * 7 * p.scale, 1, (1 - u) * 0.9);
    }
    glow(fog, source, h * 0.5, unit * 0.82, 1, Math.sin(Math.PI * clamp((age - 0.63) / 0.83)) ** 2 * 0.85);
  }
  function constellation(age, target) {
    const factor = target.font / 190;
    for (const p of points) {
      const progress = smooth((age - 4.17 - p.z * 0.52) / 1.3);
      const scatter = (1 - progress) * unit;
      const brightness = clamp(progress * 3) * (1 - smooth((age - 6.02 - p.z * 0.38) * 1.3));
      const x = w * 0.5 + p.x * factor + p.dx * scatter * 0.72;
      const y = target.cy + p.y * factor + p.dy * scatter * 0.6;
      buffer.point(x, y, (1 + p.z * 1.5) * scale, p.z < 0.53 ? 0 : 1, brightness);
      if (p.z > 0.93) glow(g, x, y, 6 * scale, 1, brightness);
    }
  }
  // Low fans launch across the lake a beat before the big shells. The
  // secondary comets follow ballistic arcs and leave short-lived sparks.
  function fans(age, finale) {
    const span = aim.mobile ? 0.62 : 1;
    for (const origin of finale ? [0.24, 0.76] : [0.32, 0.5, 0.68]) {
      const t = age - Math.abs(0.5 - origin) * 0.92 - (origin > 0.5 ? 0.085 : 0);
      if (t < 0 || t > 1.6) continue;
      const x = w * origin,
        y = lake.horizon - h * 0.012;
      const base = Math.min(unit * 0.21, h * 0.175) * span * (origin === 0.5 ? 1.08 : 0.94);
      const heat = smooth(t * 10) * smooth((1.55 - t) * 1.28);
      glow(fog, x, y, base * 0.82, 0, heat * 0.52);
      waterLight(g, fog, lake, t, x, base, heat * 0.96, 0, true);
      for (let i = -3; i <= 3; i++) {
        const variation = motes[(i + 3) * 26 + Math.round(origin * 21)];
        const a = i * 0.285 + (variation.x - 0.5) * 0.093;
        const speed = (1 - 0.12 * (i % 2) ** 2) * (0.91 + 0.18 * variation.z);
        const vx = base * Math.sin(a) * speed * 1.56;
        const vy = base * Math.cos(a) * speed * 2.36;
        const u = t - Math.abs(i) * 0.059 - 0.085 * variation.y;
        if (u < 0) continue;
        // Trail only the still-hot section of the parabola. The preceding
        // embers drift away instead of outlining a wire all the way down.
        const start = Math.max(0, u - 0.43),
          end = Math.min(u, vy / (base * 1.43));
        if (end > start) {
          g.beginPath();
          g.moveTo(x + vx * start, y - vy * start + base * 1.43 * start * start);
          const mid = (start + end) * 0.5;
          g.quadraticCurveTo(
            x + vx * mid,
            y - vy * mid + base * 1.43 * start * end,
            x + vx * end,
            y - vy * end + base * 1.43 * end * end,
          );
          g.lineWidth = 1.25 * scale;
          g.strokeStyle = '#ffbf68';
          g.globalAlpha = heat * (0.18 + 0.16 * variation.y);
          g.stroke();
        }
        const n = 26;
        for (let j = 0; j < n; j++) {
          const q = u - j * 0.023;
          if (q < 0) break;
          const xx = x + vx * q;
          const yy = y - vy * q + base * 1.43 * q * q;
          if (yy > y) continue;
          const p = motes[(i + 3) * n + j + Math.round(origin * 87)];
          const alpha = (1 - j / n) * smooth((1.48 - u) * 1.67);
          buffer.point(
            xx + (p.x - 0.5) * j * 0.36,
            yy + p.y * j * 0.32,
            scale * (2.8 - j * 0.064),
            j > 2 ? 0 : 1,
            alpha,
          );
          if (j === 0) glow(g, xx, yy, 13 * scale, 0, alpha);
        }
      }
    }
  }
  function launch(at, x, y, size, tint, style) {
    shells.push(makeShell(x, y, size, tint, at, seed++ * 211, style, small));
    if (shells.length > 12) shells.shift();
  }
  function protectType(c, cy, rx, ry, power) {
    c.save();
    c.translate(w / 2, cy);
    c.scale(rx, ry);
    c.globalCompositeOperation = 'destination-out';
    c.globalAlpha = power;
    const veil = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    veil.addColorStop(0, '#000');
    veil.addColorStop(0.58, '#000c');
    veil.addColorStop(1, '#0000');
    c.fillStyle = veil;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  function draw(time, age, target, replaying, pageX) {
    for (const c of [g, front, fog]) {
      if (c === front && age > 4.5 && dust.hidden) continue;
      c.clearRect(0, 0, w + 6, h + 6);
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = 1;
    }
    dust.hidden = age > 4.5;
    skyLight(time, age);
    reflectedWindows(g, lake, time, w);
    const fanAge = age < 7 ? age - 4.06 : (age - 8.22) % 13;
    const fireFans = fanAge >= 0 && fanAge <= 1.85;
    if (fireFans) fans(fanAge, age > 7);
    if (age < 0.6 && !replaying) halo(time, age);
    if (age > 0.62 && age < 2.1) opening(age, w * 0.5 + pageX);
    if (age > 0.68 && age < 4.37) dial(front, age, w * 0.5 + pageX);
    if (age >= 4.17 && age < 7.2) constellation(age, target);
    shells = shells.filter((s) => age - s.at < 3.1);
    for (const s of shells) burst(g, fog, buffer, s, age - s.at, w, h, lake, unit, scale);
    if (age >= 6 && !target.stillName && (!shape || age < 6.5 || age > 10.6)) {
      for (let i = 0; i < 3; i++) {
        const glow = Math.max(0, Math.sin(age * 1.94 + i * 2.36)) ** 14;
        const p = points[i * 73];
        if (p)
          star(
            g,
            w * 0.5 + (p.x * target.font) / 190,
            target.cy + (p.y * target.font) / 190,
            12 * scale,
            glow,
          );
      }
    }
    const nameAge = age - 6.97;
    const showingName = shape && nameAge >= -1.06 && nameAge < 4.5;
    if (showingName) {
      for (const c of [g, fog])
        protectType(
          c,
          h * 0.398,
          w * 0.44,
          h * 0.24,
          smooth((nameAge + 0.38) / 0.66) * smooth(3.9 - nameAge) * 0.93,
        );
      drawSignature({
        g,
        fog,
        buffer,
        glow,
        star,
        smooth,
        waterLight,
        lake,
        motes,
        scale,
        shape,
        t: nameAge,
        w,
        h,
        unit,
        mobile: aim.mobile,
      });
    }
    // Composite the shells and the name in one high-resolution transfer.
    if (showingName || fireFans || shells.length || (age >= 4.17 && age < 7.2)) buffer.paint(g);
    const reveal = shape ? age - 4.4 : age;
    if (reveal > 6.1)
      for (const c of [g, fog]) {
        protectType(
          c,
          target.cy,
          target.stillName ? w * 0.52 : target.font * 1.55,
          target.font * 0.68,
          smooth((reveal - 6.1) / 0.64) * 0.85,
        );
        protectType(
          c,
          target.textY,
          target.textW * 0.78 + 30,
          target.textH * 0.9 + 12,
          smooth((reveal - 6.26) / 0.95) * 0.96,
        );
      }
    if (age > 0 && shape && target.stillName) {
      const { tile, points: embers } = shape;
      const s = Math.min((w * 0.73) / tile.width, (target.font * 1.04) / tile.height);
      g.globalAlpha = 1;
      g.drawImage(
        tile,
        (w - tile.width * s) / 2,
        target.cy - (tile.height * s) / 2,
        tile.width * s,
        tile.height * s,
      );
      for (let i = 0; i < embers.length; i += 4) {
        const p = embers[i];
        glow(g, w / 2 + p.x * s, target.cy + p.y * s, scale * (3 + 3 * p.z), 1, Math.min(0.72, s * 2.2));
      }
    }
  }
  return {
    resize,
    draw,
    launch,
    setName(name) {
      if (signature === name) return;
      signature = name;
      shape = name ? makeSignature(name, randomStream(2027)) : null;
    },
    reset() {
      shells = [];
      seed = 1;
    },
  };
}
