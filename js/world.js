function grid(w, h, ch) { return Array.from({ length: h }, () => Array(w).fill(ch)); }
function area(t, x, y, w, h, ch) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) t[j][i] = ch; }
function put(t, ch, ...pts) { for (const [x, y] of pts) t[y][x] = ch; }
function room(w, h) { const t = grid(w, h, 'f'); area(t, 0, 0, w, 2, 'w'); area(t, 0, 0, 1, h, 'w'); area(t, w - 1, 0, 1, h, 'w'); area(t, 0, h - 1, w, 1, 'w'); return t; }

const LOOK = {
  hero: { coat: RED, hair: '#2a1a30' }, granny: { coat: '#7c3fa8', hair: '#d8d0dc' }, host: { coat: '#3f9a68', hair: '#4a2a20' },
  seller: { coat: '#e08a30', hair: '#1c1c30' }, kid: { coat: '#4fb4ff', hair: '#2a1a30' }, coder: { coat: '#3a4468', hair: '#604030' },
  drummer: { coat: GOLD, hair: '#201830', legs: RED }, diver: { coat: '#2a9aa8', hair: '#301c18' }, prof: { coat: '#eef2f0', hair: '#5a7a4a', legs: '#4a6a5a' }, elder: { coat: '#8a4a38', hair: '#c0b8c4' },
};
const MAPS = {};
{
  let t = room(9, 8); area(t, 3, 3, 3, 2, 'r'); put(t, 'b', [1, 2]); put(t, 't', [6, 2], [7, 2]); put(t, 's', [3, 1], [4, 1]); put(t, 'd', [4, 7]);
  MAPS.home = { name: "GRANDMA'S HOUSE", t, music: 'town', indoor: true, exits: { '4,7': ['town', 7, 8, 'down'] },
    npcs: [{ x: 6, y: 4, dir: 'left', look: LOOK.granny, talk: grandma }] };

  t = room(9, 8); put(t, 'k', [2, 3], [3, 3], [4, 3], [5, 3], [6, 3]); put(t, 's', [2, 1], [3, 1], [5, 1], [6, 1]); put(t, 't', [1, 5], [7, 5]); put(t, 'd', [4, 7]);
  MAPS.teahouse = { name: 'HERBAL TEAHOUSE', t, music: 'town', indoor: true, exits: { '4,7': ['town', 22, 16, 'down'] },
    npcs: [{ x: 4, y: 2, dir: 'down', look: LOOK.host, talk: teahouse }, { x: 7, y: 4, dir: 'left', look: LOOK.elder, talk: () => say('WATER DOUSES FIRE. FIRE BURNS GRASS. GRASS DRINKS WATER. LEARN THOSE THREE FIRST. ALSO, DRINK TEA.') }] };

  t = room(9, 8); put(t, 'k', [2, 3], [3, 3], [4, 3], [5, 3], [6, 3]); for (let x = 1; x < 8; x++) t[1][x] = 's'; put(t, 's', [1, 5], [7, 5]); put(t, 'd', [4, 7]);
  MAPS.shop = { name: 'GADGET STALL', t, music: 'town', indoor: true, exits: { '4,7': ['town', 29, 16, 'down'] },
    npcs: [{ x: 4, y: 2, dir: 'down', look: LOOK.seller, talk: shop }] };

  t = room(11, 9); area(t, 4, 3, 3, 3, 'r'); put(t, 's', [2, 1], [3, 1], [7, 1], [8, 1]); put(t, 'K', [1, 2], [9, 2], [1, 6], [9, 6], [5, 1]); put(t, 't', [1, 4], [2, 4], [8, 4], [9, 4]); put(t, 'd', [5, 8]);
  MAPS.lab = { name: "BONSAI LAB", t, music: 'town', indoor: true, exits: { '5,8': ['town', 17, 8, 'down'] },
    npcs: [{ x: 5, y: 3, dir: 'down', look: LOOK.prof, talk: professor }, { x: 8, y: 5, dir: 'left', look: LOOK.coder, talk: () => say('PROFESSOR BONSAI HAS LOGGED 23 KINDS OF SPIRIT IN THIS REGION. SEVERAL OF THEM HAVE EATEN HIS NOTES.') }] };

  const L = layoutTown(), wait = () => say('WILD SPIRITS LIVE PAST THE GATE! VISIT PROFESSOR BONSAI IN THE GREENHOUSE LAB FIRST.');
  MAPS.town = { name: 'LANTERN VILLAGE', t: L.t, g: L.g, P: L.P, music: 'town', day: true,
    b: [{ x: 5, y: 4, w: 5, h: 4, door: 2, style: 'house', wall: '#f2e6cc', roof: '#c25a3a', sign: 'HOME', to: ['home', 4, 6] },
      { x: 14, y: 3, w: 8, h: 5, door: 3, style: 'lab', sign: 'BONSAI LAB', to: ['lab', 5, 7] },
      { x: 20, y: 12, w: 5, h: 4, door: 2, style: 'tea', sign: 'TEAHOUSE', to: ['teahouse', 4, 6] },
      { x: 27, y: 12, w: 5, h: 4, door: 2, style: 'shop', sign: 'GADGETS', to: ['shop', 4, 6] },
      { x: 24, y: 22, w: 5, h: 4, door: 2, style: 'house', wall: '#dfe6d8', roof: '#3f8a7a', shut: 'A NOTE ON THE DOOR: GONE TO THE FLOWER MARKET. BACK BEFORE MIDNIGHT!' }],
    signs: { '19,8': 'BONSAI LAB. SPIRITS WELCOME. PLEASE DO NOT WATER THE PROFESSOR.', '33,15': 'LANTERN VILLAGE. EAST: LYCHEE PARK.', ...Object.fromEntries([[20, 'LYCHEES, KUMQUATS AND POMELOS, PILED HIGH.'], [24, 'THE FISH LOOK AT YOU. YOU LOOK AT THE FISH.'], [29, 'BAMBOO STEAMERS FULL OF HOT BUNS. IT SMELLS AMAZING.']].flatMap(([x, s]) => [0, 1, 2].flatMap(i => [[`${x + i},19`, s], [`${x + i},20`, s]]))) },
    exits: { '35,16': ['park', 1, 12, 'right'], '35,17': ['park', 1, 13, 'right'] },
    npcs: [
      { x: 13, y: 12, dir: 'left', look: LOOK.kid, talk: () => say(G.flags.won ? 'THE LANTERNS ARE BACK! AND NIAN LET ME PET ITS HORN!' : 'HALF THE LANTERNS IN THE CITY WENT DARK LAST NIGHT. MY DAD SAYS IT IS THE WIRING. IT IS NOT THE WIRING.') },
      { x: 7, y: 22, dir: 'down', look: LOOK.elder, talk: () => say('I REMEMBER WHEN THIS WAS ALL FISHING BOATS. THE LAKE STILL REMEMBERS TOO. SIT A WHILE.') },
      { x: 19, y: 22, dir: 'left', look: LOOK.drummer, talk: () => say('BIG MOVES COST QI. YOU GET 2 BACK EACH TURN, SO BUMP WHILE YOU CHARGE, THEN LET THE FIREWORKS GO!') },
      { x: 23, y: 19, dir: 'up', look: LOOK.seller, talk: () => say('FRESH TODAY! FRESH EVERY DAY! THE GADGET STALL ACROSS THE LANE SELLS RED ENVELOPES IF YOU ARE RUNNING LOW.') },
      { x: 28, y: 19, dir: 'up', look: LOOK.host, talk: () => say('BUNS COME OUT AT DAWN, NOON AND WHENEVER SOMEBODY LOOKS SAD.') },
      { x: 34, y: 16, dir: 'left', look: LOOK.host, gone: () => G.party.length, talk: wait }, { x: 34, y: 17, dir: 'left', look: LOOK.host, gone: () => G.party.length, talk: wait }] };

  t = grid(42, 22, ','); area(t, 0, 0, 42, 2, '#'); area(t, 0, 20, 42, 2, '#'); area(t, 0, 0, 1, 22, '#'); area(t, 41, 0, 1, 22, '#');
  area(t, 0, 12, 12, 2, '='); area(t, 10, 5, 2, 9, '='); area(t, 10, 5, 14, 2, '='); area(t, 22, 5, 2, 12, '='); area(t, 22, 15, 12, 2, '='); area(t, 32, 9, 2, 8, '='); area(t, 32, 9, 10, 2, '=');
  area(t, 3, 7, 6, 4, '"'); area(t, 3, 15, 8, 4, '"'); area(t, 13, 8, 8, 5, '"'); area(t, 14, 15, 6, 4, '"'); area(t, 25, 3, 7, 5, '"'); area(t, 25, 10, 6, 4, '"'); area(t, 35, 12, 5, 6, '"');
  for (let y = 2; y < 5; y++) for (const x of [1, 12 + y, 20, 33]) t[y][x] = '#';
  put(t, '#', [9, 9], [12, 14], [13, 13], [21, 9], [21, 13], [24, 12], [31, 12], [34, 13], [34, 14], [28, 18], [29, 18], [9, 3], [5, 4], [36, 4], [37, 6]);
  area(t, 4, 3, 4, 2, '~'); put(t, 'G', [40, 9], [40, 10]); put(t, '#', [40, 8], [40, 11], [39, 8], [39, 11]);
  MAPS.park = { name: 'LYCHEE PARK', t, music: 'park',
    enc: { rate: .13, lv: [3, 7], list: ['masquit', 'masquit', 'masquit', 'chirpeak', 'chirpeak', 'chirpeak', 'mulbit', 'mulbit', 'mulbit', 'candelarva', 'candelarva', 'candelarva', 'gnawbu', 'gnawbu', 'gnawbu', 'spindrel', 'towhistle', 'noctivet'] },
    exits: { '0,12': ['town', 34, 16, 'left'], '0,13': ['town', 34, 17, 'left'], '41,9': ['bay', 1, 8, 'right'], '41,10': ['bay', 1, 9, 'right'] },
    npcs: [
      { x: 15, y: 4, dir: 'down', look: LOOK.kid, trainer: { id: 'w1', name: 'KEEPER MEI', team: [['mulbit', 5], ['chirpeak', 5]], money: 80, intro: 'I KEEP THE GREEN LANTERN! SHOW ME YOUR SPIRITS ARE HAPPY!', outro: 'THEY LOVE YOU! TAKE THE GREEN FLAME.' } },
      { x: 24, y: 9, dir: 'left', look: LOOK.coder, trainer: { id: 'w2', name: 'KEEPER BO', team: [['candelarva', 7], ['gnawbu', 8]], money: 120, intro: 'I KEEP THE SILVER LANTERN. I ALSO WROTE ITS FIRMWARE. DEFEND YOURSELF.', outro: 'UNEXPECTED RESULT. TAKE THE SILVER FLAME.' } },
      { x: 34, y: 11, dir: 'left', look: LOOK.drummer, trainer: { id: 'w3', name: 'KEEPER DRUM', team: [['masquit', 9], ['towhistle', 10]], money: 160, intro: 'BOOM! BOOM! I KEEP THE RED LANTERN! FEEL THE BEAT!', outro: 'WHAT A RHYTHM! TAKE THE RED FLAME.' } }] };

  t = grid(34, 18, '.'); area(t, 0, 0, 34, 4, '~'); area(t, 0, 4, 34, 1, 'F'); area(t, 0, 16, 34, 2, '#'); area(t, 0, 0, 1, 18, '#'); area(t, 33, 0, 1, 18, '#');
  area(t, 0, 8, 28, 2, '='); area(t, 7, 11, 8, 4, '"'); area(t, 17, 11, 7, 4, '"'); area(t, 12, 5, 7, 2, '"');
  put(t, 'L', [4, 6], [10, 6], [21, 6], [25, 6], [25, 11], [31, 6], [31, 11]); put(t, 'K', [6, 6], [23, 6], [16, 11], [16, 13]);
  area(t, 26, 5, 1, 3, 'K'); area(t, 26, 10, 1, 6, 'K'); area(t, 27, 7, 5, 4, 'r');
  MAPS.bay = { name: 'BAY PROMENADE', t, music: 'park',
    enc: { rate: .13, lv: [9, 13], list: ['skipwatt', 'skipwatt', 'skipwatt', 'skipwatt', 'masquit', 'masquit', 'chirpeak', 'chirpeak', 'longlume', 'longlume', 'mangrohm'] },
    exits: { '0,8': ['park', 39, 9, 'left'], '0,9': ['park', 39, 10, 'left'] },
    npcs: [
      { x: 4, y: 11, dir: 'up', look: LOOK.host, talk: teahouse },
      { x: 5, y: 11, dir: 'up', look: LOOK.seller, talk: shop },
      { x: 20, y: 7, dir: 'down', look: LOOK.diver, trainer: { id: 'w4', name: 'DIVER JUN', team: [['spindrel', 11], ['skipwatt', 12], ['longlume', 13]], money: 260, intro: 'NIAN IS SLEEPING ON THE PLAZA. IF YOU CANNOT BEAT ME, DO NOT WAKE IT!', outro: 'ALL RIGHT. YOU MIGHT ACTUALLY BE READY.' } },
      { x: 30, y: 8, big: 'nian', gone: () => G.flags.won, talk: nianFight }] };
}
for (const id in MAPS) { const m = MAPS[id]; m.id = id; m.h = m.t.length; m.w = m.t[0].length; m.b = m.b || []; }

