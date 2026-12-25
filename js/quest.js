// ---- The player's name ----
const myName = () => (G && (G.name || title(HEROES[(G.hero || { who: 0 }).who].name))) || '';
// Resolves to the typed name, or null to go back. Works with a keyboard, a mouse or touch.
const pickName = hero => new Promise(done => {
  const MAX = 10, spare = title(HEROES[hero.who].name), rows = ['ABCDEFGHIJ', 'KLMNOPQRST', "UVWXYZ-'. ", '0123456789'], ok = /^[A-Za-z0-9 .'\-]$/;
  const keys = rows.flatMap((r, j) => [...r].map((ch, i) => ({ ch, x: 91 + i * 22, y: 73 + j * 19, w: 20, h: 17 })));
  const back = { x: 8, y: 154, w: 58, h: 17 }, caps = { x: 91, y: 154, w: 42, h: 17 }, del = { x: 137, y: 154, w: 52, h: 17 }, go = { x: 197, y: 154, w: 114, h: 17 }; let name = '', big = true;
  const end = v => { closeModal(m); Sound.sfx(v ? 'up' : 'ok'); done(v); }, put = ch => { if (name.length >= MAX || (ch === ' ' && (!name || name.endsWith(' ')))) return Sound.sfx('no'); name += ch; big = ch === ' '; Sound.sfx('ok'); }, erase = () => { if (!name) return; name = name.slice(0, -1); big = !name; Sound.sfx('ok'); }, show = ch => big ? ch : ch.toLowerCase(), finish = () => end(name.trim() || spare);
  const m = {
    draw(c) {
      const t = performance.now(); backdrop(c, t, 'WHAT IS YOUR NAME?', 'Type it, or click the letters'); panel(c, 8, 28, 76, 118); c.fillStyle = '#e9dfcb'; pxr(c, 13, 33, 66, 108, 1); c.fillStyle = '#dccfb6'; for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) c.fillRect(13 + i * 11, 33 + j * 12, 11, 12);
      c.fillStyle = 'rgba(60,30,60,.3)'; pxe(c, 46, 132, 19, 4); c.drawImage(personPic(heroLook(hero), 'down', 1 + Math.floor(t / 130) % 8), 22, 50, 48, 84);
      panel(c, 91, 28, 220, 38); for (let i = 0; i < MAX; i++) { const x = 101 + i * 20.5, at = i === name.length; c.fillStyle = at && t % 800 < 480 ? '#c93440' : '#cdbfa6'; c.fillRect(Math.round(x), 57, 16, 2); const ch = name[i] || (!name && spare[i]); if (ch) label(c, ch, x + 8 - textW(ch) * 1.5, 37, name ? '#2b2738' : '#d8ccb6', 3, name ? '#dcd4c6' : null); }
      for (const k of keys) button(c, k, '', inside(k, ...ptr), 'light'), label(c, k.ch === ' ' ? '_' : show(k.ch), k.x + 10 - textW(k.ch === ' ' ? '_' : show(k.ch)) * .75, k.y + 3.5 + (pressed && inside(k, ...ptr) ? 1 : 0), '#3a3248', 1.5, null);
      button(c, back, 'BACK', inside(back, ...ptr), 'dark'); button(c, caps, 'SHIFT', inside(caps, ...ptr), 'dark'); button(c, del, 'DELETE', inside(del, ...ptr), 'blue'); button(c, go, name.trim() ? 'THAT IS ME!' : `Use ${spare}`, inside(go, ...ptr));
    },
    type(e) { if (e.metaKey || e.ctrlKey || e.altKey) return false; if (e.key === 'Enter') { if (!e.repeat) finish(); } else if (e.key === 'Escape') end(null); else if (e.key === 'Backspace') erase(); else if (ok.test(e.key)) put(e.key); else return false; return true; },
    key(k) { if (k === 'back') end(null); }, move() {}, over: (x, y) => [...keys, back, caps, del, go].some(b => inside(b, x, y)),
    click(x, y) { const k = keys.find(b => inside(b, x, y)); if (k) put(show(k.ch)); if (inside(back, x, y)) end(null); if (inside(caps, x, y)) { big = !big; Sound.sfx('ok'); } if (inside(del, x, y)) erase(); if (inside(go, x, y)) finish(); },
  };
  modals.push(m);
});

