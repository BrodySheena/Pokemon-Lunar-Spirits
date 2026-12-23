// Bitmap font: one character per row, base-32 bit patterns.
const GLYPHS = {};
`A469F99 B4E9E9E C478887 D4E999E E4F8E8F F4F8E88 G478B97 H499F99 I3E444E J411196 K49ACA9 L48888F M5hrlhh N49DDB9 O469996 P4E9E88 Q4699A5 R4E9EA9 S47861E T3E4444 U499996 V5hhha4 W5hhlrh X499699 Y5ha444 Z4F124F
046BD96 134C44E 24E168F 34E161E 4499F11 54F8E1E 6468E96 74F1244 8469696 9469716
.100008 ,200048 !188808 ?4E1604 '188000 -300E00 +304E40 :108080 /412488 (248884 )284448 %491249 >384248`
  .split(/\s+/).forEach(g => { GLYPHS[g[0]] = { w: +g[1], r: [...g.slice(2)].map(c => parseInt(c, 32)) }; });
const textW = s => [...s].reduce((n, c) => n + (GLYPHS[c] ? GLYPHS[c].w + 1 : 3), -1);
function text(c, s, x, y, col = '#ffffff', z = 1) {
  c.fillStyle = col;
  for (const ch of String(s).toUpperCase()) {
    const g = GLYPHS[ch]; if (!g) { x += 3 * z; continue; }
    const top = g.w === 5 ? 4 : 3;
    g.r.forEach((row, j) => { for (let i = 0; i < g.w; i++) if (row >> (top - i) & 1) c.fillRect(x + i * z, y + j * z, z, z); });
    x += (g.w + 1) * z;
  }
}
function panel(c, x, y, w, h) {
  c.fillStyle = '#1a1028'; c.fillRect(x, y, w, h);
  c.fillStyle = GOLD; c.fillRect(x + 1, y + 1, w - 2, h - 2);
  c.fillStyle = '#4a1428'; c.fillRect(x + 2, y + 2, w - 4, h - 4);
}
function wrap(s, w) {
  const out = []; let line = '';
  for (const word of s.toUpperCase().split(' ')) {
    const n = line ? line + ' ' + word : word;
    if (textW(n) > w) { out.push(line); line = word; } else line = n;
  }
  out.push(line); return out;
}

const modals = [];  // top one receives the keys
const sleep = ms => new Promise(r => setTimeout(r, ms));
const closeModal = m => modals.splice(modals.indexOf(m), 1);

