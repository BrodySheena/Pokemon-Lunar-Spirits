// Detailed rendering for Lantern Village and its people. Pictures are painted once at double detail, then reused.
const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };
const rand = (x, y) => hash(x, y) / 4294967296;
function noise(x, y) {
  const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v);
  return (rand(a, b) * (1 - p) + rand(a + 1, b) * p) * (1 - q) + (rand(a, b + 1) * (1 - p) + rand(a + 1, b + 1) * p) * q;
}
// s is the detail level: 2 means half-unit pixels.
function brush(w, h, s = 1) {
  const cv = canvasOf(w * s, h * s), c = cv.getContext('2d'), q = v => Math.round(v * s) / s; c.scale(s, s); c.imageSmoothingEnabled = false;
  const r = (x, y, a, b, col) => { c.fillStyle = col; const X = q(x), Y = q(y); c.fillRect(X, Y, q(a), q(b)); };
  const el = (cx, cy, rx, ry, col) => { c.fillStyle = col; const d = 1 / s; for (let y = -ry + d / 2; y < ry; y += d) { const k = rx * Math.sqrt(Math.max(0, 1 - y * y / (ry * ry))); c.fillRect(q(cx - k), q(cy + y), Math.max(d, q(k * 2)), d); } };
  return { cv, c, r, el, s };
}
// Doubles a picture's resolution, turning jagged steps into finer ones.
function refine(cv) {
  const w = cv.width, h = cv.height, src = new Uint32Array(cv.getContext('2d').getImageData(0, 0, w, h).data.buffer), out = canvasOf(w * 2, h * 2), x = out.getContext('2d'), im = x.createImageData(w * 2, h * 2), o = new Uint32Array(im.data.buffer);
  const at = (i, j) => i < 0 || j < 0 || i >= w || j >= h ? 0 : src[j * w + i];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = at(i, j), a = at(i, j - 1), b = at(i + 1, j), c = at(i - 1, j), d = at(i, j + 1), k = j * 2 * w * 2 + i * 2;
    o[k] = c === a && c !== d && a !== b ? a : p; o[k + 1] = a === b && a !== c && b !== d ? b : p; o[k + w * 2] = d === c && d !== b && c !== a ? c : p; o[k + w * 2 + 1] = b === d && b !== a && d !== c ? d : p;
  }
  x.putImageData(im, 0, 0); return out;
}
// Adds a dark outline, a lit upper-left edge and a shaded lower-right edge.
function polish(cv, line = .62) {
  const w = cv.width, h = cv.height, x = cv.getContext('2d'), im = x.getImageData(0, 0, w, h), d = im.data, solid = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) solid[i] = d[i * 4 + 3] > 200 ? 1 : 0;
  const on = (i, j) => i >= 0 && j >= 0 && i < w && j < h && solid[j * w + i];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (!on(i, j)) continue; const k = (j * w + i) * 4; let t = null, a = 0;
    if (!on(i - 1, j) || !on(i + 1, j) || !on(i, j - 1) || !on(i, j + 1)) { t = [26, 16, 46]; a = line; }
    else if (!on(i - 2, j) || !on(i, j - 2)) { t = [255, 246, 214]; a = .26; } else if (!on(i + 2, j) || !on(i, j + 2) || !on(i + 3, j + 1)) { t = [40, 20, 80]; a = .24; }
    const g = (rand(i, j) - .5) * 9; for (let n = 0; n < 3; n++) d[k + n] = (t ? d[k + n] * (1 - a) + t[n] * a : d[k + n]) + g;
  }
  x.putImageData(im, 0, 0); return cv;
}
const LEAF = ['#123f30', '#1c5a38', '#2b7a42', '#45994a', '#6dba52', '#a3da6c'], BARK = ['#432c26', '#6e4a36', '#97704e'];
// A mass of small leaf clusters lit from the upper left.
function foliage(b, cx, cy, rx, ry, n, seed, ramp = LEAF, size = 2.6) {
  b.el(cx, cy, rx, ry, ramp[0]); const L = [];
  for (let i = 0; i < n; i++) { const a = rand(i, seed) * 6.283, d = Math.sqrt(rand(seed, i + 7)), x = Math.cos(a) * d, y = Math.sin(a) * d; L.push([.5 - y * .42 - x * .3 + (rand(i * 3, seed + 5) - .5) * .4, cx + x * (rx - 1), cy + y * (ry - 1), size * (.75 + rand(i, seed + 9) * .6)]); }
  L.sort((p, q) => p[0] - q[0]).forEach(([l, x, y, z]) => { const k = Math.max(1, Math.min(ramp.length - 1, Math.floor(l * (ramp.length - .4)) + 1)); b.el(x + .5, y + 1, z, z * .75, ramp[k - 1]); b.el(x, y, z * .92, z * .66, ramp[k]); });
}

// ---- Ground ----
const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), GRASS = ['#4f9e4c', '#63b256', '#78c463', '#93d676'].map(rgb), WATER = ['#2a78b8', '#3b94cf', '#58b2de', '#8bd6ea'].map(rgb);
const TILE_GROUP = { path: new Set('y'), water: new Set('W') };
function paintGround(m) {
  const g = m.g || m.t, W = m.w * 32, H = m.h * 32, b = brush(m.w * 16, m.h * 16, 2), im = b.c.createImageData(W, H), d = im.data;
  const get = (x, y) => g[Math.max(0, Math.min(m.h - 1, y))][Math.max(0, Math.min(m.w - 1, x))];
  const field = f => { const a = new Float32Array((m.w + 2) * (m.h + 2)); for (let y = -1; y <= m.h; y++) for (let x = -1; x <= m.w; x++) a[(y + 1) * (m.w + 2) + x + 1] = f(get(x, y)) ? 1 : 0;
    return (u, v) => { u = Math.max(-.99, Math.min(m.w - .01, u - .5)); v = Math.max(-.99, Math.min(m.h - .01, v - .5)); const i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j, k = (j + 1) * (m.w + 2) + i + 1; return (a[k] * (1 - p) + a[k + 1] * p) * (1 - q) + (a[k + m.w + 2] * (1 - p) + a[k + m.w + 3] * p) * q; }; };
  const wet = field(c => TILE_GROUP.water.has(c) || c === 'D'), lake = field(c => TILE_GROUP.water.has(c)), way = field(c => TILE_GROUP.path.has(c) || c === 'D');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / 32, v = y / 32, c = g[v | 0][u | 0], n = noise(x / 11, y / 11) - .5, fine = rand(x, y) - .5; let R, k = 0;
    const w = TILE_GROUP.path.has(c) ? 0 : (TILE_GROUP.water.has(c) ? wet(u, v) : lake(u, v)) + n * .1, p = way(u, v) + n * .13;
    if (c === 'D') {
      const row = y >> 3, j = (x + hash(row, 3) % 64) % 64, grain = noise(x / 13, y * 1.3 + row * 9);
      R = [168, 104, 70]; k = (rand(row, (x + hash(row, 3) % 64) >> 6) - .5) * .22 + (grain - .5) * .22; if (y % 8 === 0) k = -.42; else if (y % 8 === 1) k += .16; if (j === 0) k = -.4; if ((j === 3 || j === 61) && y % 8 === 4) k = -.5;
    } else if (w > .5) {
      const up = wet(u, v - .28) + n * .1, deck = get(u | 0, Math.floor(v - .3)) === 'D' && c !== 'D', deep = Math.min(1, (w - .5) * 2.4);
      if (up <= .5) { R = [150, 112, 78]; k = (rand(x >> 2, y >> 1) - .5) * .25 - .1; }
      else {
        const s = 3 - deep * 2.6 + n * .8, a = Math.max(0, Math.min(2.99, s)), i = a | 0, f = a - i; R = WATER[i].map((q, z) => q + (WATER[Math.min(3, i + 1)][z] - q) * f);
        const wave = Math.sin(y * .42 + noise(x / 16, y / 9) * 7) ; if (wave > .93 && noise(x / 22, y / 7) > .5) k = .3; if (w < .57) k = .55; else if (w < .6) k = -.08; if (deck) k -= .34;
      }
    } else if (p > .5) {
      const edge = p < .6;
      {
        const row = Math.floor(y / 16), off = row % 2 ? 11 : 0, col = Math.floor((x + off) / 22), i = (x + off) % 22, j = y % 16, tone = rand(col, row) - .5;
        R = [226, 206, 166];
        k = tone * .14 + n * .1 + fine * .05; if (i === 0 || j === 0) k = -.3; else if (i === 1 || j === 1) k += .15; else if (i === 21 || j === 15) k -= .12; if (rand(col + 9, row) > .93 && Math.abs(i - 11 - (j - 8) * .8 - n * 6) < .7) k = -.2;
      }
      if (edge) k -= .2; if (way(u, v - .1) + n * .13 <= .5) k -= .14;
    } else {
      const a = Math.max(0, Math.min(2.99, 1.5 + (noise(x / 74, y / 74) - .5) * 2.4 + n * 1.5)), i = a | 0, f = a - i > .5 ? 1 : 0; R = GRASS[i].map((q, z) => q + (GRASS[i + 1][z] - q) * f);
      const gx = x >> 3, gy = y >> 3, h = hash(gx, gy), lx = (x & 7) - (h & 3), ly = (y & 7) - ((h >> 2) & 3);
      if (h % 5 < 2 && ly >= 0 && ly < 4) { if ((lx === 0 && ly < 3) || (lx === 2 && ly > 0) || (lx === 4 && ly < 3)) k = h % 5 ? .16 : -.17; if (lx === 1 && ly === 3) k = -.2; }
      if (p > .38) k -= .16; if (w > .36) k += .08; k += fine * .05;
    }
    const z = (y * W + x) * 4; for (let q = 0; q < 3; q++) d[z + q] = k < 0 ? R[q] * (1 + k) : R[q] + (255 - R[q]) * k; d[z + 3] = 255;
  }
  b.c.putImageData(im, 0, 0);
  const { r, el } = b;
  paintMeadow(b, m, g);
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (g[y][x] === 'o') for (let i = 0; i < 5; i++) {
    const fx = x * 16 + 2 + rand(x * 5 + i, y) * 12, fy = y * 16 + 3 + rand(x, y * 5 + i) * 9, k = ['#ff6f86', '#ffffff', '#ffd54a', '#b98cf2'][(x + y * 2 + (i > 2)) % 4];
    el(fx + .5, fy + 5, 2, 1, 'rgba(20,70,40,.35)'); r(fx, fy + 1, .5, 4, '#2f7a3a'); r(fx + .5, fy + 3, 1.5, .5, '#4fa04a'); for (const [a, e] of [[-1.3, 0], [1.3, 0], [0, -1.3], [0, 1.3]]) el(fx + .3 + a, fy + e, 1.1, 1.1, k); el(fx - 1, fy - 1, .5, .5, '#ffffff'); el(fx + .3, fy, .7, .7, '#ff9a2e');
  }
  for (const [x, y] of [[3, 20], [10, 24], [4, 25], [11, 19], [2, 19], [3.4, 20.6], [11, 23], [12, 21], [2.4, 22], [3, 23.4], [10.6, 21], [9.4, 25.6], [27.6, 6.6], [30.4, 6.2]]) if (TILE_GROUP.water.has((g[y | 0] || [])[x | 0])) { const X = x * 16, Y = y * 16; el(X + 1, Y + 1.5, 7, 3.4, 'rgba(10,50,90,.35)'); el(X, Y, 7, 3.4, '#2f8a55'); el(X - .5, Y - .5, 6, 2.6, '#58b464'); r(X, Y - 3, 1, 3, '#2f8a55'); for (const a of [-2.4, 0, 2.4]) el(X + 3 + a, Y - 2, 1.4, 2.4, a ? '#ff8fc0' : '#ffc4de'); el(X + 3, Y - 2, .8, .8, GOLD); }
  // soft cast shadows
  b.c.fillStyle = 'rgba(24,30,70,.26)';
  for (const h of m.b) { if (h.art) continue; const X = h.x * 16, Y = h.y * 16, w = h.w * 16, q = h.h * 16; b.c.beginPath(); b.c.moveTo(X + w, Y + 14); b.c.lineTo(X + w + 11, Y + 24); b.c.lineTo(X + w + 11, Y + q + 5); b.c.lineTo(X + 6, Y + q + 5); b.c.lineTo(X, Y + q); b.c.lineTo(X + w, Y + q); b.c.fill(); }
  return b.cv;
}

