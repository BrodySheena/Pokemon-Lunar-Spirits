// ---- The region: every town and route from worldmap.js, how they join up, and how they are drawn ----
const WPIC = {}, wpic = k => WPIC[k] || (WPIC[k] = Object.assign(new Image(), { src: `assets/world/${k}.${k.startsWith('badge') ? 'png' : 'webp'}` }));
const picReady = k => { const i = wpic(k); return i.complete && i.naturalWidth ? Promise.resolve() : new Promise(r => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); }); };
for (let i = 0; i < WORLD.pages; i++) wpic('a' + i); for (let i = 0; i < 8; i++) wpic('badge' + i);
function piece(c, k, x, y) { const [p, sx, sy, sw, sh, w, h] = WORLD.at[k], i = wpic('a' + p); if (i.naturalWidth) c.drawImage(i, sx, sy, sw, sh, x, y, w, h); }
const TOWNS = ['lantern', 'silk', 'circuit', 'drum', 'port', 'tea', 'round', 'kite', 'city', 'moon', 'reef'];
// Wild levels on each road
const ROAD_LV = { r1: [3, 6], r2: [11, 14], r3: [17, 20], r4: [22, 25], r5: [27, 30], r6: [32, 35], r7: [37, 40], r8: [41, 44], lair: [43, 46], r9: [48, 51], r10: [56, 60] };
const NIGHTLY = new Set(['dusklet', 'shadollet']), hourNow = () => new Date().getHours(), isNight = () => { const h = hourNow(); return h >= 19 || h < 6; };
// The spirit a family has grown into by a level
function grown(id, lv) { const L = DEX[DEX.findIndex(d => d.id === id)].line; let best = id; for (const i of L.slice(L.findIndex(q => DEX[q].id === id) + 1)) { const need = +(DEX[i].evo.match(/Lv (\d+)/) || [0, 999])[1]; if (lv >= need) best = DEX[i].id; } return best; }

