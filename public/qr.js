// 纯 JS 二维码矩阵生成器（Byte 模式 · ECC-L · Version 1–10 自动选版 + 自动最优掩码，离线零依赖）
function makeQrMatrix(text) {
  const bytes = new TextEncoder().encode(text);
  const TOTAL = [0, 26, 44, 70, 100, 134, 172, 196, 242, 292, 346];
  const ECC_PER_BLOCK = [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18];
  const NUM_BLOCKS = [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4];
  const ALIGN = [[], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];

  let ver = 0;
  for (let v = 1; v <= 10; v++) {
    const cap = (TOTAL[v] - ECC_PER_BLOCK[v] * NUM_BLOCKS[v]) * 8;
    if (4 + (v <= 9 ? 8 : 16) + bytes.length * 8 <= cap) { ver = v; break; }
  }
  if (!ver) throw new RangeError('链接超出二维码容量');
  const size = ver * 4 + 17;
  const ccBits = ver <= 9 ? 8 : 16;

  // ── 数据位流：Byte 模式 ──
  const bits = [];
  const push = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  push(0b0100, 4);
  push(bytes.length, ccBits);
  for (const b of bytes) push(b, 8);
  const dataCap = (TOTAL[ver] - ECC_PER_BLOCK[ver] * NUM_BLOCKS[ver]) * 8;
  push(0, Math.min(4, dataCap - bits.length));
  while (bits.length % 8) bits.push(0);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
    data.push(v);
  }
  for (let pad = 0xec; data.length < dataCap / 8; pad ^= 0xec ^ 0x11) data.push(pad);

  // ── Reed-Solomon 纠错（GF(256)）──
  const gfExp = new Uint8Array(512), gfLog = new Uint8Array(256);
  for (let i = 0, x = 1; i < 255; i++) {
    gfExp[i] = x; gfLog[x] = i;
    x <<= 1; if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) gfExp[i] = gfExp[i - 255];
  const mul = (a, b) => (a && b ? gfExp[gfLog[a] + gfLog[b]] : 0);
  const eccLen = ECC_PER_BLOCK[ver];
  const numBlocks = NUM_BLOCKS[ver];
  const rawCodewords = TOTAL[ver];
  const numShortBlocks = numBlocks - (rawCodewords % numBlocks);
  const shortBlockLen = Math.floor(rawCodewords / numBlocks);
  let div = [1];
  for (let i = 0; i < eccLen; i++) {
    const next = new Array(div.length + 1).fill(0);
    for (let j = 0; j < div.length; j++) { next[j] ^= div[j]; next[j + 1] ^= mul(div[j], gfExp[i]); }
    div = next;
  }
  const blocks = [];
  let k = 0;
  for (let i = 0; i < numBlocks; i++) {
    const datLen = shortBlockLen - eccLen + (i < numShortBlocks ? 0 : 1);
    const dat = data.slice(k, k + datLen); k += datLen;
    const rem = new Uint8Array(eccLen);
    for (const b of dat) {
      const factor = b ^ rem[0];
      rem.copyWithin(0, 1); rem[eccLen - 1] = 0;
      for (let j = 0; j < eccLen; j++) rem[j] ^= mul(div[j + 1], factor);
    }
    blocks.push({ dat, rem });
  }
  const codewords = [];
  for (let i = 0; i < shortBlockLen + 1; i++) for (const b of blocks) if (i < b.dat.length) codewords.push(b.dat[i]);
  for (let i = 0; i < eccLen; i++) for (const b of blocks) codewords.push(b.rem[i]);

  // ── 功能图形 ──
  const modules = Array.from({ length: size }, () => new Uint8Array(size));
  const isFunc = Array.from({ length: size }, () => new Uint8Array(size));
  const setFn = (r, c, dark) => {
    if (r < 0 || c < 0 || r >= size || c >= size) return;
    modules[r][c] = dark ? 1 : 0; isFunc[r][c] = 1;
  };
  for (let i = 0; i < size; i++) { setFn(6, i, i % 2 === 0); setFn(i, 6, i % 2 === 0); }
  const finder = (cr, cc) => {
    for (let dr = -4; dr <= 4; dr++) for (let dc = -4; dc <= 4; dc++) {
      const d = Math.max(Math.abs(dr), Math.abs(dc));
      setFn(cr + dr, cc + dc, d !== 2 && d !== 4);
    }
  };
  finder(3, 3); finder(3, size - 4); finder(size - 4, 3);
  const pos = ALIGN[ver];
  for (let i = 0; i < pos.length; i++) for (let j = 0; j < pos.length; j++) {
    if ((i === 0 && j === 0) || (i === 0 && j === pos.length - 1) || (i === pos.length - 1 && j === 0)) continue;
    for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
      setFn(pos[i] + dr, pos[j] + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
    }
  }
  // 预留格式信息区域（左上 + 左下/右上两份）+ 固定暗模块
  for (let i = 0; i < 9; i++) { if (i !== 6) { setFn(i, 8, false); setFn(8, i, false); } }
  for (let i = 0; i < 7; i++) setFn(size - 1 - i, 8, false);
  for (let i = 0; i < 8; i++) setFn(8, size - 1 - i, false);
  setFn(size - 8, 8, true);
  if (ver >= 7) {
    let rem = ver;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const vbits = (ver << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const bit = (vbits >>> i) & 1, a = size - 11 + (i % 3), b = Math.floor(i / 3);
      setFn(a, b, bit); setFn(b, a, bit);
    }
  }

  // ── 数据位按之字形填入 ──
  let bitIdx = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const c = right - j;
        const upward = ((right + 1) & 2) === 0;
        const r = upward ? size - 1 - vert : vert;
        if (!isFunc[r][c]) {
          modules[r][c] = bitIdx < codewords.length * 8 ? (codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1 : 0;
          bitIdx++;
        }
      }
    }
  }

  // ── 掩码 + 格式信息（自动挑选罚分最低的掩码）──
  const applyMask = (mask) => {
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
      if (isFunc[r][c]) continue;
      let inv;
      switch (mask) {
        case 0: inv = (r + c) % 2 === 0; break;
        case 1: inv = r % 2 === 0; break;
        case 2: inv = c % 3 === 0; break;
        case 3: inv = (r + c) % 3 === 0; break;
        case 4: inv = (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0; break;
        case 5: inv = ((r * c) % 2) + ((r * c) % 3) === 0; break;
        case 6: inv = (((r * c) % 2) + ((r * c) % 3)) % 2 === 0; break;
        default: inv = (((r + c) % 2) + ((r * c) % 3)) % 2 === 0; break;
      }
      if (inv) modules[r][c] ^= 1;
    }
  };
  const drawFormat = (mask) => {
    const dataF = (1 << 3) | mask; // ECC-L = 01
    let rem = dataF;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const fb = ((dataF << 10) | rem) ^ 0x5412;
    const g = (i) => (fb >>> i) & 1;
    for (let i = 0; i < 6; i++) setFn(i, 8, g(i));
    setFn(7, 8, g(6)); setFn(8, 8, g(7)); setFn(8, 7, g(8));
    for (let i = 9; i < 15; i++) setFn(8, 14 - i, g(i));
    for (let i = 0; i < 8; i++) setFn(8, size - 1 - i, g(i));
    for (let i = 8; i < 15; i++) setFn(size - 15 + i, 8, g(i));
    setFn(size - 8, 8, true);
  };
  const penalty = () => {
    let score = 0;
    for (let r = 0; r < size; r++) {
      let runColor = 0, runLen = 0;
      for (let c = 0; c < size; c++) {
        if (modules[r][c] === runColor) { runLen++; if (runLen === 5) score += 3; else if (runLen > 5) score++; }
        else { runColor = modules[r][c]; runLen = 1; }
      }
    }
    for (let c = 0; c < size; c++) {
      let runColor = 0, runLen = 0;
      for (let r = 0; r < size; r++) {
        if (modules[r][c] === runColor) { runLen++; if (runLen === 5) score += 3; else if (runLen > 5) score++; }
        else { runColor = modules[r][c]; runLen = 1; }
      }
    }
    for (let r = 0; r < size - 1; r++) for (let c = 0; c < size - 1; c++) {
      const v = modules[r][c];
      if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) score += 3;
    }
    const pat1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
    const pat2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
    const match = (get, start) => {
      let a = true, b = true;
      for (let i = 0; i < 11; i++) { const v = get(start + i); if (v !== pat1[i]) a = false; if (v !== pat2[i]) b = false; }
      return a || b;
    };
    for (let r = 0; r < size; r++) for (let c = 0; c <= size - 11; c++) if (match((i) => modules[r][i], c)) score += 40;
    for (let c = 0; c < size; c++) for (let r = 0; r <= size - 11; r++) if (match((i) => modules[i][c], r)) score += 40;
    let dark = 0;
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) dark += modules[r][c];
    const total = size * size;
    score += Math.floor(Math.abs(dark * 20 - total * 10) / total) * 10;
    return score;
  };
  let bestMask = 0, bestScore = Infinity;
  for (let m = 0; m < 8; m++) {
    applyMask(m); drawFormat(m);
    const s = penalty();
    if (s < bestScore) { bestScore = s; bestMask = m; }
    applyMask(m);
  }
  applyMask(bestMask); drawFormat(bestMask);
  return modules;
}

// 把二维码矩阵绘制到 canvas（分享弹窗二维码）
function drawQrToCanvas(canvas, text) {
  if (!canvas) return false;
  const c = canvas.getContext('2d');
  if (!c) return false;
  const size = canvas.width;
  c.clearRect(0, 0, size, size);
  let m;
  try { m = makeQrMatrix(text); } catch { return false; }
  // Keep a quiet zone of at least four modules on each side.
  const cell = Math.floor(size / (m.length + 8));
  if (!cell) return false;
  const offset = Math.floor((size - cell * m.length) / 2);
  c.fillStyle = '#fffdf8';
  c.fillRect(0, 0, size, size);
  c.fillStyle = '#0e1d2b';
  for (let r = 0; r < m.length; r++) for (let col = 0; col < m.length; col++) {
    if (m[r][col] === 1) c.fillRect(offset + col * cell, offset + r * cell, cell, cell);
  }
  return true;
}
