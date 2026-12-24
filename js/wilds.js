// ---- Lychee Park and the Bay Promenade: winding paths, mixed trees, tall grass and water ----
// Trees that grow out here
function buildWildTrees() {
const T=(n,w,h,fn)=>prop(n,w,h,b=>{b.el(w/2,h-3.5,w*.38,3,'rgba(20,30,70,.3)');fn(b)},2),tk=(b,x,y,w,h,k=BARK)=>{b.r(x-.5,y,w+1,h,k[0]);b.r(x,y,w,h,k[1]);b.r(x,y,w*.35,h,k[2]||mix(k[1],'#ffffff',.25));b.r(x-1.5,y+h-1.5,w+3,1.5,k[0])};
const R={oak:['#12351f','#1c4c28','#2a6630','#3c803a','#5a9c48','#86bc64'],kapok:['#6a1c10','#a83418','#dc5420','#f87a30','#ffa04c','#ffd08a']};
T('oak',56,56,b=>{tk(b,23,32,10,21);b.r(16,34,9,3,BARK[1]);b.r(31,33,9,3,BARK[1]);foliage(b,14,27,13,10,120,51,R.oak);foliage(b,42,26,13,10,120,52,R.oak);foliage(b,28,16,20,14,240,53,R.oak)});
T('kapok',40,60,b=>{tk(b,17,24,6,33,['#4a3a34','#8a7468','#b49c8c']);for(const[x,y,w]of[[6,30,12],[22,26,13],[9,18,10],[22,14,10]])b.r(x,y,w,2,'#8a7468');for(const[x,y]of[[7,28],[34,24],[10,15],[31,11],[20,7],[20,20]])foliage(b,x,y,6.4,5,34,91+x,R.kapok,2)});
prop('tallgrass',18,14,b=>{for(let i=0;i<16;i++){const x=1+i,h=7+(i*5)%6;b.r(x,13-h,1,h,LEAF[1+i%4]);b.r(x+(i%2?.5:-.5),13-h,.5,2,LEAF[5])}},2);
prop('baygate',22,40,({r})=>{r(2,36,18,3,'rgba(20,30,70,.3)');for(const x of[2,16]){r(x,4,4,34,'#5a0f1c');r(x+.5,4,3,34,'#c22c34');r(x+.5,4,1,34,'#ff7a6a');r(x-1,1,6,4,GOLD);}for(const y of[10,18,26])r(5,y,12,3,'#c22c34'),r(5,y,12,1,'#ff7a6a');for(const x of[8,13])r(x,8,1.5,28,GOLD);r(8,16,7,8,'#5a0f1c');r(9,17,5,6,GOLD);r(11,18.5,1,3,'#5a0f1c')},2);
}