for (const id in WORLD.maps) {
  const M = WORLD.maps[id], h = M.sol.length, w = M.sol[0].length, t = M.sol.map((r, y) => [...r].map((s, x) => s === '0' ? '.' : M.g[y][x] === 'W' && id !== 'lair' ? 'W' : 'X'));
  for (const [, x, y] of M.who) if (t[y][x] === 'X') t[y][x] = '.'; if (id === 'lantern') for (const [x, y] of [[24, 21], [25, 21]]) t[y][x] = '.'; // people block the way themselves
  for (const [x, y] of M.tg) if (t[y][x] === '.') t[y][x] = '"';

  const wild = WORLD.wild[id] || [], land = wild.filter(q => q[0] !== 'w').map(q => q[1]), wet = wild.filter(q => q[0] === 'w').map(q => q[1]), items = [];
  const P = M.o.filter(o => { if (o[0] !== 'item') return true; const x = Math.round(o[1] / 16), y = Math.round(o[3] / 16); items.push({ x, y, px: o[1], py: o[2], foot: o[3], id: `${id}-${items.length}` }); return false; }).map(([k, x, y, foot]) => ({ k, x, y, foot }));
  items.forEach(q => { t[q.y][q.x] = '.'; });
  MAPS[id] = { name: M.name.toUpperCase(), t, pic: id, music: ROAD_LV[id] ? 'park' : 'town', objs: P, over: M.over, tint: M.tint, glow: M.glow.map(([x, y, r, k]) => [x * 16 + 8, y * 16 + 8, r, k]), dark: M.dark, items, exits: {}, npcs: [], doors: [], b: [], road: !!ROAD_LV[id], enc: ROAD_LV[id] && { lv: ROAD_LV[id], list: land.length ? land : wet, wet: wet.length ? wet : ['tadpearl'], all: M.tg.length < 15 } };
  for (const [x, y, room, x0, y0, x1, y1] of M.doors) { const to = room === 'home' || room === 'lab' ? room : `${room}@${id}`; MAPS[id].doors.push({ x, y, to, x0, y0, x1, y1 }); addRoom(room, to, id, x, y); }
}
MAPS.lair.music = 'omen'; MAPS.reef.music = 'omen';
function addRoom(room, to, town, x, y) {
  if (room === 'home' || room === 'lab') return; const out = [town, x, y, 'down'];
  if (room === 'clinic' || room === 'store') { MAPS[to] = { ...MAPS[room], exits: { '7,9': out } }; return; }
  const R = WORLD.rooms[room], m = MAPS[to] = { name: R.name.toUpperCase(), t: R.sol.map(r => [...r].map(s => s === '0' ? '.' : 'X')), indoor: true, room, music: 'town', objs: R.o.map(([k, x, y, foot]) => ({ k, x, y, foot })), exits: {}, b: [] };
  for (const X of R.w % 2 ? [R.w >> 1] : [R.w / 2 - 1, R.w / 2]) m.exits[`${X},${R.h - 1}`] = out; m.enter = [R.w >> 1, R.h - 2]; m.t[R.h - 2][R.w >> 1] = '.';
  m.npcs = R.who.map(([l, X, Y, line, dir]) => ({ x: X, y: Y, dir, look: WORLD.looks[l], talk: () => say(line.toUpperCase()) }));
}
// Roads that join two places: [from, side, cells, to, side, cells, badges needed, who stops you]
const LINKS = [
  ['lantern', 'R', [12, 13], 'r1', 'L', [18, 19]], ['r1', 'R', [13, 14], 'silk', 'L', [10, 13]], ['silk', 'R', [9, 11], 'r2', 'L', [5, 6], 1], ['r2', 'R', [17, 18], 'circuit', 'L', [29, 31]],
  ['circuit', 'B', [32, 34], 'r3', 'L', [20, 21], 2], ['r3', 'R', [9, 10], 'drum', 'L', [34, 37]], ['drum', 'B', [46, 48], 'r4', 'L', [6, 7], 3], ['r4', 'R', [16, 17], 'port', 'L', [12, 13]],
  ['port', 'R', [10, 11], 'r5', 'L', [20, 21], 4], ['r5', 'R', [8, 9], 'tea', 'B', [24, 25]], ['tea', 'R', [33, 34], 'r6', 'L', [4, 5], 5], ['r6', 'R', [18, 19], 'round', 'L', [29, 30]],
  ['round', 'R', [29, 30], 'r7', 'L', [16, 17], 6], ['r7', 'R', [14, 15], 'kite', 'L', [20, 21]], ['kite', 'R', [19, 20], 'r8', 'L', [10, 12], 7], ['r8', 'R', [10, 12], 'city', 'L', [18, 23]],
  ['city', 'R', [18, 23], 'r9', 'L', [21, 22], 8], ['r9', 'R', [5, 6], 'moon', 'L', [19, 21], 10], ['moon', 'R', [19, 21], 'r10', 'L', [5, 6], 9], ['r10', 'R', [20, 21], 'reef', 'L', [36, 37]],
];
{
  const cells = (m, s, [a, b]) => Array.from({ length: b - a + 1 }, (_, i) => { const M = MAPS[m], k = a + i; return s === 'L' ? [0, k] : s === 'R' ? [M.w - 1, k] : s === 'T' ? [k, 0] : [k, M.h - 1]; }), IN = { L: [1, 0, 'right'], R: [-1, 0, 'left'], T: [0, 1, 'down'], B: [0, -1, 'up'] };
  for (const id in MAPS) { const m = MAPS[id]; m.id = id; m.h = m.t.length; m.w = m.t[0].length; }
  for (const [a, as, ar, b, bs, br, need] of LINKS) {
    const A = cells(a, as, ar), C = cells(b, bs, br), join = (P, p, Q, q, qs, gate) => P.forEach(([x, y], i) => { const [X, Y] = Q[Math.min(Q.length - 1, Math.floor(i * Q.length / P.length))], [dx, dy, dir] = IN[qs]; MAPS[p].t[y][x] = '.'; MAPS[p].exits[`${x},${y}`] = [q, X + dx, Y + dy, dir]; if (gate) (MAPS[p].gates = MAPS[p].gates || {})[`${x},${y}`] = gate; });
    join(A, a, C, b, bs, need); join(C, b, A, a, as);
  }
}
const MAP_ROOM = id => id.split('@')[1] || ({ home: 'lantern', lab: 'lantern' }[id]) || id;

