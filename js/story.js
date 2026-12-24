// Chapter 1. The story grows out of the old legend of Nian, the New Year beast that hides from red, fire and noise.
const RIVAL = { coat: '#26243a', hair: '#e4e6f0', legs: '#3a3650', o: 'long', h: 'sweep', x: 'stud' };
let shake = 0, omen = null, jin = null, ringT = 0;
const TINT = new Map();
function tint(id, col, side = 'r') { const k = id + col + side; if (TINT.has(k)) return TINT.get(k); const i = SPR[id][side], v = canvasOf(i.width, i.height), x = v.getContext('2d'); x.drawImage(i, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, v.width, v.height); TINT.set(k, v); return v; }
// Walks somebody along a list of directions
async function npcWalk(n, dirs, ms = 210) { for (const d of dirs) { const [dx, dy] = DIRS[d]; n.dir = d; n.beat = (n.beat || 0) + 1; await tween(ms, k => { n.ox = dx * 16 * k; n.oy = dy * 16 * k; n.fr = 1 + Math.floor((n.beat % 2 + Math.min(.99, k)) * 4); }); n.x += dx; n.y += dy; n.ox = n.oy = n.fr = 0; } }
function addJin(m, x, y, dir, talk) { dropJin(); jin = { x, y, dir, look: RIVAL, talk: talk || (() => say('JIN: COME ON, @ME!')), at: m }; MAPS[m].npcs.push(jin); return jin; }
function dropJin() { if (jin) MAPS[jin.at].npcs = MAPS[jin.at].npcs.filter(n => n !== jin); jin = null; }

// ---- Nian's shadow: a long Lunar New Year dragon with antlers, whiskers, a mane and a coiling body ----
const DRAGON_HEAD = new Map();
function dragonHead(col, k) {
  const key = col + k; if (DRAGON_HEAD.has(key)) return DRAGON_HEAD.get(key); const W = Math.ceil(96 * k), H = Math.ceil(84 * k), v = canvasOf(W, H), x = v.getContext('2d'); x.scale(k, k); x.translate(2, 18); x.fillStyle = x.strokeStyle = '#000'; x.lineCap = x.lineJoin = 'round';
  const P = (...p) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); }, S = (w, ...p) => { x.lineWidth = w; x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); };
  P([3, 28], [3, 23], [7, 19], [13, 19], [17, 23], [25, 21], [30, 13], [38, 10], [46, 13], [56, 20], [64, 32], [58, 42], [44, 43], [34, 36], [24, 34], [21, 41], [18, 34], [12, 34], [9, 40], [6, 33]); // skull, brow, nose and fangs
  P([46, 40], [38, 49], [25, 50], [15, 46], [9, 41], [14, 42], [18, 38], [21, 43], [31, 42], [37, 38]); // lower jaw
  S(4.2, [43, 14], [51, 3], [64, -4]); S(3, [51, 3], [50, -9]); S(2.6, [58, -1], [66, -12]); S(2.4, [64, -4], [76, -4]); S(3.4, [36, 12], [40, 1], [48, -7]); S(2.4, [40, 1], [36, -8]); // antlers
  for (const t of [[[48, 14], [64, 6], [56, 22]], [[54, 18], [80, 12], [60, 28]], [[58, 24], [90, 24], [61, 34]], [[58, 32], [88, 40], [58, 41]], [[52, 39], [80, 54], [48, 44]], [[44, 42], [64, 62], [40, 47]]]) P(...t); // mane
  for (const t of [[[18, 46], [13, 58], [25, 49]], [[25, 49], [24, 64], [33, 49]], [[33, 48], [36, 62], [41, 46]]]) P(...t); // beard
  const im = x.getImageData(0, 0, W, H), d = im.data, [R, G2, B2] = [1, 3, 5].map(i => parseInt(col.substr(i, 2), 16)); for (let i = 0; i < d.length; i += 4) { const on = d[i + 3] > 110; d[i] = R; d[i + 1] = G2; d[i + 2] = B2; d[i + 3] = on ? 255 : 0; } x.putImageData(im, 0, 0); DRAGON_HEAD.set(key, v); return v;
}
// (hx, hy) is where the neck joins the head; the body trails off to the right
function drawDragon(c, hx, hy, t, { len = 420, amp = 30, fat = 13, k = 1, col = '#04020f', rim = '#2c2a5c', wave = 46 } = {}) {
  const N = Math.ceil(len / 3), pts = []; for (let i = 0; i <= N; i++) { const s = i * 3, q = s / len; pts.push([hx + s * .84, hy + Math.sin(s / wave - t / 620) * amp * Math.min(1, s / 70) + Math.sin(-t / 620) * 3 * k, Math.max(1.5, fat * (s < 70 ? .66 + .34 * s / 70 : 1 - ((s - 70) / (len - 70)) ** 1.7 * .88))]); }
  const nor = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; }, dot = (x, y, w) => c.fillRect(Math.round(x - w / 2), Math.round(y - w / 2), Math.ceil(w), Math.ceil(w));
  for (const [dy, tone] of [[-1.5, rim], [0, col]]) {
    c.fillStyle = tone;
    for (let i = 4; i < N; i += 4) { const [x, y, r] = pts[i], [nx, ny] = nor(i), h = 4 + r * .75; for (let j = 0; j < h; j++) dot(x + nx * (r - 1 + j) + j * .75, y + ny * (r - 1 + j) + dy, 5 * (1 - j / h) + 1); } // back fins
    const [ex, ey] = pts[N]; for (let f = -2; f <= 2; f++) for (let j = 0; j < 26 * k; j++) dot(ex + j * 1.1, ey + dy + f * j * .42 + Math.sin(j / 6 - t / 200 + f) * 2, 5 * (1 - j / 26 / k) + 1); // tail plume
    for (const at of [.2, .3, .56, .66]) { const i = Math.round(N * at), [x, y, r] = pts[i], sway = Math.sin(t / 420 + at * 20) * 4; for (let j = 0; j < 12; j++) dot(x + j * .7, y + r - 3 + j * 1.05 + dy, 8 * k - j * .2); for (let j = 0; j < 12; j++) dot(x + 8 - j * 1.5 + sway * j / 12, y + r + 9 + j * .75 + dy, 5.5 * k); const X = x - 10 + sway, Y = y + r + 18; for (const [a, b] of [[-1.1, .1], [-.9, .75], [-.2, 1.1], [.8, .7]]) for (let j = 0; j < 9 * k; j++) dot(X + a * j, Y + b * j + dy, 3.4 * (1 - j / 9 / k) + 1); } // legs and claws
    for (const [x, y, r] of pts) pxe(c, x, y + dy, r, r, 1);
    const h = dragonHead(tone, k); c.drawImage(h, Math.round(pts[0][0] - 60 * k), Math.round(pts[0][1] - 50 * k + dy)); const nx = pts[0][0] - 52 * k, ny = pts[0][1] - 9 * k; for (const s of [-1, 1]) for (let j = 0; j < 74 * k; j++) dot(nx + (s < 0 ? j * .55 - Math.sin(j / 11) * 9 : j * .8 - 6), ny + dy + (s < 0 ? -j * .5 + Math.sin(j / 9 - t / 260) * 5 : 12 + j * .42 + Math.sin(j / 8 - t / 240) * 5), 2.6 * (1 - j / 74 / k) + 1); // whiskers
  }
  const X = Math.round(pts[0][0] - 28 * k), Y = Math.round(pts[0][1] - 14 * k); if (Math.floor(t / 130) % 26) { c.fillStyle = '#e2333c'; c.fillRect(X - 4 * k, Y, 9 * k, 4 * k); c.fillRect(X - 2 * k, Y - k, 8 * k, k); c.fillStyle = '#ffd45a'; c.fillRect(X - 1 * k, Y + k, 4 * k, 2 * k); }
}

