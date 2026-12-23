let B = null; // current battle, drawn by drawBattle
const fighter = m => ({ m, qi: 4, atk: 1, def: 1, shown: m.hp, dx: 0, flash: 0, scale: 1 });

function damage(a, d, mv) {
  const same = SPECIES[a.m.sp].types.includes(mv.el) ? 1.2 : 1, x = matchup(mv.el, SPECIES[d.m.sp].types);
  const n = mv.pow * (stat(a.m, 1) * a.atk) / (stat(d.m, 2) * d.def) * (.07 + .008 * a.m.lv) * same * x * (.88 + Math.random() * .24);
  return { n: Math.max(1, Math.round(n)), x };
}
async function useMove(a, d, id) {
  const mv = MOVES[id]; a.qi -= mv.cost; B.msg = `${nameOf(a.m)} USED ${mv.name}!`; await sleep(550);
  if (mv.fx) {
    if (mv.fx === 'heal') { a.m.hp = Math.min(maxHp(a.m), a.m.hp + Math.ceil(maxHp(a.m) * .4)); B.msg = `${nameOf(a.m)} RECOVERED HP.`; }
    else { a[mv.fx] = Math.min(2, a[mv.fx] + .35); B.msg = `${nameOf(a.m)}'S ${mv.fx === 'atk' ? 'ATTACK' : 'DEFENSE'} ROSE!`; }
    Sound.sfx('heal'); return sleep(800);
  }
  const side = a === B.me ? 1 : -1;
  a.dx = 14 * side; await sleep(110); a.dx = 0;
  const hit = damage(a, d, mv); d.m.hp = Math.max(0, d.m.hp - hit.n); d.flash = 350; B.burst = { el: mv.el, t: 0, me: d === B.me }; Sound.sfx('hit');
  await sleep(500);
  if (hit.x !== 1) { B.msg = hit.x > 1 ? 'A STRONG MATCHUP!' : 'IT BARELY LEFT A MARK.'; await sleep(750); }
}
function foeMove(f, d) {
  const ok = movesOf(f.m).filter(k => MOVES[k].cost <= f.qi);
  const score = k => { const v = MOVES[k]; return v.pow ? v.pow * matchup(v.el, SPECIES[d.m.sp].types) : v.fx === 'heal' ? (f.m.hp < maxHp(f.m) * .4 ? 90 : 0) : f[v.fx] < 1.3 ? 35 : 0; };
  return ok.sort((a, b) => score(b) * (.6 + Math.random() * .8) - score(a) * (.6 + Math.random() * .8))[0];
}
async function sendOut(m) { B.me = fighter(m); B.used.add(m); B.msg = `GO, ${nameOf(m)}!`; Sound.sfx('ok'); await sleep(700); }

