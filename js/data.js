// What each type hits hard, and what it struggles against.
const STRONG = { FIRE: ['GRASS', 'BUG', 'STEEL'], WATER: ['FIRE', 'GROUND'], GRASS: ['WATER', 'GROUND'], ELECTRIC: ['WATER', 'FLYING'], GROUND: ['FIRE', 'STEEL', 'ELECTRIC'], FLYING: ['GRASS', 'BUG'], BUG: ['GRASS', 'DARK'], STEEL: ['FAIRY'], FAIRY: ['DARK'], DARK: [], NORMAL: [] };
const WEAK = { FIRE: ['FIRE', 'WATER'], WATER: ['WATER', 'GRASS'], GRASS: ['FIRE', 'GRASS', 'FLYING', 'BUG', 'STEEL'], ELECTRIC: ['GRASS', 'ELECTRIC', 'GROUND'], GROUND: ['GRASS', 'BUG', 'FLYING'], FLYING: ['STEEL', 'ELECTRIC'], BUG: ['FIRE', 'FLYING', 'STEEL', 'FAIRY'], STEEL: ['FIRE', 'WATER', 'ELECTRIC', 'STEEL'], FAIRY: ['FIRE', 'STEEL'], DARK: ['DARK', 'FAIRY'], NORMAL: ['STEEL'] };
const ELEMENT_COLOR = { FIRE: '#ff6b3d', WATER: '#4fb4ff', GRASS: '#6fd36a', NORMAL: '#d5c3a5', DARK: '#b79fd8', FLYING: '#a9c8f2', STEEL: '#c3cbe0', BUG: '#c3d84f', FAIRY: '#f5a6d0', GROUND: '#e0ac5c', ELECTRIC: '#ffd83d' };

// cost is Qi. Every creature regains 2 Qi per turn, up to 10.
const MOVES = {
  bump:     { name: 'BUMP', el: 'NORMAL', pow: 32, cost: 0 },
  spark:    { name: 'FUSE SPARK', el: 'FIRE', pow: 46, cost: 2 },
  firework: { name: 'GRAND FINALE', el: 'FIRE', pow: 82, cost: 5 },
  drum:     { name: 'DRUM ROLL', el: 'FIRE', pow: 0, cost: 2, fx: 'atk' },
  ripple:   { name: 'HARBOR WAVE', el: 'WATER', pow: 46, cost: 2 },
  typhoon:  { name: 'TYPHOON', el: 'WATER', pow: 82, cost: 5 },
  mist:     { name: 'BAY MIST', el: 'WATER', pow: 0, cost: 2, fx: 'def' },
  pit:      { name: 'PIT SHOT', el: 'GRASS', pow: 46, cost: 2 },
  banyan:   { name: 'BANYAN CRUSH', el: 'GRASS', pow: 82, cost: 5 },
  tea:      { name: 'TEA BREAK', el: 'GRASS', pow: 0, cost: 4, fx: 'heal' },
  solder:   { name: 'STATIC SKIP', el: 'ELECTRIC', pow: 46, cost: 2 },
  neon:     { name: 'NEON SURGE', el: 'ELECTRIC', pow: 82, cost: 5 },
  overclock:{ name: 'OVERCLOCK', el: 'ELECTRIC', pow: 0, cost: 2, fx: 'atk' },
  flour:    { name: 'MUD TOSS', el: 'GROUND', pow: 46, cost: 2 },
  crane:    { name: 'CRANE DROP', el: 'STEEL', pow: 82, cost: 5 },
  steam:    { name: 'DIG IN', el: 'GROUND', pow: 0, cost: 2, fx: 'def' },
  whirl:    { name: 'TAIL WHIRL', el: 'NORMAL', pow: 46, cost: 2 },
  pounce:   { name: 'MOONMASK POUNCE', el: 'DARK', pow: 78, cost: 4 },
  slash:    { name: 'FEATHER BLADE', el: 'FLYING', pow: 46, cost: 2 },
  dive:     { name: 'SKYLINE DIVE', el: 'FLYING', pow: 84, cost: 5 },
  snap:     { name: 'SILK SNAP', el: 'BUG', pow: 46, cost: 2 },
  swarm:    { name: 'LANTERN SWARM', el: 'BUG', pow: 80, cost: 5 },
  decree:   { name: 'SILK DECREE', el: 'FAIRY', pow: 82, cost: 5 },
  wickfire: { name: 'WICKFIRE', el: 'FIRE', pow: 80, cost: 4 },
  chisel:   { name: 'CHISEL CRUNCH', el: 'GROUND', pow: 82, cost: 5 },
  relay:    { name: 'TIDAL RELAY', el: 'ELECTRIC', pow: 84, cost: 5 },
  crown:    { name: 'CROWN FLARE', el: 'FIRE', pow: 92, cost: 5 },
  whisker:  { name: 'WHISKER TIDE', el: 'WATER', pow: 92, cost: 5 },
  grove:    { name: 'GROVE BREAKER', el: 'GRASS', pow: 92, cost: 5 },
};