// ---- Painted story pages ----
const PAGES = [
  ['LONG AGO, A BEAST CALLED NIAN SLEPT UNDER THE SEA. ONCE A YEAR, ON THE LAST NIGHT OF WINTER, IT WOKE UP HUNGRY.', (b, r, el) => {
    ['#0b1030', '#10183f', '#182250', '#223062'].forEach((k, i) => r(0, i * 22, 320, 22, k)); for (let i = 0; i < 60; i++) r(hash(i, 1) % 320, hash(i, 2) % 60, 1, 1, i % 3 ? '#7f8cd0' : '#fff4d0'); el(34, 30, 19, 19, '#fff0c4'); el(30, 27, 15, 15, '#fffae4');
    for (let y = 74; y < 124; y++) for (let x = 0; x < 320; x += 2) { const w = Math.sin(x / 13 + y * .7) + Math.sin(x / 31 - y * .4); r(x, y, 2, 1, w > 1.1 ? '#4f74b4' : w > .2 ? '#234a86' : '#183466'); }
  }, (c, t, b) => { drawDragon(c, 122, 60, t, { len: 330, amp: 37, fat: 14, col: '#060818', rim: '#3a4a8c', wave: 40 }); c.drawImage(b.cv, 0, 98, 320, 26, 0, 98, 320, 26); for (let i = 0; i < 46; i++) { const x = (hash(i, 4) % 330 + Math.sin(t / 800 + i) * 5), y = 98 + hash(i, 5) % 9; c.fillStyle = i % 2 ? '#cfe6ff' : '#7fb0e4'; if ((Math.floor(t / 380) + i) % 4) c.fillRect(Math.round(x), y, 3 + i % 7, 1); } }],
  ['THEN SOMEBODY NOTICED THAT IT HATED THE COLOR RED, BRIGHT FIRE AND LOUD NOISE. SO PEOPLE HUNG RED LANTERNS AND LIT FIREWORKS.', (b, r, el) => {
    ['#2a1040', '#431850', '#64245a', '#8a3458'].forEach((k, i) => r(0, i * 24, 320, 24, k)); for (const [X, Y, k] of [[60, 28, '#ffd45a'], [160, 20, '#ff7a5c'], [262, 32, '#6fe8e0'], [112, 46, '#ff9ac0'], [214, 48, '#ffd45a']]) for (let i = 0; i < 20; i++) for (let j = 1; j < 5; j++) { const a = i * .314; r(X + Math.cos(a) * j * 5, Y + Math.sin(a) * j * 4.4 + j * j * .3, j > 3 ? 1 : 2, 1, j > 3 ? '#fff4d0' : k); }
    r(0, 96, 320, 28, '#3a1c30'); for (let i = 0; i < 7; i++) { const x = i * 48 - 8, h = 30 + hash(i, 3) % 10; r(x, 98 - h, 42, h, '#5a2a30'); r(x + 3, 98 - h, 36, h, '#8a4434'); for (let y = 0; y < 9; y++) r(x - 6 + y * .7, 98 - h - 9 + y, 54 - y * 1.4, 1, y % 3 ? '#a83a34' : '#6a1c28'); for (const q of [8, 24]) { r(x + q, 106 - h, 10, 12, '#ffd488'); r(x + q + 4, 106 - h, 1, 12, '#6a2c20'); } }
    for (let i = 0; i < 13; i++) { const x = 8 + i * 25, y = 78 + (i % 3) * 5; r(x, y - 8, 1, 8, GOLD); el(x, y + 4, 6, 5.4, '#8e1226'); el(x, y + 4, 5, 5.2, '#ea3f3a'); el(x - 1, y + 4, 2, 4.6, '#ffb060'); r(x - 3, y - 2, 6, 1.5, GOLD); r(x - 3, y + 9, 6, 1.5, GOLD); }
    const P = [LOOK.granny, LOOK.kid, LOOK.drummer, LOOK.seller, LOOK.girl, LOOK.elder]; P.forEach((l, i) => b.c.drawImage(personPic(l, i % 2 ? 'left' : 'right', 1 + i % 7), 38 + i * 44, 92, 16, 28));
  }],
  ['EVERY NEW YEAR SINCE, THE LANTERNS OF SHENZHEN HAVE KEPT NIAN AWAY, AND THE SMALL SPIRITS OF THE LAND HAVE SLEPT SAFELY IN THEIR GLOW.', (b, r, el) => {
    b.c.drawImage(paintScene(), 0, 20, 320, 104, 0, 0, 320, 104); r(0, 104, 320, 20, '#1c2458'); r(0, 104, 320, 1, '#f0a868'); for (let i = 0; i < 16; i++) { const x = (i * 47) % 312, y = 8 + (i * 29) % 70, s = i % 3; r(x, y, 6 + s, 7 + s, '#7a1c34'); r(x + 1, y, 4 + s, 7 + s, '#e8483c'); r(x + 1, y + 3, 4 + s, 3 + s, '#ff9a48'); r(x + 2, y + 5, 2 + s, 1, '#fff0a0'); }
    [['budbao', 60], ['axolink', 128], ['flicklet', 200], ['chirpeak', 262]].forEach(([id, x]) => { const i = SPR[id].r; el(x + i.width / 2, 121, 18, 2, '#0f1440'); b.c.drawImage(i, x, 121 - i.height); });
  }],
  ['BUT TONIGHT, ON NEW YEAR\'S EVE, THE LANTERNS ARE GOING OUT ONE BY ONE. AND NOBODY KNOWS WHY.', (b, r, el) => {
    ['#070818', '#0a0c22', '#0e112c', '#141838'].forEach((k, i) => r(0, i * 28, 320, 28, k)); for (let i = 0; i < 24; i++) { const x = i * 14 - 4, h = 22 + hash(i, 6) % 46; r(x, 112 - h, 11, h, i % 2 ? '#0c0d20' : '#11132a'); if (i % 7 === 3) r(x + 4, 116 - h, 1, 1, '#ffcf6e'); } r(0, 112, 320, 12, '#090a1a');
    for (let i = 0; i < 9; i++) { const x = 22 + i * 35, y = 26 + (i % 2) * 9, on = i === 6; r(x, 0, 1, y - 9, '#2c2440'); if (on) for (const [d, a] of [[30, .1], [22, .14], [14, .2]]) el(x, y, d, d, `rgba(255,130,50,${a})`); el(x, y, 10, 9, '#120c20'); el(x, y, 9, 8.6, on ? '#d8343a' : '#2a2238'); el(x - 2, y, 4, 7.6, on ? '#ffb060' : '#383048'); r(x - 5, y - 10, 10, 2, on ? GOLD : '#4a4058'); r(x - 5, y + 8, 10, 2, on ? GOLD : '#4a4058'); r(x, y + 10, 1, 6, on ? GOLD : '#4a4058'); if (!on) for (let k = 0; k < 4; k++) r(x - 2 + (k % 2) * 2 + Math.sin(k) * 2, y - 13 - k * 3, 2, 2, `rgba(150,150,180,${.4 - k * .09})`); }
    b.c.drawImage(personPic(LOOK.granny, 'up', 0), 142, 84, 16, 28); b.c.drawImage(personPic(LOOK.hero, 'up', 0), 162, 84, 16, 28);
  }],
];
const storyPage = (words, paint, live) => new Promise(done => {
  const b = brush(320, 124); paint(b, b.r, b.el); const lines = wrap(words, 292 / BIG), born = performance.now(), skip = { x: 270, y: 5, w: 44, h: 15 }, end = v => { closeModal(m); done(v); };
  const m = { at: 0, draw(c, dt) {
    const age = performance.now() - born; c.fillStyle = '#0a0818'; c.fillRect(0, 0, 320, 180); c.drawImage(b.cv, 0, 0); if (live) { c.save(); c.beginPath(); c.rect(0, 0, 320, 124); c.clip(); live(c, performance.now(), b); c.restore(); } c.fillStyle = '#e6b65a'; c.fillRect(0, 124, 320, 1); const all = lines.join('').length; m.at = Math.min(all, m.at + dt * .045); m.full = m.at >= all; let left = Math.floor(m.at);
    lines.forEach((l, i) => { label(c, l.slice(0, Math.max(0, left)), 14, 131 + i * 13, '#fff6e2', 1.25); left -= l.length; }); if (m.full && age % 900 < 560) bits(c, ['#######', '.#####.', '..###..', '...#...'], 303, 171, '#ffc94a'); button(c, skip, 'SKIP', inside(skip, ...ptr), 'dark');
    if (age < 700) { const k = 8 - Math.floor(age / 88); c.fillStyle = '#0a0818'; for (let y = 0; y < 31; y++) for (let x = 0; x < 80; x++) if (DITHER[(y & 3) * 4 + (x & 3)] < k * 2) c.fillRect(x * 4, y * 4, 4, 4); }
  }, key(k) { if (k === 'back') return end(false); if (k !== 'ok') return; if (!m.full) m.at = 1e4; else { Sound.sfx('ok'); end(true); } }, over: (x, y) => inside(skip, x, y), move() {}, click(x, y) { m.key(inside(skip, x, y) ? 'back' : 'ok'); } };
  modals.push(m);
});
async function legend() { Sound.play('legend'); for (const p of PAGES) if (!await storyPage(...p)) break; Sound.play('town'); }
// Title card at the start of a chapter
const chapter = (n, name) => new Promise(done => {
  const born = performance.now(), end = () => { if (modals.includes(m)) { closeModal(m); done(); } }, m = { draw(c) {
    const t = performance.now() - born, k = Math.min(1, t / 260, (2700 - t) / 260), H = Math.round(27 * Math.max(0, k)); if (t > 2700) return end(); c.fillStyle = 'rgba(12,6,28,.62)'; c.fillRect(0, 0, 320, 180); c.fillStyle = '#e6b65a'; c.fillRect(0, 90 - H - 2, 320, H * 2 + 4); c.fillStyle = '#7a1420'; c.fillRect(0, 90 - H, 320, H * 2); c.fillStyle = '#9a2030'; for (let i = 0; i < 27; i++) if (H > 20) c.fillRect(i * 12 + (Math.floor(t / 90) % 12), 90 - H + 2, 6, 1), c.fillRect(i * 12 + 6 - (Math.floor(t / 90) % 12), 90 + H - 3, 6, 1);
    if (H > 24) { const a = `CHAPTER ${n}`; label(c, a, 160 - textW(a) * BIG / 2, 72, '#ffd86a', 1.25); label(c, name, 160 - textW(name), 90, '#ffffff', 2); } }, key(k) { if (k === 'ok' && performance.now() - born > 500) end(); }, click() { m.key('ok'); } };
  Sound.sfx('up'); modals.push(m);
});

