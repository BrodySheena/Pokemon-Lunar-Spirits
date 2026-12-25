let B = null, wipe = 0; // current battle, and the screen wipe that leads into it
const fighter = m => ({ m, stg: { atk: 0, def: 0, spd: 0, acc: 0, spa: 0, sdf: 0 }, shown: m.hp, xp: m.xp / xpNeed(m.lv), dx: 0, dy: 0, flash: 0, t: 0, sink: 0, here: false });
const stage = (f, k) => { const n = f.stg[k]; return k === 'acc' ? (n >= 0 ? (3 + n) / 3 : 3 / (3 - n)) : n >= 0 ? (2 + n) / 2 : 2 / (2 - n); };
const speedOf = f => stat(f.m, 3) * stage(f, 'spd') * (f.m.st === 'PAR' ? .5 : 1) * (has(f.m, 'BUG') && f.m.hp < maxHp(f.m) / 3 ? 2 : 1);
const other = f => f === B.me ? B.foe : B.me;
const STATUS = { BRN: ['WAS BURNED!', '#e2552e'], PSN: ['WAS POISONED!', '#9a4fc0'], PAR: ['IS PARALYZED! IT MAY NOT MOVE.', '#d8a414'], SLP: ['FELL ASLEEP!', '#7d8aa4'] };
const STAT_WORD = { atk: 'ATTACK', def: 'DEFENSE', spd: 'SPEED', acc: 'ACCURACY', spa: 'SP. ATTACK', sdf: 'SP. DEFENSE' };
async function note(s, ms = 900) { B.msg = s; await sleep(ms * [1.4, 1, .6][SET.text]); }