function drawGround(c, m, ox, oy, t) {
  if (!PROP.tree) { buildProps(); buildNature(); }
  if (m.build) { m.build(); m.build = null; } // things only this town has
  if (!m.ground) { m.b.forEach(b => { if (b.art) return; b.pic = polish(refine(buildHouse(b)), .5); const x = b.pic.getContext('2d'); for (const [s, X, Y, k] of b.signs || []) x.drawImage(glyphs(s, k), Math.round(X * 2), Math.round(Y * 2) - 15); // sharp lettering on the signs
 }); m.ground = paintGround(m); }
  c.drawImage(m.ground, -ox, -oy, m.w * 16, m.h * 16);
  const g = m.g || m.t; for (let y = Math.max(0, oy >> 4); y < m.h && y * 16 < oy + 180; y++) for (let x = Math.max(0, ox >> 4); x < m.w && x * 16 < ox + 320; x++) {
    if (!TILE_GROUP.water.has(g[y][x])) continue; const p = (t / 1500 + rand(x, y) * 4) % 4, X = x * 16 - ox + rand(y, x) * 8, Y = y * 16 - oy + 7 + rand(x + 3, y) * 7; if (p > 1) continue;
    const w = Math.sin(p * 3.14) * 5; c.fillStyle = 'rgba(232,252,255,.75)'; c.fillRect(X + 4 - w / 2 + p * 3, Y, w, .5); c.fillRect(X + 5 - w / 4 + p * 3, Y + 1, w / 2, .5);
  }
}
function mapProps(c, m, ox, oy) {
  return m.P.filter(p => { if (p.gone && p.gone()) return false; const i = PROP[p.k]; return p.x + i.w > ox && p.x < ox + 320 && p.y > oy && p.y - i.h < oy + 180; }).map(p => ({ y: p.foot, f: () => { const i = PROP[p.k]; p.cut ? c.drawImage(i.cv, 0, 0, p.cut * 2, i.h * 2, p.x - ox, p.y - i.h - oy, p.cut, i.h) : c.drawImage(i.cv, p.x - ox, p.y - i.h - oy, i.w, i.h); } }));
}
const DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// Soft shading made of dithered pixels: f(x, y) gives the strength from 0 to 1, drawn in a few even steps
function dithered(w, h, color, most, f, steps = 5) { const v = canvasOf(w, h), x = v.getContext('2d'); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = Math.floor(Math.max(0, Math.min(1, f(i, j))) * steps + DITHER[(j & 3) * 4 + (i & 3)] / 16) / steps; if (a > 0) { x.fillStyle = `rgba(${color},${a * most})`; x.fillRect(i, j, 1, 1); } } return v; }
const cloudShade = [190, 230, 270, 310].map((w, n) => dithered(w, Math.round(w * .6), '20,30,80', .17, (x, y) => { const h = w * .6, d = Math.hypot((x - w / 2) / (w / 2), (y - h / 2) / (h / 2)) + (noise(x / 22, y / 14 + n * 9) - .5) * .5; return (1 - d) * 3; }, 3));
// Drifting cloud shadows and petals
function drawAir(c, m, ox, oy, t) {
  for (let i = 0; i < 4; i++) { const x = ((i * 260 + t * .007) % (m.w * 16 + 500)) - 300, y = (i * 137) % (m.h * 16) - 60; c.drawImage(cloudShade[i], Math.round(x) - ox, Math.round(y) - oy); }
  for (let i = 0; i < 12; i++) { c.fillStyle = ['#ffb3c6', '#ffe0ea', '#ff8fae'][i % 3]; const x = ((i * 53 + t * .012 + Math.sin(t / 600 + i) * 8) % 330) | 0, y = ((i * 41 + t * .018) % 190) | 0; c.fillRect(x, y, 1.5, 1); c.fillRect(x + .5, y + .5, 1.5, 1); }
}