async function awardXp(foe, trainer) {
  for (const m of G.party) {
    if (m.hp <= 0) continue;
    const n = Math.ceil(foe.lv * 6 * (trainer ? 1.4 : 1) * (B.used.has(m) ? 1 : .5));
    m.xp += n; if (B.used.has(m)) await say(`${nameOf(m)} GAINED ${n} XP.`);
    while (m.xp >= xpNeed(m.lv) && m.lv < 50) {
      m.xp -= xpNeed(m.lv); const hp = maxHp(m); m.lv++; m.hp += maxHp(m) - hp; Sound.sfx('up');
      await say(`${nameOf(m)} GREW TO LEVEL ${m.lv}!`);
      for (const [lv, k] of SPECIES[m.sp].moves) if (lv === m.lv) await say(`${nameOf(m)} LEARNED ${MOVES[k].name}!`);
    }
  }
}
async function evolutions() {
  for (const m of G.party) {
    const e = SPECIES[m.sp].evo; if (!e || m.lv < e[1] || m.hp <= 0) continue;
    const old = nameOf(m), scene = { t: 0, from: m.sp, to: e[0], draw(c, dt) {
      this.t += dt; drawSkyline(c, 138, performance.now());
      const on = this.t > 2200 || (this.t > 600 && Math.floor(this.t / Math.max(60, 300 - this.t / 9)) % 2);
      drawMon(c, on ? this.to : this.from, 'r', 160, 126); panel(c, 4, 138, 312, 38);
    }, key() {} };
    modals.push(scene); await say(`${old} IS GLOWING LIKE A LANTERN...`); if (scene.t < 2300) await sleep(2300 - scene.t);
    const hp = maxHp(m); m.sp = e[0]; m.hp += maxHp(m) - hp; G.seen[m.sp] = G.owned[m.sp] = 1; Sound.sfx('up');
    await say(`${old} BECAME ${nameOf(m)}!`); closeModal(scene);
  }
}
// Uses an item from the bag on a party member. Returns true if something was used.
async function useItem(k) {
  const it = ITEMS[k], i = await pickMon(G.party, it.name); if (i < 0) return false;
  const m = G.party[i], full = maxHp(m);
  if (it.revive ? m.hp > 0 : (m.hp <= 0 || m.hp >= full)) { Sound.sfx('no'); await say('THAT WOULD NOT HELP RIGHT NOW.'); return false; }
  G.bag[k]--; m.hp = it.revive ? Math.ceil(full * it.revive) : Math.min(full, m.hp + it.heal); Sound.sfx('heal');
  await say(`${nameOf(m)} FEELS BETTER.`); return true;
}

