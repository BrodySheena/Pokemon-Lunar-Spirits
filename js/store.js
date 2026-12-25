// The Spirit Clinic and the Spirit Store: item pictures, healing and shopping.
const ICON = {};
function icon(id) {
  if (ICON[id]) return ICON[id]; const b = brush(18, 18, 2), { r, el } = b;
  // a round lantern ball with gold bands
  const ball = k => { const d = mix(k, '#14081e', .55); el(9, 9, 7.6, 7.6, d); el(9, 9, 7, 7, k); el(7, 7, 4.4, 4.4, mix(k, '#ffffff', .22)); for (const x of [-4, 4]) for (let y = -5.5; y < 5.5; y += .5) r(9 + x * Math.sqrt(1 - (y / 7.2) ** 2), 9 + y, .5, .5, d); r(8, 1.5, 2, 15, '#ffcc50'); r(7.5, 1.5, .5, 15, '#6e4210'); r(10, 1.5, .5, 15, '#6e4210'); el(9, 9, 2.9, 2.9, '#6e4210'); el(9, 9, 2.4, 2.4, '#fff2b4'); el(9, 9, 1.3, 1.3, d); el(5.5, 5, 1.1, .8, '#ffffff'); };
  const bottle = (k, l, cap, w = 9, h = 10) => { const x = 9 - w / 2; r(7, 3, 4, 3, '#e4f4fa'); r(6.5, 1.5, 5, 2, cap); r(6.5, 1.5, 5, .5, '#ffffff'); r(x, 16 - h, w, h, '#d4ecf4'); r(x + .5, 18.5 - h, w - 1, h - 3, k); r(x + .5, 18.5 - h, w - 1, 1, l); r(x + 1, 17 - h, 1, h - 2, '#ffffff'); r(x + 2.5, 20.5 - h, w - 4, 4, '#fffaf0'); r(8.5, 21 - h, 1, 3, k); r(7.5, 22 - h, 3, 1, k); };
  const gem = k => { for (let i = -7; i <= 7; i += .5) { const w = 6 - Math.abs(i) * .75; r(9 - w, 9 + i, w * 2, .5, mix(k, '#14081e', .5)); if (w > 1) { r(9 - w + .7, 9 + i, w * 2 - 1.4, .5, k); r(9 - w + .7, 9 + i, w * .7, .5, mix(k, '#ffffff', .5)); } } };
  ({ envelope: () => ball('#c8343e'), gold: () => ball('#d8941c'), jade: () => ball('#2a9a6a'),
    tea: () => { r(3, 5, 12, 11, '#2f7a4a'); r(3, 5, 3, 11, '#6fbf7c'); r(13, 5, 2, 11, '#1c5234'); el(9, 5, 6, 2, '#d8b45a'); el(9, 4.5, 5, 1.4, '#ffe9a0'); r(5, 8, 8, 5, '#fff6dc'); el(9, 10.5, 2.4, 1.4, '#4f9a5c'); }, tonic: () => bottle('#3f9ae8', '#a4d8ff', '#d8343a'),
    balm: () => { r(2.5, 7, 13, 9, '#f4f0ff'); r(2.5, 7, 2, 9, '#ffffff'); r(13.5, 7, 2, 9, '#b8a8d8'); el(9, 7, 6.8, 2.6, '#9a6fd8'); el(9, 6, 6.8, 2.6, '#c49cf4'); el(8, 5.4, 4, 1.1, '#e8d4ff'); el(9, 12, 2.2, 2.2, '#ff7a9a'); }, candy: () => { r(5, 6, 8, 7, '#e8862e'); r(5, 6, 8, 2, '#ffc06a'); r(7, 6, 1.5, 7, '#fff0c0'); r(10.5, 6, 1.5, 7, '#fff0c0'); for (const s of [0, 1]) for (let i = 0; i < 3; i++) r(s ? 13 + i : 4 - i, 8 - i, 1, 3 + i * 2, '#d8343a'); },
    ginseng: () => { el(9, 9, 3.4, 3.6, '#d8a45c'); el(8.4, 8, 2, 2.2, '#f4d498'); for (const [x, y, w, h] of [[5, 11, 2, 5], [10.5, 11, 2, 5], [8, 12, 2, 5], [4, 8, 2.5, 1.5], [12, 8.5, 2.5, 1.5]]) r(x, y, w, h, '#c08a44'); for (const [x, y] of [[6, 3], [9, 2], [12, 3]]) { el(x, y, 2.2, 1.5, '#4a9a44'); el(x - .4, y - .4, 1, .6, '#a4dc70'); } r(8.5, 3, 1, 3, '#3a7a38'); },
    moon: () => ball('#3a52b8'), oil: () => bottle('#a85ad0', '#d8a4f0', '#4a2a6a'), aloe: () => bottle('#8ad06a', '#c8f0a8', '#2f7a4a'), limbs: () => bottle('#e8d04a', '#fff0a0', '#c87a3a'),
    bell: () => { r(8, 1, 2, 3, '#c8343e'); el(9, 9, 5, 6, '#8a5a1c'); el(9, 9, 4.4, 5.5, '#ffc83a'); r(3, 12, 12, 3, '#8a5a1c'); r(3.5, 12, 11, 2, '#ffe08a'); el(7.5, 7, 1.2, 3, '#fff4c0'); el(9, 16, 1.6, 1.2, '#c8343e'); }, dumpling: () => { el(9, 11, 7.5, 5, '#8a6a4a'); el(9, 10.5, 7, 4.6, '#fff0d8'); el(9, 7, 4.5, 3, '#fff8ea'); for (const x of [6, 8, 10, 12]) r(x, 5.5, .5, 4, '#d8b890'); r(8, 11, 2, 2, '#e2485a'); }, bun: () => { el(9, 10, 7.5, 6, '#5a5668'); el(9, 9.6, 7, 5.6, '#a8a4b8'); el(7.5, 8, 4, 3, '#d0ccdc'); r(8.5, 8, 1, 5, '#6a6678'); r(6.5, 10, 5, 1, '#6a6678'); },
    moonstone: () => gem('#6a5ac8'), jadestone: () => gem('#2aa870'), sparkstone: () => gem('#e8b020'), pearlstone: () => gem('#e8c0d8'),
    tiger: () => { for (const x of [4, 8, 12]) for (let i = 0; i < 12; i += .5) r(x + i * .18, 3 + i, 2.6 - i * .2, .5, i < 4 ? '#c87a2a' : '#fff4dc'); }, shell: () => { el(9, 10, 7.6, 6.4, '#1c4a34'); el(9, 9.6, 7, 5.8, '#3a9a5c'); for (const [x, y] of [[9, 9], [5.5, 8], [12.5, 8], [7, 13], [11, 13]]) el(x, y, 1.8, 1.6, '#8ad88a'); }, string: () => { for (let a = 0; a < 6.3; a += .05) r(9 + Math.cos(a) * 5, 7 + Math.sin(a) * 4, 1.4, 1.4, '#d8343a'); r(7, 11, 1.4, 6, '#b8242e'); r(10.5, 11, 1.4, 5, '#d8343a'); el(9.4, 11, 2, 2, '#ffc83a'); }, coin: () => { el(9, 9, 7.4, 7.4, '#8a5a1c'); el(9, 9, 6.8, 6.8, '#ffc83a'); el(8, 8, 5, 5, '#ffe08a'); r(6.5, 6.5, 5, 5, '#8a5a1c'); r(7.2, 7.2, 3.6, 3.6, '#5a3a10'); },
    key: () => { el(6, 6, 4, 4, '#5a3a10'); el(6, 6, 3.4, 3.4, '#c88a3c'); el(6, 6, 1.5, 1.5, '#5a3a10'); for (let i = 0; i < 8; i += .5) r(8 + i, 8 + i, 2, 2, '#c88a3c'); r(12, 15, 3, 1.5, '#c88a3c'); } })[id]();
  return ICON[id] = polish(b.cv, .8);
}
// ---- Healing at the clinic: spirits are set on the lotus pads one at a time ----
let healing = null;
async function clinic() {
  if (!G.party.length) return say('NURSE LIN: WELCOME TO THE SPIRIT CLINIC! NO SPIRITS WITH YOU YET? COME BACK ANY TIME ONE NEEDS A REST. IT IS ALWAYS FREE.');
  const want = await ask('NURSE LIN: WELCOME TO THE SPIRIT CLINIC! SHALL I LOOK AFTER YOUR SPIRITS?', ['YES PLEASE', 'STORAGE BOX', ...(G.flags['v-city'] ? ['TRAIN'] : []), 'NOT NOW']); if (want === 1) return storage(); if (want === 2 && G.flags['v-city']) return metro(); if (want !== 0) return say('NURSE LIN: TAKE CARE OUT THERE!');
  await say('NURSE LIN: LEAVE THEM WITH ME FOR A MOMENT.');
  const nurse = map().npcs[0]; nurse.dir = 'right'; healing = { n: 0, glow: 0 };
  for (let i = 0; i < G.party.length; i++) { await sleep(330); healing.n++; Sound.sfx('ok'); }
  await sleep(350); Sound.sfx('heal'); await tween(1700, k => { healing.glow = k; }); healAll(); healing = null; nurse.dir = 'down';
  G.rest = G.map.split('@')[1] || G.rest; await say('NURSE LIN: ALL BETTER! EVERYONE IS BACK TO FULL HP. COME AND SEE US AGAIN!');
}
function drawHealer(c, X, Y, t) {
  const pads = [[8, 9], [24, 9], [40, 9], [8, 18], [24, 18], [40, 18]], g = healing ? healing.glow : 0;
  for (let i = 0; i < 11; i++) { const q = (t / 90) % 11 | 0, d = Math.abs(i - q); c.fillStyle = d < 3 ? '#7dffc0' : '#2c8a6c'; c.fillRect(X + 19 + i, Y + 31 - (i === 5 ? 3 : i === 6 ? -1.5 : 0), 1, 1); }
  if (!healing) return;
  pads.forEach(([x, y], i) => { if (i >= healing.n) return; const on = g ? .35 + .35 * Math.sin(g * 25 + i) : .25; c.fillStyle = `rgba(255,214,236,${on})`; pxe(c, X + x, Y + y, 7, 3.4); drawFit(c, G.party[i].sp, X + x - 6.5, Y + y - 11.5, 13);
    if (g) for (let k = 0; k < 4; k++) { const q = (g * 3 + k / 4 + i * .13) % 1; c.fillStyle = k % 2 ? `rgba(255,255,255,${1 - q})` : `rgba(150,255,200,${1 - q})`; const a = X + x - 6 + ((k * 7 + i * 3) % 12), b = Y + y - q * 16; c.fillRect(a - 1, b, 3, 1); c.fillRect(a, b - 1, 1, 3); } });
}
// ---- The store window ----
function shop() {
  return new Promise(done => {
    const all = Object.keys(ITEMS).filter(k => ITEMS[k].price); let page = 0, ids = all.slice(0, 8); const flip = () => { page = (page + 1) % Math.ceil(all.length / 8); ids = all.slice(page * 8, page * 8 + 8); m.i = 0; left = 0; Sound.sfx('ok'); }, more = { x: 24, y: 153, w: 60, h: 16 }, card = i => ({ x: 22 + (i % 4) * 70, y: 37 + (i / 4 | 0) * 45, w: 66, h: 41 }), one = { x: 158, y: 153, w: 42, h: 16 }, five = { x: 204, y: 153, w: 42, h: 16 }, out = { x: 256, y: 153, w: 44, h: 16 };
    let note = '', left = 0; const hit = (x, y) => ids.findIndex((_, i) => inside(card(i), x, y));
    const buy = n => { const it = ITEMS[ids[m.i]]; if (G.money < it.price * n) { note = 'NOT ENOUGH YUAN FOR THAT.'; Sound.sfx('no'); } else { G.money -= it.price * n; G.bag[ids[m.i]] += n; note = `THANK YOU! ${n} X ${it.name}.`; Sound.sfx('up'); } left = 1800; };
    const end = () => { closeModal(m); Sound.sfx('ok'); say('SHOPKEEPER: THANKS FOR STOPPING BY! GIVE YOUR SPIRITS A PAT FROM ME.').then(done); };
    const m = {
      i: 0,
      draw(c, dt) {
        left = Math.max(0, left - dt); c.fillStyle = 'rgba(20,10,36,.55)'; c.fillRect(0, 0, 320, 180); panel(c, 12, 10, 296, 162); text(c, 'SPIRIT STORE', 24, 18, GOLD, 1.5); const y$ = `${G.money} YUAN`; text(c, y$, 298 - textW(y$) * BIG, 19, '#ffffff', 1.25);
        ids.forEach((k, i) => {
          const b = card(i), it = ITEMS[k], on = i === m.i; c.fillStyle = on ? '#c8343e' : '#d8c8ac'; pxr(c, b.x, b.y, b.w, b.h, 3); c.fillStyle = on ? '#ffe9d4' : '#f7efdd'; pxr(c, b.x + 1, b.y + 1, b.w - 2, b.h - 2, 2);
          c.drawImage(icon(k), b.x + 3, b.y + 2 - (on ? Math.round(Math.abs(Math.sin(performance.now() / 260)) * 2) : 0), 27, 27); text(c, `${it.price}`, b.x + 33, b.y + 7, GOLD, 1.25); text(c, `OWN ${G.bag[k]}`, b.x + 33, b.y + 18, CREAM); text(c, it.name, b.x + (b.w - textW(it.name)) / 2, b.y + 30, '#ffffff');
        });
        text(c, sentence(left ? note : ITEMS[ids[m.i]].info), 24, 132, left ? '#2f8a3c' : '#ffffff', 1.25); button(c, more, `MORE ${page + 1}/${Math.ceil(all.length / 8)}`, inside(more, ...ptr), 'dark'); button(c, one, 'BUY 1', inside(one, ...ptr)); button(c, five, 'BUY 5', inside(five, ...ptr), 'blue'); button(c, out, 'LEAVE', inside(out, ...ptr), 'dark');
      },
      key(k) { const n = ids.length; if (k === 'left') { if (m.i % 4 || !page) m.i = (m.i + n - 1) % n; else flip(); } if (k === 'right') { if (m.i % 4 === 3 || m.i === n - 1) flip(); else m.i++; } if (k === 'up' || k === 'down') m.i = (m.i + 4) % 8 < n ? (m.i + 4) % 8 : m.i; if (DIRS[k]) left = 0; if (k === 'ok') buy(1); if (k === 'back') end(); },
      over: (x, y) => hit(x, y) >= 0 || [more, one, five, out].some(b => inside(b, x, y)), move() {},
      click(x, y) { const i = hit(x, y); if (i >= 0) { m.i = i; left = 0; Sound.sfx('ok'); } if (inside(more, x, y)) flip(); if (inside(one, x, y)) buy(1); if (inside(five, x, y)) buy(5); if (inside(out, x, y)) end(); },
    };
    modals.push(m);
  });
}
