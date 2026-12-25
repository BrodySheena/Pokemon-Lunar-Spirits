const canvas = document.getElementById('game'), cx = canvas.getContext('2d'); cx.imageSmoothingEnabled = false; cx.scale(4, 4); // drawn on a 320x180 grid, with 4x detail for the spirits
let mode = 'title', busy = false, held = [], step = null, stepCount = 0, banner = 0, last = 0, fin = null;

// Two save slots and one that saves by itself whenever you walk somewhere new
const SLOTS = ['1', '2', 'auto'], slotKey = k => `shenmon-slot-${k}`;
function save(k = '1') { try { G.when = Date.now(); localStorage.setItem(slotKey(k), JSON.stringify(G)); return true; } catch (e) { return false; } }
function load(k) { try { return JSON.parse(localStorage.getItem(slotKey(k))); } catch (e) { return null; } }
function autosave() { if (SET.auto && G && G.party.length) save('auto'); }
const newest = () => SLOTS.map(load).filter(Boolean).sort((a, b) => (b.when || 0) - (a.when || 0))[0] || null;
// Games saved before the eight badges: keep the hero and the spirits, and pick up right after the first battle
function oldSave() {
  try { const s = JSON.parse(localStorage.getItem('lantern-bay-save-2')); if (!s || !s.party || SLOTS.some(load)) return; const f = s.flags || {}, keep = m => m.sp !== 'nian'; if (!s.party.filter(keep).length) return; Object.assign(s, { party: s.party.filter(keep), yard: (s.yard || []).filter(keep), map: 'lab', x: 8, y: 6, rest: 'lantern', when: Date.now(), flags: { intro: 1, gran: 1, told: 1, met: 1, hunt: 1, prof: 1, dex: 1, took: f.took || 'flicklet', rival: f.rival || 'axolink' } }); delete s.owned.nian; localStorage.setItem(slotKey('1'), JSON.stringify(s)); } catch (e) { /* no older game here */ }
}
async function run(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } }

const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', KeyZ: 'ok', Enter: 'ok', Space: 'ok', KeyX: 'back', Escape: 'back' };
addEventListener('keydown', e => {
  const front = modals[modals.length - 1]; if (front && front.type && front.type(e)) { e.preventDefault(); Sound.start(); return; }
  if (e.code === 'KeyM' && !e.repeat) Sound.mute = !Sound.mute;
  const k = KEYS[e.code]; if (!k || e.metaKey || e.ctrlKey) return; e.preventDefault(); Sound.start();
  if (DIRS[k] && !held.includes(k)) { held.unshift(k); route = null; }
  if (e.repeat && !DIRS[k]) return;
  if (modals.length) return modals[modals.length - 1].key(k);
  if (mode === 'world' && !busy && !step) { if (k === 'ok') run(interact); if (k === 'back') run(menu); }
});
addEventListener('keyup', e => { held = held.filter(k => k !== KEYS[e.code]); });
addEventListener('blur', () => { held = []; fast = false; });

// ---- Mouse and touch ----
let fast = false; for (const e of ['keydown', 'keyup']) addEventListener(e, q => { fast = q.shiftKey; }); // hold Shift, or keep the mouse or finger down, to run
let route = null, mark = null, camera = { x: 0, y: 0 };
const HUD = [{ x: 270, y: 4, w: 46, h: 17, skin: 'red', go: () => run(menu), icon(c, x, y) { c.fillStyle = '#ffffff'; for (const d of [0, 3, 6]) { pxr(c, x + 6, y + 4 + d, 8, 1.5, .5); } label(c, 'MENU', x + 19, y + 4.5); } },
  { x: 247, y: 4, w: 20, h: 17, skin: 'blue', go: () => { Sound.mute = !Sound.mute; }, icon(c, x, y) { bits(c, Sound.mute ? ['...#.......', '..##.#...#.', '####..#.#..', '####...#...', '####..#.#..', '..##.#...#.', '...#.......'] : ['...#....#..', '..##..#..#.', '####...#.#.', '####...#.#.', '####...#.#.', '..##..#..#.', '...#....#..'], x + 5, y + 5, '#ffffff'); } }];