// line: points the path bends through   water, grass, open: [x, y, half width, half height]   props: [picture, x, y, tile it leaves, nudge]
function wildMap(m, { paths, water, grass, open = [], kinds, props }) {
  const w = m.w, h = m.h, g = grid(w, h, 'g'), P = [], inside2 = ([cx, cy, a, b], x, y, wob) => ((x + .5 - cx) / a) ** 2 + ((y + .5 - cy) / b) ** 2 + (rand(x * 3, y * 5) - .5) * wob < 1;
  const each = fn => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) fn(x, y); };
  each((x, y) => { if (water.some(q => inside2(q, x, y, .12))) g[y][x] = 'W'; });
  const lay = (x, y) => { if (g[y] && g[y][x]) g[y][x] = 'WD'.includes(g[y][x]) ? 'D' : 'y'; };
  for (const L of paths) for (let i = 0; i + 1 < L.length; i++) {
    const p = [L[Math.max(0, i - 1)], L[i], L[i + 1], L[Math.min(L.length - 1, i + 2)]];
    for (let k = 0; k <= 40; k++) { const u = k / 40, f = q => .5 * (2 * p[1][q] + (p[2][q] - p[0][q]) * u + (2 * p[0][q] - 5 * p[1][q] + 4 * p[2][q] - p[3][q]) * u * u + (3 * p[1][q] - p[0][q] - 3 * p[2][q] + p[3][q]) * u ** 3), x = Math.round(f(0)), y = Math.round(f(1)); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) lay(x + a, y + b); }
  }
  each((x, y) => { if (open.some(q => inside2(q, x, y, 0))) lay(x, y); if (g[y][x] === 'g' && hash(x * 11, y * 7) % 19 === 0) g[y][x] = 'o'; });
  const t = g.map(r => r.slice()), keep = new Set(m.npcs.flatMap(n => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => `${n.x + a},${n.y + b}`)));
  const at = (x, y) => (t[y] || [])[x], add = (k, x, y, dx = 0, dy = 0) => P.push({ k, x: x * 16 + dx, y: y * 16 + 16 + dy, foot: y * 16 });
  for (const [k, x, y, ch = 'X', dx = 0, gone] of props) { add(k, x, y, dx); if (gone) P[P.length - 1].gone = gone; if (ch) t[y][x] = ch; if (k === 'bench') t[y][x + 1] = 'X'; }
  each((x, y) => { if ('go'.includes(at(x, y)) && !keep.has(`${x},${y}`) && x > 1 && y > 2 && x < w - 2 && y < h - 2 && grass.some(q => inside2(q, x, y, .25))) { t[y][x] = '"'; g[y][x] = 'g'; add('tallgrass', x, y, -1, 1); } });
  // trees fill the edges and dot the meadows, but never hang over a path, a person or the tall grass
  const free = (x, y) => 'go'.includes(at(x, y) || '-') && !keep.has(`${x},${y}`), used = new Set();
  for (let y = 1; y < h; y++) for (let x = 0; x < w - 1; x++) {
    const edge = x < 2 || x > w - 4 || y < 4 || y > h - 3; if (!free(x, y) || !free(x + 1, y) || hash(x * 5 + 3, y * 9) % 100 >= (edge ? 78 : 24)) continue;
    let ok = true; for (let j = 1; j < 3; j++) for (let i = 0; i < 2; i++) if ('yD"'.includes(at(x + i, y - j) || 'X') || keep.has(`${x + i},${y - j}`)) ok = false; if (!ok || used.has(`${x},${y - 1}`)) continue;
    let k = kinds[hash(x + 7, y * 3) % kinds.length]; if (used.last === k) k = kinds[(kinds.indexOf(k) + 1) % kinds.length]; used.last = k; used.add(`${x},${y}`); P.push({ k, big: 1, x: x * 16, y: y * 16 + 19, foot: y * 16 }); t[y][x] = t[y][x + 1] = 'X';
  }
  each((x, y) => { if (free(x, y) && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => 'yD"'.includes(at(x + a, y + b) || 'X')) && hash(x * 3, y * 13) % 5 === 0) { add(['bush', 'azalea', 'fern', 'gardenia', 'hydrangea', 'mushrooms', 'boulder'][hash(y, x) % 6], x, y, -1); t[y][x] = 'X'; } });
  each((x, y) => { if ((x === 0 || y === 0 || x === w - 1 || y === h - 1) && !'yG'.includes(t[y][x])) t[y][x] = 'X'; });
  Object.assign(m, { g, t, P, day: true, ducks: [], build() { buildWildTrees(); for (const p of P) if (p.big) p.x += 16 - PROP[p.k].w / 2; } }); // wide trees are centered on their trunk
}

wildMap(MAPS.park, {
  paths: [[[0, 12], [4, 13], [8, 11], [10, 8], [13, 5], [17, 5], [21, 6], [22, 9], [21, 12], [23, 15], [27, 16], [31, 15], [32, 11], [34, 9], [41, 9]], [[0, 5], [4, 4], [7, 6], [10, 8]]],
  water: [[15.5, 11.5, 3.6, 2.4], [28.5, 5.5, 3.4, 1.8]],
  grass: [[5, 9.2, 3.4, 1.6], [7, 16.5, 4.6, 2], [16, 16.8, 3.8, 1.9], [27.5, 11.5, 3, 2.4], [37, 14.5, 3.2, 3], [35.5, 5, 3, 1.4]],
  kinds: ['tree', 'camphor', 'oak', 'pine', 'tree', 'kapok', 'camphor'],
  props: [['lamp', 1, 4, 'L'], ['lamp', 1, 7, 'L'], ['bench', 14, 8, 'X', 2], ['reeds', 11, 11, 'X'], ['reeds', 19, 12, 'X'], ['reeds', 25, 7, 'X'], ['stump', 25, 13], ['log', 9, 14, 'X'], ['lamp', 38, 8, 'L'], ['lamp', 38, 11, 'L'], ['baygate', 40, 9, 'G', -3, () => flames() >= 3], ['baygate', 40, 10, 'G', -3, () => flames() >= 3]],
});
wildMap(MAPS.bay, {
  paths: [[[0, 8], [5, 9], [10, 7], [15, 8], [20, 8], [24, 9], [28, 8]], [[14, 7], [14, 4], [14, 1]]],
  water: [[5, 0, 11, 4.2], [17, 0, 10, 4], [29, 0, 10, 4.4], [12, 16, 4, 1.8]],
  grass: [[8.5, 12.8, 3.6, 1.9], [18.5, 5.2, 2.6, 1.2], [19, 13, 4, 2], [5, 5.6, 2.4, 1]],
  open: [[29.5, 9, 3.7, 3.3]],
  kinds: ['palm', 'camphor', 'palm', 'kapok', 'oak'],
  props: [['lamp', 9, 6, 'L'], ['lamp', 22, 7, 'L'], ['lamp', 25, 6, 'L'], ['lamp', 26, 12, 'L'], ['lamp', 32, 12, 'L'], ['kumquat', 27, 6, 'K'], ['kumquat', 32, 6, 'K'], ['kumquat', 2, 11, 'K'], ['bench', 17, 10, 'X', 2], ['reeds', 9, 14, 'X'], ['reeds', 16, 15, 'X']],
});
