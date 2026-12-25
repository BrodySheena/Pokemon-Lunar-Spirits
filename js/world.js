function grid(w, h, ch) { return Array.from({ length: h }, () => Array(w).fill(ch)); }
function area(t, x, y, w, h, ch) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) t[j][i] = ch; }
function put(t, ch, ...pts) { for (const [x, y] of pts) t[y][x] = ch; }
function room(w, h) { const t = grid(w, h, 'f'); area(t, 0, 0, w, 2, 'w'); area(t, 0, 0, 1, h, 'w'); area(t, w - 1, 0, 1, h, 'w'); area(t, 0, h - 1, w, 1, 'w'); return t; }

const LOOK = {
  hero: { coat: RED, hair: '#352a40', h: 'messy' }, granny: { coat: '#7c3fa8', hair: '#d8d0dc', x: 'bun', o: 'festival', legs: '#5a3a7a' }, host: { coat: '#3f9a68', hair: '#4a2a20', o: 'vest', h: 'side' },
  nurse: { coat: '#f79ab6', hair: '#6a3648', legs: '#f4eef4', o: 'apron', h: 'long', x: 'nurse' }, girl: { coat: '#f0b840', hair: '#3a2430', o: 'skirt', legs: '#c8505a', h: 'buns' },
  seller: { coat: '#e08a30', hair: '#1c1c30', o: 'apron' }, kid: { coat: '#4fb4ff', hair: '#2a1a30', x: 'cap', o: 'hoodie', legs: '#b0905c' }, coder: { coat: '#3a4468', hair: '#604030', o: 'hoodie', h: 'messy' },
  drummer: { coat: '#f2b632', hair: '#201830', legs: RED, x: 'band', o: 'festival', h: 'spiky' }, diver: { coat: '#2a9aa8', hair: '#26304e', h: 'short', x: 'goggles', o: 'tee', legs: '#24507a' }, prof: { coat: '#eef2f0', hair: '#5a7a4a', legs: '#4a6a5a', x: 'glasses', o: 'lab', h: 'side' }, elder: { coat: '#8a4a38', hair: '#c0b8c4', x: 'beard', o: 'festival' },
  // everybody else in the region, so no two people look the same
  auntie: { coat: '#c8646e', hair: '#5a4a52', x: 'glasses', o: 'vest', h: 'short', legs: '#4a3a4a' }, shopper: { coat: '#6a5ac8', hair: '#7a3a24', o: 'jacket', h: 'pony', legs: '#2e3558' }, fishwife: { coat: '#3a86a8', hair: '#2a2438', o: 'apron', h: 'pony' }, baker: { coat: '#c89a5a', hair: '#8a4a2a', o: 'apron', x: 'cap', h: 'short' }, fan: { coat: '#c04a90', hair: '#e8a03a', o: 'tee', h: 'spiky', legs: '#3a3a5a' },
  guard1: { coat: '#2e5a9a', hair: '#1c1a28', o: 'vest', h: 'short', x: 'band', legs: '#22304e' }, guard2: { coat: '#2e5a9a', hair: '#6a4028', o: 'vest', h: 'pony', legs: '#22304e' }, florist: { coat: '#e88ab0', hair: '#4a3020', o: 'long', h: 'long', legs: '#f0e8dc' }, teaman: { coat: '#5a7a4a', hair: '#9a9298', o: 'festival', h: 'side', legs: '#3a4a34' }, peddler: { coat: '#9a5a34', hair: '#3a2a24', o: 'hoodie', x: 'pack', h: 'messy', legs: '#5a4a3a' },
  mei: { coat: '#58a848', hair: '#4a2a20', h: 'buns', o: 'skirt', legs: '#f0e2b8' }, bo: { coat: '#f0b820', hair: '#604030', h: 'messy', o: 'hoodie', x: 'glasses', legs: '#2a3050' },
};
const MAPS = {};
{
  // Rooms: x and y are tiles; furnish() lists what stands where and what you read when you look at it.
  let t = room(16, 10); put(t, 'd', [7, 9]);
  MAPS.home = { name: "GRANDMA'S HOUSE", t, music: 'town', indoor: true, wall: 'home', floor: 'wood', rugs: [[8, 4, 4, 3]], litter: [['slippers', 12.3, 4.1], ['cat', 8.2, 6.1], ['toy', 5.2, 7.4]], exits: { '7,9': ['lantern', 12, 9, 'down'] },
    npcs: [{ x: 6, y: 4, dir: 'down', look: LOOK.granny, talk: grandma }] };
  furnish(MAPS.home, [['kitchen', 1, 2, 'SOUP IS SIMMERING ON THE STOVE. IT SMELLS LIKE GINGER.'], ['fridge', 4, 2, 'DUMPLINGS, DUMPLINGS AND ONE LONELY CARROT.'], ['altar', 5, 2, 'ORANGES AND CANDLES, SET OUT FOR THE NEW YEAR.'], ['sofa', 7, 2, 'THE CUSHIONS REMEMBER EVERY NAP YOU EVER TOOK.'], ['wardrobe', 11, 2, 'GRANDMA HAS ALREADY IRONED YOUR FESTIVAL CLOTHES.'], ['bed', 13, 3, 'YOUR BED. THE QUILT IS STILL WARM.', 2],
    ['dining', 3, 6, 'KUMQUATS, TEA AND FOUR PLACES SET FOR DINNER.'], ['stool', 2, 6], ['stool', 5, 6], ['teatable', 9, 5, 'A POT OF TEA, STILL STEAMING.'], ['desk', 12, 7, 'YOUR DESK. A HALF-DRAWN MAP OF THE VILLAGE.'], ['stool', 11, 7], ['plant', 1, 8], ['plant', 14, 8]],
    [['window', 2], ['window', 8], ['scroll', 10]]);

  t = room(16, 10); area(t, 5, 4, 5, 1, 'k'); put(t, 'd', [7, 9]);
  MAPS.clinic = { name: 'SPIRIT CLINIC', t, music: 'town', indoor: true, wall: 'clinic', floor: 'clinic', rugs: [[6, 6, 3, 3, '#f2a0b8', '#fff4f8']], litter: [['tomes', 1.3, 7.3], ['toy', 4.3, 7.6]], exits: {},
    npcs: [{ x: 7, y: 3, dir: 'down', look: LOOK.nurse, talk: clinic }, { x: 4, y: 6, dir: 'right', look: LOOK.auntie, talk: () => say('WATER DOUSES FIRE. FIRE BURNS GRASS. GRASS DRINKS WATER. LEARN THOSE THREE FIRST, AND YOU WILL VISIT HERE LESS OFTEN.') }] };
  furnish(MAPS.clinic, [['medcab', 1, 2, 'BALMS, TONICS AND PLASTERS IN EVERY SIZE.'], ['medcab', 3, 2, 'A LABEL SAYS: FOR VERY SMALL WINGS.'], ['healer', 9, 2, 'SIX LOTUS PADS, ONE FOR EACH OF YOUR SPIRITS. THEY FEEL WARM.'], ['aquarium', 12, 2, 'THREE GOLDFISH, VERY PLEASED WITH THEMSELVES.'], ['plant', 14, 2],
    ['ccntbell', 5, 4], ['ccnt', 6, 4], ['ccntpc', 7, 4], ['ccnt', 8, 4], ['ccntbell', 9, 4], ['sofa', 1, 6, 'THE WAITING SOFA. SOMEBODY LEFT A LITTLE FUR ON IT.'], ['cot', 11, 5, 'A CLEAN BED FOR A TIRED SPIRIT.'], ['drip', 13, 5, 'BEEP. BEEP. A STEADY, HAPPY HEARTBEAT.'], ['cot', 11, 7, 'THE BLANKET HAS TINY FLOWERS ON IT.'], ['drip', 13, 7, 'BEEP. BEEP. ALL IS WELL.'], ['plant', 1, 8], ['plant', 14, 8]],
    [['lotus', 5]]);

  t = room(16, 10); area(t, 5, 4, 5, 1, 'k'); put(t, 'd', [7, 9]);
  MAPS.store = { name: 'SPIRIT STORE', t, music: 'town', indoor: true, wall: 'store', floor: 'store', rugs: [[6, 6, 3, 3, '#c8343e']], exits: {},
    npcs: [{ x: 7, y: 3, dir: 'down', look: LOOK.seller, talk: shop }, { x: 10, y: 6, dir: 'right', look: LOOK.shopper, talk: () => say('A GOLD LANTERN WORKS BETTER THAN A RED ONE, AND A JADE ONE WORKS BETTER STILL. TIRE THE SPIRIT OUT FIRST!') }] };
  furnish(MAPS.store, [['envrack', 1, 2, 'RED, GOLD AND JADE LANTERN BALLS, STACKED IN NEAT ROWS.'], ['baskets', 4, 2, 'SHOPPING BASKETS. TAKE ONE, OR WEAR ONE.'], ['cooler', 9, 2, 'COLD LYCHEE SODA AND PLUM JUICE.'], ['medrack', 11, 2, 'TONICS, TEAS AND BALMS. THE BOTTOM SHELF SMELLS OF LOTUS.'], ['plant', 14, 2],
    ['sjar', 5, 4], ['scnt', 6, 4], ['sreg', 7, 4], ['scnt', 8, 4], ['sjar', 9, 4], ['gondola', 2, 6, 'GINGER CANDY ON TOP, GINSENG BELOW.'], ['gondola', 2, 8, 'TODAY ONLY: THE SAME PRICES AS EVERY DAY.'], ['gondola', 11, 6, 'CANDY SHAPED LIKE BUDBAO. IT IS ALMOST TOO CUTE TO EAT.'], ['crates', 12, 8, 'NEW STOCK. ONE OF THE BOXES IS PURRING.'], ['plant', 14, 8]],
    [['sale', 5.5]]);

  t = room(18, 11); put(t, 'd', [8, 10]);
  MAPS.lab = { name: "BONSAI LAB", t, music: 'town', indoor: true, wall: 'lab', floor: 'lab', rugs: [[7, 4, 3, 6, '#3f8a7a', '#d8f4e8']], litter: [['papers', 11.2, 7.3], ['tomes', 14.2, 9.2], ['leaves', 10, 3.6], ['papers', 5.2, 6.2]], exits: { '8,10': ['lantern', 25, 8, 'down'] },
    npcs: [{ x: 8, y: 4, dir: 'down', look: LOOK.prof, gone: () => !G.party.length && !G.flags.prof, talk: professor }, { x: 13, y: 7, dir: 'down', look: LOOK.coder, talk: () => say(!G.party.length ? 'WEI: HE IS AT THE PAVILION, ON THE LAKE SOUTH OF THE BIG TREE.' : 'WEI: PROFESSOR BONSAI THINKS THERE ARE 100 KINDS OF SPIRIT IN DENGHAI. SEVERAL OF THEM HAVE EATEN HIS NOTES.') }] };
  furnish(MAPS.lab, [['cabinet', 1, 2, 'SAMPLES, LABELED IN VERY SMALL HANDWRITING.'], ['books', 2, 2, 'FIELD GUIDES. EVERY PAGE HAS A LEAF PRESSED IN IT.'], ['console', 4, 2, 'LIVE READINGS FROM LYCHEE PARK. SOMETHING OUT THERE IS JUMPING.'], ['planter', 11, 2, 'SEEDLINGS UNDER A GROW LAMP. THEY LEAN TOWARD YOU.'], ['cabinet', 14, 2, 'BOTTLES OF DEW, SORTED BY MORNING.'], ['bonsai', 15, 2, 'A 200 YEAR OLD BONSAI. IT HAS ITS OWN CHAIR AT DINNER.'], ['bonsai', 16, 2, 'THIS BONSAI IS WINNING.'], ['lamps3', 8, 2, 'THREE PAPER LANTERNS. SOMETHING INSIDE THEM IS BREATHING.'],
    ['bench', 2, 5, 'A MICROSCOPE, FLASKS AND NOTES ON GLOWING POLLEN.'], ['bench', 2, 8, 'FOUR TEST TUBES. ONE IS LABELED: SOUP, DO NOT TEST.'], ['stool', 3, 6], ['stool', 5, 8], ['tank', 1, 5, 'A SPROUT FLOATS IN THE TANK, FAST ASLEEP.'], ['scanner', 11, 5, 'THE SPIRIT SCANNER. IT HUMS WHEN YOU STAND CLOSE.'], ['tank', 14, 5, 'BUBBLES RISE PAST A TINY FERN.'], ['tank', 15, 5, 'THE LABEL SAYS: MOSS, PROBABLY.'], ['tank', 16, 5, 'SOMETHING IN HERE WAVED AT YOU.'],
    ['desk', 13, 8, 'THE RESEARCH DESK. CUPS OF COLD TEA HOLD DOWN THE PAPERS.'], ['plant', 1, 9], ['plant', 16, 9], ['books', 15, 7, 'A SHELF OF OLD SPIRIT DEX NOTEBOOKS.']],
    [['chart', 7], ['board', 8]]);
}
for (const id in MAPS) { const m = MAPS[id]; m.id = id; m.h = m.t.length; m.w = m.t[0].length; m.b = m.b || []; }

