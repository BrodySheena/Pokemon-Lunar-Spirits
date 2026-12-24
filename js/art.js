// All art is drawn in code onto small pixel grids.
function mix(c, t, a) {
  const f = s => [1, 3, 5].map(i => parseInt(s.substr(i, 2), 16)), A = f(c), B = f(t);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * a).toString(16).padStart(2, '0')).join('');
}
const RED = '#d8343a', GOLD = '#ffc94a', CREAM = '#fbeed2', INK = '#1a1028';
// Nian's picture: Ragnian, the black and red New Year dragon
const RAGNIAN = 'data:image/png;base64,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';
const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const SPR = {};

// The 23 spirits are pictures. One picture pixel is the same real size for all of them.
const artReady = Promise.all([document.fonts.load('40px Shen'), ...[...DEX, { id: 'nian', img: RAGNIAN }].map(d => new Promise(done => {
  const i = new Image(); i.onload = () => {
    const r = canvasOf(i.width, i.height), l = canvasOf(i.width, i.height), x = l.getContext('2d');
    r.getContext('2d').drawImage(i, 0, 0); x.scale(-1, 1); x.drawImage(i, -i.width, 0); SPR[d.id] = { r, l }; done();
  }; i.src = d.img;
}))]);
// Later stages are always drawn bigger; whole-number scaling keeps the pixels crisp.
function monSize(id) { const i = SPR[id].r, k = id === 'nian' ? .75 : i.height < 60 ? 1 : i.height < 90 ? .75 : .5; return [i.width * k, i.height * k]; }
function drawMon(c, id, side, cx, feet, zoom = 1) { const [w, h] = monSize(id); c.drawImage(SPR[id][side], Math.round(cx - w * zoom / 2), Math.round(feet - h * zoom), w * zoom, h * zoom); }
function drawFit(c, id, x, y, box) { const i = SPR[id].r, z = Math.min(box / i.width, box / i.height, 1), k = z >= .25 ? Math.floor(z * 4) / 4 : z, q = v => Math.round(v * 4) / 4; c.drawImage(i, q(x + (box - i.width * k) / 2), q(y + (box - i.height * k) / 2), q(i.width * k), q(i.height * k)); }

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
