// ---- Silkwood Town: the first gym town, west of Lychee Park ----
// Built in 10 segments. Done so far: 1, the road into town, the ground and the trees. 2, the buildings, all still locked.
const SILK_GROUND = `
ggogggggggogggggggggoggggggggggggggogoogggogogggggogggggggggggg
ggoggggggggggggggggggoggggggggooggogggggggggggggggggggggggggggg
ggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggg
ggggggggggogggggggggggggggggggggggggggggggggggggggggggggggggggg
gggggggggggggoggogggggggggggggggggggggggggggggggggggggggggggggg
ogggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggg
ggggggggggggggggggggggggggggggggggggggogggggggggggggggggggggggg
ggggggggggggggggggggggggggggggggggggggggggggggggggggygggggggggg
ggggggggggggggggggggggggggggggggggggggggggggggyyyyyyyyyyyyyyygg
gggggggggggggggggggggggggggggggggggggggggggyyyyyyyyyyyyyyyyyyyy
yyggggggggggggggggggggggggggggggggggggggggyyyyyyyyyyyyyyyyyyyyy
yyyyyyyggggyggggggggggggggggggggggggggggyyyyyyyyggggggggggyyyyy
yyyyyyyyyygyggggogggggggggggggggggggggoyyyyyyyggggggggggggggggg
yyyyyyyyyyyyggggggggggggggggggggggggoyyyyyyyggggggggggggggggggg
gggggyyyyyyyyyggggggggggggggggggggggyyyyyyygggggggggggggggggggg
ggggogggyyyyyyyggggggggggggggggggggyyyyyyyggggggggggggggggggggg
ggggogggggyyyyyyggggggggggygggggggyyyyyyggogWWWWWWWWWWWWWWWWWWg
gggggggggggyyyyyygggggggggygggggggyyyyygggoWWWWWWWWWWWWWWWWWWWW
ggggggggoggoyyyyyyggggggggyggggooyyyyygggWWWWWWWWWWWWWWWWWWWWWW
gggggggggggggyyyyyyyggggggygggggyyyyygggWWWWWWWWWWWWWWWWWWWWWWW
ggogggggggggggyyyyyyyygyggygggoyyyyyygoWWWWWWWWWWWWWWWWWWWWWWWW
gggggggoggogggggyyyyyyyyygygggyyyyyygWWWWWWWWWWWWWWWWWWWWWWWWWW
gggggggggggggggggyyyyyyyyyyyyyyyyyyoWWWWWWWWWWWWWWggggggWWWWWWW
gggggggggoggggggggoyyyyyyyyyyyyyyyogWWWWWWWWWWWWggggggggggggWWW
gggggggggogggggggggggggyyyyyyyyyyggWWWWWWWWWWWWgggggggggggggggg
gggggggggggggggggggggggggyyyygggggWWWWWWWWWWWWggggggggggggggggg
ggggggggggggggggggoggggggyyyyggggWWWWWWWWWWWgggggggggggggggogoo
gggggggggggggggggggggggggyyyyggoWWWWWWWWWWWoggggggggggggggggggo
ggggWWWWWWWWWoggggggggggggyyyggWWWWWWWWWWWggggggggggggggggggggg
oWWWWWWWWWWWWWWWggggggggggyyyDWWWWWWWWWWWgggggggggggggggggggggg
WWWWWWWWWWWWWWWWWWggggggggyyDDWWWWWWWWWWggggggggggggggggggggggg
WWWWWWWWWWWWWWWWWWWWgggoggDDDDWWWWWWWWWWggggggggggggggggggggggg
WWWWWWWWWWWWWWWWWWWWWWgWWWDDDDWWWWWWWWWgggggggggggggggggggggggg
WWWWWWWWWWWWWWWWWWWWWWWWWDDDDDWWWWWWWWgggggggggggygggyyyyyygggg
WWWWWWWWWWWWWWWWWWWWWWWWWDDDDWWWWWWWWggggggggggggyyyyyyyyyyyyyy
WWWWWWggggWWWWWWWWWWWWWWDDDDDWWWWWWgggggggggggggyyyyyyyyyyyyyyy
WWWWggogggggWWWWWWWWWWWWDDDDWWWWWWggggggggggggyyyyyyyyyyyyyyyyy
WoggggggggggggWWWWWWWWWWDDDDWWWgggggggggggggyyyyyyyygggggggggyy
ggggggggggggggggWWWWWWWWDDDDyyygggggggggggyyyyyyyyggggggggggggg
gggggggggggggoggggggggggyyyyyyyyyyyyyyyyyyyyyyyygggggogogoggogg
gggggggggggggggggggggggggyyyyyyyyyyyyyyyyyyyyyygggggggggggggggg
ggggggggogggggggggggggggggggyyyyyyyyyyyyyyyyggggggogggggggggggg
gggogoggggggggggggggggggggggggggggoyyyyyogggggggggggggggggggggg
ggooggggggggggggggogggggggggggggggoogggggggggoggggggggggggggggg`.trim().split('\n'); // g grass, o flowers, y street, W water, D bridge

