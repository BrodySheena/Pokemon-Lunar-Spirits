// ---- The road to eight badges, and what waits at the end of it ----
const night = (b, r, el, red) => { ['#070818', '#0a0c22', '#10102e', red ? '#3a1030' : '#141838'].forEach((k, i) => r(0, i * 28, 320, 28, k)); for (let i = 0; i < 50; i++) r(hash(i, 1) % 320, hash(i, 2) % 70, 1, 1, '#5a5a8a'); for (let i = 0; i < 9; i++) { const x = i * 40 - 10, h = 22 + hash(i, 6) % 14; r(x, 112 - h, 36, h, '#141026'); for (let y = 0; y < 8; y++) r(x - 6 + y * .7, 112 - h - 8 + y, 48 - y * 1.4, 1, '#0c0a1a'); r(x + 14, 100, 7, 9, i % 3 ? '#1e1a34' : '#ffb84a'); } r(0, 112, 320, 12, '#0a0818'); };
const beast = (c, id, x, foot, h, side = 'r', col) => { const i = col ? tint(id, col, side) : SPR[id][side], z = h / i.height; c.drawImage(i, Math.round(x - i.width * z / 2), Math.round(foot - h), i.width * z, h); };
const folkAt = (c, look, dir, x, y, z = 1) => c.drawImage(personPic(look, dir, 0), x, y, 16 * z, 28 * z);
const SCENES = {
  night: [
    ['THEN IT CAME. A SHAPE AS LONG AS THE STREET ROLLED OVER THE ROOFS, AND EVERY LANTERN IT PASSED WENT OUT.', (b, r, el) => night(b, r, el, true), (c, t) => { drawDragon(c, 96 + Math.sin(t / 900) * 8, 46, t, { len: 360, amp: 30, fat: 16, k: 1.1, col: '#05030c', rim: '#5a1a3a' }); folkAt(c, LOOK.hero, 'up', 150, 96); }],
    ['A WHITE LIGHT CUT THE SKY OPEN. ZHEN, THE CHAMPION WHO HAD NEVER LOST A BATTLE, LANDED BETWEEN NIAN AND THE VILLAGE WITH TEMPESTRIX.', (b, r, el) => { night(b, r, el, true); for (let i = 0; i < 7; i++) el(236, 70, 70 - i * 9, 56 - i * 7, 'rgba(120,170,255,.07)'); }, (c, t) => { drawDragon(c, 74, 40, t, { len: 200, amp: 24, fat: 15, k: 1.1, col: '#05030c', rim: '#5a1a3a' }); beast(c, 'tempestrix', 244, 114 + Math.sin(t / 300) * 2, 92, 'l'); folkAt(c, ZHEN, 'left', 172, 88); }],
    ['IT TOOK ONE HIT. TEMPESTRIX FELL THROUGH THREE ROOFS. THE CHAMPION OF DENGHAI LAY STILL IN THE STREET, AND NIAN TURNED AWAY, BORED.', (b, r, el) => { night(b, r, el, true); for (let i = 0; i < 40; i++) r(150 + hash(i, 3) % 160, 96 + hash(i, 5) % 20, 3 + i % 4, 2, '#3a3448'); }, (c, t) => { const s = Math.sin(t / 60) * (t % 2000 < 200 ? 2 : 0); beast(c, 'tempestrix', 246 + s, 130, 62, 'l', '#2a3c78'); folkAt(c, ZHEN, 'down', 168, 96); if (t % 3000 > 160) for (const x of [52, 82]) { c.fillStyle = '#ff2a3c'; c.fillRect(x, 34, 12, 5); c.fillStyle = '#ffd45a'; c.fillRect(x + 4, 35, 4, 3); } }],
  ],
  stone: [
    ['JUN TAKES YOUR HAND, AND YOU SINK. FAR BELOW THE PORT, A LANTERN SPIRIT LIGHTS UP A WALL OF CARVED STONE.', (b, r, el) => { ['#1a5a8a', '#144a78', '#0e3a64', '#0a2c50'].forEach((k, i) => r(0, i * 31, 320, 31, k)); for (let i = 0; i < 6; i++) el(60 + i * 40, 0, 12, 90, 'rgba(180,230,255,.07)'); r(70, 26, 180, 98, '#3a4a58'); r(74, 30, 172, 94, '#5a6e7c'); for (let i = 0; i < 40; i++) r(76 + hash(i, 3) % 164, 32 + hash(i, 7) % 88, 4, 1, '#4a5c6a'); for (const x of [30, 280]) for (let j = 0; j < 40; j++) r(x + Math.sin(j / 5) * 4, 84 + j, 4, 1, '#1f7a5a'); }, (c, t) => { beast(c, 'nian', 160, 112, 74, 'l', '#38485a'); folkAt(c, LOOK.hero, 'up', 116, 92); folkAt(c, GYMS[3].look, 'up', 186, 92); for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(220,245,255,.7)'; c.fillRect(20 + hash(i, 2) % 280, 124 - ((t / 26 + hash(i, 9) % 124) % 124), 2, 2); } }],
    ['IT SHOWS NIAN WITH CHILDREN ON ITS BACK. PEOPLE BRING IT LANTERNS, AND IT CARRIES THE OLD YEAR AWAY FOR THEM. IT WAS NEVER A MONSTER. IT WAS THE GUARDIAN OF THE NEW YEAR.', (b, r, el) => { r(0, 0, 320, 124, '#4a5c6a'); r(4, 4, 312, 116, '#6e8492'); for (let i = 0; i < 90; i++) r(6 + hash(i, 3) % 304, 6 + hash(i, 7) % 110, 5, 1, '#5e7280'); for (let i = 0; i < 8; i++) { const x = 24 + i * 39; el(x, 20, 7, 7, '#4e626e'); el(x, 20, 5, 6, '#8ea6b4'); r(x, 4, 1, 9, '#4e626e'); } }, (c, t) => { beast(c, 'nian', 160, 116, 84, 'l', '#425460'); for (const [x, l] of [[92, LOOK.kid], [214, LOOK.girl], [236, LOOK.elder]]) { c.globalAlpha = .55; folkAt(c, l, x < 160 ? 'right' : 'left', x, 90); c.globalAlpha = 1; } }],
    ['THEN, ONE NEW YEAR, NOBODY CAME. NOT WITH A LANTERN, NOT WITH A SONG. THE LAST PICTURE IS ONLY AN EMPTY SHRINE, AND TWO EYES IN THE DARK.', (b, r, el) => { r(0, 0, 320, 124, '#1a2430'); r(4, 4, 312, 116, '#26323e'); r(120, 50, 80, 60, '#141c26'); for (let y = 0; y < 14; y++) r(108 + y * 1.2, 38 + y, 104 - y * 2.4, 1, '#10161e'); r(152, 90, 16, 12, '#2e3c4a'); }, (c, t) => { if (t % 2600 > 180) for (const x of [140, 170]) { c.fillStyle = '#ff2a3c'; c.fillRect(x, 66, 11, 4); c.fillStyle = '#ffd45a'; c.fillRect(x + 4, 67, 3, 2); } }],
  ],
  dark: [
    ['ZHEN LIFTS THE MOON LANTERN HIGH AND PUTS IT IN YOUR HANDS. SIXTY THOUSAND PEOPLE SHOUT YOUR NAME. YOU ARE THE CHAMPION OF DENGHAI!', (b, r, el) => { ['#1a2466', '#24348a', '#3a50b0'].forEach((k, i) => r(0, i * 34, 320, 34, k)); for (let i = 0; i < 400; i++) r(hash(i, 1) % 320, 34 + hash(i, 4) % 50, 3, 3, ['#e2485a', '#ffd86a', '#8ad8ff', '#f4ecff'][i % 4]); r(0, 88, 320, 36, '#58a868'); }, (c, t) => { for (let i = 0; i < 60; i++) { c.fillStyle = ['#ffd45a', '#ff7a9a', '#8ae0ff'][i % 3]; c.fillRect(hash(i, 3) % 320, (hash(i, 8) + t * .05) % 124, 2, 3); } folkAt(c, LOOK.hero, 'down', 130, 58, 2); folkAt(c, ZHEN, 'left', 176, 58, 2); }],
    ['THEN THE LIGHTS GO OUT. NOT ONE BY ONE THIS TIME. ALL OF THEM. YE HAS GIVEN NIAN EVERYTHING HE EVER STOLE.', (b, r, el) => { ['#05060f', '#070818', '#0a0a1e', '#0e0c24'].forEach((k, i) => r(0, i * 31, 320, 31, k)); for (let i = 0; i < 24; i++) { const x = i * 14 - 4, h = 22 + hash(i, 6) % 46; r(x, 124 - h, 11, h, '#08081a'); } }, (c, t) => { drawDragon(c, 120, 56, t, { len: 400, amp: 34, fat: 18, k: 1.2, col: '#020108', rim: '#8a1a2a' }); }],
  ],
  dawn: [
    ['YOU HOLD OUT THE MOON LANTERN. YOU DO NOT THROW IT. YOU SIMPLY SAY: IT IS NEW YEAR. COME HOME AND EAT WITH US.', (b, r, el) => { night(b, r, el); for (let i = 0; i < 8; i++) el(166, 76, 90 - i * 11, 60 - i * 7, 'rgba(255,190,90,.07)'); }, (c, t) => { beast(c, 'nian', 226, 120, 104, 'l'); folkAt(c, LOOK.hero, 'right', 120, 70, 1.75); c.drawImage(icon('moon'), 150, 78, 18, 18); }],
    ['RAGNIAN LOWERS ITS GREAT HEAD. ALL THE LIGHT IT EVER SWALLOWED FLIES HOME, TO EVERY STREET AND EVERY WINDOW IN DENGHAI.', (b, r, el) => { b.c.drawImage(paintScene(), 0, 20, 320, 104, 0, 0, 320, 104); r(0, 104, 320, 20, '#1c2458'); }, (c, t) => { for (let i = 0; i < 46; i++) { const x = (hash(i, 3) % 340 + t * .02 * (1 + i % 3)) % 340 - 10, y = 100 - ((hash(i, 8) + t * .014) % 104); c.fillStyle = '#7a1c34'; c.fillRect(x, y, 6, 7); c.fillStyle = '#ff9a48'; c.fillRect(x + 1, y + 1, 4, 5); c.fillStyle = '#fff0a0'; c.fillRect(x + 2, y + 3, 2, 2); } }],
    ['AND THE SUN COMES UP. RAGNIAN FLIES IN FRONT OF IT, WITH FENGLORY BY ITS SIDE, CARRYING THE OLD YEAR AWAY. HAPPY NEW YEAR.', (b, r, el) => { ['#ff9a6a', '#ffb87a', '#ffd48a', '#ffe8b0'].forEach((k, i) => r(0, i * 28, 320, 28, k)); el(160, 112, 44, 44, '#fff4d0'); el(160, 112, 36, 36, '#ffffff'); r(0, 108, 320, 16, '#e8785a'); for (let i = 0; i < 24; i++) { const x = i * 14 - 4, h = 8 + hash(i, 6) % 22; r(x, 112 - h, 11, h, '#b8505a'); } }, (c, t) => { beast(c, 'nian', 108, 84 + Math.sin(t / 500) * 4, 66, 'r'); beast(c, 'fenglory', 222, 78 + Math.cos(t / 500) * 4, 62, 'l'); }],
  ],
};
async function pages(k, song) { const old = Sound.song; Sound.play(song); for (const p of SCENES[k]) if (!await storyPage(...p)) break; Sound.play(old); }
async function fade(fn) { await tween(300, k => { shade = k; }); await fn(); await tween(340, k => { shade = 1 - k; }); }

// ---- People who are only there for part of the story ----
const castIn = (id, x, y, dir, look, gone, talk, more = {}) => { const [a, b] = more.fixed ? [x, y] : openSpot(id, x, y), n = { x: a, y: b, dir, look, gone, talk, ...more }; MAPS[id].npcs.push(n); return n; };
const HUSH = ['...', 'IT DOES NOT SPEAK. THE MASK TILTS, AND IT BOWS.'];
const grunt = (id, x, y, dir, key, team, gone, after, more) => castIn(id, x, y, dir, GRUNT, gone || (() => G.flags[key]), null, { trainer: { id: key, name: 'MIDNIGHT GRUNT', team, money: 60 + team[0][1] * 8, intro: HUSH[0], outro: HUSH[1], after }, ...more });
const RIVAL_LINE = () => ({ flicklet: 'axolink', axolink: 'budbao', budbao: 'flicklet' }[G.flags.took] || 'axolink');
const jinTeam = (lv, n) => [['chirpeak', lv - 3], ['pupack', lv - 2], ['drakelet', lv - 2], ['stonecub', lv - 1], ['skipwatt', lv - 1]].slice(0, n - 1).map(([s, l]) => [grown(s, l), l]).concat([[grown(RIVAL_LINE(), lv), lv]]);
VOICE.ZHEN = () => ZHEN; VOICE['DIRECTOR YE'] = () => YE; VOICE['MIDNIGHT GRUNT'] = () => GRUNT;
const ELITE = [
  { who: 'HUA', lv: [54, 56], team: ['sericrown', 'citrixen', 'galekite', 'lunabbit', 'rosephin', 'umbropera'], intro: 'EVERY BATTLE IS A SHOW, DARLING, AND I AM ALWAYS THE LEAD.', outro: 'BRAVO! I HAVE NEVER BEEN UPSTAGED SO BEAUTIFULLY.', bye: 'ENCORE! LATER, DARLING.' },
  { who: 'BAO', lv: [55, 57], team: ['longlume', 'terragrath', 'staffape', 'bangarat', 'sizzlaw', 'pyromane'], intro: 'I LOST MY EYEBROWS TWICE. I WOULD DO IT AGAIN. STAND BACK!', outro: 'THREE TIMES! THAT MAKES THREE TIMES!', bye: 'DO I STILL HAVE EYEBROWS? NO? WORTH IT.' },
  { who: 'YING', lv: [56, 58], team: ['noctivet', 'shadollet', 'calligrasp', 'brocobra', 'umbropera', 'midnox'], intro: 'YOU NEVER SEE THE HANDS THAT BEAT YOU.', outro: 'YOU CUT THE STRINGS. HOW DID YOU SEE THE STRINGS?', bye: 'I AM NOT HERE.' },
  { who: 'CAPTAIN LOONG', lv: [57, 60], team: ['tidewhisker', 'rowyrm', 'riverex', 'brocobra', 'monsoona', 'regattalon'], intro: 'FORTY YEARS, AND NOBODY HAS EVER CROSSED THE LINE BEFORE ME. ROW, SAILOR!', outro: 'WELL ROWED. FORTY YEARS WAS ENOUGH.', bye: 'FAIR WINDS, SAILOR.' },
];
const F_ = () => G.flags, talkZhen = () => say(badges() >= 8 ? 'ZHEN: EIGHT BADGES. NOW CLIMB. I WILL BE WAITING IN THE STADIUM.' : `ZHEN: ${badges()} OF 8. KEEP GOING. I CAN FEEL THE GREAT LANTERN STIRRING.`);
{
  castIn('lantern', 24, 19, 'down', LOOK.prof, () => G.party.length || !F_().hunt || F_().prof, function () { return pavilion(this); }, { fixed: true });
  for (const [x, y] of [[48, 12], [48, 13]]) castIn('lantern', x, y, 'left', y === 12 ? LOOK.guard1 : LOOK.guard2, () => G.party.length, () => say('WILD SPIRITS LIVE PAST THE GATE! VISIT PROFESSOR BONSAI IN THE GREENHOUSE LAB FIRST.'), { fixed: true });
  castIn('r1', 5, 17, 'down', ZHEN, () => !F_().night || F_().b1, () => F_().zhen ? talkZhen() : meetZhen());
  // Circuit Town: the light thieves
  const spark = () => !G.flags.spark && ['g1', 'g2', 'g3'].every(k => G.flags[k]) && sparkBack();
  grunt('r2', 36, 7, 'left', 'g0', [['shadollet', 13], ['dusklet', 13]]);
  grunt('circuit', 30, 20, 'down', 'g1', [['shadollet', 15], ['dusklet', 15]], null, spark); grunt('circuit', 37, 20, 'down', 'g2', [['inkid', 15], ['dusklet', 16]], null, spark); grunt('circuit', 33, 23, 'up', 'g3', [['shadollet', 16], ['inkid', 16]], null, spark);
  // Drumhill: the stolen drums
  const drums = () => !G.flags.drums && ['g4', 'g5', 'g6'].every(k => G.flags[k]) && drumsBack();
  grunt('drum', 32, 21, 'down', 'g4', [['noctivet', 20], ['shadollet', 20]], null, drums); grunt('drum', 40, 21, 'down', 'g5', [['inkid', 20], ['dusklet', 21]], null, drums); grunt('drum', 36, 24, 'up', 'g6', [['shadollet', 21], ['noctivet', 21]], null, drums);
  castIn('drum', 34, 27, 'up', RIVAL, () => F_().b3, () => say(G.flags.drums ? 'JIN: WE MAKE A DECENT TEAM. DO NOT TELL ANYONE I SAID THAT.' : 'JIN: THEY TOOK EVERY DRUM IN TOWN! YOU TAKE THREE OF THEM. I ALREADY BEAT THE OTHER THREE. OBVIOUSLY.'));
  // Roundwall: the fire at the fort
  const fort = () => !G.flags.fort && ['g7', 'g8', 'g9'].every(k => G.flags[k]) && fortSaved();
  grunt('round', 33, 38, 'right', 'g7', [['noctivet', 35], ['inkid', 35], ['umbropera', 36]], null, fort); grunt('round', 41, 38, 'left', 'g8', [['calligrasp', 35], ['dusklet', 35]], null, fort); grunt('round', 37, 41, 'up', 'g9', [['shadollet', 36], ['noctivet', 36], ['inkid', 36]], null, fort);
  castIn('kite', 62, 27, 'right', RIVAL, () => !F_().fort || F_().b7, () => F_().jin2 ? say('JIN: GO AND SEE FEI. I WANT TO SIT HERE A LITTLE LONGER. IN A GOOD WAY, THIS TIME.') : jinBack());
  grunt('r8', 40, 11, 'left', 'mask', [['umbropera', 43], ['noctivet', 43], ['calligrasp', 44]], null, async () => { Sound.sfx('up'); await say('THE GRUNT MELTS AWAY. ITS BONE MASK STAYS BEHIND.'); await say('YOU GOT THE BONE MASK! THE HIDDEN LIFT UNDER SAIL TOWER MIGHT OPEN FOR IT.'); }, {});
  // Roc City and the lair below it
  grunt('city', 6, 13, 'down', 'g10', [['noctivet', 44], ['inkid', 44]], () => !F_().b7 || F_().g10 || F_().ye); grunt('city', 45, 21, 'down', 'g11', [['umbropera', 45], ['calligrasp', 45]], () => !F_().b7 || F_().g11 || F_().ye);
  const TEAMS = ['shadollet dusklet', 'noctivet inkid', 'calligrasp noctivet', 'umbropera', 'midnox', 'brocobra shadollet', 'inkid umbropera', 'noctivet dusklet', 'midnox', 'calligrasp umbropera'];
  WORLD.maps.lair.talk.forEach(([x, y, line], i) => { const w = WORLD.maps.lair.who.find(q => q[1] === x && q[2] === y); if (!i) return castIn('lair', x, y, 'down', YE, () => F_().ye, faceYe, { fixed: true }); castIn('lair', x, y, w ? w[3] : 'down', GRUNT, () => F_().ye, null, { fixed: true, still: true, trainer: { id: `lair${i}`, name: 'MIDNIGHT GRUNT', team: TEAMS[i - 1].split(' ').map((s, j) => { const l = 43 + (i > 5 ? 2 : 0) + j; return [grown(s, l), l]; }), money: 420, intro: line.toUpperCase(), outro: 'IT BOWS. A LANTERN SOMEWHERE ABOVE YOU LIGHTS UP AGAIN.', after: async () => { const n = lairLit(); if (n === 6) { Sound.sfx('burst'); await say('SIX LANTERNS BURN AGAIN. THE DARK AROUND THE THRONE GETS THINNER!'); } } } }); });
  MAPS.lair.exits['33,53'] = MAPS.lair.exits['34,53'] = ['sail@city', 6, 6, 'down'];
  job('sail@city', async () => { const F = G.flags; if (!F.b7) return say('TOP FLOOR: THE BEST VIEW IN ROC CITY.'); if (F.ye) return say('THE POLICE CLOSED THE BASEMENT. I ALWAYS THOUGHT THE MASKS WERE FOR A PARTY.'); if (!F.mask) return say('THE LIFT? STAFF ONLY. YOU WOULD NEED ONE OF THOSE... MASKS.'); if (await ask('YOU HOLD UP THE BONE MASK. THE LOBBY WATERFALL STOPS, AND A HIDDEN LIFT OPENS.', ['GO DOWN', 'NOT YET']) === 0) await goTo(['lair', 33, 51, 'up']); });
  // The last climb
  castIn('r9', 37, 16, 'left', RIVAL, () => F_().jin3, () => lastJin());
  const E = MAPS['palace@moon'].npcs; ELITE.forEach((e, i) => { E[i].talk = () => elite(i); VOICE[e.who] = () => E[i].look; e.look = E[i].look; });
  const S = MAPS['stadium@city']; S.npcs[0].look = ZHEN; S.npcs[0].talk = champion; MAPS.city.doors.find(d => d.to === 'stadium@city').shut = () => !G.flags.ticket && 'THE GIANT DOORS ARE LOCKED. A SIGN SAYS: GOLD TICKETS ONLY.';
  MAPS.city.npcs.push({ x: 80, y: 43, dir: 'right', look: ZHEN, gone: () => !F_().b7 || F_().ticket, talk: talkZhen });
  // Midnight Reef and the legends
  const r = MAPS.reef; r.npcs.push({ x: 24, y: 20, big: 'nian', hide: true, gone: () => G.flags.won, talk: lastMidnight }); castIn('reef', 27, 22, 'left', YE, () => F_().won, () => say(G.flags.yeSaved ? 'DIRECTOR YE: I ONLY WANTED IT TO STAY.' : 'DIRECTOR YE: I GAVE IT EVERYTHING. WHY WILL IT NOT LOOK AT ME?'));
  MAPS.moon.npcs.push({ x: 33, y: 24, big: 'fenglory', gone: () => !G.flags.won || G.flags.fen, talk: async () => { if (await ask('FENGLORY LANDED HERE WITH THE FIRST SUNRISE. IT LOOKS AT YOUR LANTERNS WITH INTEREST.', ['STEP CLOSER', 'JUST WATCH']) !== 0) return; const q = await meet(makeMon('fenglory', 70)); if (q === 'caught') G.flags.fen = 1; } });
  MAPS.lantern.npcs.push({ x: 24, y: 17, big: 'xuantor', gone: () => !G.flags.won || !isNight() || G.flags.xuan, talk: async () => { if (await ask('THE LAKE RISES LIKE A HILL. TWO PAIRS OF EYES OPEN.', ['STEP CLOSER', 'BACK AWAY']) !== 0) return; const q = await meet(makeMon('xuantor', 65)); if (q === 'caught') G.flags.xuan = 1; } });
}
// One bronze key is hidden in every gym town
for (const [t, x, y] of [['silk', 56, 38], ['circuit', 8, 8], ['drum', 58, 40], ['port', 10, 44], ['tea', 6, 42], ['round', 66, 50], ['kite', 68, 46], ['city', 90, 62]]) { const [a, b] = openSpot(t, x, y); MAPS[t].items.push({ x: a, y: b, px: a * 16 + 2, py: b * 16 + 2, foot: b * 16, id: `key-${t}`, key: true }); }
const lairLit = () => Object.keys(G.flags).filter(k => /^lair\d/.test(k)).length;

// ---- Scenes ----
const GATE = { 1: 'THE SILK BADGE', 2: 'THE SPARK BADGE', 3: 'THE THUNDER BADGE', 4: 'THE PEARL BADGE', 5: 'THE LEAF BADGE', 6: 'THE CLAY BADGE', 7: 'THE WIND BADGE', 8: 'THE TOWER BADGE' };
const gateShut = n => n === 10 ? !G.flags.jin3 && 'JIN: HEY! OVER HERE! YOU ARE NOT GOING UP THERE WITHOUT ONE LAST BATTLE, @ME!' : n === 9 ? !G.flags.champ && 'THE SUNKEN ROAD. FAR AWAY, SOMETHING RED GLOWS. ONLY THE CHAMPION CAN LIGHT THE WAY FROM HERE.' : !G.flags['b' + n] && `THE GATE ONLY OPENS FOR ${GATE[n]}.`;
async function storyScene(id) {
  const F = G.flags, once = async (k, n, name) => { if (F[k]) return false; F[k] = 1; await chapter(n, name); return true; };
  if (id === 'lantern' && !F.night) {
    F.night = 1; Sound.play('omen'); shake = 1; Sound.sfx('growl'); await sleep(1500); shake = 0; await chapter(2, 'THE NIGHT OF NIAN'); await pages('night', 'omen'); Sound.play('town');
    return say('GRANDMA: @ME! THE CHAMPION CRAWLED OUT THROUGH THE EAST GATE! RUN AFTER HIM, HE IS HURT!');
  }
  if (id === 'r1' && !F.zhen) { if (await once('c3', 3, 'EIGHT LIGHTS')) return meetZhen(); }
  if (id === 'silk') await once('c4', 4, 'SILK AND SPARKS');
  if (id === 'circuit' && !F.k1) { F.k1 = 1; return say('THE NEON SIGNS FLICKER AND DIE. THREE FIGURES IN BONE MASKS STAND AROUND THE GYM, FILLING BLACK LANTERNS WITH LIGHT.'); }
  if (id === 'drum') await once('c5', 5, 'THE STOLEN DRUMS'); if (id === 'port') await once('c6', 6, 'SALT AND STEAM'); if (id === 'round') await once('c7', 7, 'THE ROUND WALL');
  if (id === 'city' && F.b7 && await once('c8', 8, 'LIGHTS OUT IN ROC CITY')) { return say('ALL THE WINDOWS OF ROC CITY ARE BLACK. ONLY ONE TOWER HUMS IN THE DARK, FAR IN THE NORTHWEST: SAIL TOWER.'); }
  if (id === 'r9') await once('c9', 9, 'A THOUSAND STEPS'); if (id === 'moon') await once('c10', 10, 'THE ELITE FOUR'); if (id === 'stadium@city') await once('c11', 11, 'THE CHAMPION'); if (id === 'reef' && !F.won) await once('c12', 12, 'LAST MIDNIGHT');
}
async function meetZhen() {
  G.flags.zhen = 1; await say('ZHEN: SO SOMEBODY WAS BRAVE ENOUGH TO FOLLOW. I AM ZHEN. THEY CALL ME THE CHAMPION. I HAD NEVER LOST BEFORE TONIGHT.'); await say('ZHEN: LANTERNS CANNOT STOP NIAN ANYMORE. ONLY THE GREAT LANTERN CAN, AND ONLY THE LIGHT OF ALL 8 BADGES WILL WAKE IT.');
  await say('ZHEN: I CANNOT EVEN STAND UP. SO IT WILL HAVE TO BE YOU, @ME. BEAT THE 8 GYM LEADERS. THEN COME AND TAKE MY TITLE, IF YOU CAN.'); G.bag.envelope += 10; Sound.sfx('up'); await say('ZHEN GAVE YOU HIS 10 LANTERN BALLS!'); await say('ZHEN: PROMISE ME. GOOD. THE FIRST GYM IS IN SILKWOOD TOWN, AT THE END OF THIS ROAD.');
}
async function sparkBack() { G.flags.spark = 1; Sound.sfx('burst'); shake = 1; await sleep(400); shake = 0; await say('THE BLACK LANTERNS CRACK, AND THE LIGHT SHOOTS BACK INTO THE SIGNS. CIRCUIT TOWN HUMS AGAIN!'); await say('BO: THANKS. MY TOASTER THANKS YOU TOO. THEY CALL THEMSELVES TEAM MIDNIGHT. COME TO THE GYM WHEN YOU ARE READY.'); }
async function drumsBack() {
  G.flags.drums = 1; await say('THE LAST GRUNT DROPS ITS SACK. DRUMS ROLL ALL OVER THE SQUARE!'); await say('JIN: HA! THAT IS WHAT HAPPENS WHEN YOU MESS WITH MY... WITH A PERSON I KNOW.'); Sound.sfx('growl'); shake = 1; await sleep(700); shake = 0;
  await say('A VOICE COMES OUT OF ALL THE MASKS AT ONCE.'); await say('DIRECTOR YE: KEEP YOUR DRUMS, CHILD. NOISE ENDS. LIGHT ENDS. THE NIGHT IS PATIENT, AND SO AM I.'); await say('DRUM: YOU SAVED OUR DRUMS! COME INSIDE, COME INSIDE! LET US MAKE SOME NOISE!');
}
async function fortSaved() {
  G.flags.fort = 1; await say('THE FIRE HISSES OUT. SHAN AND FORTY FAMILIES PASS THE LAST BUCKETS ALONG THE WALL.'); const p = openSpot('round', G.x + 2, G.y); addJin('round', p[0], p[1], 'left'); face2(jin, G);
  await say('JIN: I... I COULD NOT MOVE. THEY LOOKED AT ME WITH THOSE MASKS, AND I JUST STOOD THERE.'); await say('JIN: YOU DID IT ALL ALONE. I AM NO TRAINER, @ME. I QUIT. DO NOT FOLLOW ME.'); await tween(300, k => { shade = k; }); dropJin(); await tween(300, k => { shade = 1 - k; });
  await say('SHAN: THEY WANTED TO BURN THE OLD PAINTING, THE ONE WHERE NIAN IS KIND. NOW WHY WOULD THAT SCARE THEM? COME TO MY GYM, FRIEND. THE DOOR IS OPEN.');
}
async function jinBack() {
  await say('JIN: I TOLD YOU NOT TO FOLLOW ME.'); if (await ask('JIN: WHY ARE YOU EVEN HERE?', ['I WAS SCARED TOO', 'WE NEED YOU'], { cancel: false }) === 0) await say('JIN: YOU WERE? YOU DID NOT LOOK SCARED. ...HUH. SO YOU CAN BE SCARED AND STILL DO IT.'); else await say('JIN: NOBODY HAS EVER SAID THAT TO ME. THEY SAY I AM GOOD. THEY NEVER SAY THEY NEED ME.');
  await say('JIN: ALL RIGHT. ONE BATTLE. IF MY SPIRITS STILL WANT TO FIGHT NEXT TO ME, I WILL COME BACK.'); const r = await battle(jinTeam(41, 4).map(([s, l]) => makeMon(s, l)), { name: 'JIN', look: RIVAL }); healAll(); G.flags.jin2 = 1;
  await say(r === 'win' ? 'JIN: BEATEN AGAIN. AND YOU KNOW WHAT? IT WAS FUN. I HAD FORGOTTEN IT COULD BE FUN.' : 'JIN: THEY STILL FOUGHT FOR ME. EVERY ONE OF THEM. I AM BACK, @ME!'); await say('JIN: GO AND WIN YOUR BADGE. FEI JUST LANDED. I THINK.');
}
async function faceYe() {
  const n = lairLit(); if (n < 6) return say(`THE DARK PUSHES YOU BACK. ${n} OF 6 LANTERNS BURN. BEAT MORE GRUNTS TO LIGHT THEM.`);
  await say('DIRECTOR YE: YOU BROUGHT YOUR OWN LIGHT DOWN HERE. HOW KIND. NIAN IS SO HUNGRY.'); await say('DIRECTOR YE: I WAS SEVEN. NEW YEAR\'S EVE, AND EVERY LANTERN IN MY STREET WENT OUT. NOBODY CAME FOR ME. ONLY NIAN DID. IT SAT WITH ME UNTIL MORNING.'); await say('DIRECTOR YE: IF THE NIGHT NEVER ENDS, NOBODY CAN LEAVE. DO YOU UNDERSTAND? NO. YOU NEVER WERE LEFT.');
  const r = await battle([['midnox', 48], ['umbropera', 49], ['calligrasp', 50], ['brocobra', 52]].map(([s, l]) => makeMon(s, l)), { name: 'DIRECTOR YE', look: YE, leader: true }); if (r !== 'win') return blackout();
  G.money += 3000; await say('DIRECTOR YE: YOU WON. HOW BRIGHT YOU ARE. BUT I ONLY NEEDED ENOUGH LIGHT TO OPEN ONE PAIR OF EYES.'); Sound.play('omen'); Sound.sfx('growl'); shake = 1; await sleep(1800); shake = 0; await say('BEHIND THE THRONE, THE STONE NIAN OPENS ITS EYES. IT LOOKS AT YOU. IT KNOWS YOUR NAME.');
  G.flags.ye = 1; await say('YE STEPS BACK INTO THE DARK AND IS GONE. ABOVE YOU, ROC CITY ROARS BACK TO LIFE.'); await say('YOU GOT 3000 YUAN!'); await goTo(['sail@city', 6, 6, 'down']); await say('THE LIGHTS ARE ON! THE TOWER GYM MUST BE OPEN NOW.');
}
async function lastJin() {
  await say('JIN: NINE HUNDRED AND NINETY NINE STEPS. I COUNTED. THE LAST ONE IS YOU.'); await say('JIN: NO EXCUSES THIS TIME. NO LIGHTING, NO WARM-UP. THIS IS MY BEST, @ME. PLEASE GIVE ME YOURS.'); const r = await battle(jinTeam(53, 6).map(([s, l]) => makeMon(s, l)), { name: 'JIN', look: RIVAL, leader: true }); if (r !== 'win') return blackout();
  G.flags.jin3 = 1; G.money += 2500; await say('JIN: SO THAT IS WHAT IT FEELS LIKE TO LOSE WITH NOTHING LEFT OVER. IT IS NOT SO BAD.'); await say('JIN: GO ON. BEAT THE ELITE FOUR. I WILL BE IN THE FRONT ROW, SHOUTING THE LOUDEST.'); G.bag.balm += 3; G.bag.ginseng += 2; Sound.sfx('up'); await say('JIN GAVE YOU 3 LOTUS BALMS, 2 GINSENG ROOTS AND 2500 YUAN!');
}
const spread = (ids, lo, hi) => ids.map((s, i) => makeMon(s, Math.round(lo + (hi - lo) * i / (ids.length - 1))));
async function elite(i) {
  const e = ELITE[i], F = G.flags; if (F['e' + i]) return say(`${e.who}: ${e.bye}`); if (i && !F['e' + (i - 1)]) return say(`${e.who}: PATIENCE. ${ELITE[i - 1].who} COMES FIRST.`); if (await ask(`${e.who}: ${e.intro}`, ['BATTLE', 'NOT YET']) !== 0) return;
  const r = await battle(spread(e.team, ...e.lv), { name: e.who, look: e.look, leader: true }); if (r !== 'win') { for (let k = 0; k < 4; k++) if (!F.ticket) delete F['e' + k]; return blackout(); }
  F['e' + i] = 1; G.money += 2000; await say(`${e.who}: ${e.outro}`); if (i < 3) return say(`THE WAY TO ${ELITE[i + 1].who} IS OPEN. YOU MAY USE YOUR BAG, BUT IF YOU LOSE, YOU START AGAIN WITH HUA.`);
  F.ticket = 1; Sound.play('win'); await say('A GOLD TICKET FLOATS DOWN FROM THE CEILING. IT SAYS: ROC CITY STADIUM. TONIGHT. COME ALONE. BRING EVERYBODY. SIGNED, ZHEN.'); Sound.play('town'); healAll();
  if (await ask('CAPTAIN LOONG: MY BOAT LEAVES FOR ROC CITY NOW. ROOM FOR ONE MORE?', ['SAIL TO ROC CITY', 'I WILL WALK']) === 0) await goTo(['city', 86, 41, 'down']);
}
async function champion() {
  const F = G.flags; if (F.champ) return say(F.won ? 'ZHEN: THE CHAMPION IS BACK. YOU HAVE NO IDEA HOW GOOD IT FEELS TO SAY THAT TO SOMEBODY ELSE.' : 'ZHEN: MIDNIGHT REEF. GO. TEMPESTRIX SAYS GOOD LUCK, AND SO DO I.');
  await say('ZHEN: SO YOU MADE IT. LOOK AT THEM. THEY CAME TO SEE A LIGHT THAT DOES NOT GO OUT.'); await say('ZHEN: I LOST TO NIAN BECAUSE I FOUGHT ALONE. SHOW ME THAT YOU DO NOT. SHOW ME EVERYTHING YOU HAVE!');
  const r = await battle([['gatelion', 62], ['riverex', 62], ['terragrath', 63], ['pandagrove', 63], ['midnox', 64], ['tempestrix', 66]].map(([s, l]) => makeMon(s, l)), { name: 'CHAMPION ZHEN', look: ZHEN, leader: true }); if (r !== 'win') return blackout();
  F.champ = 1; G.money += 10000; G.bag.moon = 1; await pages('dark', 'legend'); healAll(); await say('ZHEN: THIS IS WHAT THE EIGHT BADGES WERE FOR. THE GREAT LANTERN IS AWAKE, AND IT ANSWERS TO THE MOON LANTERN IN YOUR HAND.'); await say('YOU GOT THE MOON LANTERN AND 10000 YUAN!'); await say('ZHEN: TEMPESTRIX CAN STILL CARRY ONE. SHE WILL TAKE YOU TO MOON PEAK. THE SUNKEN ROAD STARTS THERE, AND NIAN IS AT THE END OF IT.');
  const d = MAPS.moon.doors.find(q => q.to === 'clinic@moon'); await goTo(['moon', d.x, d.y, 'down']);
}
async function lastMidnight() {
  const F = G.flags; if (await ask('RAGNIAN, THE TRUE FORM OF NIAN, FILLS THE WHOLE SKY. LIGHT THE GREAT LANTERN?', ['LIGHT IT', 'NOT YET']) !== 0) return; healAll();
  if (!F.yeSaved) { await say('DIRECTOR YE: NO! I GAVE IT ALL THE LIGHT IN THE WORLD! IT PROMISED TO STAY!'); Sound.sfx('growl'); shake = 1; await sleep(1200); shake = 0; await say('RAGNIAN TURNS ON YE. YOU PULL HIM OUT OF THE WAY JUST IN TIME.'); await say('DIRECTOR YE: YOU CAME BACK FOR ME. NOBODY... NOBODY EVER CAME BACK.'); F.yeSaved = 1; }
  const r = await battle([makeMon('nian', 70, { big: 1.7, nat: 0 })], { boss: true, name: 'RAGNIAN' }); if (r !== 'win') return blackout();
  F.won = 1; G.seen.nian = G.owned.nian = 1; await pages('dawn', 'legend'); await credits(); G.surf = false; healAll(); Object.assign(G, { map: 'home', x: 7, y: 5, dir: 'down', rest: 'home' }); enter(); autosave(); await say('GRANDMA: GOOD MORNING, CHAMPION. DUMPLINGS ARE READY. AND THERE IS A VERY LARGE GUEST ON THE ROOF.'); await say('FENGLORY WAS SEEN OVER MOON PALACE. SOMETHING OLD STIRS IN THE VILLAGE LAKE AT NIGHT. YOUR ADVENTURE GOES ON!');
}
// The end credits: your team walks past every town you saved
const credits = () => new Promise(done => {
  const born = performance.now(), F = G.flags, L = ['SHENMON: LUNAR SPIRITS', '', `CHAMPION ${myName()}`, `${Object.keys(G.owned).length} OF ${DEX.length} SPIRITS`, `${Math.floor((G.time || 0) / 3600000)} H ${Math.floor((G.time || 0) / 60000) % 60} MIN PLAYED`, '', 'THE GYM LEADERS', ...GYMS.map(g => g.who), '', 'THE ELITE FOUR', ...ELITE.map(e => e.who), '', 'AND', 'JIN, ZHEN, DIRECTOR YE', 'GRANDMA AND PROFESSOR BONSAI', '', 'HAPPY NEW YEAR!'], total = L.length * 700 + 9000;
  const end = () => { if (modals.includes(m)) { closeModal(m); done(); } }, m = { draw(c) { const t = performance.now() - born; if (t > total) return end(); drawSkyline(c, 180, t * .8); c.fillStyle = 'rgba(20,10,40,.35)'; c.fillRect(0, 0, 320, 180); folkAt(c, LOOK.hero, 'right', 36, 132); G.party.forEach((p, i) => { const q = picOf(p).r, z = Math.min(34 / q.width, 32 / q.height); c.drawImage(q, 66 + i * 40, 160 - q.height * z - Math.abs(Math.sin(t / 200 + i)) * 3, q.width * z, q.height * z); }); L.forEach((s, i) => { const y = 190 + i * 15 - t * .021, z = i ? 1.25 : 2; if (y > -20 && y < 118) label(c, s, 160 - textW(s) * (z > 1.9 ? 1 : BIG / 2), y, i ? '#fff6e2' : '#ffd86a', z); }); label(c, 'HOLD ON OR PRESS BACK TO SKIP', 160 - textW('HOLD ON OR PRESS BACK TO SKIP') / 2, 168, '#c9b4dc'); }, key(k) { if (k === 'back') end(); }, click() {} };
  Sound.play('legend'); modals.push(m);
});
const AFTER_BADGE = {
  1: () => say('THE ROAD EAST IS OPEN. IT DIVES UNDER THE CITY LIGHTS TO CIRCUIT TOWN.'), 2: () => say('THE ROAD SOUTH IS OPEN. PEOPLE SAY THE DRUMS OF DRUMHILL WENT SILENT TODAY.'), 3: () => say('THE BOARDWALK SOUTH OF DRUMHILL LEADS TO THE SEA, AND TO SALTWIND PORT.'),
  4: async () => { await say('JUN: NOW COME WITH ME. TEAM MIDNIGHT HAS BEEN DIVING HERE ALL WEEK. I THINK THEY WANT TO SMASH SOMETHING BEFORE ANYBODY SEES IT.'); await pages('stone', 'legend'); G.flags.stone = 1; await say('JUN: SO THAT IS WHAT THEY ARE HIDING. TELL PEOPLE, @ME. TELL EVERYBODY. THE ROAD UP TO TEACLOUD IS OPEN.'); },
  5: () => say('LIN: BAMBOO VALLEY LIES TO THE EAST. BEYOND IT, SMOKE IS RISING OVER ROUNDWALL. FOR ONCE, HURRY.'), 6: () => say('SHAN: YOUR FRIEND WENT UP TO KITE CLIFF. SOMEBODY SHOULD TALK TO HIM.'),
  7: () => say('FEI: ROC CITY IS ACROSS SKY BRIDGE. OR IT SHOULD BE. I CANNOT SEE ONE SINGLE LIGHT OVER THERE.'), 8: () => say('YUE: MOON PEAK IS EAST OF THE CITY. A THOUSAND STEPS. THE ELITE FOUR ARE EXPECTING YOU.'),
};