const placeHud = () => HUD.forEach(b => { b.y = map().indoor ? 160 : 4; }); // out of the way of the furniture indoors
const canWalk = () => mode === 'world' && !busy && !modals.length;
const spot = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 320, (e.clientY - r.top) / r.height * 180]; };
canvas.addEventListener('pointermove', e => {
  const [x, y] = ptr = spot(e), m = modals[modals.length - 1]; if (m && m.move) m.move(x, y);
  canvas.style.cursor = m ? (m.over ? (m.over(x, y) ? 'pointer' : 'default') : m.click ? 'pointer' : 'default') : canWalk() ? 'pointer' : 'default';
});
canvas.addEventListener('pointerdown', e => {
  if (e.button) return; e.preventDefault(); Sound.start(); pressed = true; const [x, y] = ptr = spot(e), m = modals[modals.length - 1];
  if (m) { if (m.click) m.click(x, y, e.pointerType === 'touch'); return; }
  if (!canWalk()) return; placeHud(); const b = HUD.find(b => inside(b, x, y));
  if (b) { if (!step) { route = null; b.go(); } } else walkTo(x + camera.x, y + camera.y);
});
addEventListener('pointerup', e => { pressed = false; if (e.pointerType === 'touch') ptr = [-1, -1]; });
canvas.addEventListener('wheel', e => { const m = modals[modals.length - 1]; if (m && m.key) { e.preventDefault(); if (Math.abs(e.deltaY) > 4) m.key(e.deltaY > 0 ? 'down' : 'up'); } }, { passive: false });
canvas.addEventListener('contextmenu', e => { e.preventDefault(); const m = modals[modals.length - 1]; if (m) m.key('back'); });

// Finds a path to the clicked spot. People, signs and doors are walked up to, then used.
function walkTo(px, py) {
  const tx = Math.floor(px / 16), ty = Math.floor(py / 16), M = map(); if (tx < 0 || ty < 0 || tx >= M.w || ty >= M.h) return;
  const here = n => !(n.gone && n.gone()), gate = doorUnder(px, py), b = buildingAt(tx, ty) || (gate && blocked(tx, ty) && !npcAt(tx, ty) && { door: 0, x: gate.x, y: gate.y - 1, h: 1, to: 1 });
  let who = npcAt(tx, ty) || M.npcs.find(n => here(n) && n.big && Math.abs(tx - n.x) <= 2 && ty >= n.y - 2 && ty <= n.y + 1);
  if (!who && tileAt(tx, ty) === 'k') who = M.npcs.find(n => n.y === ty - 1);
  const door = !who && b && { x: b.x + b.door, y: b.y + b.h - 1 }, use = !!(who || b || blocked(tx, ty)), goals = new Map();
  if (door) goals.set(`${door.x},${door.y + 1}`, 'up');
  else if (use) {
    const cells = who ? who.big ? [-1, 0, 1].flatMap(d => [[who.x + d, who.y], [who.x + d, who.y + 1]]) : [[who.x, who.y]] : [[tx, ty]];
    for (const [cx, cy] of cells) for (const d in DIRS) { const [dx, dy] = DIRS[d]; let gx = cx - dx, gy = cy - dy; if (tileAt(gx, gy) === 'k') { gx -= dx; gy -= dy; } goals.set(`${gx},${gy}`, d); }
  } else goals.set(`${tx},${ty}`, null);
  const start = `${G.x},${G.y}`, from = new Map([[start, null]]), queue = [[G.x, G.y]]; let end = null, near = start, best = Infinity;
  for (let i = 0; i < queue.length && !end; i++) {
    const [x, y] = queue[i], k = `${x},${y}`; if (goals.has(k)) { end = k; break; }
    const far = Math.abs(x - tx) + Math.abs(y - ty); if (far < best) { best = far; near = k; }
    if (M.exits[k] && k !== start) continue;
    for (const d in DIRS) { const nx = x + DIRS[d][0], ny = y + DIRS[d][1], n = `${nx},${ny}`; if (!from.has(n) && !blocked(nx, ny)) { from.set(n, [k, d]); queue.push([nx, ny]); } }
  }
  const path = []; for (let k = end || near; from.get(k); k = from.get(k)[0]) path.unshift(from.get(k)[1]);
  route = { path, face: end && goals.get(end), door: !!(door && b.to) }; mark = { x: px, y: py, t: 400 };
}
function followRoute() {
  if (route.path.length) { if (!tryMove(route.path.shift())) route = null; return; }
  const r = route; route = null; if (!r.face) return; G.dir = r.face; if (r.door) tryMove('up'); else run(interact);
}
function tryMove(dir) {
  G.dir = dir; const [dx, dy] = DIRS[dir], x = G.x + dx, y = G.y + dy, b = buildingAt(x, y);
  if (b && b.to && dir === 'up' && x === b.x + b.door) { run(() => goInside(b)); return true; }
  const D = dir === 'up' && doorAt(G.x, G.y); if (D && blocked(x, y)) { run(() => enterDoor(D)); return true; }
  if (blocked(x, y)) return false; if (G.surf && tileAt(x, y) !== 'W') G.surf = false;
  step = { t: 0, dx, dy }; G.x = x; G.y = y; return true;
}