function damage(a, d, mv) {
  const A = a.m, D = d.m, same = SPECIES[A.sp].types.includes(mv.el) ? 1.5 : 1, x = mv.el === '' ? 1 : matchup(mv.el, SPECIES[D.sp].types), crit = !has(D, 'NORMAL') && Math.random() < (mv.crit ? .2 : .06) + (A.fr >= 200 ? .06 : 0), [ka, ia, kd, id] = mv.phys ? ['atk', 1, 'def', 2] : ['spa', 4, 'sdf', 5];
  const atk = stat(A, ia) * (crit ? Math.max(1, stage(a, ka)) : stage(a, ka)) * (A.st === 'BRN' && mv.phys ? .65 : 1), def = stat(D, id) * (crit ? Math.min(1, stage(d, kd)) : stage(d, kd));
  const more = (mv.el === 'FIRE' && has(A, 'FIRE') && A.hp < maxHp(A) / 3 ? 1.4 : 1) * (B.rain ? mv.el === 'WATER' ? 1.25 : mv.el === 'FIRE' ? .75 : 1 : 1) * (has(D, 'GROUND') && D.hp >= maxHp(D) ? .65 : 1) * (A.hold === 'tiger' ? 1.1 : 1) * (D.hold === 'shell' ? .9 : 1) * (a === B.foe ? [.75, 1, 1.2][SET.level] : 1);
  return { n: Math.max(1, Math.round(mv.pow * atk / def * (.066 + .0078 * A.lv) * same * x * more * (crit ? 1.6 : 1) * (.86 + Math.random() * .14))), x, crit };
}
// Abilities that work the moment a spirit comes out
async function enters(f) {
  const d = other(f); if (has(f.m, 'WATER') && !B.rain) { B.rain = 5; Sound.sfx('water'); await note(`${nameOf(f.m)}'S RAIN DANCE BRINGS RAIN!`); }
  if (has(f.m, 'DRAGON') && d && d.here && d.m.hp > 0) { await note(`${nameOf(f.m)}'S DRAGON AURA FILLS THE AIR!`, 700); await change(d, 'atk', -1); }
}
async function change(f, key, by) {
  if (key === 'def' && by < 0 && has(f.m, 'STEEL')) return note(`${nameOf(f.m)}'S IRON WILL HOLDS! ITS DEFENSE CANNOT GO DOWN.`); const now = f.stg[key], next = Math.max(-6, Math.min(6, now + by)); if (now === next) return note(`${nameOf(f.m)}'S ${STAT_WORD[key]} CANNOT GO ANY ${by > 0 ? 'HIGHER' : 'LOWER'}.`);
  f.stg[key] = next; B.fx = { kind: by > 0 ? 'up' : 'down', t: 0, dur: 620, on: f, key }; Sound.sfx(by > 0 ? 'statup' : 'statdown'); await note(`${nameOf(f.m)}'S ${STAT_WORD[key]} ${Math.abs(by) > 1 ? by > 0 ? 'ROSE SHARPLY!' : 'FELL SHARPLY!' : by > 0 ? 'ROSE!' : 'FELL!'}`, 1000);
}
async function afflict(f, st, sure) {
  if (st === 'SLP' && has(f.m, 'FAIRY')) return sure && note(`${nameOf(f.m)}'S LUCKY CHARM KEEPS IT AWAKE!`); if (f.m.st || f.m.hp <= 0 || (st === 'BRN' && SPECIES[f.m.sp].types.includes('FIRE')) || (st === 'PAR' && SPECIES[f.m.sp].types.includes('ELECTRIC'))) return sure && note('BUT IT HAD NO EFFECT.');
  f.m.st = st; if (st === 'SLP') f.m.nap = 1 + rnd(3); Sound.sfx('statdown'); await note(`${nameOf(f.m)} ${STATUS[st][0]}`);
}
async function useMove(a, d, id) {
  const m = a.m;
  if (a.flinch) { a.flinch = false; return note(`${nameOf(m)} FLINCHED!`); }
  if (m.st === 'SLP') { if (m.nap-- > 0) return note(`${nameOf(m)} IS FAST ASLEEP.`); m.st = null; await note(`${nameOf(m)} WOKE UP!`); }
  if (m.st === 'PAR' && Math.random() < .25) return note(`${nameOf(m)} IS PARALYZED! IT CANNOT MOVE!`);
  const mv = MOVES[id], side = a === B.me ? 1 : -1; if (id !== 'flail') { m.pp = m.pp || {}; m.pp[id] = Math.max(0, ppOf(m, id) - 1); }
  await note(`${nameOf(m)} USED ${mv.name}!`, 480);
  if (mv.acc && !(has(m, 'DARK') && isNight()) && (Math.random() * 100 > mv.acc * stage(a, 'acc') || (mv.pow && d.m.fr >= 200 && Math.random() < .06))) return note(`${nameOf(m)}'S ATTACK MISSED!`);
  const self = mv.fx && mv.fx.self, dur = SET.scenes ? mv.dur || 760 : 260; if (mv.lunge) { Sound.sfx('swing'); await tween(120, k => { a.dx = 26 * side * k; a.dy = -9 * side * k; }); }
  B.fx = { kind: mv.anim, t: 0, dur, from: a, on: self ? a : d, el: mv.el, big: mv.pow > 100 }; Sound.sfx(mv.snd || 'swing'); await sleep(dur - 90); if (mv.lunge) tween(170, k => { a.dx = 26 * side * (1 - k); a.dy = -9 * side * (1 - k); });
  if (mv.pow) {
    const times = mv.multi ? 2 + rnd(4) : 1; let hit, dealt = 0, n = 0;
    for (; n < times && d.m.hp > 0; n++) { if (n) { B.fx = { kind: mv.anim, t: 0, dur: 330, from: a, on: d, el: mv.el }; await sleep(250); } hit = damage(a, d, mv); dealt += Math.min(hit.n, d.m.hp); d.m.hp = Math.max(0, d.m.hp - hit.n); if (!d.m.hp && d.m.hold === 'string' && !d.held) { d.held = true; d.m.hp = 1; } d.flash = 420; B.shake = hit.crit || mv.pow > 100 ? 340 : 170; Sound.sfx(hit.x > 1 ? 'hitbig' : hit.x < 1 ? 'hitsmall' : 'thud'); await sleep(420); }
    if (hit.crit) await note('A CRITICAL HIT!', 800); if (d.held === true) { d.held = 2; await note(`${nameOf(d.m)}'S RED STRING HELD ON!`); } if (hit.x !== 1) await note(hit.x > 1 ? 'THAT HIT A WEAK SPOT!' : 'IT DID NOT DO MUCH...', 900); if (times > 1) await note(`IT HIT ${n} TIMES!`, 750);
    if (mv.drain) { m.hp = Math.min(maxHp(m), m.hp + Math.max(1, Math.round(dealt * mv.drain))); Sound.sfx('heal'); await note(`${nameOf(d.m)}'S ENERGY WAS DRAINED!`); } if (id === 'flail') { m.hp = Math.max(0, m.hp - Math.ceil(maxHp(m) / 6)); await note(`${nameOf(m)} HURT ITSELF FLAILING.`); }
  }
  if (mv.pow && mv.lunge && has(d.m, 'ELECTRIC') && !m.st && m.hp > 0 && Math.random() < .25) { await note(`${nameOf(d.m)}'S STATIC FUR CRACKLES!`, 700); await afflict(a, 'PAR'); }
  if (mv.pow && d.m.hp <= 0 && m.hp > 0 && has(m, 'FLYING')) { await note(`${nameOf(m)} CATCHES A TAILWIND!`, 700); await change(a, 'spd', 1); }
  const e = mv.fx; if (!e || (mv.pow && d.m.hp <= 0 && !self)) return; if (e.odds && Math.random() * 100 > e.odds) return;
  if (e.heal) { if (m.hp >= maxHp(m)) return note(`${nameOf(m)} IS ALREADY FULL OF ENERGY.`); m.hp = Math.min(maxHp(m), m.hp + Math.ceil(maxHp(m) * e.heal)); return note(`${nameOf(m)} GOT SOME HP BACK.`); }
  if (e.stat) await change(self ? a : d, e.stat, e.by); if (e.also) await change(a, e.also, e.by); if (e.st) await afflict(d, e.st, !mv.pow); if (e.flinch) d.flinch = true;
}
function foeMove(f, d) {
  const ok = movesOf(f.m).filter(k => ppOf(f.m, k) > 0); if (!ok.length) return 'flail';
  const score = k => { const v = MOVES[k], e = v.fx || {}; if (v.pow) return v.pow * (v.multi ? 3 : 1) * (v.acc || 100) / 100 * matchup(v.el, SPECIES[d.m.sp].types) * (SPECIES[f.m.sp].types.includes(v.el) ? 1.5 : 1); if (e.heal) return f.m.hp < maxHp(f.m) * .45 ? 110 : 0; if (e.st) return d.m.st ? 0 : 62; return Math.abs((e.self ? f : d).stg[e.stat]) < 2 ? 48 : 5; };
  return ok.map(k => [score(k) * (.55 + Math.random() * .9), k]).sort((a, b) => b[0] - a[0])[0][1];
}
// A spirit comes out of its lantern
async function appear(f, words) { B.msg = words; f.here = false; f.t = 0; f.out = true; Sound.sfx('toss'); await sleep(430); f.here = true; f.t = 0; Sound.sfx('pop'); await sleep(650); }
async function sendOut(m) { B.me = fighter(m); B.used.add(m); await appear(B.me, `GO, ${nameOf(m)}!`); await enters(B.me); }
async function worn(f) { Sound.sfx('faint'); await tween(480, k => { f.sink = k; }); await say(`${nameOf(f.m)} IS WORN OUT!`); }

