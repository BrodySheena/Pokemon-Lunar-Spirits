// What each type hits hard, and what it struggles against.
const STRONG = { FIRE: ['GRASS', 'BUG', 'STEEL'], WATER: ['FIRE', 'GROUND'], GRASS: ['WATER', 'GROUND'], ELECTRIC: ['WATER', 'FLYING'], GROUND: ['FIRE', 'STEEL', 'ELECTRIC'], FLYING: ['GRASS', 'BUG'], BUG: ['GRASS', 'DARK'], STEEL: ['FAIRY'], FAIRY: ['DARK'], DARK: [], NORMAL: [] };
const WEAK = { FIRE: ['FIRE', 'WATER'], WATER: ['WATER', 'GRASS'], GRASS: ['FIRE', 'GRASS', 'FLYING', 'BUG', 'STEEL'], ELECTRIC: ['GRASS', 'ELECTRIC', 'GROUND'], GROUND: ['GRASS', 'BUG', 'FLYING'], FLYING: ['STEEL', 'ELECTRIC'], BUG: ['FIRE', 'FLYING', 'STEEL', 'FAIRY'], STEEL: ['FIRE', 'WATER', 'ELECTRIC', 'STEEL'], FAIRY: ['FIRE', 'STEEL'], DARK: ['DARK', 'FAIRY'], NORMAL: ['STEEL'] };
const ELEMENT_COLOR = { FIRE: '#ff6b3d', WATER: '#4fb4ff', GRASS: '#6fd36a', NORMAL: '#d5c3a5', DARK: '#b79fd8', FLYING: '#a9c8f2', STEEL: '#c3cbe0', BUG: '#c3d84f', FAIRY: '#f5a6d0', GROUND: '#e0ac5c', ELECTRIC: '#ffd83d' };

