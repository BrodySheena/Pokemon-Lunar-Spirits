// All art is drawn in code onto small pixel grids.
function mix(c, t, a) {
  const f = s => [1, 3, 5].map(i => parseInt(s.substr(i, 2), 16)), A = f(c), B = f(t);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * a).toString(16).padStart(2, '0')).join('');
}
function pen() {
  const g = Array.from({ length: 32 }, () => Array(32).fill(null));
  const set = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < 32 && y < 32) g[y][x] = c; };
  return {
    g, p: set,
    e(cx, cy, rx, ry, c) {
      for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + .3), v = (y - cy) / (ry + .3);
        if (u * u + v * v > 1) continue;
        const s = v - u * .3;
        set(x, y, s > .5 ? mix(c, '#2a1040', .32) : s < -.6 ? mix(c, '#fff4d0', .35) : c);
      }
    },
    b(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c); },
    l(x1, y1, x2, y2, c, w = 1) {
      const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) || 1;
      for (let i = 0; i <= n; i++) this.b(Math.round(x1 + (x2 - x1) * i / n), Math.round(y1 + (y2 - y1) * i / n), w, w, c);
    },
    eye(x, y) { this.b(x, y, 2, 3, '#ffffff'); this.b(x + 1, y + 1, 1, 2, '#1a1028'); },
  };
}
const RED = '#d8343a', GOLD = '#ffc94a', CREAM = '#fbeed2', INK = '#1a1028';
const DRAW = {
  nian(k) {
    const P = '#7c3fa8';
    for (const x of [4, 9, 17, 22]) { k.b(x, 24, 4, 7, '#54287a'); k.b(x, 30, 4, 1, GOLD); }
    k.e(12, 20, 11, 7, P); k.e(20, 13, 11, 10, '#e8622c'); k.e(21, 13, 8, 7, P);
    k.l(20, 6, 18, 0, GOLD, 2); k.e(16, 14, 2, 2, GOLD);
    k.b(20, 17, 10, 3, INK); for (const x of [21, 24, 27]) { k.b(x, 17, 1, 2, '#ffffff'); }
    k.b(20, 10, 4, 3, GOLD); k.b(22, 11, 2, 2, INK); k.b(27, 10, 3, 3, GOLD); k.b(28, 11, 2, 2, INK); k.l(19, 8, 24, 9, INK);
    k.l(1, 11, 4, 17, '#e8622c', 3); k.p(8, 18, GOLD); k.p(11, 21, GOLD); k.p(6, 22, GOLD);
  },
};
const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const SPR = {};
for (const id in DRAW) {
  const k = pen(); DRAW[id](k);
  const make = flip => {
    const c = canvasOf(34, 34), x = c.getContext('2d'), at = (i, j) => k.g[j] && k.g[j][i];
    for (let j = -1; j < 33; j++) for (let i = -1; i < 33; i++) {
      const col = at(i, j) || ((at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1)) && INK);
      if (col) { x.fillStyle = col; x.fillRect(flip ? 32 - i : i + 1, j + 1, 1, 1); }
    }
    return c;
  };
  SPR[id] = { r: make(false), l: make(true) };
}

// The 23 spirits are pictures. One picture pixel is the same real size for all of them.
const TITLE_ART = new Image();
const titleReady = new Promise(done => { TITLE_ART.onload = TITLE_ART.onerror = done; TITLE_ART.src = 'assets/title.jpg'; });
const artReady = Promise.all([titleReady, ...DEX.map(d => new Promise(done => {
  const i = new Image(); i.onload = () => {
    const r = canvasOf(i.width, i.height), l = canvasOf(i.width, i.height), x = l.getContext('2d');
    r.getContext('2d').drawImage(i, 0, 0); x.scale(-1, 1); x.drawImage(i, -i.width, 0); SPR[d.id] = { r, l }; done();
  }; i.src = d.img;
}))]);
// Later stages are always drawn bigger; whole-number scaling keeps the pixels crisp.
function monSize(id) { const i = SPR[id].r, k = id === 'nian' ? 2.5 : i.height < 60 ? 1 : i.height < 90 ? .75 : .5; return [i.width * k, i.height * k]; }
function drawMon(c, id, side, cx, feet, zoom = 1) { const [w, h] = monSize(id); c.drawImage(SPR[id][side], Math.round(cx - w * zoom / 2), Math.round(feet - h * zoom), w * zoom, h * zoom); }
function drawFit(c, id, x, y, box) { const i = SPR[id].r, k = Math.min(box / i.width, box / i.height, 1); c.drawImage(i, x + (box - i.width * k) / 2, y + (box - i.height * k) / 2, i.width * k, i.height * k); }