// Teaches a move; with four already known, one has to go.
async function learn(m, k) {
  const list = movesOf(m); if (list.includes(k)) return; m.pp = m.pp || {};
  if (list.length < 4) { list.push(k); m.pp[k] = MOVES[k].pp; Sound.sfx('up'); return say(`${nameOf(m)} LEARNED ${MOVES[k].name}!`); }
  await say(`${nameOf(m)} WANTS TO LEARN ${MOVES[k].name}, BUT IT ALREADY KNOWS FOUR MOVES.`); const opts = [...list, k], i = await ask('WHICH MOVE SHOULD IT FORGET?', opts.map((q, n) => n === 4 ? `${MOVES[q].name} (NEW)` : MOVES[q].name), { side: (n, c) => moveCard(c, 4, 4, opts[n], m) });
  if (i < 0 || i === 4) return say(`${nameOf(m)} DID NOT LEARN ${MOVES[k].name}.`); const gone = list[i]; list[i] = k; m.pp[k] = MOVES[k].pp; Sound.sfx('up'); await say(`${nameOf(m)} FORGOT ${MOVES[gone].name} AND LEARNED ${MOVES[k].name}!`);
}
async function awardXp(foe, trainer) {
  for (const m of G.party) {
    if (m.hp <= 0) continue; const n = Math.ceil(foe.lv * 9 * (trainer ? 1.4 : 1) * (B.used.has(m) ? 1 : .5)), mine = B.me.m === m;
    m.xp += n; m.fr = Math.min(255, (m.fr || 0) + (B.used.has(m) ? 3 : 1)); if (B.used.has(m)) await say(`${nameOf(m)} GAINED ${n} XP.`);
    while (m.xp >= xpNeed(m.lv) && m.lv < 100) {
      if (mine) { const f = B.me, x0 = f.xp; Sound.sfx('xp'); await tween(500, k => { f.xp = x0 + (1 - x0) * k; }); f.xp = 0; }
      m.xp -= xpNeed(m.lv); const hp = maxHp(m); m.lv++; m.hp += maxHp(m) - hp; Sound.sfx('up'); await say(`${nameOf(m)} GREW TO LEVEL ${m.lv}!`);
      for (const [lv, k] of SPECIES[m.sp].moves) if (lv === m.lv) await learn(m, k);
    }
    if (mine) { const f = B.me, x0 = f.xp, x1 = m.xp / xpNeed(m.lv); if (x1 > x0) { Sound.sfx('xp'); await tween(420, k => { f.xp = x0 + (x1 - x0) * k; }); } }
  }
}
async function evolutions() {
  for (const m of G.party) {
    const e = SPECIES[m.sp].evo; if (!e || (m.lv < e[1] && !m.glow) || m.hp <= 0 || m.wait === m.lv) continue;
    const old = nameOf(m), scene = { t: 0, from: m.sp, to: e[0], draw(c, dt) {
      this.t = this.go ? this.t + dt : 0; drawRays(c, ['#1a1440', '#2c2464', '#4a3a94', '#8f7ae0'], this.t / 1600, 160, 70, 9);
      const on = this.t > 2200 || (this.t > 600 && Math.floor(this.t / Math.max(60, 300 - this.t / 9)) % 2), id = on ? this.to : this.from; if (this.t > 500 && this.t < 2350) { const [w, h] = monSize(id); c.drawImage(tint(id, '#ffffff'), Math.round(160 - w / 2), Math.round(126 - h), w, h); } else drawMon(c, id, 'r', 160, 126); panel(c, 4, 138, 312, 38); if (this.go && this.t < 2200) text(c, 'PRESS BACK TO STOP IT', 15, 150, '#ffffff', 1.25);
    }, key(k) { if (k === 'back' && this.go && this.t < 2200) this.stop = true; } };
    modals.push(scene); await say(`${old} IS GLOWING LIKE A LANTERN...`); scene.go = true; while (scene.t < 2500 && !scene.stop) await sleep(60); if (scene.stop) { closeModal(scene); m.wait = m.lv; Sound.sfx('no'); await say(`${old} STOPPED CHANGING.`); continue; }
    const hp = maxHp(m); movesOf(m); m.glow = 0; m.sp = e[0]; m.hp += maxHp(m) - hp; G.seen[m.sp] = G.owned[m.sp] = 1; Sound.sfx('burst');
    await say(`${old} BECAME ${nameOf(m)}!`); closeModal(scene); if (SIGNATURE[m.sp]) await learn(m, SIGNATURE[m.sp]);
  }
}
// Uses an item from the bag on a party member. Returns true if something was used.
async function useItem(k) {
  const it = ITEMS[k], i = await pickMon(G.party, it.name); if (i < 0) return false;
  const m = G.party[i], full = maxHp(m);
  if (it.hold) { if (B) { await say('NOT IN THE MIDDLE OF A BATTLE!'); return false; } if (m.hold) G.bag[m.hold]++; G.bag[k]--; m.hold = k; Sound.sfx('up'); await say(`${nameOf(m)} HOLDS THE ${it.name} TIGHT.`); return true; }
  if (it.stone) { if (B || !it.stone.includes(m.sp)) { Sound.sfx('no'); await say('THE STONE STAYS COLD.'); return false; } G.bag[k]--; m.glow = 1; m.wait = 0; await say(`THE STONE GLOWS WARM IN THE HANDS OF ${nameOf(m)}!`); return true; }
  if (it.fixes) { if (m.st !== it.fixes) { Sound.sfx('no'); await say('THAT WOULD NOT HELP RIGHT NOW.'); return false; } G.bag[k]--; m.st = null; Sound.sfx('heal'); await say(`${nameOf(m)} FEELS BETTER.`); return true; }
  if (it.revive ? m.hp > 0 : (m.hp <= 0 || (m.hp >= full && !(it.cure && m.st)))) { Sound.sfx('no'); await say('THAT WOULD NOT HELP RIGHT NOW.'); return false; }
  G.bag[k]--; m.hp = it.revive ? Math.ceil(full * it.revive) : Math.min(full, m.hp + it.heal); if (it.cure || it.revive) m.st = null; Sound.sfx('heal');
  await say(`${nameOf(m)} FEELS BETTER.`); return true;
}

