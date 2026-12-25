// The character creator shown when a new game starts.
const HEROES = [
  { name: 'KAI', h: 'messy', set: { outfit: 0, top: 0, legs: 0, hair: 0, extra: 0 } }, { name: 'REN', h: 'spiky', set: { outfit: 1, top: 2, legs: 1, hair: 1, extra: 0 } }, { name: 'TAO', h: 'side', set: { outfit: 3, top: 3, legs: 2, hair: 2, extra: 3 } },
  { name: 'YUE', h: 'buns', set: { outfit: 4, top: 5, legs: 4, hair: 0, extra: 0 } }, { name: 'LIAN', h: 'long', set: { outfit: 5, top: 4, legs: 3, hair: 1, extra: 0 } }, { name: 'NUO', h: 'pony', set: { outfit: 1, top: 6, legs: 0, hair: 3, extra: 2 } },
];
const CLOTHES = [['JACKET', 'jacket'], ['HOODIE', 'hoodie'], ['T-SHIRT', 'tee'], ['VEST', 'vest'], ['FESTIVAL', 'festival'], ['SKIRT SET', 'skirt']];
const TOPS = [['RED', '#d8343a'], ['ORANGE', '#f08a30'], ['BLUE', '#3f86e0'], ['GREEN', '#3aa56a'], ['PURPLE', '#8a55d0'], ['PINK', '#f078a4'], ['TEAL', '#22a6ac'], ['WHITE', '#eef0f4'], ['BLACK', '#3c3f54']];
const BOTTOMS = [['NAVY', '#39406e'], ['BLACK', '#2f2c3c'], ['KHAKI', '#b0905c'], ['WHITE', '#e6e4ea'], ['MAROON', '#8a2c40'], ['DENIM', '#4a72b0'], ['FOREST', '#38684c']];
const HAIRS = [['BLACK', '#352a40'], ['BROWN', '#7a4a2c'], ['CHESTNUT', '#a8602e'], ['BLONDE', '#e6bc5c'], ['RED', '#c4483a'], ['SILVER', '#cfd0dc'], ['BLUE', '#4a78d8'], ['PINK', '#ee86b2']];
const EXTRAS = [['NONE', ''], ['CAP', 'cap'], ['HEADBAND', 'band'], ['GLASSES', 'glasses'], ['GOGGLES', 'goggles'], ['SCARF', 'scarf'], ['BACKPACK', 'pack']];
const CHOICES = [['OUTFIT', 'outfit', CLOTHES], ['TOP COLOR', 'top', TOPS], ['BOTTOM COLOR', 'legs', BOTTOMS], ['HAIR COLOR', 'hair', HAIRS], ['EXTRA', 'extra', EXTRAS]];
const heroLook = k => ({ h: HEROES[k.who].h, o: CLOTHES[k.outfit][1], coat: TOPS[k.top][1], legs: BOTTOMS[k.legs][1], hair: HAIRS[k.hair][1], x: EXTRAS[k.extra][1] });
const starterHero = (who = 0) => ({ who, ...HEROES[who].set });

