// ---- Text ----
// Labels are written in capitals in the code and shown as "Title Case"; dialogue becomes normal sentences.
const KEEP = new Set(['HP', 'XP', 'PP', 'BRN', 'PSN', 'PAR', 'SLP']), SMALL = new Set(['of', 'the', 'a', 'to', 'and', 'in', 'on', 'for', 'from']);
const isCaps = s => /[A-Z]/.test(s) && !/[a-z]/.test(s), up1 = s => s.charAt(0).toUpperCase() + s.slice(1), known = new Map();
let RAW = ''; // the player's name is always shown exactly as typed
function title(s) {
  if (!isCaps(s) || s === RAW) return s; if (known.has(s)) return known.get(s);
  const v = s.split(' ').map((w, i) => KEEP.has(w) ? w : /^X\d+$/.test(w) ? w.toLowerCase() : i && SMALL.has(w.toLowerCase()) ? w.toLowerCase() : w.toLowerCase().split(/([/(-])/).map(up1).join('')).join(' '); known.set(s, v); return v;
}
let NAMES = null;
function sentence(s) {
  if (!isCaps(s)) return s;
  if (!NAMES) { const L = [...DEX.map(d => d.name), ...Object.values(MOVES).map(m => m.name), ...Object.values(ITEMS).map(i => i.name + 'S'), ...Object.values(ITEMS).map(i => i.name), 'PROFESSOR BONSAI', 'BONSAI LAB', 'PROFESSOR', 'GRANDMA', 'NIAN', 'SHENZHEN', 'LANTERN VILLAGE', 'LYCHEE PARK', 'SPIRIT DEX', 'BAY GATE', "NEW YEAR'S EVE", 'NEW YEAR', 'KEEPER MEI', 'KEEPER BO', 'KEEPER DRUM', 'DIVER JUN', 'SHENMON: LUNAR SPIRITS', 'SPIRIT CLINIC', 'SPIRIT STORE', 'NURSE LIN', 'SHOPKEEPER', 'JIN', 'WEI', ...Object.values(MAPS).filter(m => m.pic).map(m => m.name), ...GYMS.flatMap(g => [g.who, g.badge, g.hall]), ...ELITE.map(e => e.who), 'ELITE FOUR', 'ZHEN', 'DIRECTOR YE', 'YE', 'TEAM MIDNIGHT', 'GREAT LANTERN', 'DENGHAI', 'SAIL TOWER', 'MOON PEAK', 'TEACLOUD', 'ROUNDWALL', 'SILKWOOD', 'SALTWIND PORT', 'BAMBOO VALLEY', 'SKY BRIDGE', 'MOVE GRANDMA', 'GOLD TICKET', 'BONE MASK', 'BRODY SHEENA', 'SARAH CADIGAN-FRIED', 'JERSEY', 'HP', 'XP', 'PP', 'THE DEX'].sort((a, b) => b.length - a.length); NAMES = new RegExp('\\b(' + L.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\b', 'g'); }
  const keep = []; let v = s.replace(NAMES, m => { keep.push(m === 'THE DEX' ? 'the Dex' : title(m)); return `\u0001${keep.length - 1}\u0002`; }).toLowerCase();
  v = v.replace(/\u0001(\d+)\u0002/g, (_, i) => keep[i]).replace(/(^|[.!?:]\s+|\n)([a-z])/g, (_, a, b) => a + b.toUpperCase()).replace(/\bi\b(?=$|['\s,.!?])/g, 'I'); return v.replace(/@me/gi, () => myName());
}
// Text is turned into square pixels: one font pixel is 2 screen pixels at size 1, 3 at size 1.25 or 1.5, and so on.
const measure = canvasOf(4, 4).getContext('2d', { willReadFrequently: true }), CELL = 1400 / 75, widths = new Map(), GLYPHS = new Map(), BIG = 1.5, chunkOf = z => z <= 1 ? 2 : z < 1.7 ? 3 : Math.round(z * 2);
function cellsOf(s) { let w = widths.get(s); if (w === undefined) { measure.font = `${CELL * 10}px Shen`; w = Math.round(measure.measureText(s).width / 10); if (document.fonts.check('10px Shen')) widths.set(s, w); } return w; }
function textW(s) { return cellsOf(title(String(s))) / 2; }
function glyphs(s, col) {
  const key = col + s; let v = GLYPHS.get(key); if (v) return v; const w = Math.max(1, cellsOf(s) + 2), q = 6, big = canvasOf(w * q, 20 * q), b = big.getContext('2d'); b.font = `${CELL * q}px Shen`; b.textBaseline = 'alphabetic'; b.fillText(s, 0, 15 * q);
  const d = b.getImageData(0, 0, w * q, 20 * q).data; v = canvasOf(w, 20); const x = v.getContext('2d'); x.fillStyle = col; for (let j = 0; j < 20; j++) for (let i = 0; i < w; i++) if (d[((j * q + 3) * w * q + i * q + 3) * 4 + 3] > 127) x.fillRect(i, j, 1, 1);
  if (GLYPHS.size > 900) GLYPHS.clear(); GLYPHS.set(key, v); return v;
}
// label() draws in the exact color given. text() is for the light panels, so pale colors are swapped for readable ones.
function label(c, s, x, y, col = '#ffffff', z = 1, shade = 'rgba(28,10,36,.55)') {
  s = title(String(s)); if (!s) return; const k = chunkOf(z) / 4, X = Math.round(x * 4) / 4, Y = Math.round((y + 5.5 * z - 15 * k + .25) * 4) / 4, put = (q, d) => { const g = glyphs(s, q); c.drawImage(g, X + d, Y + d, g.width * k, 20 * k); }; if (shade) put(shade, k); put(col, 0);
}
// Picture made of text rows; each character is one pixel
function bits(c, rows, x, y, k) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') { c.fillStyle = typeof k === 'string' ? k : k[r[i]]; c.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1); } }); }
// Box with stepped corners, and a stepped ellipse, in the current fill color
function pxr(c, x, y, w, h, r) { const q = v => Math.round(v * 2) / 2, X = q(x), Y = q(y), W = q(x + w) - X, H = q(y + h) - Y, S = r < 1 || H < 4 ? [] : r < 2.4 ? [1] : [2, 1], n = S.length; S.forEach((d, i) => { c.fillRect(X + d, Y + i, W - d * 2, 1); c.fillRect(X + d, Y + H - 1 - i, W - d * 2, 1); }); c.fillRect(X, Y + n, W, H - n * 2); }
function pxe(c, x, y, a, b, d = b > 10 ? 2 : .5) { const q = v => Math.round(v / d) * d; for (let j = -b + d / 2; j < b; j += d) { const k = q(a * Math.sqrt(Math.max(0, 1 - j * j / (b * b)))); if (k) c.fillRect(q(x) - k, q(y + j), k * 2, d); } }
const DARK = { '#ffffff': '#2b2738', '#fbeed2': '#4b4458', '#ffc94a': '#b83240', '#d8b8b0': '#5d566a' };
function text(c, s, x, y, col = '#ffffff', z = 1) { const k = DARK[col.toLowerCase()] || (parseInt(col.slice(1, 3), 16) + parseInt(col.slice(3, 5), 16) + parseInt(col.slice(5, 7), 16) > 380 ? mix(col, '#2a1a30', .45) : col); label(c, s, x, y, k, z, '#dcd4c6'); }
const TYPE_CHIP = { FIRE: '#e2552e', WATER: '#3a86d8', GRASS: '#45a04a', NORMAL: '#98876c', DARK: '#6a5488', FLYING: '#6f96d0', STEEL: '#7d8aa4', BUG: '#8a9c2c', FAIRY: '#d670a4', GROUND: '#b07c34', ELECTRIC: '#d8a414', DRAGON: '#5a4ad0' };
function chips(c, types, right, y) { for (const t of [...types].reverse()) { const w = textW(t) + 7; c.fillStyle = mix(TYPE_CHIP[t], '#1c1028', .4); pxr(c, right - w, y, w, 9, 2); c.fillStyle = TYPE_CHIP[t]; pxr(c, right - w + .5, y + .5, w - 1, 7.5, 1.5); label(c, t, right - w + 3.5, y + 1.5, '#ffffff', 1, 'rgba(20,10,30,.4)'); right -= w + 2; } }

// ---- Boxes and buttons ----
function panel(c, x, y, w, h) {
  const R = (d, r, k) => { c.fillStyle = k; pxr(c, x + d, y + d, w - d * 2, h - d * 2, r); }; x = Math.round(x); w = Math.round(w); y = Math.round(y * 2) / 2; h = Math.round(h);
  c.fillStyle = 'rgba(20,10,34,.35)'; pxr(c, x + 1, y + 2, w, h, 3); R(0, 3, '#2d2036'); R(1, 2, '#c23a46'); c.fillStyle = '#ee7a72'; c.fillRect(x + 3, y + 1, w - 6, .5); R(2, 1, '#e8c888'); R(3, 1, '#fdfaf3'); c.fillStyle = '#efe6d4'; c.fillRect(x + 4, y + h - 5, w - 8, 1.5);
}
// Dialogue box with a name tag for whoever is speaking
function dialog(c, lines, who, shown = 1e9, z = 1.25) {
  panel(c, 5, 135, 310, 42); const gap = z > 1 ? 15 : 11, y0 = lines.length > 2 || z === 1 ? 142 : 144;
  lines.forEach((l, i) => { text(c, l.slice(0, Math.max(0, Math.floor(shown))), 15, y0 + i * gap, '#ffffff', z); shown -= l.length; });
  if (who) { const w = textW(who) + 14; c.fillStyle = '#2d2036'; pxr(c, 12, 126.5, w, 13, 3); c.fillStyle = '#c23a46'; pxr(c, 12.75, 127.25, w - 1.5, 11.5, 2.5); c.fillStyle = '#d95560'; c.fillRect(15, 127.75, w - 6, .75); label(c, who, 19, 130, '#ffffff'); }
}
const splitName = s => { const m = /^([A-Z][A-Z ]{2,18}): (.*)$/s.exec(s); return m ? [m[1], m[2]] : ['', s]; };
let ptr = [-1, -1], pressed = false; // where the mouse is, for hover effects
const FACE = { red: ['#c93440', '#8c1f30', '#e25a62'], dark: ['#4b4262', '#2d2640', '#6d6288'], blue: ['#3b74b8', '#244c80', '#6298d6'], light: ['#fdfaf3', '#cfc4b0', '#ffffff'] };
// Flat button with a solid lower edge; it brightens on hover and sinks when pressed.
function button(c, b, name, hot = false, face = 'red') {
  const [top, edge, bright] = FACE[face] || FACE.red, down = pressed && inside(b, ...ptr), d = down ? 1 : 0, x = Math.round(b.x), y = Math.round(b.y), w = Math.round(b.w), h = Math.round(b.h), R = (k, a, e, p, q, r) => { c.fillStyle = k; pxr(c, a, e, p, q, r); }, body = hot ? bright : top;
  R(hot ? '#fff3cf' : '#241a30', x, y, w, h, 3); R(edge, x + 1, y + 1, w - 2, h - 2, 2); R(body, x + 1, y + 1 + d, w - 2, h - 4, 2);
  c.fillStyle = mix(body, '#ffffff', .42); c.fillRect(x + 3, y + 1 + d, w - 6, 1); c.fillRect(x + 1, y + 3 + d, 1, h - 9); c.fillStyle = mix(body, '#1a0a28', .2); c.fillRect(x + 3, y + h - 4 + d, w - 6, 1); c.fillRect(x + w - 2, y + 3 + d, 1, h - 8);
  if (name) label(c, name, x + (w - textW(name)) / 2, y + h / 2 - 3.75 + d, face === 'light' ? '#3a3248' : '#ffffff', 1, face === 'light' ? '#e4dccb' : 'rgba(24,8,30,.45)');
}
function arrow(c, x, y, s, k = '#ffffff') { c.fillStyle = k; const d = s < 0 ? -1 : 1, X = Math.round(x), Y = Math.round(y - .5); for (let i = 0; i < 4; i++) c.fillRect(X + d * (i - 1) - (d < 0 ? 1 : 0), Y - 3 + i, 1, 7 - i * 2); }
function wrap(s, w) {
  const out = []; let line = '';
  for (const word of sentence(s).split(' ')) {
    const n = line ? line + ' ' + word : word;
    if (textW(n) > w) { out.push(line); line = word; } else line = n;
  }
  out.push(line); return out;
}

const modals = [];  // top one receives the keys
const sleep = ms => new Promise(r => setTimeout(r, ms));
const closeModal = m => modals.splice(modals.indexOf(m), 1);

// Whoever is talking turns to you, and you (and your rival) turn to them.
const VOICE = { GRANDMA: () => LOOK.granny, JIN: () => RIVAL, WEI: () => LOOK.coder, 'PROFESSOR BONSAI': () => LOOK.prof, 'NURSE LIN': () => LOOK.nurse, SHOPKEEPER: () => LOOK.seller };
const towards = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y; return Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up'; };
function faceSpeaker(who) {
  if (!who || !G || B || step || mode !== 'world') return; const look = VOICE[who] && VOICE[who](), n = map().npcs.find(q => !q.big && !(q.gone && q.gone()) && (q.trainer ? q.trainer.name === who : look && q.look === look)); if (!n) return;
  n.dir = towards(n, G); G.dir = towards(G, n); if (jin && jin !== n && jin.at === G.map) jin.dir = towards(jin, n);
}
function say(str) {
  return new Promise(done => {
    const [who, body] = splitName(str), Z = SET.big ? 2 : 1.25, lines = wrap(body, 286 / (SET.big ? 2 : BIG)); faceSpeaker(who); const m = {
      at: 0, page: 0,
      draw(c, dt) {
        const show = lines.slice(m.page, m.page + 2), full = show.join('').length; m.at = Math.min(full, m.at + dt * TEXT_SPEED[SET.text]); m.full = m.at >= full; dialog(c, show, who, m.at, Z);
        if (m.full) { const y = 168 + Math.sin(performance.now() / 160) * 1; c.fillStyle = '#c23a46'; for (let i = 0; i < 4; i++) c.fillRect(301 + i, Math.round(y) + i, 7 - i * 2, 1); }
      },
      key(k) {
        if (k !== 'ok' && k !== 'back') return; if (!m.full) { m.at = 1e4; return; } Sound.sfx('ok');
        if (m.page + 2 < lines.length) { m.page += 2; m.at = 0; } else { closeModal(m); done(); }
      },
    };
    m.click = () => m.key('ok');
    modals.push(m);
  });
}
// opts: x, y, w, title, cancel, side(index, ctx) to draw details. Resolves to an index, or -1.
function choose(items, opts = {}) {
  return new Promise(done => {
    const rows = Math.min(items.length, opts.rows || 9), w = opts.w || Math.max(...items.map(textW), textW(opts.title || '')) + 30;
    const h = rows * 11 + 9 + (opts.title ? 11 : 0), x = opts.x ?? 316 - w, y = opts.y ?? 131 - h;
    const listY = y + 6 + (opts.title ? 11 : 0), more = items.length > rows, back = opts.cancel !== false && { x: x + w - 32, y: y >= 14 ? y - 13 : y + h + 1, w: 32, h: 12 };
    const row = (px, py) => { const r = Math.floor((py - listY + 2) / 11); return px >= x && px < x + w - (more ? 14 : 0) && r >= 0 && r < rows ? m.top + r : -1; };
    const m = {
      i: Math.min(opts.start || 0, items.length - 1), top: 0,
      draw(c) {
        panel(c, x, y, w, h); if (opts.title) text(c, opts.title, x + 8, y + 6, GOLD);
        m.top = Math.max(0, m.i - rows + 1, Math.min(m.top, m.i));
        for (let r = 0; r < rows; r++) {
          const n = m.top + r, Y = listY + r * 11, on = n === m.i; if (on) { c.fillStyle = '#f6d5c8'; pxr(c, x + 5, Y - 2, w - (more ? 21 : 10), 10.5, 2); arrow(c, x + 9.5, Y + 3.2, .9, '#c23a46'); }
          text(c, items[n], x + 15, Y, on ? '#a3222f' : '#4b4458');
        }
        if (more) { text(c, '+', x + w - 11, y + h - 10, m.top + rows < items.length ? '#c23a46' : '#cbbfb0'); text(c, '-', x + w - 11, listY, m.top ? '#c23a46' : '#cbbfb0'); }
        if (back) button(c, back, 'BACK', inside(back, ...ptr), 'dark');
        if (opts.side) opts.side(m.i, c);
      },
      key(k) {
        const n = items.length;
        if (k === 'up') m.i = (m.i + n - 1) % n; else if (k === 'down') m.i = (m.i + 1) % n;
        else if (k === 'ok') { Sound.sfx('ok'); closeModal(m); done(m.i); }
        else if (k === 'back' && opts.cancel !== false) { closeModal(m); done(-1); }
      },
      over: (px, py) => row(px, py) >= 0 || (back && inside(back, px, py)) || (more && px >= x + w - 14 && px < x + w && py >= y && py < y + h),
      move(px, py) { const r = row(px, py); if (r >= 0) m.i = r; },
      click(px, py, touch) {
        if (back && inside(back, px, py)) return m.key('back');
        const r = row(px, py);
        if (r >= 0) { const seen = r === m.i; m.i = r; if (!touch || !opts.side || seen) m.key('ok'); } // on touch screens the first tap shows the details
        else if (more && px >= x + w - 14 && px < x + w && py >= y && py < y + h) m.i = py > y + h / 2 ? Math.min(items.length - 1, m.top + rows) : Math.max(0, m.top - 1);
      },
    };
    modals.push(m);
  });
}
const inside = (b, x, y) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h;
async function ask(question, items, opts = {}) {
  const [who, body] = splitName(question), big = wrap(body, 286 / BIG), z = big.length > 2 ? 1 : 1.25, lines = z > 1 ? big : wrap(body, 288), box = { draw(c) { dialog(c, lines, who, 1e9, z); }, key() {} };
  modals.push(box);
  const r = await choose(items, opts); closeModal(box); return r;
}
function bar(c, x, y, w, frac, col) {
  x = Math.round(x); y = Math.round(y); const f = Math.round((w - 2) * Math.max(0, Math.min(1, frac)) * 2) / 2; c.fillStyle = '#1f0f26'; c.fillRect(x + 1, y, w - 2, 5); c.fillRect(x, y + 1, w, 3); c.fillStyle = '#54344c'; c.fillRect(x + 1, y + 1, w - 2, 3);
  c.fillStyle = col; c.fillRect(x + 1, y + 1, f, 3); c.fillStyle = mix(col, '#ffffff', .5); c.fillRect(x + 1, y + 1, f, 1); c.fillStyle = mix(col, '#1a0a28', .3); c.fillRect(x + 1, y + 3, f, 1);
}
// Boy, girl, shiny
function sexMark(c, m, x, y) { if (m.sex) { const k = m.sex === 'M' ? '#3b74b8' : '#d8508a'; c.fillStyle = k; pxe(c, x + 3, y + 3, 2.5, 2.5); c.fillStyle = '#fdfaf3'; pxe(c, x + 3, y + 3, 1.5, 1.5); c.fillStyle = k; if (m.sex === 'M') { c.fillRect(x + 5, y, 2.5, .75); c.fillRect(x + 6.75, y, .75, 2.5); c.fillRect(x + 5, y + 1, 1, 1); } else { c.fillRect(x + 2.6, y + 5.5, .8, 3); c.fillRect(x + 1.5, y + 6.5, 3, .8); } x += 10; } if (m.sh) { c.fillStyle = '#e8a010'; c.fillRect(x, y + 3, 7, 1); c.fillRect(x + 3, y, 1, 7); c.fillRect(x + 2, y + 2, 3, 3); } }
const hpColor = f => f > .5 ? '#6fd36a' : f > .22 ? GOLD : '#ff5a48';
function monCard(c, m, x = 4, y = 4) {
  if (!m) return; const s = SPECIES[m.sp];
  panel(c, x, y, 150, 128); drawFit(c, m.sh ? (shinyOf(m.sp), m.sp + '*') : m.sp, x + 7, y + 8, 38);
  text(c, nameOf(m), x + 50, y + 10, '#ffffff'); sexMark(c, m, x + 54 + textW(nameOf(m)), y + 10); text(c, 'LV ' + m.lv + (m.st ? '  ' + m.st : ''), x + 50, y + 20, GOLD); chips(c, s.types, x + 143, y + 18);
  bar(c, x + 50, y + 30, 90, m.hp / maxHp(m), hpColor(m.hp / maxHp(m))); text(c, `HP ${m.hp}/${maxHp(m)}`, x + 50, y + 37, CREAM);
  [['ATK', 1], ['DEF', 2], ['SPD', 3]].forEach(([n, i], q) => text(c, `${n} ${stat(m, i) | 0}`, x + 10 + q * 45, y + 50, CREAM)); [['SP. A', 4], ['SP. D', 5]].forEach(([n, i], q) => text(c, `${n} ${stat(m, i) | 0}`, x + 10 + q * 45, y + 59, CREAM)); text(c, `XP ${Math.floor(m.xp / xpNeed(m.lv) * 100)}%`, x + 100, y + 59, CREAM);
  text(c, `${NATURES[m.nat || 0][0]}, ${ABILITY[abilityOf(m)][0]}`, x + 10, y + 69, GOLD);
  movesOf(m).forEach((k, i) => { const v = MOVES[k]; text(c, v.name, x + 10, y + 81 + i * 9.5, TYPE_CHIP[v.el]); const p = `${ppOf(m, k)}/${v.pp}`; text(c, p, x + 142 - textW(p), y + 81 + i * 9.5, CREAM); });
}
const monLabel = m => `${nameOf(m)} LV${m.lv}${m.hp <= 0 ? ' (OUT)' : ''}`;
const pickMon = (list, title, opts = {}) => choose(list.map(monLabel), { title, y: 4, side: (i, c) => monCard(c, list[i]), ...opts });