// ---- Menus ----
// A two by two block of buttons. Resolves to an index, or -1 for back.
function quad(cells, { x, y, w, h, start = 0, back = true, side } = {}) {
  return new Promise(done => {
    const at = i => ({ x: x + (i % 2) * (w + 2), y: y + (i >> 1) * (h + 1), w, h }), off = { x: 5, y: 117, w: 34, h: 13 }, live = i => cells[i] && !cells[i].empty, end = v => { closeModal(m); done(v); };
    const m = {
      i: live(start) ? start : 0,
      draw(c) {
        cells.forEach((q, i) => { const b = at(i), on = i === m.i; FACE.type = [q.col, mix(q.col, '#14082a', .45), mix(q.col, '#ffffff', .22)]; if (q.empty) { c.fillStyle = 'rgba(40,30,60,.18)'; pxr(c, b.x + 1, b.y + 1, b.w - 2, b.h - 2, 2); return; } button(c, b, '', on, 'type'); const d = pressed && inside(b, ...ptr) ? 1 : 0; label(c, q.name, b.x + (b.w - textW(q.name)) / 2 + (on ? 3 : 0), b.y + b.h / 2 - 3.75 + d, q.dim ? 'rgba(255,255,255,.5)' : '#ffffff', 1, 'rgba(24,8,30,.5)'); if (on) arrow(c, b.x + 8, b.y + b.h / 2 - .5 + d, .9, '#fff3cf'); });
        if (side) side(m.i, c); if (back) button(c, off, 'BACK', inside(off, ...ptr), 'dark');
      },
      key(k) { const n = k === 'left' || k === 'right' ? m.i ^ 1 : k === 'up' || k === 'down' ? m.i ^ 2 : m.i; if (n !== m.i && live(n)) { m.i = n; Sound.sfx('ok'); } if (k === 'ok') { Sound.sfx('ok'); end(m.i); } if (k === 'back' && back) end(-1); },
      over: (px, py) => cells.some((q, i) => !q.empty && inside(at(i), px, py)) || (back && inside(off, px, py)), move(px, py) { const i = cells.findIndex((q, n) => !q.empty && inside(at(n), px, py)); if (i >= 0) m.i = i; },
      click(px, py, touch) { if (back && inside(off, px, py)) return end(-1); const i = cells.findIndex((q, n) => !q.empty && inside(at(n), px, py)); if (i < 0) return; const seen = m.i === i; m.i = i; if (!touch || !side || seen) m.key('ok'); },
    };
    modals.push(m);
  });
}
const effectWords = v => { const e = v.fx; if (v.multi) return 'HITS 2 TO 5 TIMES'; if (v.drain) return 'DRAINS HP'; if (v.first) return 'ALWAYS GOES FIRST'; if (v.crit) return 'OFTEN CRITICAL'; if (!e) return v.acc ? '' : 'NEVER MISSES'; const w = e.heal ? 'RESTORES HALF HP' : e.st ? { BRN: 'BURN', PSN: 'POISON', PAR: 'PARALYZE', SLP: 'SLEEP' }[e.st] : e.flinch ? 'FLINCH' : `${e.self ? '' : 'FOE '}${STAT_WORD[e.stat]} ${e.by > 0 ? 'UP' : 'DOWN'}`; return e.odds ? `${e.odds}%: ${w}` : e.st ? `CAUSES ${w}` : w; };
function moveCard(c, x, y, k, m) { const v = MOVES[k]; panel(c, x, y, 128, 52); text(c, v.name, x + 8, y + 7, '#ffffff'); chips(c, [v.el], x + 121, y + 6); text(c, `POWER ${v.pow || '-'}`, x + 8, y + 19, CREAM); text(c, `HIT ${v.acc ? v.acc + '%' : '-'}`, x + 62, y + 19, CREAM); text(c, `PP ${m && movesOf(m).includes(k) ? ppOf(m, k) : v.pp}/${v.pp}`, x + 8, y + 29, CREAM); text(c, effectWords(v), x + 8, y + 39, GOLD); }