async function startScreen() {
  mode = 'title'; Sound.play('town'); await pressStart();
  while (true) {
    const s = newest(), pick = await mainMenu(s); if (pick === 'back') return startScreen(); if (pick === 'continue') { G = s; break; }
    if (pick === 'settings') { await settings(); continue; } if (pick === 'credits') { await say('SHENMON: LUNAR SPIRITS. A GAME BY BRODY SHEENA. DESIGNED, DRAWN AND PLAYED IN DENGHAI. FONT: JERSEY 10 BY SARAH CADIGAN-FRIED.'); continue; }
    if (pick === 'load') { const k = await pickSlot('LOAD GAME'); if (k === null) continue; G = load(k); if (!G) continue; break; }
    let hero = null, name = null; do { hero = await createHero(hero); if (!hero) break; name = await pickName(hero); } while (!name); if (!hero) continue; G = newGame(); G.hero = hero; G.name = name; break;
  }
  for (const k in ITEMS) G.bag[k] = G.bag[k] || 0; if (!MAPS[G.map]) Object.assign(G, { map: 'lantern', x: 25, y: 9, dir: 'down' });
  if (blocked(G.x, G.y)) { const M = map(), d = M.doors && M.doors[0]; if (d) Object.assign(G, { x: d.x, y: d.y }); else [G.x, G.y] = M.enter || [+Object.keys(M.exits)[0].split(',')[0], M.h - 2]; }
  LOOK.hero = heroLook(G.hero || starterHero()); if (G.dye) LOOK.hero = { ...LOOK.hero, coat: G.dye }; RAW = myName(); lastGoal = ''; if (map().pic) await picReady('g_' + map().pic); mode = 'world'; enter();
  dropJin(); if (!G.party.length) run(async () => { if (!G.flags.intro) { G.flags.intro = 1; await legend(); await chapter(1, 'THE FIRST LANTERN'); if (!G.flags.gran) await say('GRANDMA: @ME! COME HERE A MOMENT, WILL YOU?'); } else await onArrive(); });
}
async function pickSlot(heading, saving) {
  const L = saving ? ['1', '2'] : SLOTS.filter(load), when = s => { const m = Math.round((Date.now() - (s.when || 0)) / 60000); return m < 1 ? 'JUST NOW' : m < 60 ? `${m} MIN AGO` : m < 1440 ? `${Math.floor(m / 60)} H AGO` : `${Math.floor(m / 1440)} DAYS AGO`; };
  const i = await choose(L.map(k => { const s = load(k); return `${k === 'auto' ? 'AUTO SAVE' : 'SLOT ' + k}: ${s ? `${(MAPS[s.map] || MAPS.lantern).name}, ${[1, 2, 3, 4, 5, 6, 7, 8].filter(n => s.flags['b' + n]).length} BADGES, ${when(s)}` : 'EMPTY'}`; }), { title: heading, x: 30, y: 60, w: 260 }); return i < 0 ? null : L[i];
}
// Going through doors: the door swings open, you walk through, and the view closes and opens around you.
let doorway = null, shade = 0;
const DOOR_LEAF = { house: '#b8282e', lab: '#2f7d5a', clinic: '#7cc8dc', store: '#e89a34' };
const tween = (ms, f) => new Promise(done => { const t0 = performance.now(), go = () => { const k = Math.min(1, (performance.now() - t0) / ms); f(k); k < 1 ? requestAnimationFrame(go) : done(); }; go(); });
const stroll = (dir, ms = 300) => new Promise(done => { const [dx, dy] = DIRS[dir]; G.dir = dir; G.x += dx; G.y += dy; step = { t: 0, dx, dy, ms, done }; });
async function goInside(b) {
  route = null; G.dir = 'up'; doorway = { b, k: 0 }; Sound.sfx('door'); await tween(230, k => { doorway.k = k; });
  doorway.way = 'in'; await Promise.all([stroll('up', 380), sleep(130).then(() => tween(330, k => { shade = k; }))]);
  doorway = null; [G.map, G.x, G.y] = b.to; G.y++; enter(); await Promise.all([tween(360, k => { shade = 1 - k; }), sleep(90).then(() => stroll('up', 320))]); await onArrive();
}
async function goTo([to, x, y, dir]) {
  route = null; held = []; G.surf = false; const out = map().indoor; if (MAPS[to].pic) await picReady('g_' + to); if (out) Sound.sfx('door'); await tween(280, k => { shade = k; });
  Object.assign(G, { map: to, x, y, dir }); const b = out && buildingAt(x, y - 1); enter();
  if (b) { G.y--; doorway = { b, k: 1, way: 'out' }; await Promise.all([tween(320, k => { shade = 1 - k; }), sleep(110).then(() => stroll('down', 360))]); doorway.way = null; await tween(200, k => { doorway.k = 1 - k; }); doorway = null; }
  else await tween(320, k => { shade = 1 - k; });
  await onArrive();
}
function drawDoorway(c, ox, oy) {
  const { b, k } = doorway, x = (b.x + b.door) * 16 - ox + 2, y = (b.y + b.h) * 16 - oy - 19, w = Math.max(1, Math.round((6 - k * 4.5) * 2) / 2), col = DOOR_LEAF[b.style], R = (a, d, e, f, q) => { c.fillStyle = q; c.fillRect(x + a, y + d, e, f); };
  R(0, 0, 12, 19, '#2a1420'); R(0, 0, 12, 7, '#4a2a2a'); R(2, 3, 8, 16, '#8a5230'); R(3, 7, 6, 12, '#d89048'); R(4, 11, 4, 8, '#ffd488');
  for (const a of [0, 12 - w]) { R(a, 0, w, 19, col); R(a, 0, .5, 19, mix(col, '#ffffff', .35)); R(a + w - .5, 0, .5, 19, mix(col, '#1a1028', .5)); }
}
// Blocky closing circle, centered on the player
function drawShade(c, x, y) {
  const R = (1 - shade) * 200; c.fillStyle = '#0d0818';
  for (let j = 0; j < 180; j += 4) { const d = j + 2 - y, h = Math.abs(d) < R ? Math.round(Math.sqrt(R * R - d * d) / 4) * 4 : 0, a = Math.round(x / 4) * 4 - h, z = a + h * 2; if (!h) c.fillRect(0, j, 320, 4); else { if (a > 0) c.fillRect(0, j, a, 4); if (z < 320) c.fillRect(z, j, 320 - z, 4); } }
}
function enter() { route = null; banner = 2200; Sound.play(map().music); }