const gifts = () => Object.keys(ITEMS).filter(k => ITEMS[k].bond && G.bag[k]);
async function playerAction(opts) {
  while (true) {
    const a = await choose(['FIGHT', 'ENVELOPE ' + gifts().reduce((n, k) => n + G.bag[k], 0), 'ITEM', 'SWAP', 'RUN'], { x: 236, y: 114, w: 80, cancel: false, start: B.cursor });
    B.cursor = a;
    if (a === 0) {
      const ids = movesOf(B.me.m);
      const i = await choose(ids.map(k => MOVES[k].name), { x: 4, y: 122, w: 100, side: (n, c) => {
        const v = MOVES[ids[n]], x = matchup(v.el, SPECIES[B.foe.m.sp].types); panel(c, 104, 138, 130, 38);
        text(c, v.el, 112, 145, TYPE_CHIP[v.el]); text(c, v.pow ? 'POWER ' + v.pow : { atk: 'ATTACK UP', def: 'DEFENSE UP', heal: 'HEAL 40%' }[v.fx], 150, 145, CREAM);
        text(c, `QI COST ${v.cost}`, 112, 155, v.cost > B.me.qi ? '#c02c2c' : CREAM);
        if (v.pow && x !== 1) text(c, x > 1 ? 'STRONG HERE' : 'WEAK HERE', 112, 165, x > 1 ? '#2f8a3c' : '#c0483a');
      } });
      if (i < 0) continue;
      if (MOVES[ids[i]].cost > B.me.qi) { Sound.sfx('no'); await say('NOT ENOUGH QI. IT COMES BACK 2 PER TURN.'); continue; }
      return { move: ids[i] };
    }
    if (a === 1) {
      if (opts.name) { await say(opts.boss ? 'IT IS FAR TOO ANGRY FOR GIFTS.' : 'THAT SPIRIT ALREADY HAS A FRIEND.'); continue; }
      const ids = gifts(); if (!ids.length) { await say('YOU ARE OUT OF ENVELOPES. THE SPIRIT STORE SELLS THEM.'); continue; }
      const i = ids.length > 1 ? await choose(ids.map(k => `${ITEMS[k].name} X${G.bag[k]}`)) : 0; if (i < 0) continue;
      return { offer: ids[i] };
    }
    if (a === 2) {
      const ids = Object.keys(ITEMS).filter(k => !ITEMS[k].bond && G.bag[k]); if (!ids.length) { await say('NO MEDICINE LEFT. THE SPIRIT STORE SELLS IT.'); continue; }
      const i = await choose(ids.map(k => `${ITEMS[k].name} X${G.bag[k]}`)); if (i < 0) continue;
      if (await useItem(ids[i])) return {}; continue;
    }
    if (a === 3) {
      const i = await pickMon(G.party, 'SWAP TO'); if (i < 0) continue; const m = G.party[i];
      if (m.hp <= 0 || m === B.me.m) { Sound.sfx('no'); continue; } return { swap: m };
    }
    if (opts.name) { await say('YOU CANNOT WALK AWAY FROM THIS ONE!'); continue; }
    return { run: true };
  }
}
// Resolves to win, lose, run or caught
async function battle(team, opts = {}) {
  const song = Sound.song; Sound.play('battle'); Sound.sfx('meet');
  B = { foe: fighter(team[0]), me: fighter(G.party.find(m => m.hp > 0)), used: new Set(), msg: '', cursor: 0, intro: 500, opts, team };
  B.used.add(B.me.m); G.seen[team[0].sp] = 1;
  const end = async r => { if (r === 'win' || r === 'caught') await evolutions(); B = null; Sound.play(song); return r; };
  await say(opts.boss ? 'NIAN ROARS! THE WHOLE WATERFRONT SHAKES!' : opts.name ? `${opts.name} SENT OUT ${nameOf(team[0])}!` : `A WILD SPIRIT! IT IS ${nameOf(team[0])}!`);
  while (true) {
    B.msg = `WHAT WILL ${nameOf(B.me.m)} DO?`;
    const act = await playerAction(opts);
    if (act.run) {
      if (Math.random() < .55 + (stat(B.me.m, 3) - stat(B.foe.m, 3)) * .03) { await say('YOU SLIPPED AWAY.'); return end('run'); }
      await say('NO WAY OUT!');
    }
    if (act.swap) await sendOut(act.swap);
    if (act.offer) {
      G.bag[act.offer]--; const f = B.foe.m, chance = SPECIES[f.sp].rate * (1.35 - f.hp / maxHp(f)) * ITEMS[act.offer].bond;
      B.msg = `YOU OFFER ${nameOf(f)} A ${ITEMS[act.offer].name}...`; B.gift = 0; B.giftItem = act.offer; await sleep(1500); B.gift = null;
      if (Math.random() < chance) {
        Sound.sfx('up'); await say(`${nameOf(f)} ACCEPTED! IT WANTS TO COME ALONG.`);
        if (!receive(f)) await say('YOUR PARTY IS FULL, SO IT WENT TO GRANDMA\'S COURTYARD.');
        await awardXp({ lv: f.lv / 2 }, false); return end('caught');
      }
      await say(chance > .4 ? 'SO CLOSE! IT ALMOST TOOK IT.' : 'IT SNIFFS THE ENVELOPE AND TURNS AWAY. TIRE IT OUT FIRST.');
    }
    const foeAct = foeMove(B.foe, B.me);
    const mine = () => useMove(B.me, B.foe, act.move), theirs = () => useMove(B.foe, B.me, foeAct);
    if (act.move) {
      const first = stat(B.me.m, 3) >= stat(B.foe.m, 3);
      await (first ? mine : theirs)(); if (B.me.m.hp > 0 && B.foe.m.hp > 0) await (first ? theirs : mine)();
    } else await theirs();

    if (B.foe.m.hp <= 0) {
      const f = B.foe.m; await say(`${nameOf(f)} IS WORN OUT!`); B.foe.scale = 0; await awardXp(f, opts.name);
      const next = team.find(m => m.hp > 0);
      if (!next) { if (!opts.name) { const y = 4 + f.lv * 2; G.money += y; await say(`IT LEFT BEHIND ${y} YUAN.`); } return end('win'); }
      B.foe = fighter(next); G.seen[next.sp] = 1; await say(`${opts.name} SENT OUT ${nameOf(next)}!`);
    }
    if (B.me.m.hp <= 0) {
      await say(`${nameOf(B.me.m)} IS WORN OUT!`); B.me.scale = 0;
      if (!G.party.some(m => m.hp > 0)) { await say('NOBODY HAS THE STRENGTH TO GO ON...'); return end('lose'); }
      let m; do { m = G.party[await pickMon(G.party, 'WHO IS NEXT?', { cancel: false })]; } while (m.hp <= 0); await sendOut(m);
    }
    for (const f of [B.me, B.foe]) f.qi = Math.min(10, f.qi + 2);
  }
}