const gifts = () => Object.keys(ITEMS).filter(k => ITEMS[k].bond && G.bag[k]);
async function playerAction(opts) {
  while (true) {
    B.msg = `WHAT WILL ${nameOf(B.me.m)} DO?`; B.half = true;
    const a = await quad([{ name: 'FIGHT', col: '#c93440' }, { name: 'BAG', col: '#d08a24' }, { name: 'SPIRITS', col: '#3a9a5c' }, { name: 'RUN', col: '#3b74b8' }], { x: 183, y: 135, w: 65, h: 20, back: false, start: B.cursor }); B.cursor = a; B.half = false;
    if (a === 0) {
      const ids = movesOf(B.me.m); if (!ids.some(k => ppOf(B.me.m, k) > 0)) { await say(`${nameOf(B.me.m)} HAS NO MOVES LEFT!`); return { move: 'flail' }; }
      B.picking = true; const i = await quad([0, 1, 2, 3].map(n => ids[n] ? { name: MOVES[ids[n]].name, col: TYPE_CHIP[MOVES[ids[n]].el], dim: !ppOf(B.me.m, ids[n]) } : { empty: true, col: '#888888' }), { x: 5, y: 135, w: 101, h: 20, start: B.last || 0, side: (n, c) => {
        const k = ids[n], v = MOVES[k], pp = ppOf(B.me.m, k); panel(c, 213, 134, 103, 43); chips(c, [v.el], 310, 140); text(c, `PP ${pp}/${v.pp}`, 220, 141, pp <= v.pp / 4 ? '#c02c2c' : '#ffffff'); text(c, v.pow ? `POWER ${v.pow}` : 'STATUS', 220, 152, CREAM); text(c, v.acc ? `${v.acc}%` : 'SURE HIT', 310 - textW(v.acc ? `${v.acc}%` : 'SURE HIT'), 152, CREAM); const w = effectWords(v); text(c, w || 'NO EXTRA EFFECT', 220, 163, w ? GOLD : '#a89c94');
      } }); B.picking = false; if (i < 0) continue; B.last = i;
      if (!ppOf(B.me.m, ids[i])) { Sound.sfx('no'); await say('THERE IS NO PP LEFT FOR THAT MOVE!'); continue; } return { move: ids[i] };
    }
    if (a === 1) {
      const ids = Object.keys(ITEMS).filter(k => G.bag[k] && !ITEMS[k].stone && !ITEMS[k].hold); if (!ids.length) { await say('YOUR BAG IS EMPTY. THE SPIRIT STORE SELLS LANTERN BALLS AND MEDICINE.'); continue; }
      const i = await choose(ids.map(k => `${ITEMS[k].name} X${G.bag[k]}`), { y: 4, title: 'BAG', side: (n, c) => { panel(c, 4, 4, 36, 36); c.drawImage(icon(ids[n]), 8.5, 8.5, 27, 27); } }); if (i < 0) continue;
      if (ITEMS[ids[i]].bond) { if (opts.name) { await say(opts.boss ? 'NO LANTERN BALL COULD HOLD IT.' : 'THAT SPIRIT ALREADY HAS A FRIEND.'); continue; } return { offer: ids[i] }; }
      const boost = ITEMS[ids[i]].boost; if (boost) { G.bag[ids[i]]--; Sound.sfx('heal'); await change(B.me, boost, 1); if (boost === 'atk') await change(B.me, 'spa', 1); else await change(B.me, 'sdf', 1); return {}; }
      if (await useItem(ids[i])) return {}; continue;
    }
    if (a === 2) { const i = await pickMon(G.party, 'SWAP TO'); if (i < 0) continue; const m = G.party[i]; if (m.hp <= 0 || m === B.me.m) { Sound.sfx('no'); await say(m.hp <= 0 ? `${nameOf(m)} IS TOO TIRED TO BATTLE.` : `${nameOf(m)} IS ALREADY OUT THERE!`); continue; } return { swap: m }; }
    if (opts.name) { await say('YOU CANNOT WALK AWAY FROM THIS ONE!'); continue; }
    return { run: true };
  }
}
// Burns and poison bite at the end of each turn
async function endOfTurn() { if (B.rain && !--B.rain) await note('THE RAIN STOPS.'); for (const f of [B.me, B.foe]) { f.flinch = false; if (f.m.hp > 0 && has(f.m, 'GRASS') && f.m.hp < maxHp(f.m)) { f.m.hp = Math.min(maxHp(f.m), f.m.hp + Math.max(1, Math.floor(maxHp(f.m) / 16))); await note(`${nameOf(f.m)}'S DEEP ROOTS HEAL IT.`, 600); } if (f.m.hp > 0 && (f.m.st === 'BRN' || f.m.st === 'PSN')) { f.m.hp = Math.max(0, f.m.hp - Math.max(1, Math.floor(maxHp(f.m) * (f.m.st === 'PSN' ? (f.tox = (f.tox || 0) + 1) / 16 : 1 / 12)))); f.flash = 260; B.fx = { kind: f.m.st === 'BRN' ? 'ember' : 'powder', t: 0, dur: 460, from: f, on: f, el: f.m.st === 'BRN' ? 'FIRE' : 'DARK' }; Sound.sfx('hitsmall'); await note(`${nameOf(f.m)} IS HURT BY ITS ${f.m.st === 'BRN' ? 'BURN' : 'POISON'}!`); } } }

