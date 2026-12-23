const canvas = document.getElementById('game'), cx = canvas.getContext('2d'); cx.imageSmoothingEnabled = false; cx.scale(4, 4); // drawn on a 320x180 grid, with 4x detail for the spirits
const SAVE_KEY = 'lantern-bay-save-2';
let mode = 'title', busy = false, held = [], step = null, stepCount = 0, banner = 0, last = 0, fin = null;

function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(G)); return true; } catch (e) { return false; } }
function load() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; } }
async function run(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } }

const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', KeyZ: 'ok', Enter: 'ok', Space: 'ok', KeyX: 'back', Escape: 'back' };
addEventListener('keydown', e => {
  if (e.code === 'KeyM' && !e.repeat) Sound.mute = !Sound.mute;
  const k = KEYS[e.code]; if (!k || e.metaKey || e.ctrlKey) return; e.preventDefault(); Sound.start();
  if (DIRS[k] && !held.includes(k)) { held.unshift(k); route = null; }
  if (e.repeat && !DIRS[k]) return;
  if (modals.length) return modals[modals.length - 1].key(k);
  if (mode === 'world' && !busy && !step) { if (k === 'ok') run(interact); if (k === 'back') run(menu); }
});
addEventListener('keyup', e => { held = held.filter(k => k !== KEYS[e.code]); });
addEventListener('blur', () => { held = []; });

// ---- Mouse and touch ----
let route = null, mark = null, camera = { x: 0, y: 0 };
const HUD = [{ x: 280, y: 4, w: 36, h: 13, label: () => 'MENU', go: () => run(menu) }, { x: 238, y: 4, w: 39, h: 13, label: () => Sound.mute ? 'SOUND -' : 'SOUND +', go: () => { Sound.mute = !Sound.mute; } }];
const canWalk = () => mode === 'world' && !busy && !modals.length;
const spot = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 320, (e.clientY - r.top) / r.height * 180]; };
canvas.addEventListener('pointermove', e => {
  const [x, y] = spot(e), m = modals[modals.length - 1]; if (m && m.move) m.move(x, y);
  canvas.style.cursor = m ? (m.over ? (m.over(x, y) ? 'pointer' : 'default') : m.click ? 'pointer' : 'default') : canWalk() ? 'pointer' : 'default';
});
canvas.addEventListener('pointerdown', e => {
  if (e.button) return; e.preventDefault(); Sound.start(); const [x, y] = spot(e), m = modals[modals.length - 1];
  if (m) { if (m.click) m.click(x, y, e.pointerType === 'touch'); return; }
  if (!canWalk()) return; const b = HUD.find(b => inside(b, x, y));
  if (b) { if (!step) { route = null; b.go(); } } else walkTo(x + camera.x, y + camera.y);
});
canvas.addEventListener('wheel', e => { const m = modals[modals.length - 1]; if (m && m.key) { e.preventDefault(); if (Math.abs(e.deltaY) > 4) m.key(e.deltaY > 0 ? 'down' : 'up'); } }, { passive: false });
canvas.addEventListener('contextmenu', e => { e.preventDefault(); const m = modals[modals.length - 1]; if (m) m.key('back'); });

// Finds a path to the clicked spot. People, signs and doors are walked up to, then used.
function walkTo(px, py) {
  const tx = Math.floor(px / 16), ty = Math.floor(py / 16), M = map(); if (tx < 0 || ty < 0 || tx >= M.w || ty >= M.h) return;
  const here = n => !(n.gone && n.gone()), b = buildingAt(tx, ty);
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
  if (b && b.to && dir === 'up' && x === b.x + b.door) { [G.map, G.x, G.y] = b.to; enter(); return true; }
  if (blocked(x, y)) return false;
  step = { t: 0, dx, dy }; G.x = x; G.y = y; return true;
}