// ---- People: 16 x 28 units at double detail, feet on the bottom edge ----
// look: coat, legs, hair (colors), h (hairstyle), o (outfit), x (accessory)
const FOLK = new Map();
const ramp = k => [mix(k, '#fff6e0', .34), k, mix(k, '#241040', .3), mix(k, '#1c0c34', .56)];
const SKIN = ['#ffeadb', '#fcd6b8', '#e8ae8c', '#bd7c62'];
const TONE = SKIN;
function personPic(look, dir, step) {
  const key = [look.coat, look.legs, look.hair, look.h, look.o, look.x, look.pose, look.skin, look.em, look.hat, look.eye, look.shoe, look.fit, look.face, dir, step].join(); if (FOLK.has(key)) return FOLK.get(key);
  const TONE = look.skin || SKIN, W = 32, H = 56, cv = canvasOf(W, H), c = cv.getContext('2d'), px = (x, y, k) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), 1, 1); }, box = (x, y, w, h, k) => { c.fillStyle = k; c.fillRect(x, y, w, h); };
  const coat = look.o === 'dread' ? ['#3a2e52', '#1e172c', '#140f20', '#0c0816'] : ramp(look.coat), leg = ramp(look.legs || '#39406e'), hair = ramp(look.hair), white = ramp('#f4f1f2'), acc = ramp('#2f58c4'), red = ramp('#d8343a'), gold = ramp('#f0b840'), o = look.o || 'jacket', style = look.h || 'short', x = look.x || '';
  const side = dir === 'left' || dir === 'right', front = dir === 'down', rear = dir === 'up', turn = step ? (step - 1) / 4 * Math.PI : 0, walk = step ? Math.sin(turn) : 0, rise = step ? Math.cos(turn) : 0, skirt = o === 'skirt', sleeve = o === 'vest' ? white : coat;
  const inE = (X, Y, cx, cy, rx, ry) => ((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2 <= 1;
  // A shaded arm or leg between two points
  const limb = (x1, y1, x2, y2, w, k, far) => { const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1); for (let i = 0; i <= n; i++) { const X = Math.round(x1 + (x2 - x1) * i / n - w / 2), Y = Math.round(y1 + (y2 - y1) * i / n); for (let j = 0; j < w; j++) px(X + j, Y, far ? k[j < w - 1 ? 2 : 3] : k[j === 0 ? 0 : j >= w - 1 ? 2 : 1]); } };
  const cloth = (x1, y1, w, h, k, flare = 0) => { for (let j = 0; j < h; j++) { const q = Math.round(flare * j / h); for (let i = -q; i < w + q; i++) { const u = (i + q) / (w + q * 2); px(x1 + i, y1 + j, k[j === h - 1 ? 2 : u < .16 ? 0 : u > .78 ? 2 : flare && (i + 40) % 4 === 0 && j > 1 ? 2 : 1]); } } };
  if (dir === 'left') { c.translate(W, 0); c.scale(-1, 1); } c.translate(0, 4);
  const bob = Math.abs(walk) > .8 ? 1 : 0, shoe = ramp(look.shoe ? look.shoe : o === 'pro' ? '#eef0f8' : o === 'hoodie' || o === 'tee' ? '#e9e9f0' : skirt ? '#8a3a4a' : '#5a3d3c'), bare = skirt ? TONE : leg;
  const feet = (X, Y, w, far) => { box(X, Y, w, 3, shoe[far ? 2 : 1]); box(X, Y, w - 2, 1, shoe[far ? 1 : 0]); box(X, Y + 2, w, 1, shoe[3]); };
  // legs
  // Each leg swings forward with the knee bent and the foot off the ground, then plants and pushes back.
  if (side) for (const s of [-1, 1]) {
    const up = step ? Math.round(Math.max(0, rise * s) * 3) : 0, f = Math.round(walk * s * 6 - up), back = f < -3 ? 1 : 0, kx = 15 + f * .5 + (up ? 2 : 0), ky = 42 - up * .4; limb(15, 37, kx, ky, 5, bare, s < 0); limb(kx, ky, 15 + f, 47 - up - back, 4, bare, s < 0); if (skirt) box(13 + f, 45 - up - back, 4, 3, white[1]);
    feet(12 + f, 48 - up - back, 7, s < 0);
  } else for (const s of [-1, 1]) {
    const near = walk * -s * (rear ? -1 : 1), up = step ? Math.max(0, rise * -s) * 3 : 0, e = 47 - Math.round(up + Math.max(0, -near) * 2), X = 16 + s * 3.5; limb(X, 37, X - s * (near > .5 ? 1 : 0), e, 5, bare); if (skirt) box(Math.round(X - 2.5), e - 2, 5, 3, white[1]); feet((s < 0 ? 9 : 17) - s * (near > .5 ? 1 : 0), e + 1, 6);
  }
  if (o === 'pro' && !side) { box(10, 38, 1, 8, white[1]); box(21, 38, 1, 8, white[1]); }
  c.translate(0, bob);
  const P = (fn, k, y1 = -4, y2 = 42) => { // paints hair with strands and a soft highlight band
    for (let Y = y1; Y < y2; Y++) for (let X = 0; X < W; X++) if (fn(X, Y)) { const s = Math.sin((X + (side ? Y * .5 : (X - 16) * Y * .035)) * 1.55) * .16, l = (X - 13) * .034 + (Y - 6) * .04 + s, shine = Math.abs(Y - 6.5 - ((X - 14) * .16) ** 2 * .8) < 1.1 && X < 23; px(X, Y, k[shine && l < .3 ? 0 : l < .2 ? 1 : l < .62 ? 2 : 3]); }
  };
  const tuft = (bx, by, tx, ty, w) => (X, Y) => { const dx = tx - bx, dy = ty - by, L = dx * dx + dy * dy, s = ((X - bx) * dx + (Y - by) * dy) / L; if (s < 0 || s > 1) return false; return Math.hypot(X - bx - dx * s, Y - by - dy * s) <= w * (1 - s) / 2 + .3; }, any = L => (X, Y) => L.some(f => f(X, Y));
  // hair that falls behind the body
  if (!rear && ['long', 'blunt', 'wavy'].includes(style)) P(side ? (X, Y) => X >= 5 + Math.sin(Y * .35) * .8 && X < 14 && Y >= 9 && Y < 33 - Math.abs(X - 9) * .5 : (X, Y) => Math.abs(X - 15.5) < 10 - (Y > 26 ? (Y - 26) * .25 : 0) && Y >= 9 && Y < 31, [hair[1], hair[2], hair[2], hair[3]]);
  const night = ['#382c50', '#1a1426', '#120d1c', '#0a0712'], glow = ramp(look.em || '#e0203a'), rag = (x1, w, y1, y2, k) => { for (let i = 0; i < w; i++) { const e = y2 - [0, 3, 1, 4, 2, 0, 3][(i + x1) % 7]; box(x1 + i, y1, 1, e - y1, k[i < 2 ? 1 : i % 4 === 0 ? 3 : 2]); px(x1 + i, e - 1, glow[2]); } };
  if (o === 'dread') { if (side) rag(3, 11, 24, 50, night); else if (front) { rag(3, 7, 25, 50, night); rag(22, 7, 25, 50, night); } }
  if (x === 'pack') { const b = ramp('#9a6238'); if (side) { cloth(5, 25, 8, 12, b); box(6, 31, 5, 4, b[2]); } else if (front) cloth(7, 26, 18, 9, b); }
  // arms and torso
  const hem = skirt ? 31 : o === 'lab' ? 42 : o === 'long' || o === 'dread' ? 44 : 38, bareArm = o === 'tee';
  const arm = (x1, y1, x2, y2, far) => { const mx = x1 + (x2 - x1) * .45, my = y1 + (y2 - y1) * .45; if (bareArm) { limb(mx, my, x2, y2, 3, TONE, far); limb(x1, y1, mx, my, 4, sleeve, far); } else limb(x1, y1, x2, y2, 4, sleeve, far); if (o === 'festival' || o === 'jacket' || o === 'pro') box(Math.round(x2 - 2), Math.round(y2 - 1), 4, 1, (o === 'festival' ? gold : o === 'pro' ? acc : white)[far ? 2 : 1]); box(Math.round(x2 - 1.5), Math.round(y2 + 1), 3, 3, TONE[far ? 2 : 1]); px(x2 - 1.5, y2 + 1, TONE[far ? 2 : 0]); px(x2 + .8, y2 + 3, TONE[2]); };
  const bottom = () => { if (skirt) { cloth(side ? 11 : 10, 31, side ? 9 : 12, 9, leg, 3); box(side ? 11 : 10, 31, side ? 9 : 12, 1, gold[1]); } };
  if (side) {
    arm(15, 27, 15 + Math.round(walk * 6), 35 - Math.round(Math.abs(walk) * 2), true); cloth(11, 24, 9, hem - 24, coat); bottom();
    if (o === 'hoodie') { cloth(8, 22, 6, 5, [coat[1], coat[2], coat[2], coat[3]]); } if (o === 'vest' || o === 'jacket') cloth(18, 25, 2, hem - 26, white); if (o === 'festival') { box(12, 23, 7, 2, gold[1]); box(11, hem - 2, 9, 1, gold[1]); } if (o === 'apron') cloth(16, 27, 4, 12, white); if (o === 'tee') box(11, 30, 9, 2, white[1]);
    arm(15, 27, 15 - Math.round(walk * 6), 35 - Math.round(Math.abs(walk) * 2));
  } else {
    const wide = o === 'pro' ? 1.5 : 0, s = rear ? -walk : walk, reach = q => Math.round(q > 0 ? q * -3 : -q); if (look.pose === 'fist' && front) { limb(8, 26, 3.5, 20, 6, sleeve); limb(3.5, 20, 4, 11, 5, sleeve); box(2, 10, 5, 2, acc[1]); box(1, 5, 6, 5, TONE[1]); box(1, 5, 6, 1, TONE[0]); for (const X of [2, 4]) box(X, 6, 1, 2, TONE[2]); box(6, 6, 1, 4, TONE[2]); } else arm(9 - wide, 27, 7.5 - wide + (s > .6 ? 1.5 : 0), 35 + reach(s)); arm(23 + wide, 27, 24.5 + wide - (s < -.6 ? 1.5 : 0), 35 + reach(-s)); box(9, 24, 14, 2, coat[0]); cloth(10, 24, 12, hem - 24, coat); bottom();
    if (front) {
      if (o === 'jacket') { cloth(14, 24, 4, 13, white); for (let j = 0; j < 5; j++) { px(13 - (j < 3 ? 0 : 0), 24 + j, coat[0]); px(18, 24 + j, coat[2]); } box(12, 32, 1, 3, coat[3]); box(20, 32, 1, 3, coat[3]); }
      if (o === 'hoodie') { box(11, 24, 10, 2, coat[2]); box(12, 26, 8, 1, coat[3]); box(14, 27, 1, 4, white[0]); box(17, 27, 1, 4, white[0]); box(12, 33, 8, 1, coat[3]); box(12, 34, 8, 3, coat[2]); }
      if (o === 'tee') { box(10, 29, 12, 3, white[1]); box(20, 29, 2, 3, white[2]); box(13, 24, 6, 1, coat[2]); }
      if (o === 'vest') { cloth(14, 24, 4, 13, white); box(15, 26, 2, 6, red[1]); box(15, 25, 2, 1, red[2]); px(16, 32, red[2]); px(12, 34, gold[1]); px(19, 34, gold[1]); }
      if (o === 'festival') { box(13, 23, 6, 2, gold[1]); box(15, 25, 1, 11, gold[2]); for (const j of [27, 30, 33]) { box(13, j, 6, 1, gold[1]); px(15, j, gold[0]); } box(10, hem - 2, 12, 1, gold[1]); }
      if (skirt) { for (let j = 0; j < 4; j++) box(12 + j, 24 + j, 8 - j * 2, 1, white[j ? 1 : 0]); box(14, 27, 4, 2, red[1]); px(15, 28, red[2]); px(16, 28, red[2]); }
      if (o === 'lab') { cloth(14, 24, 4, 16, ramp('#7fb48a')); box(13, 24, 1, 17, coat[0]); box(18, 24, 1, 17, coat[2]); box(19, 34, 3, 1, coat[3]); } if (o === 'apron') { cloth(11, 28, 10, 11, white); box(12, 24, 1, 4, white[1]); box(19, 24, 1, 4, white[1]); box(13, 33, 6, 1, white[2]); }
    } else { if (o === 'hoodie') for (let Y = 23; Y < 30; Y++) for (let X = 9; X < 23; X++) if (inE(X, Y, 15.5, 24, 6.5, 5.5)) px(X, Y, coat[Y > 27 ? 3 : 2]); if (o === 'festival') { box(10, hem - 2, 12, 1, gold[1]); box(14, 28, 4, 4, gold[1]); box(15, 29, 2, 2, coat[2]); } if (o === 'apron') { box(10, 32, 12, 1, white[1]); box(14, 32, 4, 3, white[1]); } if (o === 'tee') box(10, 29, 12, 3, white[2]); }
    if (x === 'pack') { const b = ramp('#9a6238'); if (front) { box(11, 24, 1, 9, b[1]); box(20, 24, 1, 9, b[2]); } else { cloth(9, 24, 14, 13, b); box(9, 24, 14, 2, b[0]); cloth(11, 31, 10, 5, [b[1], b[2], b[3], b[3]]); box(15, 30, 2, 2, gold[1]); } }
  }
  if (o === 'long') {
    if (side) { box(18, 25, 1, 18, gold[1]); box(12, 23, 7, 2, coat[0]); box(11, 42, 9, 1, gold[1]); box(12, 30, 5, 1, gold[2]); }
    else if (front) { cloth(14, 24, 4, 14, white); box(14, 26, 4, 1, white[2]); box(13, 24, 1, 20, gold[1]); box(18, 24, 1, 20, gold[2]); box(14, 36, 4, 8, leg[1]); box(14, 35, 4, 1, gold[1]); box(11, 22, 3, 5, coat[0]); box(18, 22, 3, 5, coat[2]); px(11, 30, gold[0]); px(20, 30, gold[0]); box(10, 43, 3, 1, gold[1]); box(19, 43, 3, 1, gold[1]); }
    else { box(10, 43, 12, 1, gold[1]); box(15, 34, 1, 9, coat[3]); for (const [a, b2, w] of [[14, 26, 4], [13, 27, 2], [18, 27, 1], [13, 29, 5], [17, 30, 2], [13, 31, 5]]) box(a, b2, w, 1, red[1]); }
  }
  if (o === 'pro') {
    const fit = ramp('#1f2338'); // open white track jacket over a black training top, with a title belt
    if (side) { cloth(16, 24, 4, 12, fit); box(11, 24, 5, 12, coat[1]); box(11, 24, 1, 12, coat[0]); box(15, 24, 1, 12, acc[1]); box(11, 34, 5, 2, acc[1]); box(12, 21, 6, 3, coat[1]); box(12, 21, 6, 1, acc[1]); box(15, 35, 6, 4, gold[1]); box(15, 35, 6, 1, gold[0]); box(20, 36, 1, 2, acc[1]); box(11, 36, 4, 2, fit[2]); }
    else if (front) { box(12, 21, 8, 3, TONE[2]); cloth(11, 24, 10, 12, fit); box(13, 28, 2, 1, fit[0]); box(17, 28, 2, 1, fit[0]); px(15, 30, fit[3]); px(15, 32, fit[3]); box(16, 24, 1, 2, acc[1]); for (const [X, a] of [[7, 0], [21, 1]]) { box(X, 23, 4, 13, coat[a ? 2 : 1]); box(X, 23, 4, 2, coat[0]); box(a ? X : X + 3, 24, 1, 12, acc[1]); box(X, 34, 4, 2, acc[a ? 2 : 1]); } box(10, 21, 3, 4, coat[0]); box(19, 21, 3, 4, coat[2]); box(12, 22, 1, 3, acc[1]); box(19, 22, 1, 3, acc[1]);
      box(9, 35, 14, 3, '#3a2a20'); box(12, 34, 8, 5, gold[1]); box(12, 34, 8, 1, gold[0]); box(12, 38, 8, 1, gold[3]); box(15, 35, 2, 3, acc[1]); px(15, 35, '#bcd2ff'); px(13, 36, gold[3]); px(18, 36, gold[3]); }
    else { box(8, 23, 16, 13, coat[1]); box(8, 23, 2, 13, coat[0]); box(22, 23, 2, 13, coat[2]); box(8, 23, 16, 2, acc[1]); box(8, 34, 16, 2, acc[1]); box(15, 26, 2, 7, acc[1]); box(14, 27, 1, 1, acc[1]); box(14, 32, 4, 1, acc[1]); for (const X of [11, 20]) box(X, 28, 1, 3, gold[1]); box(10, 36, 12, 2, gold[1]); }
  }
  if (o === 'dread') { // black coat, spiked shoulders and a torn cape
    const st = ramp('#4a4458');
    if (side) { box(18, 26, 1, 18, glow[1]); box(11, 43, 9, 1, glow[2]); box(11, 34, 9, 2, st[2]); limb(14, 26, 8, 24, 5, st); limb(9, 23, 5, 18, 2, st); }
    else if (front) { box(13, 25, 1, 19, glow[2]); box(18, 25, 1, 19, glow[2]); box(14, 25, 4, 19, night[3]); box(10, 34, 12, 2, st[2]); box(14, 33, 4, 4, glow[1]); box(15, 34, 2, 2, glow[0]); box(10, 43, 12, 1, glow[2]); for (const d of [-1, 1]) { const X = q => 15.5 + d * q; limb(X(5), 25, X(10), 25, 5, st); limb(X(9), 23, X(12.5), 17, 2, st); limb(X(11), 25, X(15), 22, 2, st); } px(12, 29, st[0]); px(12, 31, st[0]); px(20, 29, st[0]); px(20, 31, st[0]); }
    else { rag(6, 20, 24, 50, night); for (let q = -6; q <= 6; q++) { const e = Math.round(3.6 * (1 - (q / 6.6) ** 2)); for (let j = -e; j <= e; j++) px(15.5 + q, 35 + j, Math.abs(j) === e ? glow[2] : glow[1]); } box(15, 32, 2, 7, '#0a0610'); for (const d of [-1, 1]) { const X = q => 15.5 + d * q; limb(X(5), 25, X(10), 25, 5, st); limb(X(9), 23, X(12.5), 17, 2, st); } }
  }
  // neck and scarf, then the head
  if (!rear) { box(side ? 14 : 14, 21, 4, 4, TONE[2]); box(side ? 14 : 14, 21, 4, 1, TONE[3]); }
  if (x === 'scarf') { cloth(side ? 11 : 10, 22, side ? 9 : 12, 4, red); if (!rear) cloth(side ? 11 : 19, 25, 3, 8, red); }
  const ear = (X, k) => { box(X, 14, 2, 4, TONE[k]); px(X + (k > 1 ? 0 : 1), 15, TONE[3]); };
  if (!rear) {
    for (let Y = 4; Y < 24; Y++) for (let X = 5; X < 27; X++) { const on = side ? inE(X, Y, 17, 13, 7.6, 9) || inE(X, Y, 18.5, 18, 5, 4.2) : inE(X, Y, 15.5, 13, 8, 8.4) || inE(X, Y, 15.5, 17.5, 5.6, 5.2); if (on) px(X, Y, TONE[(side ? X < 15 : X > 21) || Y > 21 ? 2 : X < (side ? 0 : 11) && Y > 11 && Y < 19 ? 0 : 1]); }
    const eye = look.eye || ['#5a3a28', '#3f6a4a', '#3a5a9a', '#6a4a2c'][(look.hair.charCodeAt(2) + style.length) % 4], girl = ['buns', 'long', 'pony', 'blunt', 'bob', 'twin', 'braid', 'wavy'].includes(style);
    if (side) { px(24, 16, TONE[1]); px(25, 17, TONE[1]); px(24, 18, TONE[2]); box(20, 14, 3, 1, '#2a1a28'); box(20, 15, 1, 3, '#ffffff'); box(21, 15, 2, 3, eye); px(21, 15, '#1c1220'); box(19, 11, 4, 1, hair[3]); box(21, 20, 3, 1, TONE[3]); px(19, 19, '#f7b09c'); ear(13, 1); if (girl) px(19, 14, '#2a1a28'); }
    else {
      ear(6, 1); ear(24, 2); for (const [X, f] of [[10, 0], [18, 1]]) { box(X, 14, 4, 1, '#2a1a28'); box(X, 15, 4, 3, '#ffffff'); box(X + (f ? 0 : 2), 15, 2, 3, eye); px(X + (f ? 1 : 2), 16, '#1c1220'); px(X + (f ? 0 : 3), 15, mix(eye, '#ffffff', .5)); box(X, 11 + (f ? 0 : 0), 4, 1, hair[2]); if (girl) px(X + (f ? 4 : -1), 14, '#2a1a28'); }
      px(16, 18, TONE[2]); px(15, 19, TONE[2]); box(14, 21, 4, 1, TONE[3]); px(15, 22, TONE[2]); box(9, 19, 2, 1, '#f9bfa8'); box(21, 19, 2, 1, '#f0a890');
    }
  }
  // hair on the head: every shape overlaps the skull, so it stays attached in all directions
  const fr = { short: X => 10.5 + (X % 4 < 2 ? 1 : 0), messy: X => 10 + [0, 2, 3, 1, 0, 2, 4, 2, 0, 1, 3, 2, 0, 2, 3, 1][(X + 7) % 16] * .8, spiky: X => 9.5 + Math.abs((X + 1) % 5 - 2) * 1.1, side: X => 9 + Math.max(0, 21 - X) * .42, buns: X => 11.5 + (Math.abs(X - 15.5) > 5.4 ? 3 : (X % 3 === 0 ? .8 : 0)), long: X => 8 + Math.abs(X - 17) * .75, pony: X => 8.5 + Math.max(0, X - 11) * .42, sweep: X => 7.5 + Math.max(0, X - 17) * .55, quiff: X => 6.5 + (X % 3 === 0 ? 1 : 0), wolf: X => 9 + [0, 2, 3.5, 1, 0, 2.5, 4, 1.5][(X + 7) % 8] * .9, blunt: X => 13.4, bob: X => 11.6, twin: X => 8 + Math.abs(X - 15.5) * .5, braid: X => 8.5 + Math.max(0, 20 - X) * .42, mohawk: X => 3, topknot: X => 6.5, curly: X => 10 + (Math.sin(X * 1.7) + 1) * 1.2, buzz: X => 7.4, wavy: X => 8 + Math.abs(X - 13) * .6, locs: X => 9.5 + (X % 3 ? 0 : 2) }[style];
  let top;
  if (rear) top = (X, Y) => inE(X, Y, 15.5, 11.5, 10, 10.5) || (Math.abs(X - 15.5) < 8.5 - Math.max(0, Y - 19) * .8 && Y > 10 && Y < 24);
  else if (side) { const line = { short: 11, messy: 11, spiky: 10, side: 12, buns: 11.5, long: 11, pony: 10.5, sweep: 8, quiff: 7, wolf: 11.5, blunt: 13.4, bob: 12, twin: 10.5, braid: 10.5, mohawk: 4, topknot: 7, curly: 12, buzz: 8, wavy: 11, locs: 11 }[style]; top = (X, Y) => (inE(X, Y, 14.5, 11, 9.8, 9.8) && (X < 13 || Y < line + (X > 15 ? Math.sin(X * 1.9) * .9 : 0) + (X < 16 ? 3 : 0) - (X > 21 ? 1 : 0))) || (X >= 6 && X < 13 && Y > 10 && Y < 21 - Math.max(0, 9 - X) * .8); }
  else top = (X, Y) => inE(X, Y, 15.5, 11, 10, 10) && (Y < fr(X) || (Math.abs(X - 15.5) > 7.6 && Y < (style === 'short' || style === 'spiky' || style === 'side' ? 14 : 17)));
  const L = [top];
  if (style === 'messy') L.push(...(side ? [[8, 4, 3, 0, 7], [13, 2, 9, -3, 7], [18, 3, 18, -2, 7], [21, 5, 25, 2, 6], [6, 10, 1, 9, 7], [7, 15, 2, 16, 6]] : [[9, 5, 4, 1, 7], [13, 2, 10, -3, 7], [18, 2, 20, -3, 7], [22, 5, 27, 2, 7], [7, 10, 3, 9, 6], [24, 10, 28, 9, 6]]).map(a => tuft(...a)));
  if (style === 'spiky') L.push(...(side ? [[8, 5, 1, 1, 8], [12, 3, 8, -4, 8], [17, 3, 17, -4, 8], [21, 5, 26, -1, 8], [6, 11, 0, 10, 8]] : [[8, 6, 2, 1, 8], [12, 3, 9, -4, 8], [16, 2, 16, -4, 8], [20, 3, 23, -4, 8], [23, 6, 29, 1, 8]]).map(a => tuft(...a)));
  if (style === 'sweep') L.push(...(side ? [[12, 6, 2, 0, 9], [16, 5, 9, -2, 9], [20, 5, 17, -2, 8], [22, 6, 24, 0, 6], [7, 9, 1, 7, 8]] : [[20, 6, 27, 0, 9], [16, 5, 21, -2, 9], [12, 5, 13, -2, 8], [8, 7, 5, 1, 7], [23, 9, 29, 6, 7]]).map(a => tuft(...a)));
  if (style === 'quiff') { L.length = 0; L.push(rear ? (X, Y) => inE(X, Y, 15.5, 7.5, 8.6, 6.6) : side ? (X, Y) => inE(X, Y, 14.5, 6.5, 9, 5.6) && Y < 8.5 : (X, Y) => inE(X, Y, 15.5, 6.5, 8.8, 5.6) && Y < 8 + (X % 3 === 0 ? 1 : 0)); L.push(...(side ? [[20, 6, 27, 1, 8], [16, 5, 22, -1, 9], [10, 6, 5, 1, 9], [7, 9, 3, 6, 7]] : rear ? [[20, 7, 25, 2, 9], [15, 5, 18, -1, 10], [10, 7, 6, 2, 9]] : [[9, 7, 5, 3, 8], [13, 5, 16, -1, 10], [18, 5, 25, 0, 11], [22, 7, 28, 4, 8]]).map(a => tuft(...a))); }
  if (style === 'side' && !rear) L.push(tuft(20, 4, 7, 13, 7)); if (style === 'buns') for (const X of side ? [8] : [6, 25]) L.push((a, b) => inE(a, b, X, 1.5, 4.6, 4.4));
  if (style === 'pony') { if (side) L.push(any([tuft(9, 9, 1, 13, 9), (X, Y) => inE(X, Y, 4 - (Y - 16) * .06, 17, 3.4, 9)])); else if (rear) L.push((X, Y) => inE(X, Y, 15.5, 20, 4, 11.5)); else L.push((X, Y) => inE(X, Y, 26, 14, 2.8, 7) && X > 23); }
  if (style === 'long') { if (side) L.push((X, Y) => X >= 6 + Math.sin(Y * .35) * .8 && X < 13 - Math.max(0, Y - 22) * .2 && Y > 9 && Y < 32); else if (rear) L.push((X, Y) => Math.abs(X - 15.5) < 9.6 - Math.max(0, Y - 26) * .4 && Y > 9 && Y < 34 - (X % 3 === 0 ? 1 : 0)); else L.push((X, Y) => Math.abs(X - 15.5) > 7 && Math.abs(X - 15.5) < 10 && Y > 9 && Y < 29 - (X % 2)); }
  if (style === 'quiff') { const fade = (X, Y) => (side ? inE(X, Y, 14.5, 12, 9, 9) && X < 14 && Y < 19 : rear ? inE(X, Y, 15.5, 12, 9.4, 9.8) : inE(X, Y, 15.5, 12, 9, 9.4) && Math.abs(X - 15.5) > 7 && Y < 16); for (let Y = 0; Y < 24; Y++) for (let X = 0; X < W; X++) if (fade(X, Y)) px(X, Y, mix(TONE[2], look.hair, (X + Y) % 2 ? .7 : .55)); }
  // more hairstyles: each one has its own shape from the front, the side and the back
  const T3 = (f, s2, b2) => L.push(...(side ? s2 : rear ? b2 : f).map(a => tuft(...a)));
  if (style === 'wolf') T3([[8, 6, 2, 1, 8], [13, 3, 8, -4, 9], [18, 3, 18, -4, 9], [23, 5, 29, -1, 9], [24, 10, 31, 7, 7], [23, 15, 30, 18, 7], [8, 15, 2, 20, 7], [7, 10, 1, 10, 7]], [[8, 5, 1, -1, 9], [13, 3, 7, -4, 9], [18, 4, 14, -4, 9], [21, 6, 25, 0, 7], [6, 10, 0, 7, 9], [7, 15, 0, 16, 9], [8, 19, 1, 25, 8]], [[8, 6, 2, 1, 8], [13, 3, 8, -4, 9], [18, 3, 18, -4, 9], [23, 5, 29, -1, 9], [24, 12, 30, 13, 7], [7, 12, 1, 14, 7], [10, 20, 6, 27, 8], [15, 21, 14, 29, 8], [20, 21, 25, 27, 8]]);
  if (style === 'blunt') L.push(side ? (X, Y) => X >= 5 && X < 13.5 && Y > 9 && Y < 38 : rear ? (X, Y) => Math.abs(X - 15.5) < 9.8 && Y > 9 && Y < 39 : (X, Y) => Math.abs(X - 15.5) > 6.6 && Math.abs(X - 15.5) < 10.4 && Y > 9 && Y < 36);
  if (style === 'bob') L.push(side ? (X, Y) => X >= 4 && X < 14 && Y > 8 && Y < 22 - (X < 6 ? 2 : 0) : rear ? (X, Y) => Math.abs(X - 15.5) < 10.8 && Y > 8 && Y < 23 : (X, Y) => Math.abs(X - 15.5) > 6.6 && Math.abs(X - 15.5) < 11 && Y > 8 && Y < 22);
  if (style === 'twin') L.push(...(side ? [[4.5, 18, 3.6, 10.5]] : [[3.4, 18, 3.2, 10.5], [27.6, 18, 3.2, 10.5]]).map(e => (X, Y) => inE(X, Y, ...e)));
  if (style === 'braid') for (let i = 0; i < 6; i++) L.push((X, Y) => inE(X, Y, (side ? 8 : rear ? 15.5 : 23.5) + (i % 2 ? .8 : -.8), 18 + i * 3.4, 2.9 - i * .2, 2.4));
  if (style === 'wavy') L.push(side ? (X, Y) => X >= 4 + Math.sin(Y * .8) * 1.3 && X < 13 && Y > 9 && Y < 32 : rear ? (X, Y) => Math.abs(X - 15.5) < 10 + Math.sin(Y * .8) * 1.3 && Y > 9 && Y < 34 : (X, Y) => Math.abs(X - 15.5) > 7 && Math.abs(X - 15.5) < 10.6 + Math.sin(Y * .8) * 1.3 && Y > 9 && Y < 32);
  if (style === 'locs') L.push(side ? (X, Y) => X >= 4 && X < 14 && X % 3 && Y > 8 && Y < 25 - (X % 4) : rear ? (X, Y) => Math.abs(X - 15.5) < 10.6 && X % 3 && Y > 8 && Y < 28 - (X % 4) : (X, Y) => Math.abs(X - 15.5) > 6.6 && Math.abs(X - 15.5) < 11 && X % 3 && Y > 8 && Y < 25 - (X % 4));
  if (style === 'curly') for (let i = 0; i <= 11; i++) { const q = (150 + i * 21.8) * Math.PI / 180, ox = side ? 13.5 : 15.5; if (side && i > 9) continue; L.push((X, Y) => inE(X, Y, ox + Math.cos(q) * 9.6, 9.5 + Math.sin(q) * 8.6, 4.3, 4.3)); }
  if (['mohawk', 'topknot', 'buzz'].includes(style)) {
    L.length = 0; const f2 = (X, Y) => (side ? inE(X, Y, 14.5, 11.5, 9.4, 9.6) && (X < 13 ? Y < 19 : Y < 8) : rear ? inE(X, Y, 15.5, 12, 9.6, 10) : inE(X, Y, 15.5, 11.5, 9.4, 9.6) && (Math.abs(X - 15.5) > 7 ? Y < 16 : Y < 7.6));
    for (let Y = 0; Y < 24; Y++) for (let X = 0; X < W; X++) if (f2(X, Y)) px(X, Y, mix(TONE[2], look.hair, (X + Y) % 2 ? .82 : .66));
    if (style === 'mohawk') { T3([[15.5, 8, 15.5, -4, 9], [13, 7, 11, -2, 6], [18, 7, 20, -2, 6]], [[8, 7, 1, 2, 9], [11, 5, 6, -4, 9], [15, 5, 13, -4, 9], [19, 6, 20, -4, 9], [22, 8, 26, 0, 7], [6, 11, 0, 10, 8]], [[15.5, 8, 15.5, -4, 9]]); if (rear) L.push((X, Y) => Math.abs(X - 15.5) < 3 && Y > 0 && Y < 20); }
    if (style === 'topknot') { L.push(rear ? (X, Y) => inE(X, Y, 15.5, 8, 9, 7) : side ? (X, Y) => inE(X, Y, 14, 7, 9.4, 6) && Y < 9.5 : (X, Y) => inE(X, Y, 15.5, 7, 9.2, 6) && Y < 7.6, (X, Y) => inE(X, Y, side ? 11 : 15.5, -.4, 4.4, 3.6)); }
  }
  P(any(L.length ? L : [() => false]), style === 'quiff' ? ramp('#3a3244') : hair);
  if (style === 'twin') for (const X of side ? [4] : [4, 24]) box(X, 9, 4, 2, gold[1]); if (style === 'braid') box(side ? 6 : rear ? 14 : 22, 37, 4, 2, red[1]); if (style === 'topknot') box(side ? 9 : 13, 2, 5, 1, red[1]);
  if (style === 'quiff') { const tip = ramp('#6d6280'); P(any((side ? [[19, 3, 25, 1, 3], [12, 3, 18, 0, 3]] : rear ? [[17, 3, 22, 2, 3]] : [[18, 3, 25, 2, 3], [12, 3, 18, 1, 3]]).map(a => tuft(...a))), tip); }
  if (style === 'sweep') { const k = ramp('#e2333c'); if (front) P(any([tuft(17, 5, 22, -2, 5), tuft(18, 9, 21, 2, 5)]), k); if (side) P(any([tuft(17, 5, 11, -2, 5), tuft(18, 8, 15, 1, 5)]), k); if (rear) P(any([tuft(14, 6, 9, -1, 5)]), k); }
  if (style === 'buns') for (const X of side ? [5] : [3, 22]) box(X, 5, 6, 1, red[1]); if (style === 'pony') { if (side) box(6, 8, 2, 5, red[1]); else if (rear) box(12, 9, 8, 2, red[1]); else box(24, 8, 3, 2, red[1]); }
  // accessories
  if (x === 'grin' && !rear) { const k = hair[2]; if (side) { box(19, 10, 5, 2, k); box(21, 19, 4, 1, '#ffffff'); box(20, 19, 1, 1, TONE[3]); box(21, 20, 3, 1, TONE[3]); } else { box(9, 10, 5, 2, k); box(18, 10, 5, 2, k); box(9, 11, 1, 1, TONE[1]); box(22, 11, 1, 1, TONE[1]); box(13, 20, 6, 3, TONE[1]); box(13, 20, 6, 1, '#7a2c30'); box(14, 20, 5, 1, '#ffffff'); box(14, 21, 4, 1, '#ffffff'); box(12, 19, 1, 1, TONE[3]); px(19, 19, TONE[3]); box(14, 22, 4, 1, TONE[3]); box(15, 18, 2, 1, TONE[2]); } }
  if (x === 'stud' && !rear) { if (side) { box(13, 18, 1, 2, gold[1]); } else { box(6, 18, 1, 2, gold[1]); } }
  if (x === 'nurse') { if (rear) box(11, 1, 9, 3, white[1]); else { const X = side ? 13 : 10; box(X, 0, side ? 9 : 12, 5, white[1]); box(X, 0, side ? 9 : 12, 1, white[0]); box(X, 4, side ? 9 : 12, 1, white[2]); const h = X + (side ? 5 : 5); box(h - 1, 1, 1, 2, '#f0648a'); box(h + 1, 1, 1, 2, '#f0648a'); box(h, 2, 1, 2, '#f0648a'); } }
  if (x === 'bun') { const X = side ? 7 : 15.5; P((a, b) => inE(a, b, X, 0, 4.5, 3.8), hair); box(Math.round(X - 3), 3, 6, 1, gold[1]); }
  if (x === 'band') { for (let X = 5; X < 27; X++) for (let j = 0; j < 3; j++) if (inE(X, 8 + j, side ? 14.5 : 15.5, 11, 10, 10)) px(X, 8 + j, red[j === 0 ? 0 : X > 21 ? 2 : 1]); if (side || rear) { limb(side ? 6 : 17, 10, side ? 2 : 19, 16, 2, red); } }
  if (x === 'glasses' && !rear) { const k = '#2a2f42', lens = (X, w) => { box(X, 13, w, 1, k); box(X, 18, w, 1, k); box(X, 13, 1, 6, k); box(X + w - 1, 13, 1, 6, k); }; if (side) { lens(19, 5); box(14, 14, 5, 1, k); } else { lens(9, 6); lens(17, 6); box(15, 14, 2, 1, k); } }
  if (x === 'beard' && !rear) { P(side ? (X, Y) => inE(X, Y, 20, 21, 4.6, 4.4) && Y > 18 : (X, Y) => (inE(X, Y, 15.5, 20.5, 6.6, 6.4) && Y > 18), hair, 17, 30); if (!side) box(14, 21, 4, 1, TONE[3]); }
  if (x === 'goggles') { const k = ramp('#3a4258'); for (let X = 5; X < 27; X++) for (let j = 0; j < 3; j++) if (inE(X, 7 + j, side ? 14.5 : 15.5, 11, 10, 10)) px(X, 7 + j, k[1]); if (!rear) for (const X of side ? [18] : [9, 17]) { box(X, 5, 6, 6, k[2]); box(X + 1, 6, 4, 4, '#58c8e4'); box(X + 1, 6, 2, 1, '#e4fbff'); } }
  if (x === 'cap') { const m = side ? 14.5 : 15.5; for (let Y = -2; Y < 10; Y++) for (let X = 3; X < 29; X++) if (inE(X, Y, m, 9.5, 10.6, 11) && Y < 9) px(X, Y, coat[Y < 1 || X < m - 6 ? 0 : X > m + 5 ? 2 : 1]); for (let X = 5; X < 26; X++) px(X, 8, coat[3]); if (front) { for (let j = 0; j < 3; j++) box(7 + j, 9 + j, 17 - j * 2, 1, coat[j ? 2 : 1]); box(14, 2, 4, 4, white[0]); box(15, 3, 2, 2, coat[2]); } if (side) for (let j = 0; j < 2; j++) box(19, 8 + j, 11 - j * 2, 1, coat[j ? 3 : 1]); }
  if (o === 'dread' && x === 'dragonmask') { // tall collar, horned dragon mask and burning eyes
    const go = ramp('#c89030'), bk = ramp('#1c1626');
    if (side) { for (let j = 0; j < 9; j++) box(8 + j * .3, 17 + j, 4, 1, j % 3 ? night[1] : night[2]); box(12, 18, 1, 8, glow[2]); for (let Y = 5; Y < 18; Y++) for (let X = 13; X < 28; X++) if (inE(X, Y, 18, 12, 9, 7) && X > 14) px(X, Y, bk[Y < 8 ? 0 : X < 17 ? 2 : 1]); box(25, 16, 3, 2, bk[1]); box(14, 17, 12, 1, go[1]); for (const X of [18, 21, 24]) box(X, 18, 1, 2, '#f4ead0'); limb(16, 7, 11, 1, 3, go); limb(11, 1, 5, -2, 2, go); box(19, 12, 5, 1, '#0a0610'); box(20, 13, 5, 2, glow[1]); box(22, 13, 2, 1, '#fff0a0'); }
    else if (front) { for (const d of [-1, 1]) for (let j = 0; j < 10; j++) { const X = 15.5 + d * (10.5 - j * .55); box(Math.round(X - 2), 16 + j, 4, 1, night[j < 2 ? 0 : 1]); px(X - d * 2, 16 + j, glow[2]); }
      for (let Y = 5; Y < 19; Y++) for (let X = 5; X < 27; X++) if (inE(X, Y, 15.5, 11.5, 9.4, 7) || (Math.abs(X - 15.5) < 2.6 - (Y - 16) * .5 && Y > 14 && Y < 20)) px(X, Y, bk[Y < 8 ? 0 : X > 20 ? 2 : 1]);
      for (const d of [-1, 1]) { const X = q => Math.round(15.5 + d * q - .5); limb(X(6), 7, X(10), 1, 3, go); limb(X(10), 1, X(8), -4, 2, go); for (let q = 0; q < 6; q++) { px(X(3 + q), 14 - q * .5, '#0a0610'); px(X(3 + q), 15 - q * .5, q === 2 || q === 3 ? '#fff0a0' : glow[1]); if (q < 5) px(X(3 + q), 16 - q * .5, glow[q < 3 ? 1 : 2]); } px(X(6), 18, '#f4ead0'); px(X(6), 19, '#f4ead0'); px(X(4), 18, '#f4ead0'); for (let q = 0; q < 8; q++) px(X(1 + q), 7 + q * .25, go[1]); }
      box(14, 4, 4, 3, go[1]); box(15, 4, 2, 2, glow[0]); box(12, 21, 7, 1, '#5a1c2c'); px(11, 20, '#5a1c2c'); px(19, 20, '#5a1c2c'); }
    else { for (let j = 0; j < 8; j++) box(6 + j * .4, 17 + j, 20 - j * .8, 1, night[j < 2 ? 0 : 1]); for (const d of [-1, 1]) { const X = q => Math.round(15.5 + d * q - .5); limb(X(6), 7, X(10), 1, 3, go); limb(X(10), 1, X(8), -4, 2, go); } }
  }
  if (o === 'dread' && x === 'bonemask') { // deep hood over a bone dragon mask
    const cx = side ? 14.5 : 15.5, bone = ramp('#e8dfc8');
    for (let Y = -4; Y < 26; Y++) for (let X = 2; X < 30; X++) if (inE(X, Y, cx, 12, 11.4, 12.6) || (Y > 14 && Y < 26 && Math.abs(X - cx) < 9.4) || (Y < 2 && Math.abs(X - cx + (side ? 3 : 0)) < (Y + 5) * .9)) px(X, Y, night[X < cx - 5 ? 0 : X > cx + 6 ? 3 : (X + Y * 2) % 7 === 0 ? 2 : 1]);
    if (side) { for (let Y = 4; Y < 24; Y++) for (let X = 17; X < 28; X++) if (inE(X, Y, 21, 14, 6, 8.6)) px(X, Y, '#050308'); for (let Y = 6; Y < 23; Y++) for (let X = 19; X < 29; X++) if (inE(X, Y, 21.5, 14, 5.4, 7.6) && X > 19) px(X, Y, bone[Y > 18 ? 2 : 1]); box(25, 16, 3, 2, bone[1]); box(21, 11, 5, 4, '#050308'); box(23, 12, 2, 2, glow[1]); px(23, 12, '#ffe0a0'); for (const X of [21, 23, 25]) box(X, 18, 1, 3, '#3a2c34'); limb(20, 7, 16, 3, 2, bone); }
    else if (front) { for (let Y = 3; Y < 25; Y++) for (let X = 6; X < 26; X++) if (inE(X, Y, 15.5, 14, 8.6, 9.6)) px(X, Y, '#050308'); for (let Y = 5; Y < 24; Y++) for (let X = 7; X < 25; X++) if (inE(X, Y, 15.5, 13, 7, 7) || (inE(X, Y, 15.5, 18, 4.8, 5))) px(X, Y, bone[X < 12 && Y < 13 ? 0 : X > 19 || Y > 20 ? 2 : 1]);
      for (const d of [-1, 1]) { const X = q => Math.round(15.5 + d * q - .5); for (let q = 0; q < 5; q++) for (let j = 0; j < 4 - (q > 3) - (q < 1); j++) px(X(2 + q), 14 + j - q * .6, '#050308'); box(Math.min(X(3), X(4)), 13, 2, 2, glow[1]); px(X(3), 13, '#ffe0a0'); limb(X(5), 6, X(8), 1, 2, bone); }
      px(14, 17, '#3a2c34'); px(17, 17, '#3a2c34'); box(11, 19, 10, 1, '#3a2c34'); for (const X of [12, 14, 16, 18]) box(X, 18, 1, 4, '#3a2c34'); px(19, 7, '#8a7a68'); px(20, 8, '#8a7a68'); px(19, 9, '#8a7a68'); }
  }
  // more outfits, worn over the base clothes
  if (look.fit) {
    const A2 = ramp(look.fit[1]), B2 = ramp(look.fit[2] || '#f4f1f2'), T = (x1, y1, w, h, k) => { if (!rear || true) box(x1, y1, w, h, k); }, L0 = side ? 11 : 10, W0 = side ? 9 : 12, F = !side && front;
    ({ puffer() { for (let j = 0; j < 14; j += 3) { cloth(L0 - 1, 24 + j, W0 + 2, 3, A2); T(L0 - 1, 26 + j, W0 + 2, 1, A2[3]); } T(L0, 22, W0, 3, A2[0]); if (F) T(15, 24, 1, 14, B2[1]); },
      track() { cloth(L0, 24, W0, 13, A2); if (side) { T(12, 24, 1, 13, B2[0]); T(14, 24, 1, 13, B2[0]); } else { T(11, 24, 1, 13, B2[0]); T(20, 24, 1, 13, B2[0]); if (F) { T(15, 24, 1, 13, B2[1]); T(13, 22, 6, 2, A2[2]); } } T(L0, 36, W0, 2, B2[1]); if (!side) { T(10, 39, 1, 8, B2[0]); T(21, 39, 1, 8, B2[0]); } },
      qipao() { cloth(L0, 23, W0, 21, A2, 1); T(L0, 22, W0, 2, B2[1]); if (F) { for (let i = 0; i < 6; i++) T(15 + i, 24 + i, 1, 1, B2[0]); T(18, 28, 3, 1, B2[0]); T(13, 33, 2, 2, B2[0]); T(16, 36, 2, 2, B2[0]); T(12, 39, 2, 2, B2[0]); T(20, 38, 1, 7, A2[3]); } T(L0 - 1, 43, W0 + 2, 1, B2[1]); },
      leather() { cloth(L0, 24, W0, 13, A2); if (F) { cloth(14, 24, 4, 13, B2); T(12, 23, 2, 6, A2[0]); T(18, 23, 2, 6, A2[0]); T(11, 34, 3, 1, '#c8ccd8'); T(18, 34, 3, 1, '#c8ccd8'); px(13, 26, '#e8ecf4'); px(18, 26, '#e8ecf4'); } T(L0, 37, W0, 1, '#c8ccd8'); },
      overalls() { cloth(L0, 24, W0, 7, B2); cloth(L0, 30, W0, 9, A2); if (F) { T(12, 27, 8, 4, A2[1]); T(12, 24, 1, 4, A2[1]); T(19, 24, 1, 4, A2[2]); px(12, 27, gold[1]); px(19, 27, gold[1]); T(14, 32, 4, 3, A2[2]); } else if (rear) { T(12, 24, 1, 7, A2[1]); T(19, 24, 1, 7, A2[2]); } },
      school() { cloth(L0, 24, W0, 14, A2); if (F) { for (let j = 0; j < 5; j++) T(13 + j * .5, 24 + j, 6 - j, 1, B2[0]); T(15, 25, 2, 7, red[1]); T(15, 25, 2, 1, red[2]); px(18, 33, gold[1]); px(18, 35, gold[1]); T(19, 28, 2, 2, gold[1]); } T(L0, 37, W0, 1, B2[1]); },
      armor() { const s2 = ramp('#aab4cc'); cloth(L0 - 1, 23, W0 + 2, 12, A2); for (let j = 0; j < 4; j++) T(L0 - 1, 25 + j * 3, W0 + 2, 1, B2[1]); T(L0 - 1, 34, W0 + 2, 3, '#5a2a20'); if (F) { T(14, 33, 4, 4, gold[1]); T(14, 25, 4, 4, gold[0]); px(15, 26, red[1]); px(16, 27, red[1]); } if (!side) { box(5, 23, 5, 5, A2[0]); box(22, 23, 5, 5, A2[2]); box(5, 27, 5, 1, gold[1]); box(22, 27, 5, 1, gold[1]); } else box(12, 23, 6, 5, A2[0]); cloth(L0, 37, W0, 5, A2, 2); },
      cloak() { cloth(side ? 6 : 7, 23, side ? 13 : 18, 20, A2, 1); T(side ? 6 : 7, 42, side ? 13 : 18, 1, B2[1]); T(L0, 22, W0, 2, B2[1]); if (F) { T(15, 24, 2, 19, A2[3]); T(14, 23, 4, 3, gold[1]); } } })[look.fit[0]]();
  }
  // hats and things on the face
  if (look.hat) {
    const [h0, k0] = look.hat, K = ramp(k0), cx = side ? 14.5 : 15.5, R0 = Math.round, dome = (cy, rx, ry, lim, k = K) => { for (let Y = -4; Y < lim; Y++) for (let X = 1; X < 31; X++) if (inE(X, Y, cx, cy, rx, ry)) px(X, Y, k[X < cx - 5 ? 0 : X > cx + 5 ? 2 : 1]); };
    ({ beanie() { dome(9, 10.6, 11, 8); for (let X = 4; X < 28; X++) for (let j = 0; j < 3; j++) if (Math.abs(X - cx) < 11) px(X, 6 + j, K[X % 3 ? 1 : 2]); for (let Y = -4; Y < 1; Y++) for (let X = 10; X < 21; X++) if (inE(X, Y, cx, -2, 3, 2.6)) px(X, Y, white[1]); },
      bucket() { dome(8, 9.6, 10.5, 6); for (let Y = 5; Y < 10; Y++) for (let X = 1; X < 31; X++) if (Math.abs(X - cx) < 10 + (Y - 5) * .7) px(X, Y, K[Y < 6 ? 0 : Y > 8 ? 3 : 2]); box(R0(cx - 9), 4, 18, 1, white[1]); },
      straw() { const s = ramp('#e2b85a'); for (let Y = -4; Y < 8; Y++) { const w = 3 + (Y + 4) * 1.15; for (let X = 0; X < 32; X++) if (Math.abs(X - cx) < w) px(X, Y, s[(X + Y) % 3 ? 1 : 2]); } for (let X = 0; X < 32; X++) if (Math.abs(X - cx) < 15.5) { px(X, 8, s[0]); px(X, 9, s[3]); } box(R0(cx - 9), 5, 19, 1, K[1]); },
      crown() { for (let X = R0(cx - 8); X <= R0(cx + 8); X++) { const t = -2 + Math.abs((X + 1) % 6 - 3) * 1.6; for (let Y = R0(t); Y < 6; Y++) px(X, Y, gold[Y < t + 1 ? 0 : X > cx + 4 ? 2 : 1]); } for (const q of [-5, 0, 5]) box(R0(cx + q), 3, 2, 2, K[1]); },
      ears() { for (const d of side ? [-1, 4] : [-7, 7]) for (let j = 0; j < 8; j++) for (let i = -j * .55; i <= j * .55; i++) px(cx + d + i, -4 + j, Math.abs(i) < j * .28 && j > 2 ? '#ffb0c0' : K[1]); if (!side) for (let X = 6; X < 26; X++) if (Math.abs(X - cx) < 9) px(X, 4 - (Math.abs(X - cx) < 6 ? 1 : 0), K[2]); },
      phones() { for (let a = 0; a < 3.2; a += .04) { const X = cx - Math.cos(a) * 10.5, Y = 11 - Math.sin(a) * 12.5; box(R0(X), R0(Y), 2, 2, K[1]); } for (const q of side ? [13] : [4, 24]) { box(q, 11, 4, 7, K[1]); box(q, 11, 1, 7, K[0]); box(q + 1, 13, 2, 3, white[0]); } },
      flower() { const X = side ? 10 : 23; for (const [a, b2] of [[0, -3], [3, 0], [0, 3], [-3, 0]]) for (let Y = -2; Y < 3; Y++) for (let q = -2; q < 3; q++) if (q * q + Y * Y < 5) px(X + a + q, 6 + b2 + Y, K[Y < 0 ? 0 : 1]); box(X - 1, 5, 3, 3, gold[1]); },
      helmet() { dome(11, 11.4, 12.6, 12); box(R0(cx - 1), -2, 3, 13, white[1]); if (!rear) { if (side) box(19, 9, 7, 3, '#5ac8f0'); else { box(6, 9, 19, 3, '#5ac8f0'); box(7, 9, 7, 1, '#e4fbff'); } } },
      lion() { dome(9, 11.4, 12, 9); for (const d of side ? [-8] : [-11, 11]) for (let Y = -3; Y < 7; Y++) for (let X = 0; X < 32; X++) if (inE(X, Y, cx + d, 2, 3.6, 4)) px(X, Y, gold[Y < 1 ? 0 : 1]); if (!rear) { for (const d of side ? [6] : [-5, 5]) { for (let Y = 0; Y < 6; Y++) for (let X = 5; X < 28; X++) if (inE(X, Y, cx + d, 3, 3, 2.8)) px(X, Y, white[0]); box(R0(cx + d), 2, 2, 2, '#1c1220'); } box(R0(cx - 2), -3, 5, 3, '#3fc4a0'); } for (let X = 3; X < 29; X++) if (Math.abs(X - cx) < 11.6) { px(X, 8, white[X % 2 ? 0 : 2]); px(X, 9, white[1]); } },
      ninja() { dome(11, 10.4, 11, 11); if (!rear) box(side ? 16 : 11, 6, side ? 7 : 9, 3, '#c8d0e0'); else { box(14, 8, 2, 9, K[1]); box(18, 8, 2, 7, K[2]); } for (let X = 4; X < 28; X++) if (Math.abs(X - cx) < 10.4) px(X, 9, K[3]); },
      beret() { for (let Y = -3; Y < 7; Y++) for (let X = 1; X < 31; X++) if (inE(X, Y, cx - 2, 3, 12.6, 5)) px(X, Y, K[Y < 0 ? 0 : X > cx + 4 ? 2 : 1]); box(R0(cx - 2), -4, 2, 2, K[2]); } })[h0]();
  }
  if (look.face && !rear) ({ shades() { if (side) { box(18, 14, 7, 4, '#1c1c2c'); box(19, 14, 2, 1, '#8a9ac8'); box(13, 14, 6, 1, '#1c1c2c'); } else { box(9, 14, 6, 4, '#1c1c2c'); box(17, 14, 6, 4, '#1c1c2c'); box(15, 14, 2, 1, '#1c1c2c'); box(10, 14, 2, 1, '#8a9ac8'); box(18, 14, 2, 1, '#8a9ac8'); } },
    mask() { box(side ? 17 : 10, 18, side ? 8 : 12, 5, white[1]); box(side ? 17 : 10, 20, side ? 8 : 12, 1, white[2]); }, scar() { for (let i = 0; i < 6; i++) px((side ? 21 : 20) + i * .3, 12 + i, '#c8645a'); }, paint() { for (const X of side ? [20] : [9, 20]) { box(X, 18, 3, 1, '#e2333c'); box(X, 20, 3, 1, '#e2333c'); } }, freckles() { for (const [X, Y] of side ? [[20, 18], [22, 19], [21, 20]] : [[10, 18], [12, 19], [19, 19], [21, 18], [11, 20], [20, 20]]) px(X, Y, '#c88a68'); }, plaster() { box(side ? 21 : 19, 18, 4, 2, '#f4d8a0'); px(side ? 22 : 20, 18, '#d8a868'); } })[look.face]();
  // dark outline around the finished figure
  c.setTransform(1, 0, 0, 1, 0, 0); const im = c.getImageData(0, 0, W, H), d = im.data, out = new Uint8ClampedArray(d), A = (X, Y) => X >= 0 && Y >= 0 && X < W && Y < H && d[(Y * W + X) * 4 + 3] > 0;
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) if (!A(X, Y)) { const n = [[X - 1, Y], [X + 1, Y], [X, Y - 1], [X, Y + 1]].find(q => A(...q)); if (n) { const i = (Y * W + X) * 4, j = (n[1] * W + n[0]) * 4; for (let q = 0; q < 3; q++) out[i + q] = d[j + q] * .22 + [22, 14, 34][q] * .78; out[i + 3] = 255; } }
  im.data.set(out); c.putImageData(im, 0, 0); FOLK.set(key, cv); return cv;
}
function drawPerson(c, x, y, dir, step, look) {
  c.fillStyle = 'rgba(20,16,50,.28)'; pxe(c, x + 8, y + 14.5, 6.5, 2.4); c.drawImage(personPic(look, dir, step), x, y - 11.5, 16, 28);
}