// The dex is its own page, shown over the game.
function openDex() {
  return new Promise(done => {
    const box = document.getElementById('dex'), f = document.createElement('iframe'); held = []; f.title = 'Spirit Dex';
    f.src = `spirit-dex.html#seen=${Object.keys(G.seen)}&owned=${Object.keys(G.owned)}`; f.onload = () => f.contentWindow.focus();
    const quit = e => { if (e.data !== 'dex-close' || e.source !== f.contentWindow) return; removeEventListener('message', quit); box.hidden = true; f.remove(); window.focus(); done(); };
    addEventListener('message', quit); box.append(f); box.hidden = false;
  });
}
async function interact() {
  const [dx, dy] = DIRS[G.dir]; let x = G.x + dx, y = G.y + dy;
  if (tileAt(x, y) === 'k') { x += dx; y += dy; }
  const n = npcAt(x, y);
  if (n) {
    if (!n.big) n.dir = OPP[G.dir];
    if (n.trainer) return G.flags[n.trainer.id] ? say(`${n.trainer.name}: ${n.trainer.outro}`) : trainerFight(n);
    return n.talk();
  }
  const c = tileAt(x, y), note = map().signs && map().signs[`${x},${y}`], b = buildingAt(x, y);
  if (note) return say(note);
  if (b && b.shut && x === b.x + b.door) return say(b.shut);
  if (c === 'B') return say(padSign());
  const D = G.dir === 'up' && doorAt(G.x, G.y); if (D) return enterDoor(D);
  if (c === 'W' && !G.surf && G.party.length) return atWater(x, y);
  if (c === 'L') return say(G.flags.won ? 'THE LANTERN BURNS BRIGHT AND WARM.' : 'THE LANTERN FLICKERS WEAKLY.');
  if (c === 'K') return say('A LUCKY KUMQUAT TREE, COVERED IN TINY RED ENVELOPES.');
  if (c === '~' || c === 'W') return say('THE WATER IS CALM AND CLEAR.');
  if (c === 's') return say('SHELVES PACKED WITH TEA TINS, CABLES AND CANDY.');
}
async function menu() {
  let i = 0;
  while (true) {
    const L = ['PARTY', 'BAG', 'SPIRIT DEX', 'SAVE', 'SETTINGS', 'MAIN MENU', 'CLOSE'];
    i = await choose(L, { y: 4, start: i, title: `${G.money} YUAN`, side: (_, c) => trainerCard(c) });
    if (i < 0 || i === 6) return;
    if (i === 0) await partyMenu(); if (i === 1) await bagMenu();
    if (i === 2) { if (G.flags.dex) await openDex(); else await say('YOU DO NOT HAVE A SPIRIT DEX YET. PROFESSOR BONSAI MIGHT HAVE ONE FOR YOU.'); }
    if (i === 3) { const k = await pickSlot('SAVE GAME', true); if (k === null) continue; if (load(k) && await ask(`WRITE OVER SLOT ${k}?`, ['YES', 'NO']) !== 0) continue; const ok = save(k); Sound.sfx(ok ? 'up' : 'no'); await say(ok ? 'GAME SAVED.' : 'THIS BROWSER BLOCKED SAVING.'); }
    if (i === 4) await settings();
    if (i === 5 && await ask('GO BACK TO THE MAIN MENU? ANYTHING YOU HAVE NOT SAVED IS LOST.', ['GO BACK', 'KEEP PLAYING']) === 0) { setTimeout(startScreen, 0); mode = 'title'; return; }
  }
}
// The trainer card: who you are, your goal and your eight badges
function trainerCard(c) {
  const L = wrap(goal().s, 158), h = 92 + L.length * 10; panel(c, 4, 4, 178, h); c.drawImage(personPic(LOOK.hero, 'down', 0), 11, 13, 16, 28); text(c, myName(), 34, 13, '#ffffff', 1.5); text(c, `SPIRIT DEX ${Object.keys(G.owned).length}/${DEX.length}`, 34, 27, GOLD); const q = `${Math.floor((G.time || 0) / 3600000)} H ${Math.floor((G.time || 0) / 60000) % 60} MIN`; text(c, q, 172 - textW(q), 27, CREAM);
  for (let i = 0; i < 8; i++) { const X = 12 + i * 20.4, p = wpic('badge' + i); c.fillStyle = '#e4d8c2'; pxe(c, X + 9, 54, 9, 9); if (G.flags['b' + (i + 1)] && p.naturalWidth) c.drawImage(p, X, 45, 18, 18); else { c.fillStyle = '#d0c2a8'; pxe(c, X + 9, 54, 6, 6); } } text(c, `BADGES ${badges()}/8`, 12, 67, CREAM);
  text(c, 'GOAL', 12, 80, GOLD); L.forEach((l, i) => text(c, l, 12, 90 + i * 10, '#ffffff'));
}
async function partyMenu() {
  while (true) {
    if (!G.party.length) return say('NO SPIRITS YET.'); const a = await pickMon(G.party, 'YOUR PARTY'); if (a < 0) return; const m = G.party[a], A = ABILITY[abilityOf(m)];
    const L = [...(a ? ['PUT FIRST'] : []), 'ABOUT', ...(m.hold ? ['TAKE ITEM'] : []), 'BACK'], p = L[await ask(`${nameOf(m)}: ${SPECIES[m.sp].info}`, L)];
    if (p === 'PUT FIRST') G.party.unshift(G.party.splice(a, 1)[0]); if (p === 'TAKE ITEM') { G.bag[m.hold]++; await say(`YOU TOOK THE ${ITEMS[m.hold].name} BACK.`); m.hold = null; }
    if (p === 'ABOUT') { const n = NATURES[m.nat || 0], S = ['', 'ATTACK', 'DEFENSE', 'SPEED', 'SP. ATTACK', 'SP. DEFENSE']; await say(`NATURE: ${n[0]}. ${n[1] === n[2] ? 'NO CHANGE.' : `${S[n[1]]} UP, ${S[n[2]]} DOWN.`}`); await say(`${m.hid ? 'HIDDEN ABILITY' : 'ABILITY'}: ${A[0]}. ${A[1]}`); await say(`FRIENDSHIP: ${(m.fr || 0) >= 200 ? 'BEST FRIENDS. IT WOULD DO ANYTHING FOR YOU.' : (m.fr || 0) >= 80 ? 'GOOD FRIENDS. IT WALKS A LITTLE CLOSER EVERY DAY.' : 'STILL GETTING TO KNOW YOU.'}${m.hold ? ` IT HOLDS A ${ITEMS[m.hold].name}.` : ''}`); }
  }
}
async function bagMenu() {
  while (true) {
    const ids = Object.keys(ITEMS).filter(k => G.bag[k]), keys = [...(G.flags.rod ? ['FISHING ROD'] : []), ...(G.flags.mask ? ['BONE MASK'] : []), ...(G.flags.ticket ? ['GOLD TICKET'] : [])]; if (!ids.length && !keys.length) return say('YOUR BAG IS EMPTY. THE SPIRIT STORE SELLS LANTERN BALLS AND MEDICINE.');
    const b = await choose([...ids.map(k => `${ITEMS[k].name} X${G.bag[k]}`), ...keys], { y: 4, title: 'BAG', side: (n, c) => { if (!ids[n]) return; panel(c, 4, 4, 150, 62); c.drawImage(icon(ids[n]), 9, 9, 27, 27); wrap(ITEMS[ids[n]].info, 104).forEach((l, q) => text(c, l, 42, 11 + q * 10, '#ffffff')); } }); if (b < 0) return;
    if (!ids[b]) { await say({ 'FISHING ROD': 'FACE ANY WATER TO CAST IT.', 'BONE MASK': 'IT SMELLS OF COLD CANDLES. IT OPENS THE LIFT UNDER SAIL TOWER.', 'GOLD TICKET': 'ROC CITY STADIUM. TONIGHT.' }[keys[b - ids.length]]); continue; }
    if (ITEMS[ids[b]].bond || ITEMS[ids[b]].boost || !G.party.length) await say(ITEMS[ids[b]].boost ? 'SAVE IT FOR A BATTLE.' : ITEMS[ids[b]].info); else { await useItem(ids[b]); await evolutions(); }
  }
}

