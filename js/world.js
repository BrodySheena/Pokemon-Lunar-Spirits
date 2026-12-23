function grid(w, h, ch) { return Array.from({ length: h }, () => Array(w).fill(ch)); }
function area(t, x, y, w, h, ch) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) t[j][i] = ch; }
function put(t, ch, ...pts) { for (const [x, y] of pts) t[y][x] = ch; }
function room(w, h) { const t = grid(w, h, 'f'); area(t, 0, 0, w, 2, 'w'); area(t, 0, 0, 1, h, 'w'); area(t, w - 1, 0, 1, h, 'w'); area(t, 0, h - 1, w, 1, 'w'); return t; }

const LOOK = {
  hero: { coat: RED, hair: '#352a40', h: 'messy' }, granny: { coat: '#7c3fa8', hair: '#d8d0dc', x: 'bun', o: 'festival', legs: '#5a3a7a' }, host: { coat: '#3f9a68', hair: '#4a2a20', o: 'vest', h: 'side' },
  nurse: { coat: '#f79ab6', hair: '#6a3648', legs: '#f4eef4', o: 'apron', h: 'long', x: 'nurse' }, girl: { coat: '#f0b840', hair: '#3a2430', o: 'skirt', legs: '#c8505a', h: 'buns' },
  seller: { coat: '#e08a30', hair: '#1c1c30', o: 'apron' }, kid: { coat: '#4fb4ff', hair: '#2a1a30', x: 'cap', o: 'hoodie', legs: '#b0905c' }, coder: { coat: '#3a4468', hair: '#604030', o: 'hoodie', h: 'messy' },
  drummer: { coat: '#f2b632', hair: '#201830', legs: RED, x: 'band', o: 'festival', h: 'spiky' }, diver: { coat: '#2a9aa8', hair: '#301c18', x: 'goggles', o: 'tee' }, prof: { coat: '#eef2f0', hair: '#5a7a4a', legs: '#4a6a5a', x: 'glasses', o: 'lab', h: 'side' }, elder: { coat: '#8a4a38', hair: '#c0b8c4', x: 'beard', o: 'festival' },
};
const MAPS = {};
{
  // Rooms: x and y are tiles; furnish() lists what stands where and what you read when you look at it.
  let t = room(16, 10); put(t, 'd', [7, 9]);
  MAPS.home = { name: "GRANDMA'S HOUSE", t, music: 'town', indoor: true, wall: 'home', floor: 'wood', rugs: [[8, 4, 4, 3]], litter: [['slippers', 12.3, 4.1], ['cat', 8.2, 6.1], ['toy', 5.2, 7.4]], exits: { '7,9': ['town', 7, 8, 'down'] },
    npcs: [{ x: 6, y: 4, dir: 'down', look: LOOK.granny, talk: grandma }] };
  furnish(MAPS.home, [['kitchen', 1, 2, 'SOUP IS SIMMERING ON THE STOVE. IT SMELLS LIKE GINGER.'], ['fridge', 4, 2, 'DUMPLINGS, DUMPLINGS AND ONE LONELY CARROT.'], ['altar', 5, 2, 'ORANGES AND CANDLES, SET OUT FOR THE NEW YEAR.'], ['sofa', 7, 2, 'THE CUSHIONS REMEMBER EVERY NAP YOU EVER TOOK.'], ['wardrobe', 11, 2, 'GRANDMA HAS ALREADY IRONED YOUR FESTIVAL CLOTHES.'], ['bed', 13, 3, 'YOUR BED. THE QUILT IS STILL WARM.', 2],
    ['dining', 3, 6, 'KUMQUATS, TEA AND FOUR PLACES SET FOR DINNER.'], ['stool', 2, 6], ['stool', 5, 6], ['teatable', 9, 5, 'A POT OF TEA, STILL STEAMING.'], ['desk', 12, 7, 'YOUR DESK. A HALF-DRAWN MAP OF THE VILLAGE.'], ['stool', 11, 7], ['plant', 1, 8], ['plant', 14, 8]],
    [['window', 2], ['window', 8], ['scroll', 10]]);

  t = room(16, 10); area(t, 5, 4, 5, 1, 'k'); put(t, 'd', [7, 9]);
  MAPS.clinic = { name: 'SPIRIT CLINIC', t, music: 'town', indoor: true, wall: 'clinic', floor: 'clinic', rugs: [[6, 6, 3, 3, '#f2a0b8', '#fff4f8']], litter: [['tomes', 1.3, 7.3], ['toy', 4.3, 7.6]], exits: { '7,9': ['town', 22, 16, 'down'] },
    npcs: [{ x: 7, y: 3, dir: 'down', look: LOOK.nurse, talk: clinic }, { x: 4, y: 6, dir: 'right', look: LOOK.elder, talk: () => say('WATER DOUSES FIRE. FIRE BURNS GRASS. GRASS DRINKS WATER. LEARN THOSE THREE FIRST, AND YOU WILL VISIT HERE LESS OFTEN.') }] };
  furnish(MAPS.clinic, [['medcab', 1, 2, 'BALMS, TONICS AND PLASTERS IN EVERY SIZE.'], ['medcab', 3, 2, 'A LABEL SAYS: FOR VERY SMALL WINGS.'], ['healer', 9, 2, 'SIX LOTUS PADS, ONE FOR EACH OF YOUR SPIRITS. THEY FEEL WARM.'], ['aquarium', 12, 2, 'THREE GOLDFISH, VERY PLEASED WITH THEMSELVES.'], ['plant', 14, 2],
    ['ccntbell', 5, 4], ['ccnt', 6, 4], ['ccntpc', 7, 4], ['ccnt', 8, 4], ['ccntbell', 9, 4], ['sofa', 1, 6, 'THE WAITING SOFA. SOMEBODY LEFT A LITTLE FUR ON IT.'], ['cot', 11, 5, 'A CLEAN BED FOR A TIRED SPIRIT.'], ['drip', 13, 5, 'BEEP. BEEP. A STEADY, HAPPY HEARTBEAT.'], ['cot', 11, 7, 'THE BLANKET HAS TINY FLOWERS ON IT.'], ['drip', 13, 7, 'BEEP. BEEP. ALL IS WELL.'], ['plant', 1, 8], ['plant', 14, 8]],
    [['lotus', 5]]);

  t = room(16, 10); area(t, 5, 4, 5, 1, 'k'); put(t, 'd', [7, 9]);
  MAPS.store = { name: 'SPIRIT STORE', t, music: 'town', indoor: true, wall: 'store', floor: 'store', rugs: [[6, 6, 3, 3, '#c8343e']], exits: { '7,9': ['town', 29, 16, 'down'] },
    npcs: [{ x: 7, y: 3, dir: 'down', look: LOOK.seller, talk: shop }, { x: 10, y: 6, dir: 'right', look: LOOK.girl, talk: () => say('A GOLD ENVELOPE WORKS BETTER THAN A RED ONE, AND A JADE ONE WORKS BETTER STILL. TIRE THE SPIRIT OUT FIRST!') }] };
  furnish(MAPS.store, [['envrack', 1, 2, 'RED, GOLD AND JADE ENVELOPES, STACKED IN NEAT ROWS.'], ['baskets', 4, 2, 'SHOPPING BASKETS. TAKE ONE, OR WEAR ONE.'], ['cooler', 9, 2, 'COLD LYCHEE SODA AND PLUM JUICE.'], ['medrack', 11, 2, 'TONICS, TEAS AND BALMS. THE BOTTOM SHELF SMELLS OF LOTUS.'], ['plant', 14, 2],
    ['sjar', 5, 4], ['scnt', 6, 4], ['sreg', 7, 4], ['scnt', 8, 4], ['sjar', 9, 4], ['gondola', 2, 6, 'GINGER CANDY ON TOP, GINSENG BELOW.'], ['gondola', 2, 8, 'TODAY ONLY: THE SAME PRICES AS EVERY DAY.'], ['gondola', 11, 6, 'CANDY SHAPED LIKE BUDBAO. IT IS ALMOST TOO CUTE TO EAT.'], ['crates', 12, 8, 'NEW STOCK. ONE OF THE BOXES IS PURRING.'], ['plant', 14, 8]],
    [['sale', 5.5]]);

  t = room(18, 11); put(t, 'd', [8, 10]);
  MAPS.lab = { name: "BONSAI LAB", t, music: 'town', indoor: true, wall: 'lab', floor: 'lab', rugs: [[7, 4, 3, 6, '#3f8a7a', '#d8f4e8']], litter: [['papers', 11.2, 7.3], ['tomes', 14.2, 9.2], ['leaves', 10, 3.6], ['papers', 5.2, 6.2]], exits: { '8,10': ['town', 17, 8, 'down'] },
    npcs: [{ x: 8, y: 4, dir: 'down', look: LOOK.prof, gone: () => !G.party.length && !G.flags.prof, talk: professor }, { x: 13, y: 7, dir: 'down', look: LOOK.coder, talk: () => say(!G.party.length ? 'WEI: HE IS AT THE PAVILION, ON THE LAKE SOUTH OF THE BIG TREE.' : 'WEI: PROFESSOR BONSAI HAS LOGGED 23 KINDS OF SPIRIT IN THIS REGION. SEVERAL OF THEM HAVE EATEN HIS NOTES.') }] };
  furnish(MAPS.lab, [['cabinet', 1, 2, 'SAMPLES, LABELED IN VERY SMALL HANDWRITING.'], ['books', 2, 2, 'FIELD GUIDES. EVERY PAGE HAS A LEAF PRESSED IN IT.'], ['console', 4, 2, 'LIVE READINGS FROM LYCHEE PARK. SOMETHING OUT THERE IS JUMPING.'], ['planter', 11, 2, 'SEEDLINGS UNDER A GROW LAMP. THEY LEAN TOWARD YOU.'], ['cabinet', 14, 2, 'BOTTLES OF DEW, SORTED BY MORNING.'], ['bonsai', 15, 2, 'A 200 YEAR OLD BONSAI. IT HAS ITS OWN CHAIR AT DINNER.'], ['bonsai', 16, 2, 'THIS BONSAI IS WINNING.'], ['lamps3', 8, 2, 'THREE PAPER LANTERNS. SOMETHING INSIDE THEM IS BREATHING.'],
    ['bench', 2, 5, 'A MICROSCOPE, FLASKS AND NOTES ON GLOWING POLLEN.'], ['bench', 2, 8, 'FOUR TEST TUBES. ONE IS LABELED: SOUP, DO NOT TEST.'], ['stool', 3, 6], ['stool', 5, 8], ['tank', 1, 5, 'A SPROUT FLOATS IN THE TANK, FAST ASLEEP.'], ['scanner', 11, 5, 'THE SPIRIT SCANNER. IT HUMS WHEN YOU STAND CLOSE.'], ['tank', 14, 5, 'BUBBLES RISE PAST A TINY FERN.'], ['tank', 15, 5, 'THE LABEL SAYS: MOSS, PROBABLY.'], ['tank', 16, 5, 'SOMETHING IN HERE WAVED AT YOU.'],
    ['desk', 13, 8, 'THE RESEARCH DESK. CUPS OF COLD TEA HOLD DOWN THE PAPERS.'], ['plant', 1, 9], ['plant', 16, 9], ['books', 15, 7, 'A SHELF OF OLD SPIRIT DEX NOTEBOOKS.']],
    [['chart', 7], ['board', 8]]);

  const L = layoutTown(), wait = () => say('WILD SPIRITS LIVE PAST THE GATE! VISIT PROFESSOR BONSAI IN THE GREENHOUSE LAB FIRST.');
  MAPS.town = { name: 'LANTERN VILLAGE', t: L.t, g: L.g, P: L.P, music: 'town', day: true,
    b: [{ x: 4, y: 3, w: 7, h: 5, door: 3, style: 'house', wall: '#f2e6cc', roof: '#c25a3a', sign: 'HOME', to: ['home', 7, 8] },
      { x: 13, y: 3, w: 10, h: 5, door: 4, style: 'lab', sign: 'BONSAI LAB', to: ['lab', 8, 9] },
      { x: 19, y: 11, w: 6, h: 5, door: 3, style: 'clinic', sign: 'SPIRIT CLINIC', to: ['clinic', 7, 8] },
      { x: 26, y: 11, w: 6, h: 5, door: 3, style: 'store', sign: 'SPIRIT STORE', to: ['store', 7, 8] },
      { x: 23, y: 22, w: 6, h: 4, door: 3, style: 'house', wall: '#dfe6d8', roof: '#3f8a7a', shut: 'A NOTE ON THE DOOR: GONE TO THE FLOWER MARKET. BACK BEFORE MIDNIGHT!' }],
    signs: { '28,8': 'A BENCH FACING THE SPRING. THE WATER SOUNDS LIKE APPLAUSE.', '29,8': 'A BENCH FACING THE SPRING. THE WATER SOUNDS LIKE APPLAUSE.', '19,8': 'BONSAI LAB. SPIRITS WELCOME. PLEASE DO NOT WATER THE PROFESSOR.', '33,15': 'LANTERN VILLAGE. EAST: LYCHEE PARK.', ...Object.fromEntries([[20, 'LYCHEES, KUMQUATS AND POMELOS, PILED HIGH.'], [24, 'THE FISH LOOK AT YOU. YOU LOOK AT THE FISH.'], [29, 'BAMBOO STEAMERS FULL OF HOT BUNS. IT SMELLS AMAZING.']].flatMap(([x, s]) => [0, 1, 2].flatMap(i => [[`${x + i},19`, s], [`${x + i},20`, s]]))) },
    exits: { '35,16': ['park', 1, 12, 'right'], '35,17': ['park', 1, 13, 'right'] },
    npcs: [
      { x: 13, y: 12, dir: 'left', look: LOOK.kid, talk: () => say(G.flags.won ? 'THE LANTERNS ARE BACK! AND NIAN LET ME PET ITS HORN!' : 'HALF THE LANTERNS IN THE CITY WENT DARK LAST NIGHT. MY DAD SAYS IT IS THE WIRING. IT IS NOT THE WIRING.') },
      { x: 7, y: 22, dir: 'down', look: LOOK.elder, talk: () => say('I REMEMBER WHEN THIS WAS ALL FISHING BOATS. THE LAKE STILL REMEMBERS TOO. SIT A WHILE.') },
      { x: 6, y: 22, dir: 'down', look: LOOK.prof, gone: () => G.party.length || !G.flags.hunt || G.flags.prof, talk() { return pavilion(this); } },
      { x: 19, y: 22, dir: 'left', look: LOOK.drummer, talk: () => say('BIG MOVES COST QI. YOU GET 2 BACK EACH TURN, SO BUMP WHILE YOU CHARGE, THEN LET THE FIREWORKS GO!') },
      { x: 23, y: 19, dir: 'up', look: LOOK.seller, talk: () => say('FRESH TODAY! FRESH EVERY DAY! THE SPIRIT STORE ACROSS THE LANE HAS ENVELOPES AND MEDICINE. THE CLINIC NEXT DOOR HEALS FOR FREE!') },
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
  return firstSpirit();
}
async function grandma() {
  if (!G.party.length) { G.flags.gran = 1; const again = G.flags.told; G.flags.told = 1; if (again) return say(G.flags.hunt ? 'GRANDMA: THE PAVILION? THE PROFESSOR ALWAYS THINKS BEST NEAR WATER. MIND THE BOARDS, THEY ARE SLIPPERY.' : 'GRANDMA: THE LAB IS THE BIG BUILDING WITH THE GREENHOUSE, JUST UP THE ROAD. DO NOT KEEP HIM WAITING!');
    await say('GRANDMA: THERE YOU ARE, @ME. ANOTHER LANTERN JUST WENT OUT. THAT IS SEVEN ON OUR STREET.'); await say('GRANDMA: WHEN I WAS SMALL, MY GRANDMA SAID THE LANTERNS KEEP OLD NIAN ASLEEP. I THOUGHT IT WAS ONLY A STORY.'); await say('GRANDMA: THIS CAME FOR YOU. A LETTER, FROM PROFESSOR BONSAI. "COME TO THE LAB TONIGHT. THERE IS SOMEBODY I WANT YOU TO MEET."'); return say('GRANDMA: WELL, WHAT ARE YOU WAITING FOR? HIS LAB HAS THE GREENHOUSE, JUST UP THE ROAD. GO ON!'); }
  const r = await ask(G.flags.won ? 'GRANDMA: THE WHOLE CITY IS GLOWING. I AM SO PROUD OF YOU, @ME.' : `GRANDMA: YOU HAVE ${flames()} OF 3 FLAMES. EAT SOMETHING BEFORE YOU GO!`, ['REST', 'COURTYARD', 'BYE']);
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
  Object.assign(G, { map: 'clinic', x: 7, y: 5, dir: 'up' });
  await say(`YOU HURRIED BACK TO THE SPIRIT CLINIC${lost ? ` AND DROPPED ${lost} YUAN ON THE WAY` : ''}. EVERYONE IS RESTED.`);
}