// People: 16x20, feet at the bottom of their tile
function drawPerson(c, x, y, dir, step, look) {
  const R = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(x + a, y - 4 + b, w, h); };
  R(3, 18, 10, 2, 'rgba(0,0,0,.3)');
  const a = step === 1 ? 1 : 0, b = step === 2 ? 1 : 0;
  R(5, 15, 3, 4 - a, look.legs || '#2c2a50'); R(8, 15, 3, 4 - b, look.legs || '#2c2a50');
  R(4, 9, 8, 7, look.coat); R(3, 10 + a, 1, 4, look.coat); R(12, 10 + b, 1, 4, look.coat);
  R(4, 2, 8, 7, '#f0c49a');
  R(3, 1, 10, 3, look.hair); R(4, 0, 8, 1, look.hair);
  if (dir === 'up') R(3, 2, 10, 6, look.hair);
  else if (dir === 'left') { R(8, 2, 5, 5, look.hair); R(5, 5, 1, 2, INK); }
  else if (dir === 'right') { R(3, 2, 5, 5, look.hair); R(10, 5, 1, 2, INK); }
  else { R(3, 3, 1, 4, look.hair); R(12, 3, 1, 4, look.hair); R(6, 5, 1, 2, INK); R(9, 5, 1, 2, INK); R(7, 9, 2, 6, GOLD); }
}