// Resolves to win, lose, run or caught
async function battle(team, opts = {}) {
  const old = Sound.song; Sound.play(opts.boss ? 'boss' : opts.name ? 'rival' : 'battle'); Sound.sfx('meet'); await tween(900, k => { wipe = k; });
  const first = G.party.find(m => m.hp > 0); B = { foe: fighter(team[0]), me: fighter(first), used: new Set([first]), msg: '', cursor: 0, clock: 0, opts, team, arena: opts.boss ? 'boss' : map().indoor ? 'lab' : map().road ? 'grass' : map().dark ? 'boss' : 'town', fx: null, shake: 0, heroOut: 0, foeOut: 0 };
  G.seen[team[0].sp] = 1; if (!opts.name || opts.boss) { B.foe.here = true; B.foe.t = 9e3; } tween(420, k => { wipe = 1 - k; });
  const end = async r => { if (r === 'win' || r === 'caught') { await evolutions(); } G.party.forEach(m => { if (m.st === 'SLP') m.st = null; }); await tween(260, k => { shade = k; }); B = null; Sound.play(old); await tween(260, k => { shade = 1 - k; }); return r; };
  await sleep(950); await say(opts.boss ? 'RAGNIAN ROARS! THE WHOLE SEA SHAKES!' : opts.name ? `${opts.name} WANTS TO BATTLE!` : `A WILD ${nameOf(team[0])} APPEARED!${team[0].sh ? ' ITS COLORS ARE DIFFERENT!' : ''}`);
  if (opts.name && !opts.boss) { tween(380, k => { B.foeOut = k; }); await appear(B.foe, `${opts.name} SENT OUT ${nameOf(team[0])}!`); } tween(420, k => { if (B) B.heroOut = k; }); await appear(B.me, `GO, ${nameOf(first)}!`); await enters(B.foe); await enters(B.me);
  while (true) {
    const act = await playerAction(opts);
    if (act.run) { if (Math.random() < .6 + (speedOf(B.me) - speedOf(B.foe)) * .03) { Sound.sfx('run'); await say('YOU GOT AWAY SAFELY!'); return end('run'); } await say('NO WAY OUT!'); }
    if (act.swap) { B.msg = `COME BACK, ${nameOf(B.me.m)}!`; await tween(300, k => { B.me.sink = k; }); await sleep(250); await sendOut(act.swap); }
    if (act.offer) {
      G.bag[act.offer]--; const f = B.foe.m, [lo, hi] = ITEMS[act.offer].bond, chance = SPECIES[f.sp].rate * (lo + (hi - lo) * (1 - f.hp / maxHp(f))) * (f.st ? 1.3 : 1);
      B.msg = `YOU THREW A ${ITEMS[act.offer].name}!`; B.gift = 0; B.giftItem = act.offer; Sound.sfx('toss'); await sleep(620); B.foe.out = false; B.foe.here = false; Sound.sfx('pop'); await sleep(350); let shakes = 0; for (; shakes < 3; shakes++) { Sound.sfx('knock'); await sleep(520); if (Math.random() >= Math.cbrt(chance)) break; } B.gift = null;
      if (shakes === 3) { Sound.play('win'); Sound.sfx('up'); await say(`YOU CAUGHT ${nameOf(f)}!`); if (!receive(f)) await say('YOUR PARTY IS FULL, SO IT WENT TO THE STORAGE BOX AT THE CLINIC.'); await awardXp({ lv: f.lv / 2 }, false); return end('caught'); }
      B.foe.here = true; B.foe.t = 0; Sound.sfx('burst'); await say(shakes === 2 ? 'SO CLOSE! IT BROKE FREE.' : 'IT BROKE FREE! TIRE IT OUT FIRST.');
    }
    const plan = foeMove(B.foe, B.me), mine = () => useMove(B.me, B.foe, act.move), theirs = () => useMove(B.foe, B.me, plan);
    if (act.move) {
      const a = MOVES[act.move].first ? 1 : 0, b = MOVES[plan].first ? 1 : 0, first = a !== b ? a > b : speedOf(B.me) >= speedOf(B.foe);
      await (first ? mine : theirs)(); if (B.me.m.hp > 0 && B.foe.m.hp > 0) await (first ? theirs : mine)();
    } else await theirs();
    if (B.me.m.hp > 0 && B.foe.m.hp > 0) await endOfTurn();
    if (B.foe.m.hp <= 0) {
      const f = B.foe.m, next = team.find(m => m.hp > 0); await worn(B.foe); if (!next) Sound.play('win'); if (B.me.m.hp > 0 || G.party.some(m => m.hp > 0)) await awardXp(f, opts.name);
      if (!next) { if (opts.name && !opts.boss) { await tween(300, k => { B.foeOut = 1 - k; }); await say(`YOU BEAT ${opts.name}!`); } else if (!opts.name) { const y = (4 + f.lv * 2) * (G.party.some(q => q.hold === 'coin') ? 2 : 1); G.money += y; await say(`IT LEFT BEHIND ${y} YUAN.`); } return end('win'); }
      B.foe = fighter(next); G.seen[next.sp] = 1; await appear(B.foe, `${opts.name} SENT OUT ${nameOf(next)}!`); if (B.me.m.hp > 0) await enters(B.foe);
    }
    if (B.me.m.hp <= 0) {
      await worn(B.me); if (!G.party.some(m => m.hp > 0)) { await say('NOBODY HAS THE STRENGTH TO GO ON...'); return end('lose'); }
      let m; do { m = G.party[await pickMon(G.party, 'WHO IS NEXT?', { cancel: false, start: G.party.findIndex(q => q.hp > 0) })]; } while (m.hp <= 0); await sendOut(m);
    }
  }
}