// ---- Goals: what to do next, and a marker that leads the way ----
function goal() {
  const F = G.flags, at = (s, map, x, y) => ({ s, map, x, y }), hp = G.party.reduce((n, m) => n + m.hp, 0), full = G.party.reduce((n, m) => n + maxHp(m), 0), who = (s, map, f) => { const n = MAPS[map].npcs.find(q => !(q.gone && q.gone()) && f(q)); return n ? at(s, map, n.x, n.y) : at(s, map, MAPS[map].w >> 1, MAPS[map].h >> 1); };
  if (!G.party.length) return !F.gran ? at('TALK TO GRANDMA', 'home', 6, 4) : F.prof ? at('CHOOSE YOUR FIRST SPIRIT', 'lab', 8, 4) : F.hunt ? at('FIND THE PROFESSOR ON THE LAKE DECK', 'lantern', 24, 19) : at('MEET PROFESSOR BONSAI IN HIS LAB', 'lab', 13, 7);
  const town = MAP_ROOM(G.map); if (hp < full * .3 && MAPS[`clinic@${town}`] && !G.map.startsWith('gym')) return at('YOUR SPIRITS ARE HURT! VISIT THE CLINIC', `clinic@${town}`, 7, 3);
  const thieves = (s, map) => who(s, map, n => n.trainer && MASKED(n.look) && !G.flags[n.trainer.id]), gym = n => { const g = GYMS[n - 1]; return at(`WIN THE ${g.badge} IN ${MAPS[g.town].name}`, `gym${n - 1}@${g.town}`, 7, 3); };
  if (!F.night) return at('STEP OUTSIDE', 'lantern', 25, 12); if (!F.zhen) return who('RUN FOR THE VILLAGE GATE, TO THE EAST', 'r1', n => n.look === ZHEN);
  if (!F.b1) return gym(1); if (!F.b2) return F.spark ? gym(2) : thieves('STOP THE LIGHT THIEVES IN CIRCUIT TOWN', 'circuit'); if (!F.b3) return F.drums ? gym(3) : thieves('GET THE STOLEN DRUMS OF DRUMHILL BACK', 'drum'); if (!F.b4) return gym(4); if (!F.b5) return gym(5);
  if (!F.b6) return F.fort ? gym(6) : thieves('SAVE THE OLD FORT IN ROUNDWALL TOWN', 'round'); if (!F.b7) return F.jin2 ? gym(7) : who('FIND JIN AT KITE CLIFF', 'kite', n => n.look === RIVAL);
  if (!F.ye) return !F.mask ? thieves('WIN A BONE MASK ON SKY BRIDGE', 'r8') : G.map !== 'lair' ? at('GO UNDER SAIL TOWER IN ROC CITY', 'sail@city', 7, 4) : lairLit() < 6 ? thieves(`LIGHT THE LAIR AGAIN: ${lairLit()} OF 6`, 'lair') : at('BEAT DIRECTOR YE', 'lair', 34, 11);
  if (!F.b8) return gym(8); if (!F.jin3) return who('CLIMB THE THOUSAND STEPS. JIN IS WAITING', 'r9', n => n.look === RIVAL);
  if (!F.ticket) { const i = [0, 1, 2].find(k => !F['e' + k]) ?? 3; return at(`BEAT THE ELITE FOUR: ${ELITE[i].who} IS NEXT`, 'palace@moon', MAPS['palace@moon'].npcs[i].x, 4); }
  if (!F.champ) return at('BATTLE CHAMPION ZHEN IN THE STADIUM', 'stadium@city', 8, 3); if (!F.won) return at('LIGHT THE GREAT LANTERN AT MIDNIGHT REEF', 'reef', 24, 20);
  return at(`FILL YOUR SPIRIT DEX: ${Object.keys(G.owned).length} OF ${DEX.length}`);
}
// The next spot to head for: the target itself, or the door or road that leads towards it
function waypoint(g) {
  if (!g.map) return null; if (g.map === G.map) return { x: g.x, y: g.y, up: MAPS[g.map].npcs.some(n => n.big && n.x === g.x) ? 90 : 14 };
  const q = [[G.map, null]], seen = new Set([G.map]);
  for (const [id, first] of q) { const M = MAPS[id], ways = [...(M.doors || []).map(d => [d.to, { x: d.x, y: d.y, up: 10 }]), ...Object.entries(M.exits).map(([k, e]) => { const [x, y] = k.split(',').map(Number); return [e[0], { x, y, up: 4 }]; })]; for (const [to, w] of ways) { if (seen.has(to)) continue; seen.add(to); if (to === g.map) return first || w; q.push([to, first || w]); } }
  return null;
}
const POINTER = { down: ['.#######.', '#OOOOOOO#', '#oOOOOOo#', '.#oOOOo#.', '..#oOo#..', '...#o#...', '....#....'] };
POINTER.up = [...POINTER.down].reverse(); POINTER.right = Array.from({ length: 9 }, (_, y) => POINTER.down.map(r => r[y]).join('')); POINTER.left = POINTER.right.map(r => [...r].reverse().join(''));
let lastGoal = '', fresh = 0;
function watchGoal(dt) { const s = goal().s; fresh = Math.max(0, fresh - dt); if (s !== lastGoal && !busy) { if (lastGoal) { fresh = 4200; Sound.sfx('up'); } lastGoal = s; } }
function drawGoal(c, ox, oy, t) {
  const g = goal(), w = waypoint(g), hop = Math.floor(Math.abs(Math.sin(t / 260)) * 4), KEY = { '#': '#5a1a24', O: '#ffd45a', o: '#f09a2c' };
  if (w) {
    const x = w.x * 16 + 8 - ox, y = w.y * 16 - w.up - oy, on = x > 8 && x < 312 && y > 6 && y < 176;
    if (on) bits(c, POINTER.down, x - 4.5, y - 8 - hop, KEY); else { const dx = x - 160, dy = y - 90, k = Math.min(146 / Math.abs(dx || 1), 62 / Math.abs(dy || 1)), side = Math.abs(dx) / 146 > Math.abs(dy) / 62, d = side ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up', [a, b] = DIRS[d]; bits(c, POINTER[d], 160 + dx * k - 4 + a * (hop - 4), 92 + dy * k - 4 + b * (hop - 4), KEY); }
  }
  if (banner) return; const tag = fresh ? 'NEW GOAL' : 'GOAL', a = textW(tag) + 10, W = a + textW(g.s) + 14, flash = fresh && Math.floor(t / 200) % 2; panel(c, 4, 4, W, 17); c.fillStyle = flash ? '#f0a02c' : '#c93440'; pxr(c, 7, 7, a, 11, 1); label(c, tag, 12, 10, '#ffffff', 1, 'rgba(24,8,30,.45)'); text(c, g.s, a + 11, 10, '#ffffff');
}