function drawBattle(c, dt, t) {
  drawSkyline(c, 100, t); c.fillStyle = '#3a2450'; c.fillRect(0, 100, 320, 80);
  for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#452c5e' : '#503468'; c.fillRect(0, 102 + i * 7, 320, 6); }
  for (let i = 0; i < 9; i++) { const x = i * 40, y = 6 + Math.round(Math.sin(i * 1.9) * 2 + Math.sin(t / 700 + i)); c.fillStyle = '#ff5a48'; c.fillRect(x - 3, y - 4, 7, 7); c.fillStyle = GOLD; c.fillRect(x - 2, y - 5, 5, 1); c.fillRect(x - 2, y + 3, 5, 1); }
  B.intro = Math.max(0, B.intro - dt); const slide = B.intro * .4;
  const one = (f, me) => {
    f.shown += (f.m.hp - f.shown) * Math.min(1, dt * .008); f.flash = Math.max(0, f.flash - dt);
    const s = Math.max(40, monSize(f.m.sp)[0]), x = (me ? 82 - slide : 238 + slide) + f.dx, y = 126 + Math.round(Math.sin(t / 400 + (me ? 0 : 2)) * 1.5);
    c.fillStyle = 'rgba(10,5,25,.4)'; c.fillRect(x - s * .4, 123, s * .8, 4);
    if (f.scale && !(f.flash && Math.floor(f.flash / 60) % 2)) drawMon(c, f.m.sp, me ? 'r' : 'l', x, y);
    const hx = me ? 6 : 200, h = maxHp(f.m); panel(c, hx, 13, 114, 34);
    text(c, nameOf(f.m), hx + 6, 19, '#ffffff'); text(c, 'LV' + f.m.lv, hx + 108 - textW('LV' + f.m.lv), 19, GOLD); bar(c, hx + 6, 27, 66, f.shown / h, hpColor(f.shown / h)); text(c, `${Math.round(f.shown)}/${h}`, hx + 75, 26, CREAM);
    for (let i = 0; i < 10; i++) { c.fillStyle = i < f.qi ? '#2aa7b0' : '#d6cdbd'; c.fillRect(hx + 17 + i * 2.6, 37, 1.9, 3.5); } text(c, 'QI', hx + 6, 36, '#1f7f88');
    chips(c, SPECIES[f.m.sp].types, hx + 109, 34.5);
  };
  one(B.foe, false); one(B.me, true);
  if (B.burst) {
    const b = B.burst; b.t += dt; const x = b.me ? 82 : 236; c.fillStyle = ELEMENT_COLOR[b.el];
    for (let i = 0; i < 16; i++) { const r = b.t * .09 * (i % 3 + 1) / 2, a = i * .393; c.fillRect(Math.round(x + Math.cos(a) * r), Math.round(92 + Math.sin(a) * r), 3, 3); }
    if (b.t > 400) B.burst = null;
  }
  if (B.gift != null) {
    B.gift += dt; const p = Math.min(1, B.gift / 600), x = 90 + 110 * p, y = 90 - Math.sin(p * 3.14) * 40 + (p === 1 ? Math.sin(B.gift / 90) * 2 : 0);
    c.drawImage(icon(B.giftItem || 'envelope'), x - 9, y - 9, 18, 18);
  }
  dialog(c, wrap(B.msg, 210 / BIG), '');
}