const badges = () => [1, 2, 3, 4, 5, 6, 7, 8].filter(n => G.flags['b' + n]).length;
const map = () => MAPS[G.map];
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
const npcAt = (x, y) => map().npcs.find(n => !(n.gone && n.gone()) && (n.big ? Math.abs(x - n.x) <= 1 && (y === n.y || y === n.y + 1) : n.x === x && n.y === y));
function tileAt(x, y) { const m = map(), c = m.t[y] && m.t[y][x]; return c === 'B' && (!m.wall || !m.wall()) ? '.' : c; }
function buildingAt(x, y) { return map().b.find(b => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h); }
function blocked(x, y) { const c = tileAt(x, y); return !c || (SOLID.has(c) && !(c === 'W' && G.surf)) || !!buildingAt(x, y) || !!npcAt(x, y); }

function healAll() { G.party.forEach(m => { m.hp = maxHp(m); m.pp = {}; m.st = null; }); }
function gain(sp, lv) {
  const m = makeMon(sp, lv); receive(m); return m;
}
function receive(m) { G.seen[m.sp] = G.owned[m.sp] = 1; if (G.party.length < 6) { G.party.push(m); return true; } G.yard.push(m); return false; }

async function professor() {
  if (!G.party.length) return firstSpirit(); const n = Object.keys(G.owned).length, F = G.flags, due = Math.floor(n / 10), got = F.prize || 0;
  if (due > got) { F.prize = got + 1; const k = ['gold', 'candy', 'moonstone', 'jade', 'shell', 'balm', 'sparkstone', 'tiger', 'pearlstone', 'string'][got], many = ITEMS[k].price ? 5 : 1; G.bag[k] += many; Sound.sfx('up'); await say(`PROFESSOR BONSAI: ${(got + 1) * 10} SPIRITS CAUGHT! YOU EARNED THIS.`); return say(`YOU GOT ${many} X ${ITEMS[k].name}!`); }
  await say(F.won ? 'PROFESSOR BONSAI: YOU INVITED NIAN HOME? WHY DID NOBODY EVER THINK OF THAT?' : 'PROFESSOR BONSAI: EVERY 10 SPIRITS YOU CATCH, I HAVE A PRIZE FOR YOU.'); return say(`PROFESSOR BONSAI: ${n} OF ${DEX.length} SO FAR. OPEN THE SPIRIT DEX FROM YOUR MENU ANY TIME!`);
}
async function grandma() {
  if (!G.party.length) { G.flags.gran = 1; const again = G.flags.told; G.flags.told = 1; if (again) return say(G.flags.hunt ? 'GRANDMA: THE PAVILION? THE PROFESSOR ALWAYS THINKS BEST NEAR WATER. MIND THE BOARDS, THEY ARE SLIPPERY.' : 'GRANDMA: THE LAB IS THE BIG BUILDING WITH THE GREENHOUSE, JUST UP THE ROAD. DO NOT KEEP HIM WAITING!');
    await say('GRANDMA: THERE YOU ARE, @ME. ANOTHER LANTERN JUST WENT OUT. THAT IS SEVEN ON OUR STREET.'); await say('GRANDMA: WHEN I WAS SMALL, MY GRANDMA SAID THE LANTERNS KEEP OLD NIAN ASLEEP. I THOUGHT IT WAS ONLY A STORY.'); await say('GRANDMA: THIS CAME FOR YOU. A LETTER, FROM PROFESSOR BONSAI. "COME TO THE LAB TONIGHT. THERE IS SOMEBODY I WANT YOU TO MEET."'); return say('GRANDMA: WELL, WHAT ARE YOU WAITING FOR? HIS LAB HAS THE GREENHOUSE, JUST UP THE ROAD. GO ON!'); }
  const F = G.flags, r = await ask(F.won ? 'GRANDMA: IT CAME HOME FOR DINNER, @ME. ALL THESE YEARS, AND NOBODY HAD EVER SET A PLACE FOR IT.' : F.stone ? 'GRANDMA: SO YOU SAW THE STONE. I WAS THE LAST KEEPER OF ITS SHRINE. I FORGOT TO LIGHT THE LANTERN, JUST ONCE.' : `GRANDMA: ${badges()} OF 8 BADGES. THE ROAD IS LONG, SO EAT SOMETHING FIRST!`, ['REST', 'BYE']);
  if (r === 0) { healAll(); G.rest = 'home'; Sound.sfx('heal'); await say('YOU HAD SOUP. EVERYONE FEELS WONDERFUL.'); }
}
// Spirits that do not fit in the party wait in the storage box, which every clinic can open.
async function storage() {
  while (true) {
    if (!G.yard.length && G.party.length < 2) return say('THE STORAGE BOX IS EMPTY. SPIRITS BEYOND YOUR PARTY OF 6 WAIT HERE.');
    const r = await ask(`STORAGE BOX: ${G.yard.length} OF 300.`, ['TAKE ONE OUT', 'PUT ONE IN', 'DONE']); if (r < 0 || r === 2) return;
    if (r === 0) {
      if (!G.yard.length) { await say('NOBODY IS IN THE BOX.'); continue; } const a = await pickMon(G.yard, 'TAKE OUT', { rows: 9 }); if (a < 0) continue;
      if (G.party.length < 6) { G.party.push(G.yard.splice(a, 1)[0]); await say('IT RUNS TO YOUR SIDE!'); continue; }
      const b = await pickMon(G.party, 'SWAP WITH'); if (b < 0) continue; [G.yard[a], G.party[b]] = [G.party[b], G.yard[a]]; await say('THEY SWAPPED PLACES.');
    } else { if (G.party.length < 2) { await say('KEEP AT LEAST ONE SPIRIT WITH YOU.'); continue; } const b = await pickMon(G.party, 'PUT AWAY'); if (b < 0) continue; if (!G.party.some((m, i) => i !== b && m.hp > 0)) { await say('THE OTHERS ARE TOO TIRED TO GO ON WITHOUT IT.'); continue; } G.yard.push(G.party.splice(b, 1)[0]); await say('IT CURLS UP IN THE BOX.'); }
  }
}
async function trainerFight(n) {
  const T = n.trainer; await say(`${T.name}: ${T.intro}`);
  const r = await battle(T.team.map(a => makeMon(...a)), { name: T.name, look: n.look, boss: T.boss });
  if (r !== 'win') { await blackout(); return false; }
  G.flags[T.id] = 1; const pay = T.money * (G.party.some(m => m.hold === 'coin') ? 2 : 1); G.money += pay; await say(`${T.name}: ${T.outro}`); await say(`YOU GOT ${pay} YUAN!`);
  if (T.after) await T.after(n); return true;
}
// Nobody left standing: you wake up at the last place you rested
async function blackout() {
  const lost = Math.floor(G.money * .1); G.money -= lost; G.surf = false; healAll(); dropJin();
  Object.assign(G, G.rest === 'home' ? { map: 'home', x: 7, y: 5, dir: 'down' } : { map: `clinic@${G.rest || 'lantern'}`, x: 7, y: 5, dir: 'up' }); enter();
  await say(`YOU HURRIED BACK TO ${G.rest === 'home' ? "GRANDMA'S HOUSE" : 'THE SPIRIT CLINIC'}${lost ? ` AND DROPPED ${lost} YUAN ON THE WAY` : ''}. EVERYONE IS RESTED.`);
}