// Tiles
const TILES = {};
function tile(ch, f, fn) {
  const key = ch + f; if (TILES[key]) return TILES[key];
  const c = canvasOf(16, 16), x = c.getContext('2d');
  fn((a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); });
  return TILES[key] = c;
}
const grassBase = r => { r(0, 0, 16, 16, '#2e6652'); for (const [a, b] of [[2,3],[9,1],[13,8],[5,11],[11,13]]) { r(a, b, 1, 2, '#3f8062'); r(a + 1, b + 1, 1, 1, '#255545'); } };
const pave = r => { r(0, 0, 16, 16, '#6b5d86'); r(0, 0, 16, 1, '#5a4d74'); r(0, 8, 16, 1, '#5a4d74'); r(4, 0, 1, 8, '#5a4d74'); r(12, 8, 1, 8, '#5a4d74'); r(6, 2, 3, 1, '#7b6d98'); };
const floor = r => { r(0, 0, 16, 16, '#a8713f'); for (const y of [0, 5, 10]) r(0, y, 16, 1, '#8a5830'); r(5, 1, 1, 4, '#8a5830'); r(11, 6, 1, 4, '#8a5830'); };
const TILE_ART = {
  '.': pave, ',': grassBase, 'f': floor,
  '=': r => { r(0, 0, 16, 16, '#b08d6c'); for (const [a, b] of [[3,4],[10,2],[7,10],[13,12]]) r(a, b, 2, 1, '#957458'); },
  '"': r => { grassBase(r); for (const [a, b] of [[0,2],[5,1],[10,3],[2,9],[7,8],[12,10]]) { r(a, b, 1, 6, '#58b070'); r(a + 2, b + 1, 1, 5, '#74cc80'); r(a + 1, b + 3, 1, 4, '#3f9060'); r(a + 3, b + 3, 1, 3, '#3f9060'); } r(4, 4, 1, 1, '#ff7a8a'); r(12, 9, 1, 1, '#ff7a8a'); },
  '#': r => { grassBase(r); r(6, 11, 4, 5, '#5a3a2a'); r(1, 1, 14, 11, '#1d5040'); r(3, 0, 10, 13, '#1d5040'); r(3, 1, 9, 6, '#2f7a50'); r(4, 2, 5, 2, '#469a60'); for (const [a, b] of [[4,7],[10,4],[12,8],[7,9]]) { r(a, b, 2, 2, '#e0485c'); r(a, b, 1, 1, '#ff98a4'); } },
  '~': (r, f) => { r(0, 0, 16, 16, '#24508a'); r((2 + f * 3) % 12, 3, 5, 1, '#4f8ad0'); r((9 + f * 3) % 12, 8, 4, 1, '#4f8ad0'); r((4 + f * 3) % 12, 13, 5, 1, '#e8a050'); },
  'F': r => { pave(r); r(0, 5, 16, 2, '#c8a060'); r(0, 10, 16, 2, '#c8a060'); r(2, 3, 2, 12, '#8a6838'); r(12, 3, 2, 12, '#8a6838'); },
  'L': r => { pave(r); r(7, 5, 2, 11, '#3a2d50'); r(3, 0, 10, 9, '#d8343a'); r(5, 0, 6, 9, '#ff5a48'); r(4, 0, 8, 1, GOLD); r(4, 8, 8, 1, GOLD); r(7, 3, 2, 3, '#ffe28a'); },
  'K': r => { pave(r); r(4, 10, 8, 6, '#3b62b0'); r(3, 9, 10, 2, '#5f8ae0'); r(2, 1, 12, 8, '#2f7a40'); r(4, 0, 8, 10, '#3f9a48'); for (const [a, b] of [[4,3],[9,2],[11,6],[6,7]]) r(a, b, 2, 2, '#ffa030'); },
  'G': r => { pave(r); r(0, 2, 16, 4, RED); r(0, 9, 16, 4, RED); r(0, 2, 16, 1, GOLD); r(0, 9, 16, 1, GOLD); r(1, 0, 3, 16, '#8a2030'); r(12, 0, 3, 16, '#8a2030'); },
  'w': r => { r(0, 0, 16, 16, '#7a3040'); r(0, 0, 16, 2, '#54202e'); r(0, 13, 16, 3, '#54202e'); r(3, 5, 1, 5, '#94404e'); r(11, 5, 1, 5, '#94404e'); },
  'r': r => { r(0, 0, 16, 16, RED); r(1, 1, 14, 14, '#b8282e'); r(6, 6, 4, 4, GOLD); r(7, 7, 2, 2, RED); },
  'd': r => { floor(r); r(1, 4, 14, 10, '#3f9a68'); r(2, 5, 12, 8, '#5fc088'); r(7, 8, 2, 4, CREAM); r(5, 9, 6, 1, CREAM); },
  't': r => { floor(r); r(0, 2, 16, 10, '#6b3a22'); r(0, 2, 16, 2, '#945436'); r(2, 12, 2, 4, '#4a2616'); r(12, 12, 2, 4, '#4a2616'); r(5, 4, 5, 4, CREAM); r(6, 5, 3, 2, '#7ab868'); },
  'k': r => { floor(r); r(0, 1, 16, 15, '#8a4a28'); r(0, 1, 16, 4, '#c87a48'); r(3, 8, 10, 5, '#6b3a22'); r(6, 9, 4, 3, GOLD); },
  'b': r => { floor(r); r(1, 0, 14, 16, '#e8dcc8'); r(1, 6, 14, 10, RED); r(3, 1, 10, 4, '#ffffff'); r(1, 6, 14, 2, GOLD); },
  's': r => { r(0, 0, 16, 16, '#4a2616'); r(1, 2, 14, 5, '#2c1410'); r(1, 9, 14, 5, '#2c1410'); for (let i = 0; i < 4; i++) { r(2 + i * 3, 3, 2, 4, [RED, GOLD, '#4fb4ff', '#6fd36a'][i]); r(2 + i * 3, 10, 2, 4, ['#6fd36a', '#5ff0e0', RED, GOLD][i]); } },
};
const SOLID = new Set('#~FLKGwtkbsXW'.split(''));
function drawTile(c, ch, x, y, t) {
  const f = ch === '~' ? Math.floor(t / 500) % 4 : 0;
  c.drawImage(tile(ch, f, r => TILE_ART[ch](r, f)), x, y);
}
function drawBuilding(c, b, x, y) {
  const w = b.w * 16, h = b.h * 16, R = (a, d, e, f, col) => { c.fillStyle = col; c.fillRect(x + a, y + d, e, f); };
  R(0, 14, w, h - 14, b.wall); R(0, h - 3, w, 3, 'rgba(0,0,0,.3)');
  R(-3, 6, w + 6, 12, b.roof); R(0, 0, w, 6, b.roof); R(-3, 16, w + 6, 2, GOLD);
  for (let i = 0; i < w; i += 5) R(i, 2, 1, 14, 'rgba(0,0,0,.25)');
  for (let i = 0; i < b.w; i++) if (i !== b.door) {
    R(i * 16 + 3, h - 25, 10, 11, INK); R(i * 16 + 4, h - 24, 8, 9, '#ffd070'); R(i * 16 + 7, h - 24, 1, 9, '#8a5830');
  }
  const d = b.door * 16;
  R(d + 1, h - 18, 14, 18, '#3a1420'); R(d + 3, h - 16, 10, 16, '#a83038'); R(d + 7, h - 16, 1, 16, '#3a1420');
  R(d + 5, h - 11, 5, 5, GOLD); R(d + 6, h - 10, 3, 3, RED);
  const tw = textW(b.sign) + 6, sx = Math.round((w - tw) / 2);
  R(sx, 22, tw, 9, INK); text(c, b.sign, x + sx + 3, y + 24, b.neon);
  for (const e of [2, w - 8]) { R(e, 18, 6, 7, '#ff5a48'); R(e, 18, 6, 1, GOLD); R(e, 24, 6, 1, GOLD); R(e + 2, 25, 2, 3, GOLD); }
}