// Resolves to the finished character, or null if the player goes back.
function createHero(old) {
  return new Promise(done => {
    let k = old || starterHero(), focus = 0, face = 0; const dirs = ['down', 'left', 'up', 'right'];
    const cards = HEROES.map((_, i) => ({ x: 8 + (i % 3) * 37, y: i < 3 ? 36 : 97, w: 34, h: 47 })), rows = CHOICES.map((_, i) => ({ x: 206, y: 26 + i * 24, w: 106, h: 22 }));
    const stage = { x: 122, y: 26, w: 78, h: 118 }, turn = { x: 141, y: 125, w: 40, h: 14 }, back = { x: 8, y: 154, w: 58, h: 17 }, mix6 = { x: 98, y: 154, w: 74, h: 17 }, go = { x: 196, y: 154, w: 116, h: 17 };
    const less = r => ({ x: r.x + 4, y: r.y + 8.5, w: 12, h: 11 }), more = r => ({ x: r.x + r.w - 16, y: r.y + 8.5, w: 12, h: 11 });
    const change = (i, d) => { const [, key, list] = CHOICES[i]; k[key] = (k[key] + d + list.length) % list.length; Sound.sfx('ok'); }, pick = i => { k = starterHero(i); Sound.sfx('ok'); };
    const shuffle = () => { k = { who: rnd(6) }; CHOICES.forEach(([, key, list]) => { k[key] = rnd(list.length); }); Sound.sfx('up'); }, finish = v => { closeModal(m); Sound.sfx(v ? 'up' : 'ok'); done(v); };
    const person = (c, look, dir, step, x, y, z) => c.drawImage(personPic(look, dir, step), x - 8 * z, y - 28 * z, 16 * z, 28 * z);
    const m = {
      draw(c) {
        const t = performance.now(); backdrop(c, t, 'CREATE YOUR CHARACTER', 'Click or use the arrow keys');
        [['BOYS', 27], ['GIRLS', 88]].forEach(([s, y]) => label(c, s, 10, y, '#ffe9bd'));
        cards.forEach((r, i) => { const on = i === k.who; button(c, r, '', on || inside(r, ...ptr), on ? 'light' : 'dark'); person(c, on ? heroLook(k) : heroLook(starterHero(i)), 'down', 0, r.x + 17, r.y + 34, 1); label(c, HEROES[i].name, r.x + 17 - textW(HEROES[i].name) / 2, r.y + 36, on ? '#a3222f' : '#ffffff', 1, on ? '#e4dccb' : 'rgba(24,8,30,.45)'); });
        panel(c, stage.x, stage.y, stage.w, stage.h); c.fillStyle = '#e9dfcb'; pxr(c, stage.x + 5, stage.y + 5, stage.w - 10, stage.h - 27, 2); c.fillStyle = '#dccfb6'; for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) c.fillRect(stage.x + 5 + i * 11.33, stage.y + 5 + j * 11.375, 11.33, 11.375);
        c.fillStyle = 'rgba(60,30,60,.3)'; pxe(c, 161, 116.5, 19, 4); person(c, heroLook(k), dirs[face], 1 + Math.floor(t / 95) % 8, 161, 119, 3); button(c, turn, 'TURN', inside(turn, ...ptr));
        rows.forEach((r, i) => {
          const [name, key, list] = CHOICES[i], [value, v] = list[k[key]], sw = v[0] === '#'; if (focus === i + 1) { c.fillStyle = '#ffb648'; pxr(c, r.x - 1, r.y - 1, r.w + 2, r.h + 2, 3); } panel(c, r.x, r.y, r.w, r.h);
          text(c, name, r.x + (r.w - textW(name)) / 2, r.y + 3.5, GOLD); const w = textW(value) + (sw ? 11 : 0), X = r.x + (r.w - w) / 2;
          if (sw) { c.fillStyle = '#2d2036'; pxr(c, X, r.y + 11, 8, 7, 1.5); c.fillStyle = v; pxr(c, X + .75, r.y + 11.75, 6.5, 5.5, 1); } text(c, value, X + (sw ? 11 : 0), r.y + 12, '#ffffff');
          for (const [b, s] of [[less(r), -1], [more(r), 1]]) { button(c, b, '', inside(b, ...ptr)); arrow(c, b.x + 6 - s * .2, b.y + 4.8, s * .9); }
        });
        button(c, back, 'BACK', inside(back, ...ptr), 'dark'); button(c, mix6, 'RANDOM', inside(mix6, ...ptr), 'blue'); button(c, go, 'NEXT: YOUR NAME', focus === 6 || inside(go, ...ptr));
      },
      key(q) {
        const d = q === 'right' ? 1 : -1; if (q === 'back') return finish(null);
        if (q === 'up' || q === 'down') focus = (focus + (q === 'down' ? 1 : 6)) % 7;
        else if (q === 'ok') { if (focus === 6) finish(k); else focus++; } else if (!focus) pick((k.who + d + 6) % 6); else if (focus < 6) change(focus - 1, d);
      },
      over: (x, y) => [...cards, ...rows.flatMap(r => [less(r), more(r)]), stage, back, mix6, go].some(b => inside(b, x, y)), move() {},
      click(x, y) {
        const hit = b => inside(b, x, y), i = cards.findIndex(hit); if (i >= 0) { focus = 0; return pick(i); }
        rows.forEach((r, n) => { if (hit(less(r))) { focus = n + 1; change(n, -1); } else if (hit(more(r))) { focus = n + 1; change(n, 1); } });
        if (hit(stage)) { face = (face + 1) % 4; Sound.sfx('ok'); } if (hit(back)) finish(null); if (hit(mix6)) shuffle(); if (hit(go)) finish(k);
      },
    };
    modals.push(m);
  });
}

