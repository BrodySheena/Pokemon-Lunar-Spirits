// Lantern Village art: a sunny lakeside village drawn in code, inspired by Shenzhen's parks and market lanes.
const PROP = {}; // finished pictures, keyed by name
function prop(name, w, h, fn, s = 1) { const b = brush(w, h, s); fn(b); PROP[name] = { cv: polish(s === 1 ? refine(b.cv) : b.cv, { reeds: .2, bamboo: .3 }[name]), w, h }; }
function buildProps() {
  const trunk = ({ r }, x, y, w, h) => { r(x, y, w, h, BARK[0]); r(x + .5, y, w - 1.5, h, BARK[1]); r(x + 1, y, 1, h, BARK[2]); r(x - 1, y + h - 1.5, w + 2, 1.5, BARK[0]); };
  const fruit = (b, cx, cy, rx, ry, n, seed) => { for (let i = 0; i < n; i++) { const a = rand(i, seed) * 6.28, q = Math.sqrt(rand(seed, i)) * .82, x = cx + Math.cos(a) * rx * q, y = cy + Math.sin(a) * ry * q; b.el(x, y, 1.5, 1.5, '#8a1c38'); b.el(x - .2, y - .2, 1.1, 1.1, '#e8455e'); b.r(x - .8, y - .8, .5, .5, '#ffc2ca'); } };
  prop('tree', 36, 46, b => { b.el(18, 42, 14, 3.4, 'rgba(20,30,70,.3)'); trunk(b, 14.5, 29, 7, 14); foliage(b, 18, 18.5, 16.6, 16.4, 230, 5); fruit(b, 18, 20, 15, 13, 9, 12); }, 2);
  prop('palm', 52, 78, ({ r, el }) => {
    el(27, 74, 12, 3, 'rgba(20,50,30,.35)');
    for (let y = 24; y < 75; y++) { const x = 25 + Math.round(Math.sin(y / 16) * 1.4), w = y > 68 ? 7 : y > 40 && y < 58 ? 6 : 5; r(x - w / 2, y, w, 1, y % 4 ? '#a9a08c' : '#7c7466'); r(x - w / 2, y, 1, 1, '#d2c9b2'); r(x + w / 2 - 1, y, 1, 1, '#6a6256'); }
    r(23, 17, 5, 10, '#6fa84c'); r(24, 17, 1, 10, '#a6d870');
    for (const [a, l, d] of [[-2.9,24,12],[-2.4,24,5],[-1.9,20,0],[-1.25,20,0],[-.75,24,5],[-.25,24,12],[.35,18,15],[2.8,18,15]])
      for (let i = 0; i < l; i++) { const x = 25 + Math.cos(a) * i, y = 17 + Math.sin(a) * i + d * (i / l) ** 2, k = Math.round(5 * Math.sin(Math.PI * Math.min(1, i / l + .12))); r(x, y, 2, 1 + k, LEAF[i % 3 ? 1 : 0]); r(x, y - 1, 2, 2, LEAF[i % 4 ? 2 : 3]); }
  });
  prop('banyan', 118, 96, b => {
    const { r, el } = b; el(59, 88, 47, 7, 'rgba(20,30,70,.3)'); for (let i = 0; i < 13; i++) { const x = 26 + i * 5.4; r(x, 60, 1.5, 27 - Math.abs(i - 6) * .8, i % 2 ? BARK[1] : BARK[0]); r(x, 60, .5, 25 - Math.abs(i - 6), BARK[2]); }
    r(45, 58, 28, 28, BARK[0]); for (let i = 0; i < 13; i++) r(46 + i * 2, 58, 1.5, 27 + (i % 3), BARK[1 + (i % 3 === 1)]); for (const [x, w] of [[36, 12], [70, 12], [42, 34]]) { r(x, 84.5, w, 3, BARK[0]); r(x + 1, 84.5, w - 2, 1, BARK[1]); }
    foliage(b, 30, 58, 26, 14, 240, 61); foliage(b, 88, 58, 27, 14, 240, 62); foliage(b, 59, 46, 55, 27, 900, 63, LEAF, 3);
    for (let i = 0; i < 6; i++) { const x = 18 + i * 16, y = 64 + (i % 2) * 5; r(x, y - 5, .5, 5, GOLD); el(x + .3, y + 3, 3.4, 3.4, '#a81c28'); el(x, y + 3, 2.6, 3.2, '#ea3f3a'); el(x - .4, y + 3, 1.1, 3, '#ff8a58'); r(x - 1.5, y - .5, 3.5, 1, GOLD); r(x - 1.5, y + 6, 3.5, 1, GOLD); r(x, y + 7, .5, 2.5, GOLD); }
  }, 2);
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
  prop('kumquat', 16, 24, b => { const { r, el } = b; el(8, 21.5, 6.5, 2, 'rgba(20,30,70,.3)'); r(4, 15, 8, 7.5, '#2f55a4'); r(5, 15, 2, 7.5, '#6f98e8'); r(10.5, 15, 1.5, 7.5, '#223c80'); r(3, 14, 10, 2, '#7ea4ee'); r(3, 15.5, 10, .5, '#223c80'); r(5, 18, 6, .5, '#ffffff'); foliage(b, 8, 8, 7, 7, 60, 81, LEAF, 1.9); for (const [x, y] of [[4,6],[9,4],[12,9],[6,11],[9,8.5]]) { el(x, y, 1.4, 1.4, '#c8641c'); el(x - .2, y - .2, 1, 1, '#ffb03a'); } }, 2);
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
  const board = (x, y, s, bg, fg) => { const w = textW(s) + 8; r(x - w / 2, y, w, 11, GOLD); r(x - w / 2 + 1, y + 1, w - 2, 9, bg); (b.signs = b.signs || []).push([title(s), x - textW(s) / 2, y + 8.5, fg]); };
  const dx = X + b.door * 16;
  const glass = x => { r(x - 1, Y + H - 22, 18, 22, '#4a6474'); r(x, Y + H - 21, 16, 21, '#eef6f8'); r(x + 2, Y + H - 19, 12, 19, '#8fdcec'); r(x + 2, Y + H - 19, 12, 5, '#c8f2f8'); r(x + 7.5, Y + H - 19, 1, 19, '#eef6f8'); r(x + 5, Y + H - 11, 1, 4, '#4a6474'); r(x + 10, Y + H - 11, 1, 4, '#4a6474'); r(x - 3, Y + H - 1, 22, 2, '#d8ccb4'); };
  const box = (x, w) => { r(x, Y + H - 11, w, 4, '#8a4a34'); r(x, Y + H - 11, w, 1, '#c87a58'); for (let i = 0; i < w - 1; i += 2) { r(x + i, Y + H - 13 - i % 3, 2, 2 + i % 3, LEAF[2 + i % 2]); r(x + i, Y + H - 14 - i % 3, 1, 1, ['#ff8ab0', '#ffffff', '#ffd54a'][i % 3]); } };
  if (b.style === 'clinic') {
    // a white clinic under a jade roof, with a lotus over the entrance
    tiles(X, W, Y - 2, H - 32, '#4fb893', 6); wall('#fbf4f2', '#d99ab0'); r(X, top + 3, W, 2, '#f0a8bf'); r(X, top + 3, W, 1, '#ffd0de');
    for (const x of [3, 22, W - 34, W - 16]) { win(X + x, top + 9, 13, 11, '#a4e4ee'); r(X + x + 2, top + 10, 1, 9, '#ffffff'); box(X + x - 1, 15); } glass(dx);
    const m = dx + 8, y = Y + 13; r(m - 24, y - 12, 48, 30, '#b8607e'); r(m - 23, y - 11, 46, 28, '#fffafc'); r(m - 23, y + 14, 46, 3, '#f0c4d2'); for (let q = 0; q < 9; q++) { r(m - 26 + q * 2.9, y - 13 - q, 52 - q * 5.8, 1, '#2c7a60'); r(m - 24 + q * 2.9, y - 12 - q, 48 - q * 5.8, 1, '#7ce0ba'); }
    for (const [a, e, w, h, k] of [[-11, 2, 5, 3, '#e85f8e'], [11, 2, 5, 3, '#e85f8e'], [-7, -1, 4, 6, '#ff8cb2'], [7, -1, 4, 6, '#ff8cb2'], [0, -2, 4.5, 8, '#ffc2d6']]) { el(m + a, y + e, w + 1, h + 1, '#a03a62'); el(m + a, y + e, w, h, k); } el(m, y + 3, 4, 2, '#ffe07a'); board(m, top - 11, b.sign, '#1f6a52', '#ffffff');
  } else if (b.style === 'store') {
    // a warm shopfront with a big red envelope on the roof
    tiles(X, W, Y - 2, H - 32, '#e8a03c', 4); wall('#fbe4b4', '#a8643a');
    for (const x of [2, 24, W - 34, W - 17]) { win(X + x, top + 10, 15, 12, '#fff0c0'); for (let i = 0; i < 4; i++) { const k = ['#e2333c', '#3f9ae8', '#3fae7c', '#f0b840'][(i + x) % 4]; r(X + x + 1 + i * 3.5, top + 12, 2, 3, k); r(X + x + 1 + i * 3.5, top + 18, 2, 3, ['#9a6fd8', '#e2333c', '#f0b840', '#3fae7c'][(i + x) % 4]); } } glass(dx);
    for (let x = -4; x < W + 4; x++) { const on = Math.floor((x + 6) / 6) % 2, col = on ? '#2f9a78' : '#fffaf0'; r(X + x, top - 2, 1, 9, col); r(X + x, top + 7, 1, (x + 6) % 6 > 0 && (x + 6) % 6 < 5 ? 3 : 1, mix(col, '#14403a', .25)); } r(X - 4, top - 3, W + 8, 1, '#ffffff');
    const m = X + W - 21, y = Y - 11; r(m - 2, y + 26, 2, 6, '#5a3018'); r(m + 16, y + 26, 2, 6, '#5a3018'); r(m - 5, y, 26, 28, '#7a1020'); r(m - 4, y + 1, 24, 26, '#e2333c'); r(m - 4, y + 1, 24, 2, '#ff8a70'); r(m - 4, y + 1, 2, 26, '#ff6a5c'); for (let i = 0; i < 24; i++) r(m - 4 + i, y + 11 - Math.abs(11.5 - i) * .7, 1, 2, '#8e1226'); el(m + 8, y + 15, 6, 6, '#96581a'); el(m + 8, y + 15, 5, 5, '#ffc94a'); r(m + 6, y + 13, 4, 4, '#96581a'); r(m + 7, y + 14, 2, 2, '#ffe9a0'); board(X + 40, top - 14, b.sign, '#8e1a26', '#ffe9a8');
  } else if (b.style === 'lab') {
    const gw = 52, hw = W - gw; tiles(X, hw, Y - 4, H - 30, '#2f9a8c'); wall('#f4ecd8', '#7f8a94');
    r(X + hw, Y + 8, gw, H - 8, '#eef6f4'); for (let y = 0; y < 26; y++) { const k = Math.round(gw / 2 * Math.sqrt(1 - ((26 - y) / 27) ** 2)); r(X + hw + gw / 2 - k, Y - 14 + y, k * 2, 1, '#a8e4e0'); }
    r(X + hw + 2, Y + 12, gw - 4, H - 22, '#a8e4e0'); el(X + hw + 14, Y + H - 22, 9, 9, LEAF[1]); el(X + hw + 12, Y + H - 25, 5, 4, LEAF[2]); el(X + hw + 36, Y + H - 28, 12, 10, LEAF[1]); el(X + hw + 33, Y + H - 32, 7, 5, LEAF[3]); r(X + hw + 34, Y + H - 20, 4, 9, BARK[1]); r(X + hw + 13, Y + H - 15, 3, 5, BARK[1]);
    for (let i = 0; i <= 4; i++) r(X + hw + i * (gw - 2) / 4, Y + (i === 0 || i === 4 ? 10 : i === 2 ? -13 : -8), 2, H - (i === 0 || i === 4 ? 10 : i === 2 ? -13 : -8), '#5f8f94'); r(X + hw, Y + 11, gw, 2, '#5f8f94'); r(X + hw, Y + 34, gw, 1, '#5f8f94'); r(X + hw, Y + H - 10, gw, 10, '#7f8a94'); r(X + hw, Y + H - 10, gw, 1, '#c2ccd4'); r(X + hw + 6, Y + 2, 4, 14, '#e4fbf8');
    for (const x of [0, 1, 2]) win(X + x * 19 + 6, top + 9); win(X + hw - 18, top + 9); door(dx, '#2f7d5a'); board(X + hw / 2, top - 7, b.sign, '#1f5a4a', '#d8ffd0');
  } else {
    // village house with the rounded "wok handle" gables of the Pearl River Delta
    tiles(X + 6, W - 12, Y + 1, H - 33, b.roof, 0); wall(b.wall, '#8a8f98');
    for (const x of [X - 2, X + W - 7]) { el(x + 4, Y + 3, 6, 9, '#3a3f50'); r(x - 2, Y + 3, 13, H - 32, '#3a3f50'); el(x + 4, Y + 4, 4, 7, '#7d8594'); r(x, Y + 4, 9, H - 33, '#7d8594'); r(x, Y + 4, 2, H - 33, '#a8b0bc'); r(x - 2, Y + H - 30, 13, 2, '#3a3f50'); }
    for (let x = 0; x < b.w; x++) if (x !== b.door) win(X + x * 16 + 3, top + 9); door(dx); lantern(dx - 12, top + 5); lantern(dx + 22, top + 5); if (b.sign) board(X + W / 2, top - 6, b.sign, '#7a1e24', '#ffe9a8');
  }
  return cv;
}