async function title() {
  mode = 'title'; Sound.play('town'); const s = load();
  const i = await titleButtons(s ? ['CONTINUE', 'NEW GAME'] : ['NEW GAME']);
  if (s && i === 0) G = s;
  else {
    if (s && await ask('START OVER? YOUR OLD SAVE STAYS UNTIL YOU SAVE AGAIN.', ['START OVER', 'GO BACK']) !== 0) return title();
    G = newGame();
  }
  mode = 'world'; enter();
  if (!G.party.length) run(() => say('NEW YEAR\'S EVE, SHENZHEN. THE CITY SHOULD BE GLOWING. INSTEAD, THE LANTERNS ARE GOING OUT ONE BY ONE. TALK TO GRANDMA.'));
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
  if (c === 'G') return say(`THE BAY GATE IS SEALED. THREE KEEPER FLAMES WILL OPEN IT. YOU HAVE ${flames()}.`);
  if (c === 'L') return say(G.flags.won ? 'THE LANTERN BURNS BRIGHT AND WARM.' : 'THE LANTERN FLICKERS WEAKLY.');
  if (c === 'K') return say('A LUCKY KUMQUAT TREE, COVERED IN TINY RED ENVELOPES.');
  if (c === '~' || c === 'W') return say('THE WATER IS CALM AND CLEAR.');
  if (c === 's') return say('SHELVES PACKED WITH TEA TINS, CABLES AND CANDY.');
}
async function menu() {
  let i = 0;
  while (true) {
    i = await choose(['PARTY', 'BAG', 'SPIRIT DEX', 'SAVE', 'CLOSE'], { y: 4, start: i, title: `${G.money} YUAN`, side: (_, c) => { panel(c, 4, 4, 130, 18); text(c, `KEEPER FLAMES ${flames()}/3`, 12, 11, GOLD); } });
    if (i < 0 || i === 4) return;
    if (i === 0) {
      if (!G.party.length) { await say('NO SPIRITS YET.'); continue; }
      const a = await pickMon(G.party, 'YOUR PARTY'); if (a < 0) continue;
      if (a > 0 && await ask(`${nameOf(G.party[a])}: ${SPECIES[G.party[a].sp].info}`, ['PUT FIRST', 'BACK']) === 0) G.party.unshift(G.party.splice(a, 1)[0]);
      else if (a === 0) await say(`${nameOf(G.party[0])}: ${SPECIES[G.party[0].sp].info}`);
    }
    if (i === 1) {
      const ids = Object.keys(ITEMS), b = await choose(ids.map(k => `${ITEMS[k].name} X${G.bag[k]}`), { y: 4, title: 'BAG' }); if (b < 0) continue;
      if (ids[b] === 'envelope' || !G.bag[ids[b]] || !G.party.length) await say(ITEMS[ids[b]].info); else await useItem(ids[b]);
    }
    if (i === 2) { if (G.flags.dex) await openDex(); else await say('YOU DO NOT HAVE A SPIRIT DEX YET. PROFESSOR BONSAI MIGHT HAVE ONE FOR YOU.'); }
    if (i === 3) { const ok = save(); Sound.sfx(ok ? 'up' : 'no'); await say(ok ? 'GAME SAVED.' : 'THIS BROWSER BLOCKED SAVING.'); }
  }
}
async function ending() {
  fin = true; Sound.play('town'); await sleep(1500);
  await say('AT MIDNIGHT, EVERY LANTERN IN SHENZHEN LIT AT ONCE.');
  await say('HAPPY NEW YEAR! THANK YOU FOR PLAYING SHENMON: LUNAR SPIRITS. YOU CAN KEEP EXPLORING AND FILL YOUR SPIRIT DEX.');
  fin = false; Object.assign(G, { map: 'town', x: 17, y: 12, dir: 'down' }); enter();
}