// pow: power   acc: hit chance (0 never misses)   pp: uses before a rest   fx: what else it does (odds in %)
// anim, snd: how it looks and sounds   lunge: the user rushes in   first: goes before normal moves   crit: lands critical hits often
const move = (name, el, pow, acc, pp, anim, snd, more = {}) => ({ name, el, pow, acc, pp, anim, snd, ...more });
const foe = (stat, by, odds) => ({ fx: { stat, by, odds } }), own = (stat, by) => ({ fx: { stat, by, self: true } }), may = (st, odds) => ({ fx: { st, odds } }), L = { lunge: true };
const MOVES = {
  flail:    move('FLAIL ABOUT', 'NORMAL', 35, 0, 1, 'hit', 'swing', L),
  claw:     move('QUICK CLAW', 'NORMAL', 40, 100, 35, 'slash', 'slash', L),
  nip:      move('NIP', 'NORMAL', 40, 100, 35, 'bite', 'slash', L),
  flick:    move('TAIL FLICK', 'NORMAL', 40, 100, 35, 'hit', 'swing', L),
  dash:     move('FLASH DASH', 'NORMAL', 40, 100, 30, 'hit', 'swing', { ...L, first: true, dur: 420 }),
  skull:    move('SKULL KNOCK', 'NORMAL', 70, 95, 15, 'hit', 'swing', { ...L, fx: { flinch: true, odds: 20 } }),
  wild:     move('WILD SLASH', 'NORMAL', 70, 100, 20, 'slash', 'slash', { ...L, crit: true }),
  growl:    move('LOW GROWL', 'NORMAL', 0, 100, 40, 'roar', 'roar', foe('atk', -1)),
  stare:    move('HARD STARE', 'NORMAL', 0, 100, 30, 'eyes', 'eerie', foe('def', -1)),
  wobble:   move('HAPPY WOBBLE', 'NORMAL', 0, 100, 30, 'roar', 'chirp', foe('def', -1)),
  focus:    move('STEADY BREATH', 'NORMAL', 0, 0, 20, 'veil', 'heal', own('atk', 1)),
  nap:      move('SUN NAP', 'NORMAL', 0, 0, 10, 'heal', 'heal', { fx: { heal: .5, self: true } }),
  spark:    move('SPARK SPIT', 'FIRE', 40, 100, 25, 'ember', 'fire', may('BRN', 10)),
  smoke:    move('SMOKE VEIL', 'NORMAL', 0, 100, 20, 'smoke', 'wind', foe('acc', -1)),
  pinwheel: move('PINWHEEL FIRE', 'FIRE', 60, 95, 20, 'wheel', 'fire', may('BRN', 10)),
  fountain: move('DRAGON FOUNTAIN', 'FIRE', 90, 100, 15, 'stream', 'fire', { ...may('BRN', 10), dur: 1050 }),
  finale:   move('GRAND FINALE', 'FIRE', 120, 85, 5, 'wheel', 'fire', { ...may('BRN', 30), dur: 1150 }),
  splash:   move('SPLASH SHOT', 'WATER', 40, 100, 25, 'shots', 'water'),
  veil:     move('RAIN VEIL', 'WATER', 0, 0, 30, 'veil', 'water', own('def', 1)),
  bubble:   move('BUBBLE BURST', 'WATER', 60, 100, 20, 'shots', 'water', foe('spd', -1, 30)),
  harbor:   move('HARBOR WAVE', 'WATER', 90, 100, 15, 'wave', 'water', { dur: 1000 }),
  typhoon:  move('TYPHOON', 'WATER', 120, 80, 5, 'stream', 'water', { dur: 1200 }),
  leaf:     move('LEAF DART', 'GRASS', 45, 100, 25, 'leaf', 'wind'),
  sap:      move('SAP DRAIN', 'GRASS', 40, 100, 20, 'vine', 'heal', { drain: .5 }),
  pollen:   move('DROWSY POLLEN', 'GRASS', 0, 75, 15, 'powder', 'eerie', may('SLP')),
  bamboo:   move('BAMBOO LASH', 'GRASS', 75, 100, 15, 'vine', 'slash', { crit: true }),
  banyan:   move('BANYAN CRUSH', 'GRASS', 110, 85, 5, 'rocks', 'rumble', { dur: 1100 }),
  static:   move('STATIC SKIP', 'ELECTRIC', 40, 100, 30, 'bolt', 'zap', may('PAR', 10)),
  tingle:   move('TINGLE WEB', 'ELECTRIC', 0, 90, 20, 'silk', 'zap', may('PAR')),
  neonbolt: move('NEON BOLT', 'ELECTRIC', 80, 100, 15, 'bolt', 'zap', may('PAR', 10)),
  neon:     move('NEON SURGE', 'ELECTRIC', 110, 80, 5, 'stream', 'zap', { ...may('PAR', 20), dur: 1100 }),
  mud:      move('MUD TOSS', 'GROUND', 35, 100, 15, 'shots', 'rumble', foe('acc', -1, 50)),
  dig:      move('DIG IN', 'GROUND', 0, 0, 20, 'veil', 'rumble', own('def', 1)),
  crack:    move('ROCK CRACK', 'GROUND', 75, 95, 10, 'rocks', 'rumble'),
  chisel:   move('CHISEL CRUNCH', 'GROUND', 110, 85, 5, 'rocks', 'rumble', { dur: 1100 }),
  iron:     move('IRON TAP', 'STEEL', 55, 100, 25, 'hit', 'clang', L),
  crane:    move('CRANE DROP', 'STEEL', 110, 85, 5, 'rocks', 'clang', { dur: 1100 }),
  shade:    move('SHADE BITE', 'DARK', 60, 100, 20, 'bite', 'eerie', { ...L, fx: { flinch: true, odds: 20 } }),
  eerie:    move('EERIE EYES', 'DARK', 0, 90, 15, 'eyes', 'eerie', foe('def', -2)),
  pounce:   move('MOONMASK POUNCE', 'DARK', 95, 100, 10, 'shadow', 'eerie', { ...L, dur: 1050 }),
  gust:     move('GUST CUT', 'FLYING', 40, 100, 35, 'wind', 'wind'),
  slash:    move('FEATHER BLADE', 'FLYING', 65, 0, 20, 'wind', 'slash', { crit: true }),
  dive:     move('SKYLINE DIVE', 'FLYING', 120, 85, 5, 'wind', 'wind', { ...L, dur: 1050 }),
  snare:    move('SILK SNARE', 'BUG', 0, 95, 30, 'silk', 'wind', foe('spd', -2)),
  snap:     move('SILK SNAP', 'BUG', 45, 100, 25, 'silk', 'slash'),
  needle:   move('NEEDLE RUSH', 'BUG', 22, 95, 20, 'shots', 'slash', { multi: true, dur: 520 }),
  swarm:    move('LANTERN SWARM', 'BUG', 90, 100, 10, 'leaf', 'eerie', { dur: 1000 }),
  glint:    move('MOON GLINT', 'FAIRY', 65, 100, 20, 'bolt', 'chirp'),
  decree:   move('SILK DECREE', 'FAIRY', 120, 90, 5, 'silk', 'chirp', { dur: 1100 }),
  wickfire: move('WICKFIRE', 'FIRE', 120, 90, 5, 'ember', 'fire', { ...may('BRN', 30), dur: 1150 }),
  relay:    move('TIDAL RELAY', 'ELECTRIC', 120, 90, 5, 'bolt', 'zap', { ...may('PAR', 30), dur: 1150 }),
  crown:    move('CROWN FLARE', 'FIRE', 130, 90, 5, 'stream', 'fire', { ...may('BRN', 30), dur: 1250 }),
  whisker:  move('WHISKER TIDE', 'WATER', 130, 90, 5, 'wave', 'water', { ...foe('spd', -1, 50), dur: 1200 }),
  grove:    move('GROVE BREAKER', 'GRASS', 130, 90, 5, 'vine', 'rumble', { dur: 1200 }),
  oldroar:  move('NEW YEAR ROAR', 'NORMAL', 0, 100, 20, 'roar', 'growl', { ...foe('atk', -1), dur: 1000 }),
  stomp:    move('TREMOR STOMP', 'GROUND', 70, 95, 15, 'rocks', 'rumble'),
  redflame: move('STOLEN FLAME', 'FIRE', 75, 100, 15, 'stream', 'fire', { ...may('BRN', 10), dur: 1000 }),
  midnight: move('LAST MIDNIGHT', 'DARK', 95, 90, 5, 'shadow', 'growl', { dur: 1150 }),
};