// Where everything grows: x,y,nudge for each plant, in tiles
const SILK_PLANTS = {
  mulberry: '0,2,3 10,2 13,2,-2 15,2 36,2,1 38,2,1 45,2,-2 11,4,3 14,4,2 36,6,1 36,10,-2 15,11,2 48,12,1 46,13,1 58,13,3 48,14,2 43,15,-1 58,15,2 5,16,3 0,17,1 2,17,2 4,18,1 1,19,3 29,19,-1 38,19,-2 8,20,1 10,20,1 0,21,1 12,21,-1 50,23,1 57,24,3 21,25,3 50,25,1 59,25 23,26,3 57,26 14,28,-2 19,28,1 21,28,-2 23,28,-2 16,29,1 42,29,3 20,30 22,30,1 40,31,2 42,31 42,33,-2 44,36,3 4,37 42,37,2 6,38,-2 12,38,1 56,38 59,38,-2 4,39,1 50,39,-1 0,40,-2 7,40,1 17,40,-1 19,40,1 21,40 48,40,-2 4,41,2 61,41,2 18,42,3 20,42,2 8,43,-1 10,43,-2 12,43 24,43,1 27,43 29,43,3 61,43,3',
  wisteria: '41,2,2 43,2,3 36,4,-1 15,6,3 15,9,-2 36,12,-2 0,15,-1 2,15,2 45,15,1 28,21,2 0,23,1 55,24,-2 0,25,2 52,25 61,25,3 29,26,-1 42,35,-2 2,38,-2 52,38,1 54,38,2 10,39 14,39,-1 2,40 9,41 13,41,3 1,42,-2 22,42 45,42,3 48,42,1 31,43,1',
  birch: '36,8,3 61,13,3 14,14,3 60,15,-2 7,17,3 40,17,-1 9,18,-2 6,19 53,23,3 48,24,2 19,25,3 31,26,3 55,26,3 0,27,-1 18,30,-1 24,31,2 40,33,-1 7,36,2 10,37 8,38,2 31,38,-2 61,39,3 11,41,2 6,42,1 15,42,-2 41,43,-2',
  bush: '0,0 6,0 9,0 11,0 12,0 14,0 41,0 53,0 60,0 3,1 5,1 7,1 22,1 0,9 50,12 5,19 27,19 28,19 2,21 54,25 60,26 3,28 18,28 9,35 17,41 24,41 4,42 4,43 15,43 33,43 48,43',
  fern: '15,0 17,0 22,0 23,0 20,1 29,1 56,1 38,7 4,14 16,14 47,14 42,15 12,19 15,21 54,24 33,25 0,28 24,29 22,31 62,32 0,38 33,38 16,39 54,39 56,39 47,40 43,42 20,43 40,43 47,43 50,43',
  azalea: '46,0 51,0 16,3 38,3 0,4 60,12 7,15 50,15 39,17 40,18 27,21 59,23 18,27 29,27 30,28 22,32 39,33 62,33 46,35 9,36 6,40 16,40 17,42 0,43 39,43',
  hydrangea: '3,0 21,0 48,0 52,0 17,1 47,2 38,10 45,13 0,18 27,18 9,21 52,23 12,27 2,28 47,41 7,43 19,43',
  gardenia: '13,0 47,0 59,0 13,13 16,15 47,15 48,15 62,15 5,21 19,26 11,27 62,29 21,31 38,33 23,39 58,39 17,43',
  lamp: '46,7,2 17,17,2 31,19,2 27,20,2 29,28,2 47,35,2 24,40,2',
};