// ---- Going through the doors of the painted buildings ----
const doorAt = (x, y) => (map().doors || []).find(d => d.x === x && d.y === y);
function doorUnder(px, py) { return (map().doors || []).filter(d => px >= d.x0 && px < d.x1 && py >= d.y0 && py < d.y1 + 6).sort((a, b) => (a.x1 - a.x0) * (a.y1 - a.y0) - (b.x1 - b.x0) * (b.y1 - b.y0))[0]; }
async function enterDoor(d) {
  const why = d.shut && d.shut(); if (why) return say(why); if (!G.party.length && !['home', 'lab', 'clinic@lantern', 'store@lantern'].includes(d.to)) return say(G.map === 'lantern' ? 'NOBODY ANSWERS. IT IS NEW YEAR\'S EVE, AND THE PROFESSOR IS WAITING.' : 'IT IS LOCKED.');
  route = null; held = []; Sound.sfx('door'); await tween(260, k => { shade = k; }); const M = MAPS[d.to], [x, y] = M.enter || [+Object.keys(M.exits)[0].split(',')[0], M.h - 2];
  Object.assign(G, { map: d.to, x, y, dir: 'up' }); enter(); await tween(320, k => { shade = 1 - k; }); await onArrive();
}

// ---- Drawing ----
const GLOWS = new Map();
function glowPic(r, col) { const k = r + col; if (GLOWS.has(k)) return GLOWS.get(k); const v = canvasOf(r, r), c = v.getContext('2d'), g = c.createRadialGradient(r / 2, r / 2, 0, r / 2, r / 2, r / 2); const [R, Gn, B2] = rgbOf(col); g.addColorStop(0, `rgba(${R},${Gn},${B2},.5)`); g.addColorStop(.45, `rgba(${R},${Gn},${B2},.18)`); g.addColorStop(1, `rgba(${R},${Gn},${B2},0)`); c.fillStyle = g; c.fillRect(0, 0, r, r); GLOWS.set(k, v); return v; }
const rgbOf = c => c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)) : (c.match(/[\d.]+/g) || [255, 200, 120]).slice(0, 3).map(Number);
function drawPlace(c, m, ox, oy, t) {
  if (m.room) return piece(c, 'room_' + m.room, -ox, -oy);
  const i = wpic('g_' + m.pic); if (i.naturalWidth) c.drawImage(i, -ox, -oy, m.w * 16, m.h * 16);
  for (let y = Math.max(0, oy >> 4); y < m.h && y * 16 < oy + 180; y++) for (let x = Math.max(0, ox >> 4); x < m.w && x * 16 < ox + 320; x++) {
    if (m.t[y][x] !== 'W') continue; const p = (t / 1500 + rand(x, y) * 4) % 4; if (p > 1) continue; const X = x * 16 - ox + rand(y, x) * 8, Y = y * 16 - oy + 7 + rand(x + 3, y) * 7, w = Math.sin(p * 3.14) * 5;
    c.fillStyle = 'rgba(232,252,255,.6)'; c.fillRect(X + 4 - w / 2 + p * 3, Y, w, .5); c.fillRect(X + 5 - w / 4 + p * 3, Y + 1, w / 2, .5);
  }
}
function placeThings(c, m, ox, oy, t) {
  const L = [];
  for (const p of m.objs) { const a = WORLD.at[p.k]; if (p.x + a[5] > ox && p.x < ox + 320 && p.y + a[6] > oy && p.y < oy + 180) L.push({ y: p.foot, f: () => piece(c, p.k, p.x - ox, p.y - oy) }); }
  for (const q of m.items || []) if (!G.flags['i-' + q.id]) L.push({ y: q.foot, f: () => { if (q.key) c.drawImage(icon('key'), q.px - ox + 1, q.py - oy + 1, 11, 11); else piece(c, 'item', q.px - ox, q.py - oy); if (Math.floor(t / 300) % 5 === 0) { c.fillStyle = '#fff3b0'; c.fillRect(q.x * 16 - ox + 12, q.y * 16 - oy + 1, 1, 5); c.fillRect(q.x * 16 - ox + 10, q.y * 16 - oy + 3, 5, 1); } } });
  for (const r of roam) L.push({ y: r.y * 16 - (r.oy || 0), f: () => { const x = (r.x - (r.dx || 0) * r.k) * 16 - ox, y = (r.y - (r.dy || 0) * r.k) * 16 - oy, hop = Math.round(Math.abs(Math.sin(t / 240 + r.s)) * 2), i = picOf(r.m)[r.dx < 0 ? 'l' : 'r'], z = Math.min(26 / i.width, 24 / i.height); c.fillStyle = 'rgba(20,16,50,.25)'; pxe(c, x + 8, y + 14, 7, 2); c.drawImage(i, x + 8 - i.width * z / 2, y + 15 - hop - i.height * z, i.width * z, i.height * z); if (r.m.sh || SPECIES[r.m.sp].rate <= .35) { c.fillStyle = '#ffd84a'; const q = Math.floor(t / 200) % 4; c.fillRect(x + [1, 13, 8, 4][q], y + [-4, 0, -8, 4][q], 2, 2); } } });
  if (m.gym) L.push(...gymThings(c, m, ox, oy, t));
  return L;
}
function drawLight(c, m, ox, oy, t, px, py) {
  if (m.room) return; if (m.over && !(m.id === 'reef' && G.flags.won)) { const i = wpic('o_' + m.pic); if (i.naturalWidth) c.drawImage(i, -ox, -oy, m.w * 16, m.h * 16); }
  const h = hourNow(), F = G.flags, black = (m.id === 'city' && F.b7 && !F.ye) || (F.champ && !F.won), sky = m.dark ? null : black ? '#6a72c0' : h >= 20 || h < 5 ? '#8a90dc' : h >= 17 ? '#ffceb0' : h < 8 ? '#ffe8cc' : null;
  c.globalCompositeOperation = 'multiply'; for (const k of [black ? null : m.tint, sky]) if (k) { c.fillStyle = k; c.fillRect(0, 0, 320, 180); }
  c.globalCompositeOperation = 'lighter'; if (!black) for (const [x, y, r, k] of m.glow) if (x + r > ox && x - r < ox + 320 && y + r > oy && y - r < oy + 180) { c.globalAlpha = .85 + Math.sin(t / 400 + x) * .15; c.drawImage(glowPic(Math.round(r * 2), k), x - r - ox, y - r - oy); }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  if (m.dark || black) { const X = px - ox + 8, Y = py - oy, g = c.createRadialGradient(X, Y, 26, X, Y, 118); g.addColorStop(0, 'rgba(6,3,14,0)'); g.addColorStop(1, `rgba(6,3,14,${m.dark ? .8 : .4})`); c.fillStyle = g; c.fillRect(0, 0, 320, 180); }
  if (!m.dark && !black && !F.champ && m.road) drawAir(c, m, ox, oy, t);
}