// Moves for each evolution line as [level, move]: a plain hit and a trick first, then its own element, then the big ones.
// A spirit knows four at a time. A final form learns its signature move when it evolves.
const LEARN = {
  flicklet: [[1, 'claw'], [1, 'growl'], [5, 'spark'], [9, 'smoke'], [13, 'pinwheel'], [19, 'wild'], [25, 'fountain'], [36, 'finale']],
  axolink: [[1, 'flick'], [1, 'wobble'], [5, 'splash'], [9, 'veil'], [13, 'bubble'], [19, 'skull'], [25, 'harbor'], [36, 'typhoon']],
  budbao: [[1, 'nip'], [1, 'stare'], [5, 'leaf'], [9, 'sap'], [13, 'pollen'], [19, 'bamboo'], [25, 'nap'], [36, 'banyan']],
  masquit: [[1, 'claw'], [1, 'stare'], [4, 'dash'], [8, 'shade'], [12, 'eerie'], [16, 'wild'], [22, 'pounce']],
  chirpeak: [[1, 'nip'], [1, 'growl'], [4, 'gust'], [8, 'dash'], [12, 'slash'], [17, 'focus'], [22, 'iron'], [28, 'dive']],
  mulbit: [[1, 'nip'], [1, 'snare'], [4, 'snap'], [9, 'needle'], [13, 'glint'], [18, 'nap'], [23, 'swarm']],
  candelarva: [[1, 'nip'], [1, 'snare'], [4, 'snap'], [8, 'spark'], [13, 'pinwheel'], [19, 'swarm'], [25, 'fountain']],
  gnawbu: [[1, 'nip'], [1, 'growl'], [4, 'mud'], [8, 'dig'], [12, 'crack'], [17, 'skull'], [23, 'iron'], [28, 'chisel']],
  skipwatt: [[1, 'flick'], [1, 'wobble'], [5, 'static'], [9, 'splash'], [12, 'tingle'], [16, 'neonbolt'], [22, 'harbor'], [30, 'neon']],
};
const SIGNATURE = { pyromane: 'crown', tidewhisker: 'whisker', pandagrove: 'grove', skyspire: 'crane', sericrown: 'decree', longlume: 'wickfire', mangrohm: 'relay' };
// s: [hp, attack, defense, speed]   rate: how easy it is to catch, next to a common one
const SPECIES = {};
DEX.forEach((d, i) => {
  const [hp, atk, def, spa, spd, spe] = d.st, next = DEX[d.line[d.line.indexOf(i) + 1]], moves = LEARN[DEX[d.line[0]].id].map(m => m.slice());
  SPECIES[d.id] = { name: d.name, types: d.t, s: [hp, Math.max(atk, spa), Math.round((def + spd) / 2), spe], rate: { Common: 1, Uncommon: .65, Rare: .35 }[d.rar], evo: next && [next.id, +next.evo.match(/Lv (\d+)/)[1]], moves, info: d.info };
});
SPECIES.nian = { name: 'NIAN', types: ['FIRE', 'DARK'], s: [120, 86, 78, 62], rate: 0, moves: [[1, 'oldroar'], [1, 'stomp'], [1, 'redflame'], [1, 'midnight']], info: 'THE BEAST OF THE OLD YEAR. IT ONLY EVER WANTED AN INVITATION.' };