// ---- The lantern ceremony: choosing your first spirit ----
const KIN = { flicklet: { el: 'FIRE', col: ['#5a1020', '#c8321e', '#f2662c', '#ffb648', '#fff0a8'], sky: ['#2a0c1c', '#4a1420'], line: 'BRAVE AND CURIOUS. ITS TAIL GLOWS WHEN IT IS PROUD OF YOU.' }, axolink: { el: 'WATER', col: ['#10244e', '#1f5cae', '#3f94e4', '#8fd4ff', '#eafaff'], sky: ['#0a1434', '#12285a'], line: 'CALM AND CLEVER. IT HEARS RAIN COMING A DAY EARLY.' }, budbao: { el: 'GRASS', col: ['#10341f', '#227a3a', '#4cae48', '#a4dc64', '#f4ffc8'], sky: ['#0a2018', '#143a24'], line: 'GENTLE AND STUBBORN. IT NAPS ANYWHERE THE SUN LANDS.' } };
function lanternPic(id, lit) {
  const key = 'lamp-' + id + lit; if (PROP[key]) return PROP[key]; const { cv, r } = brush(64, 76), K = KIN[id].col, G1 = '#fff0a8', G2 = '#ffc94a', G3 = '#8a5a1c';
  for (let y = 0; y < 48; y++) { const w = 29 * Math.sqrt(1 - ((y - 24) / 27) ** 2); for (let x = -Math.ceil(w); x < w; x++) { const u = x / w, rib = Math.abs(Math.sin(u * 1.45 * 4.6)) < .16, glow = lit ? 1 - Math.hypot(u * .9, (y - 26) / 30) : 0, n = rib ? 0 : glow > .62 ? 4 : glow > .4 ? 3 : u < -.5 ? 2 : u > .62 ? 1 : lit ? 2 : 1; r(32 + x, 9 + y, 1, 1, Math.abs(x) > w - 1.5 ? K[0] : rib && lit && glow > .2 ? K[2] : K[n]); } }
  for (const [y, w] of [[4, 17], [55, 17]]) { r(32 - w - 1, y - 1, w * 2 + 2, 7, G3); r(32 - w, y, w * 2, 5, G2); r(32 - w, y, w * 2, 1, G1); for (let i = 0; i < w; i += 3) r(32 - w + 1 + i * 2, y + 2, 2, 1, G3); } r(30, 0, 4, 4, G3); r(31, 0, 2, 4, G2); r(29, 61, 6, 3, G2); for (let i = 0; i < 5; i++) r(28 + i * 2, 64, 1, 10 - Math.abs(2 - i) * 2, i % 2 ? K[3] : K[2]); return PROP[key] = cv;
}
const RAYS = canvasOf(160, 90), RX = RAYS.getContext('2d'), rgb3 = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
function drawRays(c, cols, turn, cx, cy, reach) { const im = RX.createImageData(160, 90), d = im.data, A = cols.map(rgb3); for (let y = 0; y < 90; y++) for (let x = 0; x < 160; x++) { const dx = x - cx / 2, dy = y - cy / 2, q = Math.hypot(dx, dy) / 100, a = (Math.atan2(dy, dx) + turn) / 6.2832 * 14, on = ((a % 1) + 1) % 1 < .5, fall = q + DITHER[(y & 3) * 4 + (x & 3)] / 60, n = q > reach ? 0 : (on ? 1 : 0) + (fall < .34 ? 1 : 0) + (fall < .17 ? 1 : 0), k = (y * 160 + x) * 4, C = A[Math.min(A.length - 1, n)]; d[k] = C[0]; d[k + 1] = C[1]; d[k + 2] = C[2]; d[k + 3] = 255; } RX.putImageData(im, 0, 0); c.drawImage(RAYS, 0, 0, 320, 180); }
function ceremony() {
  return new Promise(done => {
    const ids = ['flicklet', 'axolink', 'budbao'], X = [62, 160, 258]; let i = 1, phase = 'in', t = 0, sure = false, bits2 = [], flash = 0, drop = [0, 0, 0], beat = 0, landed = false;
    const yes = { x: 92, y: 158, w: 62, h: 17 }, no = { x: 166, y: 158, w: 62, h: 17 }, set = p => { phase = p; t = 0; beat = 0; }, choose1 = n => { if (n !== i) { i = n; Sound.sfx('ok'); } };
    const spark = (x, y, n, power, id = ids[i]) => { for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, v = (.3 + Math.random()) * power; bits2.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 500 + Math.random() * 900, id, s: 1 + (k % 3), spin: Math.random() * 6 }); } };
    const pic = (c, id, cx, foot, k, col) => { const p = col ? tint(id, col) : SPR[id].r, w = p.width * k, h = p.height * k; c.drawImage(p, Math.round(cx - w / 2), Math.round(foot - h), w, h); };
    const m = {
      draw(c, dt) {
        t += dt; const T = performance.now(), id = ids[i], K = KIN[id]; flash = Math.max(0, flash - dt); let sx = 0, sy = 0; c.save(); if (phase === 'burst' && t < 420) { sx = Math.round((Math.random() - .5) * 7); sy = Math.round((Math.random() - .5) * 5); c.translate(sx, sy); }
        if (phase === 'in' || phase === 'pick') {
          c.fillStyle = K.sky[0]; c.fillRect(-8, -8, 336, 196); drawRays(c, [K.sky[0], K.sky[1], K.col[0]], T / 9000, X[i], 74, 9);
          const down = phase === 'in' ? Math.min(1, t / 800) : 1, ease = 1 - (1 - down) ** 3; if (phase === 'in' && t > 850) set('pick');
          ids.forEach((q, n) => { const on = n === i && phase === 'pick'; drop[n] += ((on ? 10 : 0) - drop[n]) * Math.min(1, dt * .012); const x = X[n] + Math.round(Math.sin(T / 900 + n * 2) * (on ? 1 : 2)), y = Math.round(-90 + (112 + drop[n]) * Math.max(0, Math.min(1, ease * 1.15 - n * .05))); c.fillStyle = '#c89a3c'; c.fillRect(x, -10, 1, y + 12);
            if (on) for (const [r, a] of [[46, .1], [38, .13]]) { c.fillStyle = K.col[3] + Math.round(a * 255 + Math.sin(T / 160) * 6).toString(16).padStart(2, '0'); pxe(c, x, y + 33, r, r); }
            c.drawImage(lanternPic(q, on), x - 32, y); const hop = on ? Math.round(Math.abs(Math.sin(T / 230)) * 3) : 0; pic(c, q, x, y + 54 - hop, 1, on ? null : KIN[q].col[0]); if (on && Math.random() < .12) bits2.push({ x: x + (Math.random() - .5) * 50, y: y + 60, vx: 0, vy: -.03, life: 900, id: q, s: 1, spin: 0 }); });
          label(c, 'CHOOSE YOUR FIRST SPIRIT', 160 - textW('CHOOSE YOUR FIRST SPIRIT') * BIG / 2, 7, '#fff6e2', 1.25);
          if (phase === 'pick') { panel(c, 20, 116, 280, 38); const S = SPECIES[id]; text(c, S.name, 31, 122, '#ffffff', 1.5); chips(c, S.types, 291, 122); text(c, sentence(sure ? `LEAVE WITH ${S.name}?` : K.line), 31, 138, CREAM); if (sure) { button(c, yes, 'YES!', inside(yes, ...ptr)); button(c, no, 'LOOK AGAIN', inside(no, ...ptr), 'dark'); } else { const s = 'Arrows or click to look. Click again to choose.'; label(c, s, 160 - textW(s) / 2, 161, '#e9c9a8'); } }
        } else {
          const from = X[i], mv = Math.min(1, t / 650), ez = mv * mv * (3 - 2 * mv);
          if (phase === 'rise') { c.fillStyle = K.sky[0]; c.fillRect(0, 0, 320, 180); drawRays(c, [K.sky[0], K.sky[1], K.col[0]], T / 9000, 160, 90, 9); ids.forEach((q, n) => { if (n !== i) { c.fillStyle = '#c89a3c'; c.fillRect(X[n], -10, 1, 32 - ez * 130); c.drawImage(lanternPic(q, false), X[n] - 32, Math.round(22 - ez * 130)); pic(c, q, X[n], Math.round(76 - ez * 130), 1, KIN[q].col[0]); } }); const x = Math.round(from + (160 - from) * ez), y = Math.round(32 + 22 * ez); c.drawImage(lanternPic(id, true), x - 32, y); pic(c, id, x, y + 54, 1); if (t > 800) set('shake'); }
          if (phase === 'shake') {
            // three knocks, each brighter than the last
            const n = Math.min(3, Math.floor(t / 620)), q = (t % 620) / 620, amp = n < 3 && q < .55 ? Math.sin(q * 34) * (2 + n * 2.2) * (1 - q) : 0; if (n >= beat && n < 3) { beat = n + 1; Sound.sfx('knock'); spark(160, 88, 10 + n * 8, .07); } drawRays(c, [K.sky[0], K.sky[1], K.col[0], K.col[1]], T / (7000 - n * 1900), 160, 88, .2 + n * .22);
            for (const [r, a] of [[60, 24], [46, 40], [36, 60]]) { c.fillStyle = K.col[3] + Math.round(a * (n + 1) / 3).toString(16).padStart(2, '0'); pxe(c, 160, 88, r + n * 5, r + n * 5); } const x = 160 + Math.round(amp), y = 54 - Math.round(Math.abs(amp) * .4); c.drawImage(lanternPic(id, true), x - 32, y); pic(c, id, x, y + 54, 1, n > 1 ? K.col[4] : null);
            c.fillStyle = K.col[4]; for (let k = 0; k < n + (n > 2 ? 3 : 0); k++) { const X2 = x - 18 + k * 12; for (let j = 0; j < 9; j++) c.fillRect(X2 + [0, 1, 2, 1, 0, -1, 0, 1, 2][j], y + 16 + j * 2 + (k % 2) * 10, 2, 2); }
            if (t > 2050) { set('burst'); flash = 460; Sound.sfx('burst'); spark(160, 88, 90, .24); spark(160, 88, 50, .11); }
          }
          if (phase === 'burst') {
            drawRays(c, [K.sky[1], K.col[0], K.col[1], K.col[2]], T / 2600, 160, 92, 9); const y0 = 54, fly = Math.min(1, t / 700), half = lanternPic(id, true); if (fly < 1) { c.drawImage(half, 0, 0, 64, 38, 128 - fly * 60, y0 - fly * 130, 64, 38); c.drawImage(half, 0, 38, 64, 38, 128 + fly * 60, y0 + 38 + fly * 130, 64, 38); }
            for (let k = 0; k < 3; k++) { const q = (t - k * 130) / 620; if (q > 0 && q < 1) { c.fillStyle = K.col[4 - k]; for (let a = 0; a < 48; a++) c.fillRect(Math.round(160 + Math.cos(a * .131) * q * 150), Math.round(96 + Math.sin(a * .131) * q * 84), 3 - k, 3 - k); } }
            // element show behind the new friend
            if (id === 'flicklet') for (let k = 0; k < 15; k++) { const x = Math.round(86 + k * 10.4), edge = Math.abs(k - 7) / 7, h = (14 + edge * 34) * (.62 + .38 * Math.sin(T / 95 + k * 2.3)) + 6 * Math.sin(T / 61 + k); for (const [q, w] of [[1, 11], [2, 8], [3, 5], [4, 2]]) { const H = Math.round(h * (1.15 - q * .2)); c.fillStyle = K.col[q]; for (let y = 0; y < H; y += 2) { const ww = Math.max(1, Math.round(w * Math.sqrt(1 - y / H))); c.fillRect(x - (ww >> 1) + Math.round(Math.sin(T / 110 + y / 6 + k) * y / 14), 135 - y, ww, 2); } } }
            if (id === 'axolink') for (let k = 0; k < 15; k++) { const h = Math.max(0, Math.sin(T / 330 + k * .9)) * 40 + 7, x = 86 + k * 10.6; c.fillStyle = K.col[2]; c.fillRect(Math.round(x), Math.round(136 - h), 5, h); c.fillStyle = K.col[3]; c.fillRect(Math.round(x), Math.round(136 - h), 2, h); c.fillStyle = K.col[4]; c.fillRect(Math.round(x) - 1, Math.round(136 - h) - 2, 7, 3); }
            if (id === 'budbao') for (let k = 0; k < 34; k++) { const a = T / 620 + k * .185 * 6, R = 48 + (k % 4) * 11, x = 160 + Math.cos(a) * R * 1.25, y = 96 + Math.sin(a) * R * .55 + Math.sin(T / 300 + k) * 4; c.fillStyle = K.col[1]; c.fillRect(Math.round(x), Math.round(y) + 1, 5, 2); c.fillStyle = K.col[2 + k % 2]; c.fillRect(Math.round(x), Math.round(y), 4, 2); }
            const g = Math.min(1, t / 330), hop = t < 900 ? Math.abs(Math.sin(Math.min(1, t / 900) * 9.42)) * (1 - t / 900) * 46 : Math.abs(Math.sin(t / 260)) * 3, k = g < .4 ? .5 : g < .7 ? 1 : g < 1 ? 1.5 : 2, foot = 138; if (t > 640 && !landed) { landed = true; Sound.sfx('cry-' + K.el); }
            c.fillStyle = 'rgba(10,4,20,.45)'; pxe(c, 160, foot, 34 - hop * .3, 5); pic(c, id, 160, foot - Math.round(hop), k, t < 560 ? '#ffffff' : t < 700 ? K.col[4] : null);
            if (t > 900) { const S = SPECIES[id], q = Math.min(1, (t - 900) / 260), w = Math.round(textW(S.name) * 3 + 44), y = Math.round(-34 + q * 42); c.fillStyle = '#1a0a28'; pxr(c, 160 - w / 2 - 1, y - 1, w + 2, 30, 3); c.fillStyle = K.col[3]; pxr(c, 160 - w / 2, y, w, 28, 3); c.fillStyle = K.col[1]; pxr(c, 160 - w / 2 + 1, y + 1, w - 2, 26, 2); label(c, S.name, 160 - textW(S.name) * 1.5, y + 7, '#ffffff', 3, 'rgba(20,8,30,.6)'); }
            if (t > 1500) { const s = `${title(SPECIES[id].name)} chose you, ${myName()}!`, w = textW(s) * BIG; c.fillStyle = 'rgba(16,6,30,.86)'; c.fillRect(0, 152, 320, 28); c.fillStyle = K.col[3]; c.fillRect(0, 152, 320, 1); label(c, s, 160 - w / 2, 159, '#ffffff', 1.25); if (T % 900 < 560) bits(c, ['#######', '.#####.', '..###..', '...#...'], 303, 170, '#ffc94a'); }
          }
        }
        bits2 = bits2.filter(p => (p.life -= dt) > 0); for (const p of bits2) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.id === 'axolink' ? .00022 : p.id === 'budbao' ? .00005 : -.00004) * dt; if (p.id === 'budbao') p.x += Math.sin(p.life / 120 + p.spin) * .4; c.fillStyle = KIN[p.id].col[p.life > 700 ? 4 : p.life > 350 ? 3 : 2]; c.fillRect(Math.round(p.x), Math.round(p.y), p.s + (p.id === 'budbao' ? 1 : 0), p.s); }
        c.restore(); if (flash) { c.fillStyle = `rgba(255,255,255,${Math.ceil(flash / 460 * 5) / 5})`; c.fillRect(0, 0, 320, 180); }
      },
      key(k) {
        if (phase === 'burst') { if (k === 'ok' && t > 1600) { closeModal(m); done(i); } return; } if (phase !== 'pick') return;
        if (sure) { if (k === 'ok') { sure = false; Sound.sfx('ok'); set('rise'); } if (k === 'back') sure = false; return; }
        if (k === 'left') choose1((i + 2) % 3); if (k === 'right') choose1((i + 1) % 3); if (k === 'ok') { sure = true; Sound.sfx('ok'); }
      },
      over: (x, y) => phase === 'burst' ? t > 1600 : phase === 'pick' && (sure ? inside(yes, x, y) || inside(no, x, y) : y > 14 && y < 112), move() {},
      click(x, y) { if (phase === 'burst') return m.key('ok'); if (phase !== 'pick') return; if (sure) { if (inside(yes, x, y)) m.key('ok'); else if (inside(no, x, y)) m.key('back'); return; } const n = X.findIndex(q => Math.abs(q - x) < 40); if (n >= 0 && y > 14 && y < 112) { if (n === i) m.key('ok'); else choose1(n); } },
    };
    Sound.sfx('up'); modals.push(m);
  });
}

