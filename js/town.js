// Lantern Village art: a sunny lakeside village drawn in code, inspired by Shenzhen's parks and market lanes.
const hash = (x, y) => ((x * 374761393 + y * 668265263) ^ (x * y * 1274126177)) >>> 0;
function brush(w, h) {
  const cv = canvasOf(w, h), c = cv.getContext('2d');
  const r = (x, y, a, b, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b)); };
  const el = (cx, cy, rx, ry, col) => { for (let y = -Math.floor(ry); y <= ry; y++) { const k = Math.floor(rx * Math.sqrt(Math.max(0, 1 - y * y / (ry * ry)))); r(cx - k, cy + y, k * 2 + 1, 1, col); } };
  return { cv, c, r, el };
}
const LEAF = ['#1f5a34', '#2f7d3f', '#4aa24a', '#7cc857'], BARK = ['#4a3226', '#74503a', '#9a7250'];
const PROP = {}; // finished pictures, keyed by name
function prop(name, w, h, fn) { const b = brush(w, h); fn(b); PROP[name] = b.cv; }
function buildProps() {
  prop('tree', 36, 46, ({ r, el }) => {
    el(18, 42, 13, 3, 'rgba(20,50,30,.35)'); r(15, 30, 7, 13, BARK[0]); r(16, 30, 4, 12, BARK[1]); r(16, 30, 1, 12, BARK[2]);
    el(18, 19, 17, 16, LEAF[0]); el(17, 17, 15, 14, LEAF[1]); el(11, 15, 8, 7, LEAF[2]); el(23, 12, 7, 6, LEAF[2]); el(20, 23, 6, 4, LEAF[2]); el(10, 12, 4, 3, LEAF[3]); el(22, 9, 4, 2, LEAF[3]);
    for (const [x, y] of [[7,22],[14,26],[26,20],[29,15],[18,17],[15,8]]) { r(x, y, 2, 2, '#e0485c'); r(x, y, 1, 1, '#ff9aa6'); }
  });
  prop('palm', 52, 78, ({ r, el }) => {
    el(27, 74, 12, 3, 'rgba(20,50,30,.35)');
    for (let y = 24; y < 75; y++) { const x = 25 + Math.round(Math.sin(y / 16) * 1.4), w = y > 68 ? 7 : y > 40 && y < 58 ? 6 : 5; r(x - w / 2, y, w, 1, y % 4 ? '#a9a08c' : '#7c7466'); r(x - w / 2, y, 1, 1, '#d2c9b2'); r(x + w / 2 - 1, y, 1, 1, '#6a6256'); }
    r(23, 17, 5, 10, '#6fa84c'); r(24, 17, 1, 10, '#a6d870');
    for (const [a, l, d] of [[-2.9,24,12],[-2.4,24,5],[-1.9,20,0],[-1.25,20,0],[-.75,24,5],[-.25,24,12],[.35,18,15],[2.8,18,15]])
      for (let i = 0; i < l; i++) { const x = 25 + Math.cos(a) * i, y = 17 + Math.sin(a) * i + d * (i / l) ** 2, k = Math.round(5 * Math.sin(Math.PI * Math.min(1, i / l + .12))); r(x, y, 2, 1 + k, LEAF[i % 3 ? 1 : 0]); r(x, y - 1, 2, 2, LEAF[i % 4 ? 2 : 3]); }
  });
  prop('banyan', 118, 96, ({ r, el }) => {
    el(59, 88, 46, 7, 'rgba(20,50,30,.35)');
    for (let i = 0; i < 9; i++) { const x = 30 + i * 7; r(x, 50, 2, 36 - Math.abs(i - 4), i % 2 ? BARK[1] : BARK[0]); }
    r(46, 46, 26, 42, BARK[0]); r(49, 46, 19, 42, BARK[1]); r(52, 46, 3, 42, BARK[2]); r(61, 50, 2, 38, BARK[0]); r(40, 84, 38, 4, BARK[0]); r(36, 87, 46, 2, BARK[1]);
    for (const [x, y, a, b] of [[59,48,57,27],[30,58,26,14],[88,58,27,14]]) el(x, y, a, b, LEAF[0]);
    for (const [x, y, a, b] of [[59,44,53,24],[29,55,23,11],[88,55,24,11]]) el(x, y, a, b, LEAF[1]);
    for (const [x, y, a, b] of [[34,36,16,9],[60,28,18,8],[86,36,15,8],[24,52,12,6],[52,48,13,7],[78,51,14,6],[98,52,9,5]]) { el(x, y, a, b, LEAF[2]); el(x - 3, y - 3, a * .55, b * .45, LEAF[3]); }
    for (let i = 0; i < 6; i++) { const x = 18 + i * 16, y = 64 + (i % 2) * 5; r(x, y - 4, 1, 4, GOLD); r(x - 2, y, 5, 6, RED); r(x - 2, y, 5, 1, GOLD); r(x - 2, y + 5, 5, 1, GOLD); }
  });
  prop('pavilion', 92, 84, ({ r }) => {
    for (const x of [12, 32, 56, 76]) { r(x, 36, 5, 44, '#a02c2c'); r(x, 36, 2, 44, '#d8493f'); r(x - 1, 78, 7, 4, '#c9c2b4'); }
    r(10, 38, 73, 4, '#8a2424'); for (let x = 14; x < 80; x += 6) r(x, 42, 3, 2, '#d8493f'); r(10, 38, 73, 1, GOLD);
    for (let y = 0; y < 22; y++) { const w = 12 + y * 1.55 + (y > 15 ? (y - 15) * 1.7 : 0); for (let x = -w; x < w; x++) r(46 + x, 13 + y, 1, 1, (Math.round(x) + 200) % 5 === 0 ? '#b8541c' : y % 7 === 6 ? '#c9621f' : '#ee8a30'); r(46 - w, 13 + y, 2, 1, '#ffb858'); }
    r(0, 30, 6, 3, '#ffb858'); r(86, 30, 6, 3, '#b8541c'); r(-1, 27, 3, 4, '#ee8a30'); r(90, 27, 3, 4, '#ee8a30');
    r(34, 11, 24, 3, '#b8541c'); r(43, 4, 6, 8, GOLD); r(45, 0, 2, 5, GOLD); r(5, 35, 82, 2, '#8a3a18');
  });
  const stall = (name, a, b, fill) => prop(name, 54, 46, ({ r, el }) => {
    r(3, 42, 48, 3, 'rgba(30,20,20,.3)'); r(4, 12, 2, 32, '#6a4a34'); r(48, 12, 2, 32, '#6a4a34'); r(6, 16, 42, 14, '#4a3530');
    fill(r, el); r(2, 30, 50, 12, '#a06a3c'); r(2, 30, 50, 2, '#cf9458'); for (let x = 8; x < 50; x += 9) r(x, 33, 1, 9, '#7a4c2a');
    for (let x = 0; x < 54; x++) { const col = (x / 6 | 0) % 2 ? a : b; r(x, 3 + (x % 6 === 0 ? 1 : 0), 1, 12, col); r(x, 15, 1, x % 6 > 0 && x % 6 < 5 ? 3 : 1, mix(col, '#2a1040', .2)); } r(0, 2, 54, 2, '#ffffff');
  });
  stall('fruit', '#ffffff', '#e0503c', (r, el) => { [['#ff9a2e', 6], ['#e0485c', 20], ['#8fd05a', 34]].forEach(([k, x]) => { r(x, 24, 13, 7, '#7a4c2a'); for (let i = 0; i < 8; i++) { el(x + 2 + (i % 4) * 3, 24 - (i >> 2) * 3, 1.6, 1.6, k); } }); });
  stall('fish', '#ffffff', '#3f8ad8', (r, el) => { [6, 20, 34].forEach(x => { el(x + 6, 27, 7, 4, '#3fa8a0'); el(x + 6, 26, 5, 2, '#a8e4ee'); r(x + 3, 25, 6, 2, '#6a7a94'); r(x + 9, 24, 2, 4, '#6a7a94'); }); });
  stall('steam', '#ffd35a', '#d8343a', (r, el) => { [12, 30].forEach(x => { for (let i = 0; i < 3; i++) { r(x - 5, 26 - i * 5, 16, 5, '#c98a44'); r(x - 5, 26 - i * 5, 16, 1, '#f0c27a'); r(x - 5, 30 - i * 5, 16, 1, '#8a5626'); } }); });
  prop('post', 18, 16, ({ r }) => { r(1, 14, 7, 2, 'rgba(20,30,50,.3)'); r(2, 2, 5, 13, '#5a2a24'); r(3, 2, 1, 13, '#8f4a3a'); r(1, 0, 7, 4, '#c79a3a'); r(1, 0, 7, 1, '#ffe08a'); for (let i = 0; i < 11; i++) r(7 + i, 5 + Math.round(Math.sin(i / 11 * 3.14) * 4), 1, 2, i % 2 ? '#d9bf86' : '#b0935a'); });
  prop('lamp', 16, 34, ({ r, el }) => { el(8, 31, 6, 2, 'rgba(20,50,30,.35)'); r(7, 8, 2, 24, '#4a3a48'); r(5, 30, 6, 2, '#4a3a48'); r(3, 6, 10, 12, RED); r(4, 6, 3, 12, '#ff6a54'); r(4, 5, 8, 1, GOLD); r(4, 18, 8, 1, GOLD); r(7, 19, 2, 4, GOLD); });
  prop('bamboo', 34, 46, ({ r, el }) => { el(17, 42, 14, 3, 'rgba(20,50,30,.35)'); [4, 9, 14, 19, 24, 29].forEach((x, i) => { const y = 4 + (i * 7) % 11; r(x, y, 3, 40 - y, '#6fae3e'); r(x, y, 1, 40 - y, '#b4e070'); for (let j = y + 5; j < 40; j += 8) r(x, j, 3, 1, '#3f7a2e'); for (let k = 0; k < 4; k++) { const s = k % 2 ? 1 : -1; r(x + (s > 0 ? 3 : -5), y + k * 6, 5, 2, k % 3 ? '#4aa24a' : '#8fd05a'); } }); });
  prop('bench', 30, 16, ({ r }) => { r(1, 13, 28, 2, 'rgba(20,50,30,.3)'); r(2, 2, 26, 3, '#c98a4c'); r(2, 7, 26, 4, '#a86c38'); r(2, 7, 26, 1, '#e0a868'); r(4, 11, 2, 4, '#4a3a48'); r(24, 11, 2, 4, '#4a3a48'); });
  prop('sign', 22, 20, ({ r }) => { r(9, 10, 4, 9, '#74503a'); r(1, 1, 20, 11, '#8a5a34'); r(2, 2, 18, 9, '#d9a866'); r(4, 4, 14, 1, '#6a4428'); r(4, 7, 10, 1, '#6a4428'); r(5, 18, 12, 2, 'rgba(20,50,30,.35)'); });
  prop('rock', 26, 18, ({ el }) => { el(13, 14, 12, 3, 'rgba(20,50,30,.35)'); el(9, 9, 9, 7, '#8a8478'); el(8, 7, 7, 4, '#c2bba8'); el(19, 11, 6, 5, '#a88a60'); el(18, 9, 4, 2, '#d8bc8c'); });
  prop('kumquat', 16, 24, ({ r, el }) => { el(8, 21, 6, 2, 'rgba(20,50,30,.35)'); r(4, 15, 8, 7, '#3b62b0'); r(3, 14, 10, 2, '#7ea4ee'); el(8, 8, 7, 7, LEAF[1]); el(6, 6, 4, 3, LEAF[2]); for (const [x, y] of [[4,5],[9,3],[11,8],[6,10],[8,7]]) r(x, y, 2, 2, '#ffa030'); });
  prop('reeds', 16, 22, ({ r }) => { for (let i = 0; i < 7; i++) { const x = 1 + i * 2, h = 11 + (i * 5) % 8; r(x, 21 - h, 1, h, i % 2 ? '#8fd05a' : '#4aa24a'); if (i % 3 === 0) { r(x - 1, 20 - h, 3, 3, '#a98af0'); r(x, 21 - h, 1, 1, GOLD); } } });
}