// bond: chance to catch a common spirit at full HP, and when it is almost worn out   heal: HP restored   revive: share of HP a fainted spirit wakes with
const ITEMS = {
  envelope: { name: 'LANTERN BALL', price: 20, info: 'THROW IT AT A WILD SPIRIT TO CATCH IT.', bond: [.25, .6] },
  gold:     { name: 'GOLD LANTERN', price: 60, info: 'A BRIGHTER BALL. IT CATCHES SPIRITS MORE OFTEN.', bond: [.4, .85] },
  jade:     { name: 'JADE LANTERN', price: 140, info: 'THE BEST BALL IN THE STORE. VERY HARD TO ESCAPE.', bond: [.6, .95] },
  tea:      { name: 'HERBAL TEA', price: 25, info: 'RESTORES 30 HP.', heal: 30 },
  tonic:    { name: 'BLUE TONIC', price: 55, info: 'RESTORES 80 HP.', heal: 80 },
  balm:     { name: 'LOTUS BALM', price: 110, info: 'FULL HP FOR ONE SPIRIT, AND CURES BURNS, POISON AND SO ON.', heal: 9999, cure: true },
  candy:    { name: 'GINGER CANDY', price: 60, info: 'WAKES A FAINTED SPIRIT AT HALF HP.', revive: .5 },
  ginseng:  { name: 'GINSENG ROOT', price: 130, info: 'WAKES A FAINTED SPIRIT AT FULL HP.', revive: 1 },
};

const rnd = n => Math.floor(Math.random() * n);
const maxHp = m => 12 + Math.floor(SPECIES[m.sp].s[0] * m.lv / 30);
const stat = (m, i) => 4 + SPECIES[m.sp].s[i] * m.lv / 30;
const xpNeed = lv => 8 + lv * lv;
// The moves a spirit knows now: the newest four for its level, unless it has been taught otherwise
function movesOf(m) { if (!m.mv) { const all = SPECIES[m.sp].moves.filter(x => x[0] <= m.lv).map(x => x[1]); if (SIGNATURE[m.sp]) all.push(SIGNATURE[m.sp]); m.mv = all.slice(-4); if (!m.mv.some(k => MOVES[k].pow)) m.mv[0] = all.filter(k => MOVES[k].pow).pop(); } return m.mv; }
const ppOf = (m, k) => (m.pp && m.pp[k] !== undefined ? m.pp[k] : MOVES[k].pp);
const nameOf = m => SPECIES[m.sp].name;
function makeMon(sp, lv) { const m = { sp, lv, xp: 0, hp: 0 }; m.hp = maxHp(m); return m; }
const typeOf = m => SPECIES[m.sp].types.join('/');
function matchup(el, types) { return types.reduce((x, k) => x * (STRONG[el].includes(k) ? 2 : WEAK[el].includes(k) ? .5 : 1), 1); }

let G = null; // the save game
function newGame() {
  return { map: 'home', x: 7, y: 5, dir: 'down', party: [], yard: [], bag: Object.fromEntries(Object.keys(ITEMS).map(k => [k, 0])), money: 100, flags: {}, seen: {}, owned: {} };
}