const flames = () => ['w1', 'w2', 'w3'].filter(f => G.flags[f]).length;
const map = () => MAPS[G.map];
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
const npcAt = (x, y) => map().npcs.find(n => !(n.gone && n.gone()) && (n.big ? Math.abs(x - n.x) <= 1 && (y === n.y || y === n.y + 1) : n.x === x && n.y === y));
function tileAt(x, y) { const m = map(), c = m.t[y] && m.t[y][x]; return c === 'G' && flames() >= 3 ? '.' : c; }
function buildingAt(x, y) { return map().b.find(b => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h); }
function blocked(x, y) { const c = tileAt(x, y); return !c || SOLID.has(c) || !!buildingAt(x, y) || !!npcAt(x, y); }

function healAll() { G.party.forEach(m => { m.hp = maxHp(m); }); }
function gain(sp, lv) {
  const m = makeMon(sp, lv); receive(m); return m;
}
function receive(m) { G.seen[m.sp] = G.owned[m.sp] = 1; if (G.party.length < 6) { G.party.push(m); return true; } G.yard.push(m); return false; }

async function professor() {
  if (G.party.length) return say(G.flags.won ? 'PROFESSOR BONSAI: YOU INVITED NIAN TO DINNER? WHY DID I NEVER THINK OF THAT?' : `PROFESSOR BONSAI: ${Object.keys(G.owned).filter(k => k !== 'nian').length} OF 23 SPIRITS BEFRIENDED. OPEN THE SPIRIT DEX FROM YOUR MENU ANY TIME!`);
  await say('PROFESSOR BONSAI: AH, THERE YOU ARE! MIND THE SEEDLINGS. THE OLD BEAST NIAN WOKE UP BY THE BAY AND SWALLOWED THE FESTIVAL LIGHTS.');
  await say('SOMEBODY HAS TO GO AND TALK TO IT, AND NOBODY SHOULD GO ALONE. THESE THREE HAVE BEEN WAITING FOR A FRIEND.');
  const ids = ['flicklet', 'axolink', 'budbao'], opts = ids.map(s => makeMon(s, 5)); let i;
  do { i = await pickMon(opts, 'CHOOSE A SPIRIT', { cancel: false }); await sleep(50); } while (await ask(`${nameOf(opts[i])}: ${SPECIES[ids[i]].info}`, ['TAKE IT', 'LOOK AGAIN']) !== 0);
  gain(ids[i], 5); G.flags.dex = 1; G.bag.envelope += 8; G.bag.tea += 3; Sound.sfx('up');
  await say(`${SPECIES[ids[i]].name} JOINED YOU! THE PROFESSOR ALSO GAVE YOU THE SPIRIT DEX, 8 RED ENVELOPES AND 3 HERBAL TEAS.`);
  await say('THE DEX FILLS IN AS YOU MEET AND BEFRIEND SPIRITS. OFFER A RED ENVELOPE TO A TIRED WILD ONE AND IT MAY JOIN YOU.');
  await say('LYCHEE PARK IS PAST THE MARKET, TO THE EAST. THREE LANTERN KEEPERS THERE HOLD THE FLAMES THAT OPEN THE BAY GATE. OFF YOU GO!');
}
async function grandma() {
  if (!G.party.length) return say('GRANDMA: HAPPY NEW YEAR, LITTLE ONE! WELL, IT WILL BE, ONCE THE LANTERNS ARE BACK ON. PROFESSOR BONSAI IS LOOKING FOR YOU. HIS LAB HAS THE GREENHOUSE, JUST UP THE ROAD.');
  const r = await ask(G.flags.won ? 'GRANDMA: THE WHOLE CITY IS GLOWING. I AM SO PROUD.' : `GRANDMA: YOU HAVE ${flames()} OF 3 FLAMES. EAT SOMETHING BEFORE YOU GO!`, ['REST', 'COURTYARD', 'BYE']);
  if (r === 0) { healAll(); Sound.sfx('heal'); await say('YOU HAD SOUP. EVERYONE FEELS WONDERFUL.'); }
  if (r === 1) {
    if (!G.yard.length) return say('SPIRITS BEYOND YOUR PARTY OF 6 WAIT IN THE COURTYARD. IT IS EMPTY NOW.');
    const a = await pickMon(G.yard, 'BRING ALONG', { rows: 9 }); if (a < 0) return;
    if (G.party.length < 6) { G.party.push(G.yard.splice(a, 1)[0]); return say('IT RUNS TO YOUR SIDE!'); }
    const b = await pickMon(G.party, 'LEAVE BEHIND'); if (b < 0) return;
    [G.yard[a], G.party[b]] = [G.party[b], G.yard[a]]; await say('THEY SWAPPED PLACES.');
  }
}
async function teahouse() { healAll(); Sound.sfx('heal'); await say('A POT OF HERBAL TEA FOR EVERYONE! YOUR SPIRITS ARE FULLY RESTED.'); }
async function shop() {
  const ids = Object.keys(ITEMS); let i = 0;
  while (true) {
    i = await ask(`YOU HAVE ${G.money} YUAN. WHAT WILL IT BE?`, ids.map(k => `${ITEMS[k].name}  ${ITEMS[k].price}`), { start: i, side: (n, c) => { panel(c, 4, 4, 180, 28); text(c, ITEMS[ids[n]].info, 12, 10, CREAM); text(c, 'YOU OWN ' + G.bag[ids[n]], 12, 20, GOLD); } });
    if (i < 0) return;
    if (G.money < ITEMS[ids[i]].price) { Sound.sfx('no'); await say('NOT ENOUGH YUAN, FRIEND.'); } else { G.money -= ITEMS[ids[i]].price; G.bag[ids[i]]++; Sound.sfx('up'); }
  }
}
async function nianFight() {
  if (await ask('NIAN SNORES. LANTERN LIGHT LEAKS OUT BETWEEN ITS TEETH. WAKE IT UP?', ['WAKE IT', 'NOT YET']) !== 0) return;
  const r = await battle([makeMon('nian', 15)], { boss: true, name: 'NIAN' });
  if (r !== 'win') return blackout();
  await say('NIAN SITS DOWN HEAVILY. IT WAS NOT ANGRY. EVERY YEAR PEOPLE SCARE IT AWAY WITH NOISE, AND NOBODY EVER ASKED IT TO STAY.');
  await say('YOU HOLD OUT A RED ENVELOPE. NIAN TAKES IT VERY, VERY GENTLY.');
  G.flags.won = 1; const inParty = receive(makeMon('nian', 15)); Sound.sfx('up');
  await say(`NIAN ${inParty ? 'JOINED YOUR PARTY' : 'IS WAITING IN THE COURTYARD'}! THE LIGHTS RUSH BACK ACROSS THE CITY.`);
  await ending(); save();
}
async function trainerFight(n) {
  const T = n.trainer; await say(`${T.name}: ${T.intro}`);
  const r = await battle(T.team.map(a => makeMon(...a)), { name: T.name });
  if (r !== 'win') return blackout();
  G.flags[T.id] = 1; G.money += T.money; await say(`${T.name}: ${T.outro}`); await say(`YOU GOT ${T.money} YUAN!`);
  if (flames() === 3 && T.id !== 'w4') await say('ALL THREE FLAMES BURN TOGETHER. THE BAY GATE IN THE EAST IS OPEN!');
}
async function blackout() {
  const lost = Math.floor(G.money * .1); G.money -= lost; healAll();
  Object.assign(G, { map: 'teahouse', x: 4, y: 5, dir: 'up' });
  await say(`YOU HURRIED BACK TO THE TEAHOUSE${lost ? ` AND DROPPED ${lost} YUAN ON THE WAY` : ''}. EVERYONE IS RESTED.`);
}