// Buildings. Origin is 6px left of and 16px above the footprint so roofs can overhang.
function buildHouse(b) {
  const W = b.w * 16, H = b.h * 16, { cv, r, el } = brush(W + 12, H + 20), X = 6, Y = 16, top = Y + H - 34;
  r(X + 2, Y + H, W, 3, 'rgba(20,40,30,.35)');
  const wall = (col, base) => { r(X, top, W, 34, col); r(X, top, W, 3, mix(col, '#2a1040', .35)); r(X, Y + H - 9, W, 9, base); for (let y = 0; y < 3; y++) for (let x = (y % 2) * 4; x < W; x += 8) r(X + x, Y + H - 9 + y * 3, 1, 3, mix(base, '#2a1040', .3)); r(X, Y + H - 9, W, 1, mix(base, '#ffffff', .3)); r(X + W - 2, top, 2, 34, mix(col, '#2a1040', .2)); };
  const tiles = (x0, w, y0, h, col, flare = 5) => {
    const d = mix(col, '#1a1040', .32), l = mix(col, '#ffffff', .3);
    for (let y = 0; y < h; y++) { const k = Math.round(flare * (y / h) ** 2); for (let x = -k; x < w + k; x++) { const m = (x + 60) % 6; r(x0 + x, y0 + y, 1, 1, m === 0 ? d : m === 2 ? l : (y + 1) % 6 === 0 ? d : col); } }
    for (let x = -flare; x < w + flare; x += 6) { r(x0 + x, y0 + h, 5, 2, l); r(x0 + x + 1, y0 + h + 2, 3, 1, d); }
    r(x0 - 2, y0 - 3, w + 4, 4, d); r(x0 - 2, y0 - 3, w + 4, 1, l); r(x0 - 5, y0 - 6, 5, 4, d); r(x0 + w, y0 - 6, 5, 4, d);
  };
  const win = (x, y, w = 11, h = 11, glass = '#8fd0e8') => { r(x - 1, y - 1, w + 2, h + 2, '#5a3a2a'); r(x, y, w, h, glass); r(x, y, w, 2, mix(glass, '#ffffff', .5)); r(x + w / 2 - .5, y, 1, h, '#5a3a2a'); r(x, y + h / 2, w, 1, '#5a3a2a'); r(x - 2, y + h + 1, w + 4, 2, '#e8dcc0'); };
  const door = (x, col = '#b8282e') => { r(x, Y + H - 21, 16, 21, '#4a1a20'); r(x + 2, Y + H - 19, 12, 19, col); r(x + 7.5, Y + H - 19, 1, 19, '#4a1a20'); r(x + 2, Y + H - 19, 2, 19, mix(col, '#ffffff', .25)); r(x + 5, Y + H - 11, 2, 3, GOLD); r(x + 9, Y + H - 11, 2, 3, GOLD); r(x - 4, Y + H - 21, 3, 15, RED); r(x + 17, Y + H - 21, 3, 15, RED); r(x - 3, Y + H - 18, 1, 9, GOLD); r(x + 18, Y + H - 18, 1, 9, GOLD); r(x - 2, Y + H - 1, 20, 2, '#d8ccb4'); };
  const lantern = (x, y) => { r(x + 2, y - 3, 1, 3, '#4a3a48'); r(x, y, 6, 7, RED); r(x + 1, y, 2, 7, '#ff6a54'); r(x, y, 6, 1, GOLD); r(x, y + 6, 6, 1, GOLD); r(x + 2, y + 7, 2, 3, GOLD); };
  const board = (x, y, s, bg, fg) => { const w = textW(s) + 8; r(x - w / 2, y, w, 11, GOLD); r(x - w / 2 + 1, y + 1, w - 2, 9, bg); text(cv.getContext('2d'), s, Math.round(x - w / 2) + 4, y + 3, fg); };
  const dx = X + b.door * 16;
  if (b.style === 'shop') {
    r(X, Y - 6, W, H - 28 + 6, '#a7b0bc'); r(X, Y - 6, W, 3, '#d5dce4'); r(X, Y - 3, W, 1, '#6a7484'); for (let x = 0; x < b.w; x++) { win(X + x * 16 + 3, Y + 2, 10, 9, '#6fb4d8'); } r(X + W - 14, Y + 4, 12, 9, '#eef0f2'); el(X + W - 8, Y + 8, 3, 3, '#7a8494');
    wall('#8d97a6', '#5f6878'); r(X + 2, top + 7, W - 4, 18, '#232a44');
    const g = [RED, '#5ff0e0', GOLD, '#ff8ac0', '#8fd05a']; for (let x = 0; x < b.w; x++) if (x !== b.door) for (let j = 0; j < 6; j++) r(X + x * 16 + 3 + (j % 3) * 4, top + 14 + (j / 3 | 0) * 6, 3, 4, g[(x * 2 + j) % 5]);
    door(dx, '#4a78b0');
    for (let x = -4; x < W + 4; x++) { const k = Math.floor((x + 6) / 6) % 3, col = [RED, '#ffffff', '#3f78d0'][k]; r(X + x, top - 3, 1, 10, col); r(X + x, top + 7, 1, 2, mix(col, '#2a1040', .3)); } board(X + W / 2, top - 15, b.sign, '#1a1038', '#5ff0e0');
  } else if (b.style === 'tea') {
    tiles(X, W, Y - 2, H - 30, '#3f9a78'); wall('#e8d0a0', '#a0633a'); r(X, top + 3, W, 2, '#74452a');
    for (let x = 0; x < b.w; x++) if (x !== b.door) { r(X + x * 16 + 1, top + 8, 14, 15, '#5a2f1c'); r(X + x * 16 + 2, top + 9, 12, 12, '#ffd98a'); for (let i = 3; i < 14; i += 4) r(X + x * 16 + i, top + 9, 1, 12, '#7a4426'); }
    door(dx, '#2f7d5a'); board(X + W / 2, top - 7, b.sign, '#7a1e24', '#ffe9a8'); lantern(X + 2, top + 8); lantern(X + W - 8, top + 8);
    for (let i = 0; i < 3; i++) { r(X + W - 15, Y + H - 6 - i * 5, 13, 5, '#c98a44'); r(X + W - 15, Y + H - 6 - i * 5, 13, 1, '#f0c27a'); }
  } else if (b.style === 'lab') {
    const gw = 52, hw = W - gw; tiles(X, hw, Y - 4, H - 30, '#2f9a8c'); wall('#f4ecd8', '#7f8a94');
    r(X + hw, Y + 8, gw, H - 8, '#eef6f4'); for (let y = 0; y < 26; y++) { const k = Math.round(gw / 2 * Math.sqrt(1 - ((26 - y) / 27) ** 2)); r(X + hw + gw / 2 - k, Y - 14 + y, k * 2, 1, '#a8e4e0'); }
    r(X + hw + 2, Y + 12, gw - 4, H - 22, '#a8e4e0'); el(X + hw + 14, Y + H - 22, 9, 9, LEAF[1]); el(X + hw + 12, Y + H - 25, 5, 4, LEAF[2]); el(X + hw + 36, Y + H - 28, 12, 10, LEAF[1]); el(X + hw + 33, Y + H - 32, 7, 5, LEAF[3]); r(X + hw + 34, Y + H - 20, 4, 9, BARK[1]); r(X + hw + 13, Y + H - 15, 3, 5, BARK[1]);
    for (let i = 0; i <= 4; i++) r(X + hw + i * (gw - 2) / 4, Y + (i === 0 || i === 4 ? 10 : i === 2 ? -13 : -8), 2, H - (i === 0 || i === 4 ? 10 : i === 2 ? -13 : -8), '#5f8f94'); r(X + hw, Y + 11, gw, 2, '#5f8f94'); r(X + hw, Y + 34, gw, 1, '#5f8f94'); r(X + hw, Y + H - 10, gw, 10, '#7f8a94'); r(X + hw, Y + H - 10, gw, 1, '#c2ccd4'); r(X + hw + 6, Y + 2, 4, 14, '#e4fbf8');
    for (const x of [0, 1]) win(X + x * 17 + 6, top + 9); if (b.door < 4) win(X + hw - 17, top + 9); door(dx, '#2f7d5a'); board(X + hw / 2, top - 7, b.sign, '#1f5a4a', '#d8ffd0');
  } else {
    // village house with the rounded "wok handle" gables of the Pearl River Delta
    tiles(X + 6, W - 12, Y + 1, H - 33, b.roof, 0); wall(b.wall, '#8a8f98');
    for (const x of [X - 2, X + W - 7]) { el(x + 4, Y + 3, 6, 9, '#3a3f50'); r(x - 2, Y + 3, 13, H - 32, '#3a3f50'); el(x + 4, Y + 4, 4, 7, '#7d8594'); r(x, Y + 4, 9, H - 33, '#7d8594'); r(x, Y + 4, 2, H - 33, '#a8b0bc'); r(x - 2, Y + H - 30, 13, 2, '#3a3f50'); }
    for (let x = 0; x < b.w; x++) if (x !== b.door) win(X + x * 16 + 3, top + 9); door(dx); lantern(dx - 12, top + 5); lantern(dx + 22, top + 5); if (b.sign) board(X + W / 2, top - 6, b.sign, '#7a1e24', '#ffe9a8');
  }
  return cv;
}

