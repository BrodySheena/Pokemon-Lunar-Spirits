// What each type hits hard, and what it struggles against.
const STRONG = { FIRE: ['GRASS', 'STEEL', 'BUG'], WATER: ['FIRE', 'GROUND'], GRASS: ['WATER', 'GROUND'], NORMAL: [], DARK: [], FLYING: ['GRASS', 'BUG'], STEEL: ['FAIRY'], BUG: ['GRASS', 'DARK'], FAIRY: ['DARK', 'DRAGON'], GROUND: ['FIRE', 'STEEL', 'ELECTRIC'], ELECTRIC: ['WATER', 'FLYING'], DRAGON: ['DRAGON'] };
const WEAK = { FIRE: ['FIRE', 'WATER', 'DRAGON'], WATER: ['WATER', 'GRASS', 'DRAGON'], GRASS: ['FIRE', 'GRASS', 'FLYING', 'STEEL', 'BUG', 'DRAGON'], NORMAL: ['STEEL'], DARK: ['DARK', 'FAIRY'], FLYING: ['STEEL', 'ELECTRIC'], STEEL: ['FIRE', 'WATER', 'STEEL', 'ELECTRIC'], BUG: ['FIRE', 'FLYING', 'STEEL', 'FAIRY'], FAIRY: ['FIRE', 'STEEL'], GROUND: ['GRASS', 'FLYING', 'BUG'], ELECTRIC: ['GRASS', 'GROUND', 'ELECTRIC', 'DRAGON'], DRAGON: ['STEEL', 'FAIRY'] };
const ELEMENT_COLOR = { FIRE: '#ff6b3d', WATER: '#4fb4ff', GRASS: '#6fd36a', NORMAL: '#d5c3a5', DARK: '#b79fd8', FLYING: '#a9c8f2', STEEL: '#c3cbe0', BUG: '#c3d84f', FAIRY: '#f5a6d0', GROUND: '#e0ac5c', ELECTRIC: '#ffd83d', DRAGON: '#8f7cf4' };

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
  slam:     move('BODY SLAM', 'NORMAL', 85, 95, 15, 'hit', 'thud', { ...L, ...may('PAR', 15) }),
  parade:   move('PARADE CRASH', 'NORMAL', 110, 85, 5, 'rocks', 'thud', { ...L, dur: 1050 }),
  tidehit:  move('TIDE STRIKE', 'WATER', 75, 95, 15, 'wave', 'water', L),
  thorn:    move('THORN WHIP', 'GRASS', 60, 100, 20, 'vine', 'slash', L),
  bloom:    move('PETAL STORM', 'GRASS', 90, 100, 10, 'leaf', 'wind', { dur: 1000 }),
  joltfang: move('JOLT FANG', 'ELECTRIC', 60, 95, 20, 'bite', 'zap', { ...L, ...may('PAR', 15) }),
  flamefist:move('FLAME FIST', 'FIRE', 75, 95, 15, 'ember', 'fire', { ...L, ...may('BRN', 10) }),
  quake:    move('LAND QUAKE', 'GROUND', 95, 100, 10, 'rocks', 'rumble', { dur: 1050 }),
  gear:     move('GEAR GRIND', 'STEEL', 75, 95, 15, 'wheel', 'clang', L),
  anvil:    move('BRONZE BELL', 'STEEL', 90, 100, 10, 'rocks', 'clang', { dur: 1000 }),
  forge:    move('FORGE HAMMER', 'STEEL', 115, 85, 5, 'hit', 'clang', { ...L, dur: 1050 }),
  polish:   move('IRON POLISH', 'STEEL', 0, 0, 15, 'veil', 'clang', own('def', 2)),
  sneak:    move('SNEAK STRIKE', 'DARK', 40, 100, 30, 'shadow', 'swing', { ...L, first: true }),
  inkbolt:  move('INK BOLT', 'DARK', 80, 100, 15, 'shots', 'eerie', foe('acc', -1, 20)),
  lightsout:move('LIGHTS OUT', 'DARK', 115, 85, 5, 'shadow', 'growl', { dur: 1150 }),
  venom:    move('VENOM MIST', 'DARK', 0, 90, 10, 'smoke', 'eerie', may('PSN')),
  updraft:  move('UPDRAFT', 'FLYING', 0, 0, 20, 'wind', 'wind', own('spd', 2)),
  kitecut:  move('KITE CUTTER', 'FLYING', 85, 100, 15, 'wind', 'slash', { crit: true }),
  hive:     move('HIVE RUSH', 'BUG', 110, 85, 5, 'leaf', 'eerie', { ...L, dur: 1050 }),
  mandible: move('MANDIBLE', 'BUG', 70, 100, 20, 'bite', 'slash', L),
  charm:    move('SWEET SONG', 'FAIRY', 0, 75, 10, 'eyes', 'chirp', may('SLP')),
  petal:    move('PETAL KISS', 'FAIRY', 40, 100, 25, 'leaf', 'chirp'),
  moonbeam: move('MOONBEAM', 'FAIRY', 90, 100, 10, 'stream', 'chirp', { ...foe('spa', -1, 20), dur: 1050 }),
  opera:    move('OPERA FINALE', 'FAIRY', 115, 85, 5, 'stream', 'chirp', { dur: 1150 }),
  mist:     move('DRAGON MIST', 'DRAGON', 40, 100, 25, 'smoke', 'wind', may('PAR', 10)),
  dclaw:    move('DRAGON CLAW', 'DRAGON', 75, 100, 15, 'slash', 'slash', L),
  dpulse:   move('DRAGON PULSE', 'DRAGON', 90, 100, 10, 'stream', 'growl', { dur: 1000 }),
  dance:    move('DRAGON DANCE', 'DRAGON', 0, 0, 15, 'veil', 'growl', { fx: { stat: 'atk', by: 1, self: true, also: 'spd' } }),
  tempest:  move('TEMPEST FALL', 'DRAGON', 125, 85, 5, 'stream', 'growl', { dur: 1200 }),
  think:    move('CLEAR MIND', 'NORMAL', 0, 0, 20, 'veil', 'heal', own('spa', 1)),
  dawn:     move('FIRST DAWN', 'FAIRY', 130, 90, 5, 'stream', 'chirp', { dur: 1250 }),
  feast:    move('ENDLESS FEAST', 'DARK', 125, 90, 5, 'bite', 'growl', { ...L, drain: .3, dur: 1150 }),
  northsea: move('NORTH SEA', 'WATER', 125, 90, 5, 'wave', 'rumble', { dur: 1250 }),
  sunrise:  move('LAST SUNSET', 'FIRE', 120, 90, 5, 'stream', 'fire', { ...may('BRN', 20), dur: 1200 }),
};
// A move is physical when the spirit rushes in or throws something solid. The rest use Special Attack.
for (const v of Object.values(MOVES)) v.phys = !!v.lunge || ['hit', 'slash', 'bite', 'rocks', 'vine'].includes(v.anim);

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
// Every other family learns from its types: [quick hit, trick, solid hit, strong hit, biggest hit]
const POOL = { FIRE: ['spark', 'smoke', 'pinwheel', 'fountain', 'finale'], WATER: ['splash', 'veil', 'bubble', 'harbor', 'typhoon'], GRASS: ['leaf', 'pollen', 'thorn', 'bloom', 'banyan'], ELECTRIC: ['static', 'tingle', 'joltfang', 'neonbolt', 'neon'], GROUND: ['mud', 'dig', 'stomp', 'quake', 'chisel'], STEEL: ['iron', 'polish', 'gear', 'anvil', 'forge'], DARK: ['sneak', 'eerie', 'shade', 'inkbolt', 'lightsout'], FLYING: ['gust', 'updraft', 'slash', 'kitecut', 'dive'], BUG: ['snap', 'snare', 'mandible', 'swarm', 'hive'], FAIRY: ['petal', 'charm', 'glint', 'moonbeam', 'opera'], NORMAL: ['dash', 'focus', 'wild', 'slam', 'parade'], DRAGON: ['mist', 'dance', 'dclaw', 'dpulse', 'tempest'] };
function lessons(line) {
  const top = DEX[line[line.length - 1]], base = DEX[line[0]], a = base.t[0], b = top.t.find(t => t !== a) || (a === 'NORMAL' ? 'FLYING' : 'NORMAL'), A = POOL[a], C = POOL[b], n = line[0];
  return [[1, ['claw', 'nip', 'flick'][n % 3]], [1, ['growl', 'stare', 'wobble'][n % 3]], [4, A[0]], [9, A[1]], [13, a === 'NORMAL' ? C[0] : 'dash'], [17, A[2]], [22, C[1]], [26, C[2]], [31, A[3]], [36, base.st[3] > base.st[1] ? 'think' : 'focus'], [41, C[3]], [48, A[4]], [55, C[4]]].filter(([, k], i, l) => l.findIndex(q => q[1] === k) === i);
}
const SIGNATURE = { fenglory: 'dawn', taotyrant: 'feast', xuantor: 'northsea',  pyromane: 'crown', tidewhisker: 'whisker', pandagrove: 'grove', skyspire: 'crane', sericrown: 'decree', longlume: 'wickfire', mangrohm: 'relay' };
// Families with their own list keep growing late in the game too
for (const [id, more] of Object.entries({ masquit: [[29, 'inkbolt'], [36, 'slam'], [44, 'lightsout']], chirpeak: [[36, 'kitecut'], [43, 'anvil']], mulbit: [[30, 'moonbeam'], [38, 'hive']], candelarva: [[33, 'hive'], [42, 'finale']], gnawbu: [[34, 'quake'], [42, 'forge']], skipwatt: [[38, 'typhoon']], flicklet: [[30, 'flamefist']], axolink: [[30, 'tidehit']], budbao: [[30, 'bloom']] })) LEARN[id].push(...more), LEARN[id].sort((a, b) => a[0] - b[0]);
// s: [hp, attack, defense, speed, special attack, special defense]   rate: how easy it is to catch, next to a common one
const SPECIES = {};
DEX.forEach((d, i) => {
  const [hp, atk, def, spa, spd, spe] = d.st, next = DEX[d.line[d.line.indexOf(i) + 1]], moves = (LEARN[DEX[d.line[0]].id] || lessons(d.line)).map(m => m.slice());
  SPECIES[d.id] = { name: d.name, types: d.t, s: [hp, atk, def, spe, spa, spd], rate: { Common: 1, Uncommon: .65, Rare: .35, Legend: .12 }[d.rar], evo: next && [next.id, +next.evo.match(/Lv (\d+)/)[1]], moves, info: d.info };
});
SPECIES.nian.moves = [[1, 'oldroar'], [1, 'stomp'], [1, 'redflame'], [1, 'midnight']];