// Night skyline used by the title and battles
const TOWERS = Array.from({ length: 22 }, (_, i) => ({ x: i * 15 - 4, w: 10 + (i * 7) % 9, h: 24 + (i * 37) % 48 }));
TOWERS[13] = { x: 190, w: 15, h: 92, spire: true };
function drawSkyline(c, base, t) {
  ['#1a1038', '#2a1650', '#4a2068', '#7a2f70', '#b0486a'].forEach((col, i) => { c.fillStyle = col; c.fillRect(0, i * base / 5, 320, base / 5 + 1); });
  for (const b of TOWERS) {
    c.fillStyle = b.spire ? '#2c1c58' : '#22143f'; c.fillRect(b.x, base - b.h, b.w, b.h);
    if (b.spire) { c.fillRect(b.x + 3, base - b.h - 7, 9, 7); c.fillRect(b.x + 7, base - b.h - 20, 1, 14); }
    for (let y = 4; y < b.h - 2; y += 5) for (let x = 2; x < b.w - 2; x += 4)
      if ((x * 7 + y * 13 + b.x * 3) % 5 < 2) { c.fillStyle = (x + y + b.x) % 7 ? '#ffc868' : '#5ff0e0'; c.fillRect(b.x + x, base - b.h + y, 2, 2); }
  }
  for (let i = 0; i < 3; i++) {
    const p = (t / 1800 + i / 3) % 1, n = Math.floor(t / 1800 + i / 3) * 3 + i, x = 30 + (n * 83) % 260, y = 16 + (n * 29) % 34;
    c.fillStyle = [RED, GOLD, '#5ff0e0', '#ff8ac0'][n % 4];
    if (p < .25) c.fillRect(x, base - (base - y) * p * 4, 1, 3);
    else if (p < .8) for (let a = 0; a < 14; a++) { const r = (p - .25) * 38 * (a % 2 ? 1 : .6); c.fillRect(Math.round(x + Math.cos(a * .449) * r), Math.round(y + Math.sin(a * .449) * r + p * 6), 1, 1); }
  }
}