// Ground is painted once: grass, paving with worn grassy edges, the lake and the boardwalk.
function paintTown(m) {
  const { cv, r, el } = brush(m.w * 16, m.h * 16), at = (x, y) => (m.t[y] || [])[x] || 'g', lake = c => c === 'W', path = c => c === 'y';
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const px = x * 16, py = y * 16, c = m.g[y][x], n = m.g[y - 1]?.[x], s = m.g[y + 1]?.[x], w = m.g[y][x - 1], e = m.g[y][x + 1];
    r(px, py, 16, 16, '#7ecb5e');
    for (let i = 0; i < 5; i++) { const h = hash(x * 7 + i, y * 13 + i * 3); r(px + h % 15, py + (h >>> 5) % 14, 1, 2, i % 2 ? '#98de74' : '#62b04c'); r(px + h % 15 + 1, py + (h >>> 5) % 14 + 1, 1, 1, '#6dbb54'); }
    if (path(c)) {
      r(px, py, 16, 16, '#ead8b0'); r(px, py, 16, 1, '#cfb88a'); r(px, py + 8, 16, 1, '#cfb88a'); r(px + (y % 2 ? 4 : 10), py, 1, 8, '#cfb88a'); r(px + (y % 2 ? 12 : 3), py + 8, 1, 8, '#cfb88a'); if (hash(x, y) % 3 === 0) r(px + 1, py + 9, 7, 7, '#dfca9c'); r(px + 2, py + 2, 4, 1, '#f8ebcc');
      const soft = q => q !== 'y' && q !== 'D' && q !== undefined;
      for (let i = 0; i < 16; i += 2) { const j = hash(px + i, py) % 3; if (soft(n)) { r(px + i, py, 2, 1 + j, '#6dbb54'); r(px + i, py + 1 + j, 2, 1, '#b09468'); } if (soft(s)) { r(px + i, py + 14 - j, 2, 2 + j, '#7ecb5e'); r(px + i, py + 13 - j, 2, 1, '#b09468'); } if (soft(w)) { r(px, py + i, 1 + j, 2, '#6dbb54'); r(px + 1 + j, py + i, 1, 2, '#b09468'); } if (soft(e)) { r(px + 15 - j, py + i, 1 + j, 2, '#7ecb5e'); r(px + 14 - j, py + i, 1, 2, '#b09468'); } }
      for (const [a, b, cx, cy] of [[n, w, 0, 0], [n, e, 12, 0], [s, w, 0, 12], [s, e, 12, 12]]) if (soft(a) && soft(b)) r(px + cx, py + cy, 4, 4, '#73c256');
    }
    if (c === 'o') for (let i = 0; i < 4; i++) { const fx = px + 2 + (i % 2) * 8 + hash(x, i) % 3, fy = py + 2 + (i >> 1) * 7, k = ['#ff6a7a', '#ffffff', '#ffd23c', '#c79af8'][(x + y + (i > 2)) % 4]; r(fx + 1, fy + 3, 1, 3, '#3f8a3a'); r(fx, fy + 1, 3, 1, k); r(fx + 1, fy, 1, 3, k); r(fx + 1, fy + 1, 1, 1, '#ffe9a0'); }
    if (lake(c)) {
      r(px, py, 16, 16, '#4fa9dc'); if (hash(x, y) % 2) r(px + 3, py + 9, 7, 1, '#6fc0ea'); const land = q => q !== 'W' && q !== undefined;
      if (land(n)) { r(px, py, 16, 4, n === 'D' ? '#5a3228' : '#c0a070'); r(px, py + 4, 16, 3, '#3a86bc'); r(px, py + 7, 16, 1, '#8fd4f4'); }
      if (land(s)) { r(px, py + 14, 16, 2, '#c0a070'); r(px, py + 13, 16, 1, '#a8e0f8'); } if (land(w)) { r(px, py, 2, 16, w === 'D' ? '#5a3228' : '#c0a070'); r(px + 2, py, 1, 16, '#8fd4f4'); } if (land(e)) { r(px + 14, py, 2, 16, e === 'D' ? '#5a3228' : '#c0a070'); r(px + 13, py, 1, 16, '#8fd4f4'); }
    }
    if (c === 'D') { r(px, py, 16, 16, '#a5623f'); for (let i = 0; i < 16; i += 4) { r(px, py + i, 16, 1, '#7a4430'); r(px, py + i + 1, 16, 1, '#bd7a52'); r(px + hash(x, y * 4 + i) % 14, py + i + 1, 1, 3, '#7a4430'); } }
  }
  for (const [x, y] of [[3, 20], [10, 24], [4, 25], [11, 19]]) { el(x * 16, y * 16, 6, 3, '#3f9a58'); el(x * 16 - 1, y * 16 - 1, 4, 1, '#7cc857'); r(x * 16 + 2, y * 16 - 3, 4, 3, '#ff9ac0'); r(x * 16 + 3, y * 16 - 4, 2, 2, '#ffffff'); }
  return cv;
}
function layoutTown() {
  const W = 36, H = 30, g = grid(W, H, 'g'), t0 = [];
  area(g, 4, 9, 27, 2, 'y'); area(g, 7, 8, 1, 1, 'y'); area(g, 17, 8, 1, 1, 'y');
  area(g, 5, 11, 8, 5, 'y'); area(g, 16, 9, 2, 18, 'y'); area(g, 16, 16, 20, 2, 'y'); area(g, 18, 18, 15, 1, 'y'); area(g, 16, 26, 14, 1, 'y');
  area(g, 1, 18, 12, 9, 'W'); area(g, 1, 16, 15, 2, 'D'); area(g, 6, 18, 2, 3, 'D'); area(g, 4, 21, 6, 3, 'D');
  put(g, 'o', [3, 8], [10, 8], [11, 8], [12, 5], [12, 6], [23, 8], [24, 8], [25, 8], [3, 12], [3, 13], [14, 12], [14, 13], [14, 20], [14, 21], [14, 25], [19, 21], [20, 21], [20, 23], [31, 21], [32, 21], [31, 22], [32, 22], [31, 24], [32, 24], [27, 6], [28, 6], [29, 7], [30, 6], [19, 13], [19, 14]);
  const t = g.map(row => row.slice()), P = [], solid = (...a) => put(t, 'X', ...a);
  const add = (k, x, y, dx, dy, ...cells) => { P.push({ k, x: x * 16 + dx, y: y * 16 + 16 + dy, foot: y * 16 }); solid(...cells); }; // y is the tile it stands on
  const tree = (x, y) => add('tree', x, y, -2, 3, [x, y], [x + 1, y]);
  for (let x = 0; x < W; x += 2) { tree(x, 1); tree(x, 2); tree(x, 29); solid([x, 28], [x + 1, 28]); }
  for (let y = 3; y < 28; y++) { if (y < 15 || y > 26) tree(0, y); if (y < 15 || y > 19) tree(34, y); }
  solid([34, 18], [35, 18], [34, 19], [35, 19]);
  put(t, 'X', [0, 15]); for (let y = 16; y < 27; y++) t[y][0] = 'X'; for (let x = 0; x < W; x++) solid([x, 0]); add('tree', 34, 15, -2, 3, [34, 15], [35, 15]);
  add('banyan', 7, 14, -19, 0, [7, 13], [8, 13], [9, 13], [10, 13], [7, 14], [8, 14], [9, 14], [10, 14]);
  add('bench', 5, 15, 0, 0, [5, 15], [6, 15]); add('bench', 11, 15, -2, 0, [11, 15], [12, 15]);
  add('pavilion', 4, 23, 2, 0, [4, 23], [9, 23]);
  for (let x = 1; x < 15; x++) if (x !== 6 && x !== 7 && x < 13) P.push({ k: 'post', x: x * 16 + 2, y: 18 * 16 + 5, foot: 17 * 16 + 8 });
  for (const y of [18, 19, 20]) for (const x of [5, 8]) P.push({ k: 'post', x: x * 16 + (x < 7 ? 9 : 0), y: y * 16 + 14, foot: y * 16, cut: 9 });
  for (const [x, y] of [[20, 24], [22, 24], [30, 24], [32, 23], [25, 5]]) add('palm', x, y, -18, 0, [x, y]);
  for (const [k, x] of [['fruit', 20], ['fish', 24], ['steam', 29]]) add(k, x, 20, -3, 0, ...[0, 1, 2].flatMap(i => [[x + i, 19], [x + i, 20]]));
  for (const [x, y] of [[3, 10], [13, 10], [18, 11], [18, 15], [32, 14], [15, 24], [24, 10]]) if (t[y][x] !== 'y' || x === 3) add('lamp', x, y, 0, 0, [x, y]);
  add('sign', 18, 8, 13, 0, [19, 8]); add('sign', 33, 15, -3, 0, [33, 15]);
  for (const [x, y] of [[27, 4], [29, 4], [31, 4], [31, 7], [29, 9], [2, 5], [2, 7]]) if (g[y][x] === 'g' || g[y][x] === 'o') add('bamboo', x, y, -1, 2, [x, y], [x + 1, y]);
  add('rock', 13, 19, 0, 0, [13, 19]); add('rock', 14, 23, -4, 0, [14, 23]); for (const [x, y] of [[13, 21], [13, 22], [13, 24], [13, 26]]) add('reeds', x, y, 0, 2, [x, y]);
  for (const [x, y] of [[5, 8], [9, 8], [15, 8]]) if (y !== 8 || g[y][x] === 'g') add('kumquat', x, y, 0, 0, [x, y]);
  return { t, g, P };
}
function drawTownGround(c, m, ox, oy, t) {
  if (!m.ground) { buildProps(); m.ground = paintTown(m); m.b.forEach(b => { b.pic = buildHouse(b); }); }
  c.drawImage(m.ground, -ox, -oy);
  c.fillStyle = '#c4ecfc'; for (let y = 18; y < 27; y++) for (let x = 1; x < 13; x++) if (m.g[y][x] === 'W' && hash(x, y) % 4 === 0) { const k = (t / 900 + hash(y, x) % 7) % 3; if (k < 1.4) c.fillRect(x * 16 - ox + 3 + Math.round(k * 3), y * 16 - oy + 9, 5 - Math.round(k * 2), 1); }
}
function townProps(c, m, ox, oy) {
  return m.P.filter(p => { const i = PROP[p.k]; return p.x + i.width > ox && p.x < ox + 320 && p.y > oy && p.y - i.height < oy + 180; }).map(p => ({ y: p.foot, f: () => { const i = PROP[p.k]; p.cut ? c.drawImage(i, 0, 0, p.cut, i.height, p.x - ox, p.y - i.height - oy, p.cut, i.height) : c.drawImage(i, p.x - ox, p.y - i.height - oy); } }));
}