// ---- Wild spirits you can see ----
let roam = [], roamMap = '', roamClock = 0, streak = { sp: '', n: 0 };
const wildList = (e, water) => { const L = (water ? e.wet : e.list).filter(s => isNight() || !NIGHTLY.has(s)); return L.length ? L : e.list; };
function wildMon(e, water, more = {}) {
  let sp = wildList(e, water)[rnd(wildList(e, water).length)]; const lv = e.lv[0] + rnd(e.lv[1] - e.lv[0] + 1), sh = Math.random() < 1 / (streak.n >= 30 && streak.sp === sp ? 400 : 2000); sp = grown(sp, lv - 4 - rnd(6)); return makeMon(sp, lv, { ...(sh ? { sh: 1 } : {}), ...more });
}
function updateRoam(dt) {
  const m = map(); if (roamMap !== G.map) { roam = []; roamMap = G.map; roamClock = 0; } if (!m.enc || !G.party.length) return;
  for (const r of roam) { r.k = Math.max(0, r.k - dt / 420); r.wait -= dt; if (r.wait > 0 || r.k) continue; r.wait = 700 + rnd(1800); const d = Object.values(DIRS)[rnd(4)], x = r.x + d[0], y = r.y + d[1]; if (m.t[y] && m.t[y][x] === '"' && !roam.some(q => q.x === x && q.y === y) && !npcAt(x, y)) { Object.assign(r, { x, y, dx: d[0], dy: d[1], k: 1 }); } }
  roam = roam.filter(r => Math.abs(r.x - G.x) < 20 && Math.abs(r.y - G.y) < 14); roamClock -= dt;
  if (roamClock <= 0) { roamClock = 900; if (roam.length < 5 && WORLD.maps[m.id].tg.length) for (let i = 0; i < 12; i++) { const [x, y] = WORLD.maps[m.id].tg[rnd(WORLD.maps[m.id].tg.length)], far = Math.max(Math.abs(x - G.x), Math.abs(y - G.y)); if (far < 4 || far > 13 || m.t[y][x] !== '"' || roam.some(q => q.x === x && q.y === y)) continue; roam.push({ x, y, k: 0, dx: 1, wait: 500 + rnd(1500), s: rnd(9), m: wildMon(m.enc) }); break; } }
  if (!step && canWalk()) { const r = roam.find(q => q.x === G.x && q.y === G.y && q.k < .5); if (r) { held = []; route = null; run(() => meet(r.m, r)); } }
}
async function meet(m, r) {
  if (r) roam = roam.filter(q => q !== r); const res = await battle([m]); if (res === 'win' || res === 'caught') { const base = DEX[DEX.find(d => d.id === m.sp).line[0]].id; streak = streak.sp === base ? { sp: base, n: streak.n + 1 } : { sp: base, n: 1 }; }
  if (res === 'lose') await blackout(); return res;
}
// Water: ride a Water spirit after the Pearl Badge, or fish with a rod
async function atWater(x, y) {
  const rider = G.flags.b4 && G.party.find(m => m.hp > 0 && SPECIES[m.sp].types.includes('WATER')), opts = [...(rider ? ['SURF'] : []), ...(G.flags.rod ? ['FISH'] : []), 'LEAVE IT'];
  if (opts.length === 1) return say(G.flags.b4 ? 'A WATER SPIRIT COULD CARRY YOU ACROSS.' : 'THE WATER IS CALM AND CLEAR.'); const pick = opts[await ask('THE WATER IS CALM AND CLEAR.', opts)];
  if (pick === 'SURF') { G.surf = true; Sound.sfx('water'); await say(`${nameOf(rider)} CARRIES YOU OUT ONTO THE WATER!`); held = []; await stroll(G.dir); }
  if (pick === 'FISH') {
    Sound.sfx('toss'); await say('YOU CAST THE LINE...'); if (Math.random() < .3) return say('NOT EVEN A NIBBLE.'); Sound.sfx('meet'); const e = map().enc, lv = Math.max(5, Math.min(55, 6 + badges() * 6)), L = e ? e.wet : ['tadpearl', 'shrimpin', 'paddlet', 'oystile', 'pinkling', 'whiskurl', 'mudjaw'];
    await say('SOMETHING IS ON THE LINE!'); await meet(makeMon(grown(L[rnd(L.length)], lv - 8), lv));
  }
}
const LOOT = { r1: [['tea', 2], ['envelope', 5], ['string', 1]], r2: [['aloe', 2], ['sparkstone', 1], ['envelope', 5]], r3: [['tonic', 2], ['tiger', 1], ['gold', 3]], r4: [['pearlstone', 1], ['oil', 2], ['tonic', 2]], r5: [['jadestone', 1], ['candy', 2], ['gold', 3]], r6: [['shell', 1], ['dumpling', 2], ['gold', 5]], r7: [['balm', 1], ['coin', 1], ['bun', 2]], r8: [['jade', 3], ['moonstone', 1], ['candy', 3]], r9: [['ginseng', 2], ['balm', 2], ['jade', 5]], r10: [['balm', 3], ['ginseng', 2], ['jade', 5]] };
async function pickUp(q) {
  G.flags['i-' + q.id] = 1; Sound.sfx('up'); if (q.key) { const n = TOWNS.filter(t => G.flags[`i-key-${t}`]).length; return say(`YOU FOUND A BRONZE KEY! THAT IS ${n} OF 8.${n === 8 ? ' THE MUSEUM VAULT IN ROC CITY MUST BE WAITING.' : ''}`); }
  const [k, n] = LOOT[G.map][+q.id.split('-')[1] % 3]; G.bag[k] += n; await say(`YOU FOUND ${n} X ${ITEMS[k].name}!`);
}