function spotted() {
  return map().npcs.find(n => {
    if (!n.trainer || G.flags[n.trainer.id]) return false; const [dx, dy] = DIRS[n.dir];
    for (let i = 1; i <= 4; i++) { const x = n.x + dx * i, y = n.y + dy * i; if (x === G.x && y === G.y) return true; if (blocked(x, y)) return false; }
    return false;
  });
}
function arrive() {
  const ex = map().exits[`${G.x},${G.y}`], need = map().gates && map().gates[`${G.x},${G.y}`], no = ex && need && gateShut(need); if (no) return run(async () => { held = []; route = null; await say(no); await stroll(OPP[G.dir]); });
  if (stepCount % 60 === 0) G.party.forEach(m => { m.fr = Math.min(255, (m.fr || 0) + 1); });
  const it = (map().items || []).find(q => q.x === G.x && q.y === G.y && !G.flags['i-' + q.id]); if (it) { held = []; route = null; return run(() => pickUp(it)); }
  if (ex && G.map === 'home' && !G.party.length && !G.flags.gran) return run(async () => { held = []; route = null; await say('GRANDMA: NOT SO FAST! COME AND TALK TO ME FIRST.'); await stroll('up'); });
  if (ex) return run(() => goTo(ex));
  if (map().gym && PADS.some(([x, y]) => x === G.x && y === G.y)) run(stepPad);
  const n = spotted(); if (n) { held = []; route = null; return run(async () => { n.alert = 700; Sound.sfx('meet'); await sleep(700); await trainerFight(n); }); }
  const e = map().enc; if (!e || !G.party.length) return; const grass = tileAt(G.x, G.y) === '"', sea = G.surf, close = roam.find(r => r.x === G.x && r.y === G.y);
  if (close) { held = []; route = null; return run(() => meet(close.m, close)); }
  if (Math.random() < (grass ? .07 : sea ? .06 : e.all ? .035 : 0)) { held = []; route = null; run(() => meet(wildMon(e, sea))); }
}
let spare = 0; // time left over from the last step, so walking never stutters between tiles
function update(dt) {
  if (mode !== 'world') return; if (!B && !fin) watchGoal(dt); banner = Math.max(0, banner - dt);
  if (G) G.time = (G.time || 0) + dt; updateRoam(dt); map().npcs.forEach(n => { if (n.alert) n.alert = Math.max(0, n.alert - dt); });
  if (step) { step.t += dt / (step.ms || (fast || (pressed && route) ? 142 : 285)); if (step.t >= 1) { const s = step; spare = step.t - 1; step = null; stepCount++; if (s.done) s.done(); else arrive(); } }
  if (mark && (mark.t -= dt) <= 0) mark = null;
  if (!step && canWalk()) { if (held[0]) tryMove(held[0]); else if (route) followRoute(); if (step && spare) step.t = Math.min(.5, spare); } spare = 0;
}
// A paper note pinned to a locked door
function drawNote(c, x, y) { c.fillStyle = '#4a2a2a'; c.fillRect(x - .5, y - .5, 7, 8); c.fillStyle = '#fff6dc'; c.fillRect(x, y, 6, 7); c.fillStyle = '#8a7a70'; for (const j of [2.5, 4, 5.5]) c.fillRect(x + 1, y + j, j > 5 ? 2.5 : 4, .5); c.fillStyle = RED; c.fillRect(x + 2.5, y, 1, 1); }
function drawWorld(c, t) {
  const m = map(), k = step ? 1 - step.t : 0, px = (G.x - (step ? step.dx * k : 0)) * 16, py = (G.y - (step ? step.dy * k : 0)) * 16;
  const cam = (p, size, view) => size <= view ? (size - view) / 2 : Math.max(0, Math.min(size - view, p + 8 - view / 2));
  const half = v => Math.round(v * 2) / 2; let ox = half(cam(px, m.w * 16, 320)), oy = half(cam(py, m.h * 16, 180));
  if (shake) { ox += Math.round(Math.sin(t / 23) * 2.4); oy += Math.round(Math.cos(t / 31) * 1.8); }
  camera = { x: ox, y: oy }; c.fillStyle = '#0d0818'; c.fillRect(0, 0, 320, 180);
  if (m.pic || m.room) drawPlace(c, m, ox, oy, t); else if (m.indoor) { if (!PROP.tree) { buildProps(); buildNature(); } if (!PROP['room-bench']) buildRoomProps(); if (!m.ground) m.ground = paintRoom(m); c.drawImage(m.ground, -ox, -oy, m.w * 16, m.h * 16); } else for (let y = Math.max(0, oy >> 4); y < m.h && y * 16 < oy + 180; y++) for (let x = Math.max(0, ox >> 4); x < m.w && x * 16 < ox + 320; x++) drawTile(c, tileAt(x, y), x * 16 - ox, y * 16 - oy, t);
  const list = m.b.map(b => ({ y: (b.y + b.h - 1) * 16, f: () => { const a = b.art && PROP[b.art]; if (a) c.drawImage(a.cv, (b.x + b.door) * 16 + 8 - b.mid - ox, (b.y + b.h) * 16 + (b.drop || 0) - a.h - oy, a.w, a.h); else c.drawImage(b.pic, b.x * 16 - ox - 6, b.y * 16 - oy - 16, b.pic.width / 2, b.pic.height / 2); if (b.note) drawNote(c, (b.x + b.door) * 16 + 5 - ox, (b.y + b.h) * 16 - b.note - oy); if (doorway && doorway.b === b) drawDoorway(c, ox, oy); } }));
  if (m.objs) list.push(...placeThings(c, m, ox, oy, t)); else if (m.P) list.push(...mapProps(c, m, ox, oy));
  for (const n of m.npcs) if (!(n.gone && n.gone())) list.push({ y: n.y * 16, f: () => {
    const x = n.x * 16 - ox, y = n.y * 16 - oy;
    if (n.hide) return; if (n.big) return drawMon(c, n.big, 'l', x + 8, y + 20 + Math.round(Math.sin(t / 700) * 2));
    drawPerson(c, x + half(n.ox || 0), y + half(n.oy || 0), n.dir, n.fr || 0, n.look); if (n.alert) { panel(c, x + 2.5, y - 26, 11, 13); text(c, '!', x + 7, y - 22, '#c23a46'); }
  } });
  list.push({ y: py + 1, f: () => {
    const x = half(px) - ox, y = half(py) - oy; if (doorway && doorway.way) c.globalAlpha = doorway.way === 'in' ? step ? Math.min(1, 2 - step.t * 2) : 0 : step ? Math.min(1, step.t * 2.5) : 0; if (G.surf) { const r = G.party.find(q => SPECIES[q.sp].types.includes('WATER')); if (r) { const i = picOf(r)[G.dir === 'left' ? 'l' : 'r'], z = Math.min(34 / i.width, 26 / i.height), b = Math.sin(t / 300); c.fillStyle = 'rgba(220,245,255,.5)'; pxe(c, x + 8, y + 15, 17, 4); c.drawImage(i, x + 8 - i.width * z / 2, y + 17 + b - i.height * z, i.width * z, i.height * z); c.drawImage(personPic(LOOK.hero, G.dir, 0), 0, 0, 32, 44, x, y - 20 + b, 16, 22); } } else drawPerson(c, x, y, G.dir, step ? 1 + Math.floor((stepCount % 2 + Math.min(.999, step.t)) * 4) : 0, LOOK.hero); c.globalAlpha = 1;
    if (!step && tileAt(G.x, G.y) === '"') { const [p, sx, sy, sw, sh, w, h] = WORLD.at.tallgrass; c.drawImage(wpic('a' + p), sx, sy + (sh >> 1), sw, sh >> 1, x + 8 - w / 2, y + 17 - h / 2, w, h / 2); }
  } });
  list.sort((a, b) => a.y - b.y).forEach(o => o.f());
  if (m.pic) drawLight(c, m, ox, oy, t, px, py); if (m.indoor && !m.room) roomLife(c, m, ox, oy, t);
  if (omen) drawOmen(c, 16);
  if (shade > 0) drawShade(c, px - ox + 8, py - oy + 4);
  if (!m.indoor && !m.pic) {
    const lit = G.flags.won ? .3 : .14; c.fillStyle = 'rgba(30,10,70,.2)'; c.fillRect(0, 0, 320, 180); c.globalCompositeOperation = 'lighter';
    m.t.forEach((row, y) => row.forEach((ch, x) => { if (ch !== 'L') return; const X = x * 16 - ox + 8, Y = y * 16 - oy + 5; for (const r of [34, 24, 13]) { c.fillStyle = `rgba(255,120,40,${lit * (.8 + Math.sin(t / 300 + x) * .2)})`; pxe(c, X, Y, r, r); } }));
    c.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 14; i++) { c.fillStyle = i % 3 ? RED : GOLD; c.fillRect(((i * 53 + t * .012 + Math.sin(t / 600 + i) * 8) % 330) | 0, ((i * 41 + t * .018) % 190) | 0, 2, 1 + i % 2); }
  }
  if (mark && canWalk()) { const x = Math.floor(mark.x / 16) * 16 - ox, y = Math.floor(mark.y / 16) * 16 - oy; c.fillStyle = GOLD; for (const [a, b] of [[1, 1], [10, 1], [1, 14], [10, 14]]) c.fillRect(x + a, y + b, 5, 1); for (const [a, b] of [[1, 1], [14, 1], [1, 10], [14, 10]]) c.fillRect(x + a, y + b, 1, 5); }
  if (!modals.length && !doorway && !shade && !fin && !omen && !shake) drawGoal(c, ox, oy, t);
  placeHud(); if (canWalk()) for (const b of HUD) { const h = inside(b, ...ptr); button(c, b, '', h, b.skin === 'blue' ? 'dark' : 'red'); b.icon(c, b.x, b.y - .5 + (h && pressed ? 1 : 0)); }
  if (banner && !B) { const w = textW(m.name) * BIG + 24, slide = Math.min(1, banner / 250, (2200 - banner) / 250), y = -20 + 26 * slide; panel(c, 6, y, w, 19); text(c, m.name, 18, y + 6, '#ffffff', 1.25); }
}
function frame(t) {
  const dt = Math.min(50, t - last); last = t; update(dt);
  if (mode === 'title') drawTitle(cx, t); else if (B) drawBattle(cx, dt, t); else drawWorld(cx, t);
  drawWipe(cx); if (B && shade > 0) { cx.fillStyle = `rgba(13,8,24,${Math.round(shade * 6) / 6})`; cx.fillRect(0, 0, 320, 180); }
  modals.slice().forEach(m => m.draw(cx, dt)); requestAnimationFrame(frame);
}
Promise.all([artReady, logoReady]).then(() => { oldSave(); startScreen(); requestAnimationFrame(frame); });