// One ability for each main type. Very few spirits have the hidden one instead, which comes from their second type.
const ABILITY = { FIRE: ['EMBER HEART', 'FIRE MOVES HIT HARDER WHEN HP IS LOW.'], WATER: ['RAIN DANCE', 'IT RAINS WHEN IT ENTERS THE BATTLE.'], GRASS: ['DEEP ROOTS', 'HEALS A LITTLE EACH TURN.'], ELECTRIC: ['STATIC FUR', 'TOUCHING IT CAN PARALYZE.'], GROUND: ['SAND ARMOR', 'TAKES LESS DAMAGE AT FULL HP.'], STEEL: ['IRON WILL', 'ITS DEFENSE CANNOT GO DOWN.'], FLYING: ['TAILWIND', 'SPEED GOES UP AFTER A KNOCKOUT.'], DARK: ['NIGHT EYES', 'NEVER MISSES AT NIGHT.'], FAIRY: ['LUCKY CHARM', 'CANNOT BE PUT TO SLEEP.'], BUG: ['QUICK SWARM', 'SPEED DOUBLES WHEN HURT.'], NORMAL: ['TOUGH SKIN', 'CRITICAL HITS DO NOT WORK ON IT.'], DRAGON: ['DRAGON AURA', "LOWERS THE FOE'S ATTACK."] };
// Natures: [name, stat that goes up 10%, stat that goes down 10%], counted as in SPECIES.s
const NATURES = [['EASYGOING', 0, 0], ['BRAVE', 1, 3], ['QUICK', 3, 2], ['CALM', 5, 1], ['CLEVER', 4, 1], ['STUBBORN', 2, 4], ['WILD', 1, 5], ['SHY', 3, 1], ['PROUD', 4, 3], ['STEADY', 2, 3]];
const abilityOf = m => { const t = SPECIES[m.sp].types; return m.hid && t[1] ? t[1] : t[0]; };
const has = (m, t) => abilityOf(m) === t;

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
  oil:      { name: 'SNAKE OIL', price: 20, info: 'CURES POISON.', fixes: 'PSN' },
  aloe:     { name: 'ALOE GEL', price: 20, info: 'CURES BURNS.', fixes: 'BRN' },
  limbs:    { name: 'LOOSE LIMBS TEA', price: 20, info: 'CURES PARALYSIS.', fixes: 'PAR' },
  bell:     { name: 'ROOSTER BELL', price: 20, info: 'WAKES A SLEEPING SPIRIT.', fixes: 'SLP' },
  dumpling: { name: 'POWER DUMPLING', price: 50, info: 'ATTACK UP FOR ONE BATTLE.', boost: 'atk' },
  bun:      { name: 'STONE BUN', price: 50, info: 'DEFENSE UP FOR ONE BATTLE.', boost: 'def' },
  // The rest are not for sale. You find them on your trip.
  moon:     { name: 'MOON LANTERN', price: 0, info: 'IT NEVER FAILS. THERE IS ONLY ONE.', bond: [9, 9] },
  moonstone:{ name: 'MOON STONE', price: 0, info: 'BUNMOON AND DUSKLET EVOLVE WITH IT.', stone: ['bunmoon', 'dusklet'] },
  jadestone:{ name: 'JADE STONE', price: 0, info: 'KUMKIT AND ORCHIPOD EVOLVE WITH IT.', stone: ['kumkit', 'orchipod'] },
  sparkstone:{ name: 'SPARK STONE', price: 0, info: 'PLUGECKO AND DRONIT EVOLVE WITH IT.', stone: ['plugecko', 'dronit'] },
  pearlstone:{ name: 'PEARL STONE', price: 0, info: 'OYSTILE AND PINKLING EVOLVE WITH IT.', stone: ['oystile', 'pinkling'] },
  tiger:    { name: 'TIGER CLAW', price: 0, info: 'HOLD IT: ATTACK MOVES HIT 10% HARDER.', hold: true },
  shell:    { name: 'TURTLE SHELL', price: 0, info: 'HOLD IT: TAKES 10% LESS DAMAGE.', hold: true },
  string:   { name: 'RED STRING', price: 0, info: 'HOLD IT: LIVES THROUGH ONE KNOCKOUT HIT EACH BATTLE.', hold: true },
  coin:     { name: 'LUCKY COIN', price: 0, info: 'HOLD IT: DOUBLE YUAN AFTER A BATTLE.', hold: true },
};

