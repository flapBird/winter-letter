// A glyph atlas is made once per name. The luminous cores, the dust in
// flight and the shower of gold at the end all share this exact outline.
export function makeSignature(name, random) {
  const tile = document.createElement('canvas');
  const ctx = tile.getContext('2d', { willReadFrequently: true });
  const font = /^[a-zÀ-ž '’-]+$/i.test(name)
    ? 'italic 210px Georgia, "Times New Roman", serif'
    : '600 200px "Kaiti SC", STKaiti, KaiTi, "Songti SC", "Noto Serif CJK SC", serif';
  ctx.font = font;
  let lines = [name];
  if (ctx.measureText(name).width > 1270) {
    const chars = Intl.Segmenter
      ? Array.from(new Intl.Segmenter().segment(name), (s) => s.segment)
      : Array.from(name);
    const half = chars.length / 2;
    const split = chars.findIndex((c, i) => c === ' ' && Math.abs(i - half) < half * 0.4);
    const at = split > 0 ? split : Math.ceil(half);
    lines = [chars.slice(0, at).join('').trim(), chars.slice(at).join('').trim()].filter(Boolean);
  }
  const boxes = lines.map((text) => ctx.measureText(text));
  const width = Math.max(...boxes.map((b) => b.actualBoundingBoxRight + b.actualBoundingBoxLeft), 10);
  const height = Math.max(...boxes.map((b) => b.actualBoundingBoxAscent + b.actualBoundingBoxDescent), 10);
  const leading = height + 40;
  tile.width = Math.ceil(width) + 24;
  tile.height = Math.ceil(leading * lines.length) - 16;
  ctx.font = font;
  ctx.fillStyle = '#fff';
  boxes.forEach((b, i) =>
    ctx.fillText(
      lines[i],
      (tile.width + b.actualBoundingBoxLeft - b.actualBoundingBoxRight) / 2,
      12 + (height + b.actualBoundingBoxAscent - b.actualBoundingBoxDescent) / 2 + leading * i,
    ),
  );

  const mask = ctx.getImageData(0, 0, tile.width, tile.height);
  let count = 0;
  for (let j = 3; j < mask.data.length; j += 4) if (mask.data[j] > 110) count++;
  const points = [];
  const stride = Math.max(1, count / Math.min(3900, 1100 + width * 2.6));
  let sample = 0;
  for (let j = 3; j < mask.data.length; j += 4) {
    if (mask.data[j] < 1) continue;
    const index = (j - 3) / 4;
    const x = (index % tile.width) - tile.width / 2;
    const y = Math.floor(index / tile.width) - tile.height / 2;
    if (mask.data[j] > 110 && --sample <= 0) {
      sample = stride * (0.4 + 1.2 * random());
      const a = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * (0.74 + random() * 0.36);
      points.push({
        x,
        y,
        z: random(),
        phase: random() * Math.PI * 2,
        vx: Math.cos(a) * radius,
        vy: Math.sin(a) * radius,
      });
    }
    const t = Math.cos(x * 0.018 + y * 0.032);
    const heat = 36 * t + 65 * (random() - 0.5);
    mask.data[j - 3] = 255;
    mask.data[j - 2] = 168 + heat;
    mask.data[j - 1] = 64 + heat;
    mask.data[j] *= random() * 0.49 + 0.42;
  }
  ctx.putImageData(mask, 0, 0);
  return { tile, points, lines: lines.length };
}

// Two comets cross above the shore and scatter into the letter strokes.
// Everything is evaluated from show time, including the drifting afterglow.
export function drawSignature({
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
  t,
  w,
  h,
  unit,
  mobile,
}) {
  const { tile, points, lines } = shape;
  const size = Math.min(
    ((mobile ? 0.71 : 0.59) * w) / tile.width,
    ((lines > 1 ? 0.28 : 0.207) * h) / tile.height,
    (unit * 0.29 * lines) / tile.height,
  );
  const width = tile.width * size,
    height = tile.height * size;
  const cx = w / 2,
    cy = h * 0.398;
  const span = Math.max(unit * 0.21, width * 0.44);
  const power = smooth((t + 0.08) * 3) * smooth((3.8 - t) * 1.2);
  // Low, drifting fragments shed by the shells after the initial flash.
  if (t > 0 && t < 2.4)
    for (let i = 0; i < 150; i++) {
      const p = motes[i];
      const reach = (1 - Math.exp(-2.74 * t)) * unit * (0.11 + p.x * 0.29);
      const x = cx + (i % 2 ? 1 : -1) * span * 0.65 + reach * Math.cos(p.phase);
      const y = cy + reach * Math.sin(p.phase) * 0.84 + unit * t * (t * 0.105 - 0.086);
      if (y > lake.horizon) continue;
      const intensity = smooth((1.35 + p.z - t) * 1.24) * (0.3 + 0.6 * p.y) * smooth(t * 5);
      buffer.point(x, y, scale * 1.52, i % 3 ? 0 : 1, intensity);
      if (i % 7 === 1) glow(g, x, y, scale * 7, 0, intensity);
    }
  const flash = Math.exp(-Math.max(t, 0) * 5.5) * smooth((t + 0.08) * 15);
  const rx = Math.min(w * 0.47, Math.max(unit * 0.36, width * 0.67));
  const ry = height * 0.57 + unit * (mobile ? 0.068 : 0.05);

  for (const side of [-1, 1]) {
    const x = cx + side * span * 0.65;
    const a = t + (side > 0 ? 0 : 0.065);
    for (let i = 0; i < 130; i++) {
      const q = 1 + (a - i * 0.0044) / 0.94;
      if (q < 0 || q > 1) continue;
      const f = 1 - q,
        p = motes[i];
      const u = cx + side * span * (0.65 - 2 * f * f);
      const v = cy + (lake.horizon - cy) * f * (0.26 + 0.74 * f);
      const light = (1 - i / 130) ** 1.6;
      buffer.point(
        u + (p.y - 0.5) * i * 0.21,
        v + p.x * i * 0.08,
        (1 + light * 2) * scale,
        i > 12 ? 0 : 1,
        light,
      );
      if (i < 36) glow(g, u, v, 9 * scale, 0, light * 0.46);
      if (i === 0) star(g, u, v, 11 * scale, light);
    }
    glow(fog, x, cy, unit * 0.56, side < 0 ? 0 : 2, 0.18 * power + flash * 0.77);
    waterLight(g, fog, lake, t, x, unit * 0.29, power * 0.62 + flash * 0.45, side < 0 ? 0 : 2);
    if (t >= 0) star(g, x, cy, 36 * scale, flash);
  }
  if (t < 0) return;
  const hold = smooth((t - 0.49) / 0.58) * smooth((3.37 - t) / 0.55);
  const zoom = 1 + 0.033 * smooth((t - 0.7) / 2.1);
  if (hold) {
    g.globalAlpha = hold;
    g.drawImage(tile, cx - (width * zoom) / 2, cy - (height * zoom) / 2, width * zoom, height * zoom);
  }

  const density = Math.min(1, Math.sqrt((width * height) / (points.length * 14)));
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const v = p.x / tile.width + 0.5;
    const age = Math.max(0, t - p.z * 0.135);
    const fly = 1 - smooth(age / (0.73 + 0.35 * p.z));
    const drag = 1 - (1 - fly) ** 3;
    const scatter = Math.sin(fly * Math.PI) * (0.13 + p.z * (mobile ? 0.23 : 0.29));
    const fade = Math.max(0, t - 2.55 - v * 0.41 - 0.42 * p.z);
    const warmth = smooth((1.21 - fade) / 0.94) * smooth(age * 8);
    if (!warmth) continue;
    const start = (p.x < 0 ? -1 : 1) * span * 0.65;
    const x =
      cx +
      p.x * size * zoom * (1 - drag) +
      start * drag +
      unit * (p.vx * scatter + (p.vx * 0.18 + 0.05) * fade * p.z);
    const y =
      cy +
      p.y * size * zoom * (1 - drag) +
      unit * (p.vy * scatter * 0.91 + (p.vy * 0.12 * p.z + 0.26 * fade) * fade);
    const wave = Math.max(0, 1 - Math.abs((t - 1.04) * 0.91 - v) * 6);
    const shine = 0.62 + 0.38 * Math.sin(t * 8 + p.phase);
    const halo = Math.sin(fly * Math.PI);
    const alpha = warmth * (0.32 + 0.5 * shine + wave * 0.16) * (0.81 + halo * 0.47);
    const r = scale * (0.68 + 0.94 * p.z + 0.46 * wave) * (0.53 + density * 0.47 + 0.17 * halo);
    const tint = p.z < 0.35 ? 0 : p.z < 0.44 ? 2 : 1;
    buffer.point(x, y, r, tint, alpha);
    if (i % 14 === 0) glow(g, x, y, r * 6, tint, alpha * 0.51);
    if (i % 164 === 0 && shine > 0.5)
      star(g, x, y, scale * (2 + 5 * shine + 5 * wave), alpha * (shine * 2 - 1) ** 2);
    if (i % 4 === 0 && halo > 0.01) {
      const d = unit * scatter * 0.046;
      const heat = alpha * halo * 0.95;
      for (let j = 1; j <= 9; j++)
        buffer.point(
          x - p.vx * d * j,
          y - p.vy * d * j * 0.92 + 0.045 * j * j,
          r * 0.88,
          0,
          (heat * (10 - j)) / 10,
        );
      if (i % 12 === 0) {
        g.lineWidth = 0.82 * scale;
        g.strokeStyle = '#ffc670';
        g.globalAlpha = heat * 0.73;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - p.vx * d * 10, y - p.vy * d * 9.2);
        g.stroke();
      }
    }
  }

  // A flying star curls under the name. Its tail sheds tiny sparks that
  // continue to drift after the bright tip has passed.
  for (let i = 0; i < 380; i++) {
    const tail = i / 380;
    const q = (t - 0.57 - tail * 1.43) / 1.57;
    if (q < 0 || q > 1) continue;
    const a = Math.PI * (1.09 - 1.26 * q);
    const x = cx + rx * Math.cos(a);
    // Let the comet turn upward only after clearing the last stroke.
    const y =
      cy +
      ry * Math.sin(a) +
      (0.45 - q) * unit * 0.048 +
      (mobile ? 0.24 : 0.14) * height * smooth(3 * Math.sin(a));
    const light = smooth(q * 5) * smooth((1 - q) * 5) * (1 - tail) ** 1.55;
    const p = motes[i % motes.length];
    buffer.point(x, y, scale * (1.25 + 0.61 * light), 1, light);
    buffer.point(x + (p.x - 0.5) * 33 * tail, y + (p.y - 0.35) * 62 * tail, scale * (1 + p.z), 0, light);
    if (i % 3 === 0) glow(g, x, y, 13 * scale, 0, light * 0.49);
    if (i === 0) star(g, x, y, scale * 17, light);
  }
}