// Moves for each evolution line as [level, move]; a final form's signature move replaces the last one.
const LEARN = {
  flicklet: [[1, 'bump'], [1, 'spark'], [7, 'drum'], [12, 'firework']], axolink: [[1, 'bump'], [1, 'ripple'], [7, 'mist'], [12, 'typhoon']], budbao: [[1, 'bump'], [1, 'pit'], [7, 'tea'], [12, 'banyan']],
  masquit: [[1, 'bump'], [4, 'whirl'], [9, 'overclock'], [14, 'pounce']], chirpeak: [[1, 'bump'], [3, 'slash'], [8, 'overclock'], [14, 'dive']], mulbit: [[1, 'bump'], [3, 'snap'], [7, 'steam'], [13, 'swarm']],
  candelarva: [[1, 'bump'], [3, 'snap'], [8, 'spark'], [14, 'swarm']], gnawbu: [[1, 'bump'], [3, 'flour'], [8, 'steam'], [14, 'chisel']], skipwatt: [[1, 'bump'], [1, 'solder'], [6, 'ripple'], [14, 'neon']],
};
const SIGNATURE = { pyromane: 'crown', tidewhisker: 'whisker', pandagrove: 'grove', skyspire: 'dive', sericrown: 'decree', longlume: 'wickfire', mangrohm: 'relay' };
// s: [hp, attack, defense, speed]   rate: how easily it accepts a red envelope
const SPECIES = {};
DEX.forEach((d, i) => {
  const [hp, atk, def, spa, spd, spe] = d.st, next = DEX[d.line[d.line.indexOf(i) + 1]], moves = LEARN[DEX[d.line[0]].id].map(m => m.slice());
  if (SIGNATURE[d.id]) moves[3][1] = SIGNATURE[d.id];
  SPECIES[d.id] = { name: d.name, types: d.t, s: [hp, Math.max(atk, spa), Math.round((def + spd) / 2), spe], rate: { Common: .6, Uncommon: .4, Rare: .2 }[d.rar], evo: next && [next.id, +next.evo.match(/Lv (\d+)/)[1]], moves, info: d.info };
});
SPECIES.nian = { name: 'NIAN', types: ['GROUND'], s: [120, 86, 78, 62], rate: 0, moves: [[1, 'bump'], [1, 'flour'], [1, 'spark'], [1, 'chisel']], info: 'THE BEAST OF THE OLD YEAR. IT ONLY EVER WANTED AN INVITATION.' };

// bond: how much more likely a wild spirit is to accept   heal: HP restored   revive: share of HP a fainted spirit wakes with
const ITEMS = {
  envelope: { name: 'RED ENVELOPE', price: 20, info: 'OFFER IT TO A WILD SPIRIT TO BEFRIEND IT.', bond: 1 },
  gold:     { name: 'GOLD ENVELOPE', price: 60, info: 'A FINER GIFT. SPIRITS ACCEPT IT MORE OFTEN.', bond: 1.6 },
  jade:     { name: 'JADE ENVELOPE', price: 140, info: 'THE FINEST GIFT. VERY HARD TO TURN DOWN.', bond: 2.5 },
  tea:      { name: 'HERBAL TEA', price: 25, info: 'RESTORES 30 HP.', heal: 30 },
  tonic:    { name: 'BLUE TONIC', price: 55, info: 'RESTORES 80 HP.', heal: 80 },
  balm:     { name: 'LOTUS BALM', price: 110, info: 'RESTORES ALL OF ONE SPIRIT\'S HP.', heal: 9999 },
  candy:    { name: 'GINGER CANDY', price: 60, info: 'WAKES A FAINTED SPIRIT AT HALF HP.', revive: .5 },
  ginseng:  { name: 'GINSENG ROOT', price: 130, info: 'WAKES A FAINTED SPIRIT AT FULL HP.', revive: 1 },
};

const rnd = n => Math.floor(Math.random() * n);
const maxHp = m => 12 + Math.floor(SPECIES[m.sp].s[0] * m.lv / 30);
const stat = (m, i) => 4 + SPECIES[m.sp].s[i] * m.lv / 30;
const xpNeed = lv => 8 + lv * lv;
const movesOf = m => SPECIES[m.sp].moves.filter(x => x[0] <= m.lv).map(x => x[1]);
const nameOf = m => SPECIES[m.sp].name;
function makeMon(sp, lv) { const m = { sp, lv, xp: 0, hp: 0 }; m.hp = maxHp(m); return m; }
const typeOf = m => SPECIES[m.sp].types.join('/');
function matchup(el, types) { return types.reduce((x, k) => x * (STRONG[el].includes(k) ? 1.7 : WEAK[el].includes(k) ? .6 : 1), 1); }

let G = null; // the save game
function newGame() {
  return { map: 'home', x: 7, y: 5, dir: 'down', party: [], yard: [], bag: Object.fromEntries(Object.keys(ITEMS).map(k => [k, 0])), money: 100, flags: {}, seen: {}, owned: {} };
}