// ---- Start screen and main menu ----
function backdrop(c, t, heading, hint) {
  drawTitle(c, t, true); c.fillStyle = 'rgba(34,12,48,.74)'; c.fillRect(0, 0, 320, 180);
  c.fillStyle = 'rgba(28,10,34,.72)'; c.fillRect(0, 0, 320, 21); c.fillStyle = '#e6b65a'; c.fillRect(0, 21, 320, .75); label(c, heading, 10, 6, '#fff6e2', 1.5); if (hint) label(c, hint, 310 - textW(hint), 8, '#e9c9a8');
}
// First screen: the logo, waiting for a click or key.
const pressStart = () => new Promise(done => {
  const go = () => { closeModal(m); Sound.sfx('up'); done(); }, m = { draw(c) { drawStart(c, performance.now()); }, key(k) { if (k === 'ok') go(); }, click: go };
  modals.push(m);
});
// Main menu. Resolves to 'continue', 'new', 'load', 'settings', 'credits' or 'back'.
const mainMenu = s => new Promise(done => {
  RAW = (s && s.name) || ''; const names = { new: 'NEW GAME', load: 'LOAD GAME', settings: 'SETTINGS', credits: 'CREDITS' }, y0 = s ? 112 : 66;
  const list = [...(s ? [{ id: 'continue', x: 40, y: 28, w: 240, h: 78 }] : []), ...(s ? ['new', 'load', 'settings', 'credits'] : ['new', 'settings', 'credits']).map((id, i) => ({ id, x: s ? 40 + (i % 2) * 122 : 100, y: s ? y0 + (i >> 1) * 22 : y0 + i * 24, w: s ? 118 : 120, h: 20 }))], back = { x: 10, y: 160, w: 52, h: 16 }, end = v => { closeModal(m); Sound.sfx('ok'); done(v); }, look = s && { ...heroLook(s.hero || starterHero()), ...(s.dye ? { coat: s.dye } : {}) };
  const m = {
    i: 0,
    draw(c) {
      const t = performance.now(); backdrop(c, t, 'MAIN MENU', ''); label(c, 'Shenmon: Lunar Spirits', 310 - textW('Shenmon: Lunar Spirits'), 8, '#e9c9a8');
      list.forEach((b, i) => {
        if (b.id !== 'continue') return button(c, b, names[b.id], i === m.i, b.id === 'new' ? 'red' : 'dark'); if (i === m.i) { c.fillStyle = '#ffc45c'; pxr(c, b.x - 1.75, b.y - 1.75, b.w + 3.5, b.h + 3.5, 5.5); } panel(c, b.x, b.y, b.w, b.h); if (i === m.i) arrow(c, b.x + 11, b.y + 12, 1.1, '#c23a46'); text(c, 'CONTINUE', b.x + 18, b.y + 7.5, GOLD, 1.5);
        c.fillStyle = '#e6dcc8'; c.fillRect(b.x + 10, b.y + 21, b.w - 20, .75); c.fillStyle = '#ece3d0'; pxr(c, b.x + 10, b.y + 26, 36, 44, 2.5); c.drawImage(personPic(look, 'down', 0), b.x + 16, b.y + 28, 24, 42);
        [['PLAYER', s.name || HEROES[(s.hero || { who: 0 }).who].name], ['PLACE', (MAPS[s.map] || MAPS.lantern).name], ['SPIRIT DEX', `${Object.keys(s.owned).length} / ${DEX.length}`], ['BADGES', `${[1, 2, 3, 4, 5, 6, 7, 8].filter(n => s.flags['b' + n]).length} / 8`]].forEach(([a, v], n) => { text(c, a, b.x + 54, b.y + 26 + n * 11, '#d8b8b0'); text(c, v, b.x + 104, b.y + 26 + n * 11, '#ffffff'); });
        s.party.slice(0, 3).forEach((p, n) => SPR[p.sp] && drawFit(c, p.sp, b.x + b.w - 34, b.y + 3 + n * 24, 24));
      });
      button(c, back, 'BACK', inside(back, ...ptr), 'dark');
    },
    key(k) { const n = list.length, two = s && m.i > 0; if (k === 'down') m.i = two ? Math.min(n - 1, m.i + 2) : (m.i + 1) % n; if (k === 'up') m.i = two ? Math.max(0, m.i - 2) : (m.i + n - 1) % n; if (two && k === 'left' && m.i % 2 === 0) m.i--; if (two && k === 'right' && m.i % 2) m.i++; if (DIRS[k]) Sound.sfx('ok'); if (k === 'ok') end(list[m.i].id); if (k === 'back') end('back'); },
    over: (x, y) => [...list, back].some(b => inside(b, x, y)), move(x, y) { const i = list.findIndex(b => inside(b, x, y)); if (i >= 0) m.i = i; },
    click(x, y) { const b = list.find(b => inside(b, x, y)); if (b) end(b.id); else if (inside(back, x, y)) end('back'); },
  };
  modals.push(m);
});