function layoutTown() {
  const W = 36, H = 30, g = grid(W, H, 'g'), t0 = [];
  area(g, 4, 9, 27, 2, 'y'); area(g, 7, 8, 1, 1, 'y'); area(g, 17, 8, 1, 1, 'y');
  area(g, 5, 11, 8, 5, 'y'); area(g, 16, 9, 2, 18, 'y'); area(g, 16, 16, 20, 2, 'y'); area(g, 18, 18, 15, 1, 'y'); area(g, 16, 26, 14, 1, 'y');
  area(g, 1, 18, 12, 9, 'W'); area(g, 1, 16, 15, 2, 'D'); put(g, 'g', [1, 25], [1, 26], [2, 26], [12, 25], [12, 26], [11, 26]); area(g, 27, 5, 4, 2, 'W'); put(g, 'W', [28, 7], [29, 7]); area(g, 6, 18, 2, 3, 'D'); area(g, 4, 21, 6, 3, 'D');
  put(g, 'o', [3, 8], [10, 8], [11, 8], [12, 5], [12, 6], [23, 8], [24, 8], [25, 8], [3, 12], [3, 13], [14, 12], [14, 13], [14, 20], [14, 21], [14, 25], [19, 21], [20, 21], [20, 23], [31, 22], [32, 22], [32, 23], [22, 22], [16, 27], [18, 27], [4, 27], [8, 27], [25, 6], [26, 7], [31, 7], [24, 3], [22, 3], [19, 13], [19, 14]);
  const t = g.map(row => row.slice()), P = [], solid = (...a) => put(t, 'X', ...a);
  const add = (k, x, y, dx, dy, ...cells) => { P.push({ k, x: x * 16 + dx, y: y * 16 + 16 + dy, foot: y * 16 }); solid(...cells); }; // y is the tile it stands on
  const kind = (x, y) => ['tree', 'camphor', 'tree', 'blossom', 'pine', 'tree', 'camphor', 'tree', 'blossom', 'camphor'][hash(x + 5, y * 3 + 1) % 10];
  const tree = (x, y, k = kind(x, y)) => add(k, x, y, -2 + (k === 'pine') + hash(x, y) % 5 - 2, 3, [x, y], [x + 1, y]);
  const plant = (list, dx, dy, wide) => { for (const [k, x, y] of list) add(k, x, y, dx, dy, ...(wide ? [[x, y], [x + 1, y]] : [[x, y]])); };
  for (let x = 0; x < W; x += 2) { tree(x, 1); tree(x, 2); tree(x, 29); solid([x, 28], [x + 1, 28]); }
  for (let y = 3; y < 28; y++) { if (y < 15 || y > 26) tree(0, y); if (y < 15 || y > 19) tree(34, y); }
  solid([34, 18], [35, 18], [34, 19], [35, 19]);
  put(t, 'X', [0, 15]); for (let y = 16; y < 27; y++) t[y][0] = 'X'; for (let x = 0; x < W; x++) solid([x, 0]); tree(34, 15, 'tree');
  add('banyan', 7, 14, -19, 0, [7, 13], [8, 13], [9, 13], [10, 13], [7, 14], [8, 14], [9, 14], [10, 14]);
  add('bench', 5, 15, 0, 0, [5, 15], [6, 15]); add('bench', 11, 15, -2, 0, [11, 15], [12, 15]);
  add('pavilion', 4, 23, 2, 0, [4, 23], [9, 23]);
  for (let x = 1; x < 15; x++) if (x !== 6 && x !== 7 && x < 13) P.push({ k: 'post', x: x * 16 + 2, y: 18 * 16 + 5, foot: 17 * 16 + 8 });
  for (const y of [18, 19, 20]) for (const x of [5, 8]) P.push({ k: 'post', x: x * 16 + (x < 7 ? 9 : 0), y: y * 16 + 14, foot: y * 16, cut: 9 });
  for (const [k, x] of [['fruit', 20], ['fish', 24], ['steam', 29]]) add(k, x, 20, -3, 0, ...[0, 1, 2].flatMap(i => [[x + i, 19], [x + i, 20]]));
  for (const [x, y] of [[3, 10], [18, 11], [18, 15], [32, 14], [15, 24]]) add('lamp', x, y, 0, 0, [x, y]);
  add('sign', 18, 8, 13, 0, [19, 8]); add('sign', 33, 15, -3, 0, [33, 15]);
  // the spring in the north-east corner
  P.push({ k: 'falls', x: 26 * 16 + 6, y: 5 * 16 + 4, foot: 4 * 16 }); for (let y = 2; y < 5; y++) for (let x = 27; x < 31; x++) solid([x, y]);
  plant([['palm', 22, 24], ['palm', 30, 24]], -18, 0);
  plant([['bamboo', 2, 5], ['bamboo', 2, 7], ['bamboo', 32, 4]], -1, 2, true);
  plant([['blossom', 11, 4], ['blossom', 2, 14], ['blossom', 14, 14], ['blossom', 24, 5], ['blossom', 32, 10], ['blossom', 32, 25]], -2, 2, true);
  plant([['willow', 14, 21]], -21, 0);
  plant([['azalea', 11, 6], ['bush', 4, 12], ['azalea', 1, 12], ['azalea', 15, 11], ['gardenia', 13, 11], ['azalea', 18, 13], ['azalea', 25, 11], ['bush', 25, 13], ['gardenia', 25, 15], ['azalea', 23, 7], ['gardenia', 25, 8], ['bush', 33, 8], ['bush', 18, 20], ['azalea', 29, 22], ['azalea', 31, 24], ['gardenia', 15, 19], ['azalea', 15, 26], ['bush', 2, 15], ['gardenia', 4, 15], ['bush', 1, 9], ['azalea', 20, 27], ['gardenia', 26, 27], ['bush', 31, 21]], -1, 0);
  plant([['hydrangea', 12, 7], ['hydrangea', 31, 8], ['hydrangea', 33, 12], ['hydrangea', 13, 23], ['hydrangea', 19, 24], ['hydrangea', 33, 22], ['hydrangea', 32, 27]], -2, 0);
  plant([['fern', 2, 11], ['fern', 32, 6], ['fern', 33, 13], ['fern', 13, 26], ['fern', 21, 23], ['fern', 33, 23], ['fern', 2, 27], ['fern', 23, 27], ['fern', 12, 12]], -2, 0);
  plant([['mushrooms', 11, 7], ['mushrooms', 23, 4], ['mushrooms', 18, 25], ['mushrooms', 30, 22], ['mushrooms', 4, 14]], 1, -1); plant([['stump', 23, 5], ['stump', 18, 23]], -1, 0);
  plant([['log', 29, 27]], -1, 0, true); plant([['boulder', 20, 25]], -4, 2, true);
  plant([['bed', 13, 8], ['bed', 21, 8], ['bed', 10, 8]], -1, 0, true); plant([['bench', 28, 8]], 1, 0, true);
  for (const [x, y] of [[13, 20], [13, 22], [13, 24], [13, 25], [12, 26], [1, 26], [2, 26], [11, 26], [27, 7], [30, 7]]) add('reeds', x, y, 0, 2, [x, y]);
  for (const [x, y] of [[5, 8], [9, 8], [15, 8]]) add('kumquat', x, y, 0, 0, [x, y]);
  return { t, g, P };
}
