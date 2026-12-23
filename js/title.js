// Start screen: a night scene over the bay, painted at true 320x180 so every pixel is a chunky one.
const LOGO = new Image(), logoReady = new Promise(done => { LOGO.onload = LOGO.onerror = done; LOGO.src = 'assets/logo.png'; });
let scene = null, cast = null;
function paintScene() {
  const b = brush(320, 180), { r, el, c } = b, sky = ['#0f1440', '#171c54', '#232768', '#373178', '#573a84', '#83478a', '#b45c86', '#de7f7c'];
  sky.forEach((k, i) => { r(0, i * 15, 320, 15, k); if (i) for (let x = 0; x < 320; x += 2) { r(x + i % 2, i * 15 - 1, 1, 1, k); r(x + 1 - i % 2, i * 15, 1, 1, sky[i - 1]); } });
  for (let i = 0; i < 70; i++) r(hash(i, 1) % 320, hash(i, 2) % 66, 1, 1, i % 4 ? '#8a90d8' : '#fff4d0');
  el(160, 84, 54, 54, '#f6c987'); el(160, 84, 51, 51, '#ffe7ae'); el(156, 80, 45, 45, '#fff4cf'); for (const [x, y, a] of [[134, 66, 8], [182, 60, 6], [190, 92, 9], [146, 104, 6], [126, 92, 4]]) { el(x, y, a, a * .8, '#f4d596'); el(x + 1, y + 1, a - 2, a * .8 - 2, '#fae3ac'); }
  // hills, then city towers
  for (let x = 0; x < 320; x++) { const h = 20 + Math.sin(x / 34) * 7 + Math.sin(x / 13 + 2) * 3 + Math.abs(x - 160) / 14; r(x, 122 - h, 1, h, '#5b3a7c'); r(x, 122 - h, 1, 1, '#a8608e'); }
  for (let i = 0; i < 30; i++) { const x = i * 11 - 4, mid = Math.abs(x - 156), w = 8 + hash(i, 5) % 5, h = Math.min(62, 13 + mid / 4.2 + hash(i, 6) % 15); r(x, 122 - h, w, h, i % 2 ? '#2a2258' : '#342a68'); r(x, 122 - h, 1, h, '#594a90'); r(x, 122 - h, w, 1, '#594a90'); for (let y = 124 - h; y < 119; y += 3) for (let q = 2; q < w - 1; q += 2) if (hash(x + q, y) % 5 < 2) r(x + q, y, 1, 1, hash(q, y + x) % 6 ? '#ffcf6e' : '#6fe8e0'); }
  r(41, 46, 7, 76, '#2a2258'); r(41, 46, 1, 76, '#7a66b8'); r(43, 36, 3, 10, '#2a2258'); r(44, 26, 1, 10, '#7a66b8'); for (let y = 49; y < 119; y += 3) r(43, y, 4, 1, y % 2 ? '#6fe8e0' : '#ffcf6e');
  // water
  ['#3a3a86', '#31347c', '#282c6e', '#1f245e'].forEach((k, i) => r(0, 122 + i * 8, 320, 8, k)); for (let y = 123; y < 153; y += 2) { const w = 44 - (y - 123) * .7; for (let k = 0; k < 5; k++) { const x = 160 - w + hash(k, y) % Math.max(2, w * 2 - 12); r(x, y, 5 + hash(y, k) % 9, 1, k % 2 ? '#ffe7ae' : '#f6b98a'); } } for (let i = 0; i < 80; i++) r(hash(i, 8) % 320, 123 + hash(i, 9) % 28, 2 + i % 5, 1, i % 3 ? '#4d52a4' : '#d8786f');
  // the pier
  r(0, 152, 320, 28, '#3a1c30'); r(0, 152, 320, 1, '#f0a868'); r(0, 153, 320, 8, '#a0553f'); r(0, 161, 320, 1, '#5e2c34'); for (let x = 0; x < 320; x += 10) { r(x, 153, 1, 8, '#6e3638'); r(x + 1, 153, 1, 8, '#c07450'); } for (let x = 6; x < 320; x += 44) { r(x, 162, 6, 18, '#5e2c34'); r(x, 162, 1, 18, '#a0553f'); }
  return b.cv;
}
// The three final starters, reduced to the same chunky pixels, on their own layer so the scene moves behind them
function paintCast() {
  const { cv, c, el } = brush(320, 180);
  const put = (id, cx, foot, k, side) => {
    const i = SPR[id][side], w = Math.round(i.width * k), h = Math.round(i.height * k), v = canvasOf(w + 2, h + 2), x = v.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(i, 1, 1, w, h);
    const im = x.getImageData(0, 0, w + 2, h + 2), d = im.data, W = w + 2, on = new Uint8Array(W * (h + 2)); for (let q = 0; q < on.length; q++) { on[q] = d[q * 4 + 3] > 120 ? 1 : 0; if (on[q]) { for (let n = 0; n < 3; n++) { const p = Math.min(255, d[q * 4 + n] * 255 / d[q * 4 + 3]); d[q * 4 + n] = Math.round(Math.max(0, Math.min(255, (p - 128) * 1.12 + 134)) / 17) * 17; } d[q * 4 + 3] = 255; } else d[q * 4 + 3] = 0; }
    for (let q = 0; q < on.length; q++) if (!on[q] && ((q % W && on[q - 1]) || (q % W < W - 1 && on[q + 1]) || on[q - W] || on[q + W])) { d[q * 4] = 20; d[q * 4 + 1] = 12; d[q * 4 + 2] = 34; d[q * 4 + 3] = 255; }
    x.putImageData(im, 0, 0); el(cx, foot - 1, w * .42, 3, '#6e3638'); c.drawImage(v, Math.round(cx - w / 2) - 1, foot - h - 1);
  };
  put('pyromane', 62, 160, .62, 'r'); put('tidewhisker', 258, 160, .62, 'l'); put('pandagrove', 160, 161, .54, 'r');
  return cv;
}
function drawTitle(c, t, clean) {
  if (!scene) { scene = paintScene(); cast = paintCast(); ornament = paintOrnament(); } c.drawImage(scene, 0, 0, 320, 180); const R = (x, y, w, h, k) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), w, h); };
  for (let i = 0; i < 26; i++) { const x = (hash(i, 21) % 320 + Math.floor(t / 260)) % 320, y = 123 + hash(i, 22) % 27; if ((Math.floor(t / 420) + i) % 3) R(x, y, 3 + i % 3, 1, i % 2 ? '#8f8ade' : '#ffc48a'); }
  for (let i = 0; i < 12; i++) if ((Math.floor(t / 600) + i) % 4 === 0) { const x = hash(i, 31) % 320, y = hash(i, 32) % 58; R(x - 1, y, 3, 1, '#fff4d0'); R(x, y - 1, 1, 3, '#fff4d0'); }
  // sky lanterns drifting up
  for (let i = 0; i < 9; i++) { const q = (t / (15000 + i * 1700) + i * .137) % 1, x = (i * 37 + 14 + Math.sin(t / 1300 + i) * 5) % 320, y = 124 - q * 142, s = i % 3; if (clean !== true && x > 76 && x < 244 && y < 74) continue; R(x, y, 5 + s, 6 + s, '#7a1c34'); R(x + 1, y, 3 + s, 6 + s, '#e8483c'); R(x + 1, y + 3, 3 + s, 2 + s, '#ff9a48'); R(x + 2, y + 4 + s, 1 + s, 1, '#fff0a0'); R(x + 1, y - 1, 3 + s, 1, '#ff8a6a'); }
  if (clean !== true) c.drawImage(ornament, 0, 0, 320, 100);
  c.drawImage(cast, 0, 0, 320, 180);
}
let ornament = null;
// Lunar New Year artwork framing the logo: a paper fan, plum blossom, lanterns, firecrackers and lucky clouds.
function paintOrnament() {
  const b = brush(320, 100), { r, el, c } = b, G = ['#fff0a8', '#ffc94a', '#d88a2c', '#8a4a1c'], P = ['#ff7a5c', '#e23c3c', '#b0222e', '#6e1226'];
  // open fan behind the words
  for (let y = 0; y < 86; y++) for (let x = 60; x < 260; x++) {
    const dx = (x - 160) / 1.32, dy = 86 - y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), n = a / Math.PI * 26, f = n - Math.floor(n), rim = 80 + Math.abs(Math.sin(n * Math.PI)) * 3; if (d > rim || d < 14 || a < .1 || a > Math.PI - .1) continue;
    let k = f < .12 ? P[3] : f < .5 ? P[1] : P[2]; if (d > rim - 1.5) k = G[3]; else if (d > 77) k = f < .5 ? G[0] : G[1]; else if (d > 75.5) k = G[2]; else if (d > 66 && d < 67.3) k = G[1]; else if (d > 68 && d < 74 && Math.abs(f - .5) < .28 - Math.abs(d - 71) * .06) k = G[1]; r(x, y, 1, 1, k);
  }
  const cloud = (x, y, s, z = 1) => { const q = (a, h, rad) => { const X = x + a * s; el(X, y + h, rad + 1, rad + 1, G[3]); el(X, y + h, rad, rad, '#fff3dc'); el(X + s * .5, y + h + 1, rad - 1.5, rad - 1.5, '#f0a86a'); el(X, y + h + .5, rad - 2.5, rad - 2.5, '#fff3dc'); el(X + s, y + h + 1, Math.max(1, rad - 4.5), Math.max(1, rad - 4.5), '#d8663e'); }; r(x - (s < 0 ? 30 * z : 0), y + 5, 30 * z, 3, G[3]); r(x - (s < 0 ? 30 * z : 0), y + 5, 30 * z, 2, '#fff3dc'); q(5 * z, 2, 5 * z); q(20 * z, 1, 6 * z); q(12 * z, -3, 7 * z); r(x + (s > 0 ? 8 : -34 * z), y + 9, 26 * z, 1, '#f0a86a'); };
  const blossom = (x, y, big) => { const a = big ? 2.6 : 1.7, o = big ? 2.8 : 1.8; for (const e of [1, 0]) for (let i = 0; i < 5; i++) { const t = -1.57 + i * 1.257, X = x + Math.cos(t) * o, Y = y + Math.sin(t) * o; el(X, Y, a + e * .9, a + e * .9, e ? '#8e1f48' : i < 1 || i > 3 ? '#ffc0d0' : '#ff8aa8'); } el(x, y, 1.2, 1.2, '#ffe07a'); if (big) { r(x - 2, y - 1, 1, 1, '#c8355e'); r(x + 1, y - 2, 1, 1, '#c8355e'); r(x + 1, y + 1, 1, 1, '#c8355e'); } };
  const lantern = (x, y, w) => { const h = w * .82; r(x, 0, 1, y - h, G[2]); el(x + .5, y, w + 1, h + 1, P[3]); el(x + .5, y, w, h, P[2]); el(x - .5, y, w - 2, h, P[1]); el(x - 1, y - 1, w * .42, h - 2, P[0]); el(x - 1, y, w * .18, h - 4, '#ffd08a'); for (const s of [-1, 1]) r(x - w * .55, y + s * h - 1.5, w * 1.15, 3, s < 0 ? G[1] : G[2]); r(x - w * .3, y - 2, w * .6 + 1, 5, G[1]); r(x - w * .3 + 1, y - 1, w * .6 - 1, 3, P[2]); r(x, y - 1, 1, 3, G[0]); r(x - 1, y + h + 1, 3, 3, G[1]); for (const q of [-2, 0, 2]) r(x + q, y + h + 4, 1, 9 - Math.abs(q), q ? P[1] : P[0]); };
  const crackers = (x, y, n) => { r(x, 0, 1, y + n * 5, G[2]); r(x - 3, y - 4, 7, 4, G[3]); r(x - 2, y - 4, 5, 3, G[1]); for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const X = x + (s < 0 ? -5 : 1), Y = y + 1 + i * 5 + (s > 0 ? 2 : 0); r(X, Y, 5, 4, P[3]); r(X, Y, 4, 3, P[1]); r(X, Y, 4, 1, P[0]); r(s < 0 ? X : X + 3, Y, 1, 3, G[1]); } for (const [a, d] of [[-3, 2], [3, 1], [0, 5], [-5, 5], [5, 6]]) r(x + a, y + n * 5 + d, 1, 1, G[a % 2 ? 1 : 0]); };
  const half = m => {
    const X = x => m ? 319 - x : x, line = (pts, w) => pts.slice(1).forEach(([x2, y2], i) => { const [x1, y1] = pts[i], n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)); for (let q = 0; q <= n; q++) { const x = X(Math.round(x1 + (x2 - x1) * q / n)), y = Math.round(y1 + (y2 - y1) * q / n), k = Math.max(1, w - i * .6); r(x, y, k, k, '#2c1424'); r(x, y, Math.max(1, k - 1), Math.max(1, k - 1), '#7a4638'); } });
    line([[0, 30], [14, 22], [27, 19], [42, 9], [60, 6], [76, 9]], 4); line([[14, 22], [22, 34], [34, 38]], 2.4); line([[27, 19], [34, 25], [46, 26]], 2); line([[42, 9], [44, 1]], 2);
    lantern(X(18), 52, 11); crackers(X(66), 24, 5); cloud(X(38), 66, m ? -1 : 1, 1);
    for (const [x, y, g] of [[8, 24, 1], [22, 17, 1], [36, 14, 0], [44, 8, 1], [58, 5, 1], [70, 8, 0], [77, 11, 0], [26, 36, 0], [36, 39, 1], [38, 26, 0], [48, 27, 1], [44, 1, 0], [14, 33, 0]]) blossom(X(x), y, g); for (const [x, y] of [[31, 22], [52, 9], [30, 41], [5, 15]]) { r(X(x), y, 2, 2, '#c8355e'); r(X(x), y, 1, 1, '#ff9ab4'); }
  };
  half(false); half(true); return b.cv;
}
function drawStart(c, t) {
  for (let i = 0; i < 16; i++) { const y = (hash(i, 41) % 160 + t * (.008 + i % 3 * .003)) % 160, x = (hash(i, 42) % 320 + Math.sin(t / 900 + i) * 6 + t * .004) % 320; c.fillStyle = i % 4 ? '#ff9ab4' : '#ffd86a'; c.fillRect(Math.round(x), Math.round(y), 2, 1); }
  c.drawImage(LOGO, 81, 5 + Math.round(Math.sin(t / 900)), LOGO.width, LOGO.height); c.fillStyle = '#170c26'; c.fillRect(0, 164, 320, 16); c.fillStyle = '#c8343e'; c.fillRect(0, 163, 320, 1); c.fillStyle = '#ffc94a'; c.fillRect(0, 164, 320, 1);
  if (t % 1200 < 800) { const s = 'Press start', w = textW(s) * BIG; label(c, s, 160 - w / 2, 169, '#ffffff', 1.25); }
}