function spotted() {
  return map().npcs.find(n => {
    if (!n.trainer || G.flags[n.trainer.id]) return false; const [dx, dy] = DIRS[n.dir];
    for (let i = 1; i <= 4; i++) { const x = n.x + dx * i, y = n.y + dy * i; if (x === G.x && y === G.y) return true; if (blocked(x, y)) return false; }
    return false;
  });
}
function arrive() {
  const ex = map().exits[`${G.x},${G.y}`];
  if (ex) { [G.map, G.x, G.y, G.dir] = ex; return enter(); }
  const n = spotted(); if (n) { held = []; route = null; return run(async () => { n.alert = 700; Sound.sfx('meet'); await sleep(700); await trainerFight(n); }); }
  const e = map().enc;
  if (e && tileAt(G.x, G.y) === '"' && Math.random() < e.rate) {
    held = []; route = null; const lv = e.lv[0] + rnd(e.lv[1] - e.lv[0] + 1);
    run(async () => { if (await battle([makeMon(e.list[rnd(e.list.length)], lv)]) === 'lose') await blackout(); });
  }
}
function update(dt) {
  if (mode !== 'world') return; banner = Math.max(0, banner - dt);
  map().npcs.forEach(n => { if (n.alert) n.alert = Math.max(0, n.alert - dt); });
  if (step) { step.t += dt / 170; if (step.t >= 1) { step = null; stepCount++; arrive(); } }
  if (mark && (mark.t -= dt) <= 0) mark = null;
  if (!step && canWalk()) { if (held[0]) tryMove(held[0]); else if (route) followRoute(); }
}
function drawWorld(c, t) {
  const m = map(), k = step ? 1 - step.t : 0, px = (G.x - (step ? step.dx * k : 0)) * 16, py = (G.y - (step ? step.dy * k : 0)) * 16;
  const cam = (p, size, view) => size <= view ? (size - view) / 2 : Math.max(0, Math.min(size - view, p + 8 - view / 2));
  const ox = Math.round(cam(px, m.w * 16, 320)), oy = Math.round(cam(py, m.h * 16, 180));
  camera = { x: ox, y: oy }; c.fillStyle = '#0d0818'; c.fillRect(0, 0, 320, 180);
  if (m.day) drawTownGround(c, m, ox, oy, t); else for (let y = Math.max(0, oy >> 4); y < m.h && y * 16 < oy + 180; y++) for (let x = Math.max(0, ox >> 4); x < m.w && x * 16 < ox + 320; x++) drawTile(c, tileAt(x, y), x * 16 - ox, y * 16 - oy, t);
  const list = m.b.map(b => ({ y: (b.y + b.h - 1) * 16, f: () => b.pic ? c.drawImage(b.pic, b.x * 16 - ox - 6, b.y * 16 - oy - 16) : drawBuilding(c, b, b.x * 16 - ox, b.y * 16 - oy) }));
  if (m.day) list.push(...townProps(c, m, ox, oy));
  for (const n of m.npcs) if (!(n.gone && n.gone())) list.push({ y: n.y * 16, f: () => {
    const x = n.x * 16 - ox, y = n.y * 16 - oy;
    if (n.big) return drawMon(c, n.big, 'l', x + 8, y + 30 + Math.round(Math.sin(t / 700)), .8);
    drawPerson(c, x, y, n.dir, 0, n.look); if (n.alert) { c.fillStyle = CREAM; c.fillRect(x + 4, y - 17, 8, 10); text(c, '!', x + 7, y - 15, RED); }
  } });
  list.push({ y: py + 1, f: () => {
    const x = Math.round(px) - ox, y = Math.round(py) - oy; drawPerson(c, x, y, G.dir, step && step.t < .6 ? 1 + stepCount % 2 : 0, LOOK.hero);
    if (!step && tileAt(G.x, G.y) === '"') c.drawImage(tile('"', 0, TILE_ART['"']), 0, 9, 16, 7, x, y + 9, 16, 7);
  } });
  list.sort((a, b) => a.y - b.y).forEach(o => o.f());
  if (!m.indoor && !m.day) {
    const lit = G.flags.won ? .3 : .14; c.fillStyle = 'rgba(30,10,70,.2)'; c.fillRect(0, 0, 320, 180); c.globalCompositeOperation = 'lighter';
    m.t.forEach((row, y) => row.forEach((ch, x) => { if (ch !== 'L') return; const X = x * 16 - ox + 8, Y = y * 16 - oy + 5; for (const r of [34, 24, 13]) { c.fillStyle = `rgba(255,120,40,${lit * (.8 + Math.sin(t / 300 + x) * .2)})`; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); } }));
    c.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 14; i++) { c.fillStyle = i % 3 ? RED : GOLD; c.fillRect(((i * 53 + t * .012 + Math.sin(t / 600 + i) * 8) % 330) | 0, ((i * 41 + t * .018) % 190) | 0, 2, 1 + i % 2); }
  }
  if (mark && canWalk()) { const x = Math.floor(mark.x / 16) * 16 - ox, y = Math.floor(mark.y / 16) * 16 - oy; c.fillStyle = GOLD; for (const [a, b] of [[1, 1], [10, 1], [1, 14], [10, 14]]) c.fillRect(x + a, y + b, 5, 1); for (const [a, b] of [[1, 1], [14, 1], [1, 10], [14, 10]]) c.fillRect(x + a, y + b, 1, 5); }
  if (canWalk()) for (const b of HUD) { panel(c, b.x, b.y, b.w, b.h); text(c, b.label(), b.x + Math.round((b.w - textW(b.label())) / 2), b.y + 4, GOLD); }
  if (banner && !B) { const w = textW(m.name) + 20; panel(c, 160 - w / 2 | 0, 8, w, 17); text(c, m.name, 170 - w / 2 | 0, 14, GOLD); }
}
function drawTitle(c) { c.imageSmoothingEnabled = true; c.drawImage(TITLE_ART, 0, 0, 320, 180); c.imageSmoothingEnabled = false; }
function frame(t) {
  const dt = Math.min(50, t - last); last = t; update(dt);
  if (mode === 'title') drawTitle(cx, t); else if (fin) { drawSkyline(cx, 180, t * 1.6); drawMon(cx, 'nian', 'r', 165, 134, .8); drawPerson(cx, 108, 114, 'right', 0, LOOK.hero); } else if (B) drawBattle(cx, dt, t); else drawWorld(cx, t);
  modals.slice().forEach(m => m.draw(cx, dt)); requestAnimationFrame(frame);
}
artReady.then(() => { title(); requestAnimationFrame(frame); });