function say(str) {
  return new Promise(done => {
    const lines = wrap(str, 296), m = {
      at: 0, page: 0,
      draw(c, dt) {
        const show = lines.slice(m.page, m.page + 3), full = show.join('').length;
        m.at = Math.min(full, m.at + dt * .06); m.full = m.at >= full;
        panel(c, 4, 138, 312, 38); let left = Math.floor(m.at);
        show.forEach((l, i) => { text(c, l.slice(0, Math.max(0, left)), 12, 146 + i * 9, CREAM); left -= l.length; });
        if (m.full && performance.now() % 600 < 350) text(c, '>', 306, 166, GOLD);
      },
      key(k) {
        if (k !== 'ok' && k !== 'back') return;
        if (!m.full) { m.at = 1e4; return; }
        Sound.sfx('ok');
        if (m.page + 3 < lines.length) { m.page += 3; m.at = 0; } else { closeModal(m); done(); }
      },
    };
    m.click = () => m.key('ok');
    modals.push(m);
  });
}
// opts: x, y, w, title, cancel, side(index, ctx) to draw details. Resolves to an index, or -1.
function choose(items, opts = {}) {
  return new Promise(done => {
    const rows = Math.min(items.length, opts.rows || 9), w = opts.w || Math.max(...items.map(textW), textW(opts.title || '')) + 24;
    const h = rows * 10 + 9 + (opts.title ? 11 : 0), x = opts.x ?? 316 - w, y = opts.y ?? 134 - h;
    const listY = y + 6 + (opts.title ? 11 : 0), more = items.length > rows, back = opts.cancel !== false && { x: x + w - 32, y: y >= 14 ? y - 13 : y + h + 1, w: 32, h: 12 };
    const row = (px, py) => { const r = Math.floor((py - listY + 2) / 10); return px >= x && px < x + w - (more ? 14 : 0) && r >= 0 && r < rows ? m.top + r : -1; };
    const m = {
      i: Math.min(opts.start || 0, items.length - 1), top: 0,
      draw(c) {
        panel(c, x, y, w, h); if (opts.title) text(c, opts.title, x + 8, y + 6, GOLD);
        m.top = Math.max(0, m.i - rows + 1, Math.min(m.top, m.i));
        for (let r = 0; r < rows; r++) { const n = m.top + r; if (n === m.i) { c.fillStyle = '#6d2038'; c.fillRect(x + 4, listY + r * 10 - 2, w - 8, 9); text(c, '>', x + 7, listY + r * 10, GOLD); } text(c, items[n], x + 14, listY + r * 10, n === m.i ? '#ffffff' : '#d8b8b0'); }
        if (more) { text(c, '+', x + w - 11, y + h - 10, m.top + rows < items.length ? GOLD : '#7a4a58'); text(c, '-', x + w - 11, listY, m.top ? GOLD : '#7a4a58'); }
        if (back) { panel(c, back.x, back.y, back.w, back.h); text(c, 'BACK', back.x + 7, back.y + 4, GOLD); }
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
// Side by side buttons along the bottom of the home screen.
function titleButtons(items) {
  return new Promise(done => {
    const w = 78, gap = 8, left = 160 - (items.length * (w + gap) - gap) / 2, box = items.map((_, i) => ({ x: left + i * (w + gap), y: 162, w, h: 15 })), pick = i => { Sound.sfx('ok'); closeModal(m); done(i); };
    const m = {
      i: 0,
      draw(c) { box.forEach((b, i) => { panel(c, b.x, b.y, b.w, b.h); if (i === m.i) { c.fillStyle = '#b3161f'; c.fillRect(b.x + 2, b.y + 2, b.w - 4, b.h - 4); } text(c, items[i], Math.round(b.x + (b.w - textW(items[i])) / 2), b.y + 5, i === m.i ? '#ffffff' : '#ffe9b4'); }); },
      key(k) { if (k === 'ok') pick(m.i); else if (k !== 'back') m.i = (m.i + (k === 'left' || k === 'up' ? items.length - 1 : 1)) % items.length; },
      over: (x, y) => box.some(b => inside(b, x, y)), move(x, y) { const i = box.findIndex(b => inside(b, x, y)); if (i >= 0) m.i = i; }, click(x, y) { const i = box.findIndex(b => inside(b, x, y)); if (i >= 0) pick(i); },
    };
    modals.push(m);
  });
}
async function ask(question, items, opts = {}) {
  const box = { draw(c) { panel(c, 4, 138, 312, 38); wrap(question, 296).forEach((l, i) => text(c, l, 12, 146 + i * 9, CREAM)); }, key() {} };
  modals.push(box);
  const r = await choose(items, opts); closeModal(box); return r;
}
function bar(c, x, y, w, frac, col) {
  c.fillStyle = INK; c.fillRect(x, y, w, 4); c.fillStyle = '#5a3a50'; c.fillRect(x + 1, y + 1, w - 2, 2);
  c.fillStyle = col; c.fillRect(x + 1, y + 1, Math.ceil((w - 2) * Math.max(0, Math.min(1, frac))), 2);
}
const hpColor = f => f > .5 ? '#6fd36a' : f > .22 ? GOLD : '#ff5a48';
function monCard(c, m, x = 4, y = 4) {
  if (!m) return; const s = SPECIES[m.sp];
  panel(c, x, y, 150, 128); drawFit(c, m.sp, x + 7, y + 8, 38);
  text(c, s.name, x + 50, y + 10, '#ffffff'); text(c, 'LV ' + m.lv, x + 50, y + 20, GOLD); text(c, typeOf(m), x + 78, y + 20, ELEMENT_COLOR[s.types[0]]);
  bar(c, x + 50, y + 30, 90, m.hp / maxHp(m), hpColor(m.hp / maxHp(m))); text(c, `HP ${m.hp}/${maxHp(m)}`, x + 50, y + 37, CREAM);
  text(c, `ATK ${stat(m, 1) | 0}  DEF ${stat(m, 2) | 0}  SPD ${stat(m, 3) | 0}`, x + 10, y + 51, CREAM); text(c, `XP ${m.xp}/${xpNeed(m.lv)}`, x + 10, y + 61, CREAM);
  movesOf(m).forEach((k, i) => { const v = MOVES[k]; text(c, v.name, x + 10, y + 75 + i * 10, ELEMENT_COLOR[v.el]); text(c, 'QI ' + v.cost, x + 118, y + 75 + i * 10, CREAM); });
}
const monLabel = m => `${nameOf(m)} LV${m.lv}${m.hp <= 0 ? ' (OUT)' : ''}`;
const pickMon = (list, title, opts = {}) => choose(list.map(monLabel), { title, y: 4, side: (i, c) => monCard(c, list[i]), ...opts });