const rnd = n => Math.floor(Math.random() * n);
const maxHp = m => Math.floor((12 + SPECIES[m.sp].s[0] * m.lv / 30) * (m.big || 1));
const stat = (m, i) => { const n = NATURES[m.nat || 0]; return (4 + SPECIES[m.sp].s[i] * m.lv / 30) * (n[1] === n[2] ? 1 : i === n[1] ? 1.1 : i === n[2] ? .9 : 1); };
const xpNeed = lv => 8 + lv * lv;
// The moves a spirit knows now: the newest four for its level, unless it has been taught otherwise
function movesOf(m) { if (!m.mv) { const all = SPECIES[m.sp].moves.filter(x => x[0] <= m.lv).map(x => x[1]); if (SIGNATURE[m.sp]) all.push(SIGNATURE[m.sp]); m.mv = all.slice(-4); if (!m.mv.some(k => MOVES[k].pow)) m.mv[0] = all.filter(k => MOVES[k].pow).pop(); } return m.mv; }
const ppOf = (m, k) => (m.pp && m.pp[k] !== undefined ? m.pp[k] : MOVES[k].pp);
const nameOf = m => m.nick || SPECIES[m.sp].name;
const MYTHS = ['nian', 'fenglory', 'taotyrant', 'xuantor'];
function makeMon(sp, lv, more = {}) { const m = { sp, lv, xp: 0, hp: 0, nat: rnd(10), fr: 0, sex: MYTHS.includes(sp) ? '' : 'MF'[rnd(2)], ...more }; if (!Math.floor(Math.random() * 20)) m.hid = 1; m.hp = maxHp(m); return m; }
const typeOf = m => SPECIES[m.sp].types.join('/');
function matchup(el, types) { return types.reduce((x, k) => x * (STRONG[el].includes(k) ? 2 : WEAK[el].includes(k) ? .5 : 1), 1); }

let G = null; // the save game
function newGame() {
  return { map: 'home', x: 7, y: 5, rest: 'lantern', dir: 'down', party: [], yard: [], bag: Object.fromEntries(Object.keys(ITEMS).map(k => [k, 0])), money: 100, flags: {}, seen: {}, owned: {} };
}