// Every building: art and where its door sits in the picture (mid), its solid tiles, and the note on the locked door
const SILK_HOUSES = [
  { x: 18, y: 7, w: 17, h: 9, door: 8, art: 'silk_gym', mid: 136, drop: 4, note: 36, shut: 'SILKWOOD GYM. LEADER: MEI, THE YOUNG SILK WEAVER. A NOTE SAYS: THE LOOM IS BEING THREADED. OPENING SOON!' },
  { x: 8, y: 6, w: 6, h: 5, door: 3, style: 'clinic', sign: 'SPIRIT CLINIC', shut: 'SPIRIT CLINIC. A NOTE SAYS: FRESH SHEETS ARE ON THE WAY. OPENING SOON!' },
  { x: 49, y: 2, w: 6, h: 5, door: 3, style: 'store', sign: 'SPIRIT STORE', shut: 'SPIRIT STORE. A NOTE SAYS: STOCKING THE SHELVES. OPENING SOON!' },
  { x: 46, y: 27, w: 7, h: 6, door: 3, art: 'silk_shop', mid: 66, drop: 4, shut: 'THE SILK SHOP. A NOTE SAYS: THE DYE IS STILL DRYING. OPENING SOON!' },
  { x: 53, y: 10, w: 3, h: 5, door: 1, art: 'lm_shrine', mid: 36, note: 12, shut: 'THE LION SHRINE. A NOTE SAYS: THE LION IS RESTING. PLEASE COME BACK LATER.' },
  { x: 40, y: 4, w: 5, h: 5, door: 2, art: 'hs_garden', mid: 49, shut: 'MOON GATE GARDEN. A NOTE SAYS: OUT PICKING MULBERRY LEAVES.' },
  { x: 57, y: 2, w: 5, h: 6, door: 2, art: 'hs_timber', mid: 45, shut: 'TIMBER HOUSE. A NOTE SAYS: GONE TO MARKET. BACK BY DINNER.' },
  { x: 55, y: 28, w: 5, h: 5, door: 2, art: 'hs_horse', mid: 47, shut: 'WHITE WALL HOUSE. A NOTE SAYS: PLEASE KNOCK SOFTLY. THE SILKWORMS ARE ASLEEP.' },
  { x: 2, y: 5, w: 5, h: 6, door: 2, art: 'hs_qilou', mid: 41, shut: 'ARCADE SHOPHOUSE. A NOTE SAYS: CLOSED TODAY. VISITING MY SISTER.' },
  { x: 35, y: 35, w: 5, h: 4, door: 2, art: 'hs_court', mid: 49, shut: 'COURTYARD HOUSE. A NOTE SAYS: SWEEPING FOR THE NEW YEAR. NO VISITORS YET!' },
  { x: 20, y: 16, w: 5, h: 4, door: 2, art: 'hs_glass', mid: 45, shut: 'GREENHOUSE. A NOTE SAYS: WATERING TIME. MIND THE PUDDLES.' },
];