// ---- Scenes ----
const face2 = (a, b) => { a.dir = b.x > a.x ? 'right' : b.x < a.x ? 'left' : b.y > a.y ? 'down' : 'up'; };
// Runs after you walk into a new place
async function onArrive() {
  const F = G.flags;
  if (G.party.length) { dropJin(); if (G.map === 'park' && !F.c2) { F.c2 = 1; if (!F.w1) await chapter(2, 'THE THREE KEEPERS'); } if (G.map === 'bay' && !F.c3) { F.c3 = 1; if (!F.won) await chapter(3, 'THE BEAST AT THE BAY'); } return; }
  if (G.map === 'town' && F.gran && !F.met) {
    F.met = 1; const j = addJin('town', 14, 9, 'left'); j.alert = 700; Sound.sfx('meet'); await sleep(500); await npcWalk(j, Array(6).fill('left'), 170); G.dir = 'down'; j.dir = 'up'; if (G.x > j.x) { j.dir = 'right'; }
    await npcWalk(j, G.y === 8 && j.x === 8 ? ['up'] : [], 170); face2(j, G); G.dir = OPP[j.dir];
    await say('JIN: @ME? HE SENT YOU A LETTER TOO? PROFESSOR BONSAI IS HANDING OUT SPIRIT LANTERNS TONIGHT. I ASSUMED IT WAS ONLY FOR ME.'); await say('JIN: I HAVE NEVER LOST AT ANYTHING, YOU KNOW. TRY TO KEEP UP. LAST ONE TO THE LAB IS A SOGGY DUMPLING!');
    await npcWalk(j, ['down', ...Array(9).fill('right'), 'up'], 130); Sound.sfx('door'); dropJin(); return;
  }
  if (G.map === 'lab') {
    if (F.prof) return;
    if (F.hunt) { addJin('lab', 9, 5, 'left', () => say('JIN: DID YOU FIND HIM? CHECK THE PAVILION, OUT ON THE LAKE!')); return; }
    F.met = 1; const j = addJin('lab', 9, 5, 'up', () => say('JIN: DID YOU FIND HIM? CHECK THE PAVILION, OUT ON THE LAKE!')); for (let i = 0; i < 4 && G.y > 6; i++) await stroll('up', 270); await sleep(150); face2(j, G);
    await say('JIN: THE LANTERNS ARE HERE, BUT NO PROFESSOR! NOBODY KEEPS ME WAITING.'); await say('WEI: SORRY, YOU TWO. HE RAN OUT WHEN THE LAKE LANTERNS DIED. HE SHOULD STILL BE AT THE PAVILION, OUT ON THE WATER.'); await say('JIN: I WILL STAY AND GUARD THE LANTERNS. SOMEBODY IMPORTANT HAS TO. GO AND FETCH HIM, @ME!'); F.hunt = 1;
  }
}
async function pavilion(n) {
  const F = G.flags; await say('PROFESSOR BONSAI: @ME? GOOD TIMING. LOOK AT THE WATER. NOT ONE LANTERN IS REFLECTED IN IT TONIGHT.'); await say('PROFESSOR BONSAI: NO WIND. NO RAIN. THE LIGHT WAS NOT BLOWN OUT. SOMETHING SWALLOWED IT.');
  n.dir = 'down'; G.dir = 'down'; Sound.play('omen'); omen = { t: 0 }; Sound.sfx('growl'); shake = 1; await sleep(2100); Sound.sfx('growl'); await sleep(2600); shake = 0; await sleep(500); omen = null; Sound.play('town'); n.dir = OPP[G.dir]; face2(n, G); G.dir = OPP[n.dir];
  await say('PROFESSOR BONSAI: ...DID YOU SEE THAT SHAPE? THEN THE OLD STORY IS TRUE. NIAN IS AWAKE, AND THIS YEAR IT IS NOT AFRAID OF THE LANTERNS.'); await say('PROFESSOR BONSAI: NOBODY SHOULD FACE A NIGHT LIKE THIS ALONE. BACK TO THE LAB, QUICKLY. IT IS TIME YOU MET SOMEBODY.');
  await tween(320, k => { shade = k; }); F.prof = 1; Object.assign(G, { map: 'lab', x: 8, y: 5, dir: 'up' }); addJin('lab', 9, 5, 'up'); enter(); await tween(360, k => { shade = 1 - k; }); await firstSpirit();
}
async function firstSpirit() {
  const F = G.flags, ids = ['flicklet', 'axolink', 'budbao'], beats = { flicklet: 'axolink', axolink: 'budbao', budbao: 'flicklet' }; if (!jin) addJin('lab', 9, 5, 'up'); const j = jin;
  await say('PROFESSOR BONSAI: IN EACH OF THESE LANTERNS SLEEPS A YOUNG SPIRIT. FIRE, WATER AND GRASS.'); await say('PROFESSOR BONSAI: HOLD OUT YOUR HAND, AND LISTEN. YOU ARE NOT ONLY CHOOSING ONE. ONE OF THEM IS CHOOSING YOU.');
  const i = await ceremony(), mine = ids[i], his = beats[mine]; gain(mine, 5); F.took = mine; F.rival = his; Sound.sfx('up');
  await say(`YOU AND ${SPECIES[mine].name} ARE PARTNERS NOW!`); j.dir = 'left'; await say(`JIN: THEN MINE IS ${SPECIES[his].name}! A PERFECT PARTNER FOR A PERFECT RECORD.`);
  await npcWalk(j, ['down', 'down', 'left'], 200); j.dir = 'up'; G.dir = 'down'; await say('JIN: YOU ARE HARDLY WORTH MY TIME, @ME. BUT I NEED A WARM-UP. YOU AND ME, RIGHT HERE!');
  const r = await battle([makeMon(his, 4)], { name: 'JIN', look: RIVAL }); healAll();
  await say(r === 'win' ? 'JIN: I... LOST? I DO NOT LOSE. THAT DID NOT COUNT. IT WAS THE LIGHTING IN HERE.' : 'JIN: STILL UNDEFEATED. DO NOT FEEL BAD. YOU LASTED LONGER THAN MOST.'); await say('JIN: I AM GOING ON AHEAD. NEXT TIME I WILL NOT GO EASY ON YOU, @ME!');
  await npcWalk(j, ['right', 'down', 'down', 'left', 'down'].filter((d, n) => n !== 0 && n !== 3), 170); Sound.sfx('door'); dropJin(); G.dir = 'up';
  G.flags.dex = 1; G.bag.envelope += 8; G.bag.tea += 3; await say('PROFESSOR BONSAI: YOU TWO MAKE A LOVELY RACKET. NIAN WOULD HATE IT. HERE, TAKE THESE.'); Sound.sfx('up'); await say('YOU GOT THE SPIRIT DEX, 8 LANTERN BALLS AND 3 HERBAL TEAS!');
  await say('PROFESSOR BONSAI: THE DEX FILLS IN AS YOU MEET SPIRITS. THROW A LANTERN BALL AT A TIRED WILD ONE TO CATCH IT.'); await say('PROFESSOR BONSAI: THREE LANTERN KEEPERS IN LYCHEE PARK STILL HOLD LIVING FLAMES. EARN ALL THREE, AND THE BAY GATE WILL OPEN. THAT IS WHERE NIAN WENT.'); await say('PROFESSOR BONSAI: THE PARK IS PAST THE MARKET, TO THE EAST. HAPPY NEW YEAR, @ME. LET US MAKE SURE THERE IS ONE.');
}
function drawOmen(c, dt) {
  omen.t += dt; const t = omen.t, a = Math.min(.66, t / 700, (5250 - t) / 500); c.fillStyle = `rgba(8,6,34,${Math.max(0, Math.round(a * 12) / 12)})`; c.fillRect(0, 0, 320, 180);
  drawDragon(c, 400 - t * .19, 74, t, { len: 560, amp: 38, fat: 21, k: 1.5, wave: 62, rim: '#3a3478' });
}