// Trees that only grow around here
function buildSilkTrees() {
  const LEAFY = { birch: ['#3a6a2c','#56903a','#7cb44a','#a0cf5e','#c4e47e','#e6f6b0'], wist: ['#3a2470','#54389c','#7452c4','#9676e0','#b89cf4','#dccaff'] };
  const T = (n, w, h, fn) => prop(n, w, h, b => { b.el(w / 2, h - 3.5, w * .38, 3, 'rgba(20,30,70,.3)'); fn(b); }, 2);
  const tk = (b, x, y, w, h, k = BARK) => { b.r(x - .5, y, w + 1, h, k[0]); b.r(x, y, w, h, k[1]); b.r(x, y, w * .35, h, k[2] || mix(k[1], '#ffffff', .25)); b.r(x - 1.5, y + h - 1.5, w + 3, 1.5, k[0]); };
  prop('mulberry',36,40,b=>{b.el(18,36,13,3,'rgba(20,30,70,.3)');b.r(15,22,6,14,BARK[0]);b.r(16,22,3,14,BARK[1]);foliage(b,18,15,16,13,190,301,['#1d4a28','#2f6b30','#4a8c38','#6fae44','#98cc58','#cdea88']);for(let i=0;i<9;i++){const x=6+(i*7)%25,y=8+(i*5)%16;b.el(x,y,1.8,2.6,'#b8a888');b.el(x,y,1.3,2.2,'#fffaec')}}, 2);
  T('birch',30,54,b=>{const W=['#8a8a94','#f4f2ee','#ffffff'];tk(b,13,24,4.5,27,W);for(let i=0;i<6;i++)b.r([13,15.6,14,13,15.8,14.2][i],27+i*4,[1.6,1.4,1.2,1.8,1.2,1.5][i],.8,'#5a5462');foliage(b,15,24,11,7,70,61,LEAFY.birch,2);foliage(b,15,13,12.5,11,120,62,LEAFY.birch,2)});
  T('wisteria',50,52,b=>{tk(b,21,22,7,27);foliage(b,25,13,21,10,200,81,LEAFY.wist,2.2);for(let i=0;i<13;i++){const x=6+i*3.2,l=12+hash(i,3)%13;for(let j=0;j<l;j+=2)b.el(x+(j%4?.4:-.4),18+j,2.1-j*.06,1.7,LEAFY.wist[(i+j/2|0)%3+2])}});
}

{
  const W = SILK_GROUND[0].length, H = SILK_GROUND.length, g = SILK_GROUND.map(r => [...r]), t = g.map(r => r.slice()), P = [];
  for (const k in SILK_PLANTS) for (const s of SILK_PLANTS[k].split(' ')) {
    const [x, y, dx = 0] = s.split(',').map(Number); P.push({ k, x: x * 16 + dx, y: y * 16 + 16, foot: y * 16 });
    t[y][x] = 'X'; if (['mulberry', 'wisteria', 'birch'].includes(k) && x + 1 < W) t[y][x + 1] = 'X'; // tree trunks are two tiles wide
  }
  area(t, 21, 3, 11, 4, 'X'); area(t, 24, 2, 5, 1, 'X'); // the top of the loom, behind the gym
  P.push({ k: 'sign', x: 60 * 16 - 3, y: 33 * 16 + 16, foot: 33 * 16 }); t[33][60] = 'X';
  MAPS.silk = { id: 'silk', name: 'SILKWOOD TOWN', w: W, h: H, t, g, P, b: SILK_HOUSES.map(b => ({ note: 17, ...b })), npcs: [], music: 'town', day: true, build() { buildSilkTrees(); buildSilkHouses(); },
    ducks: [[0, 60, 524, 70], [1, 790, 300, 60], [2, 190, 540, 50]],
    signs: { '60,33': 'SILKWOOD TOWN. EVERY THREAD HAS A STORY. EAST: LYCHEE PARK.' },
    exits: Object.fromEntries([34, 35, 36, 37].map(y => [`${W - 1},${y}`, ['park', 1, y < 36 ? 5 : 6, 'right']])) };

  // The way out of Lychee Park: the west path, drawn in wilds.js
  const park = MAPS.park;
  Object.assign(park.exits, { '0,5': ['silk', W - 2, 35, 'left'], '0,6': ['silk', W - 2, 36, 'left'] });
  park.signs = { ...park.signs, '1,4': 'A SIGN HANGS FROM THE LANTERN. WEST: SILKWOOD TOWN.', '1,7': 'A SIGN HANGS FROM THE LANTERN. WEST: SILKWOOD TOWN.' };
}
