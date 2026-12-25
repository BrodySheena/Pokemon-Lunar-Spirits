// Original chiptune: short pentatonic phrases written as scale steps.
const Sound = {
  ctx: null, mute: false, song: null, step: 0, next: 0,
  songs: {
    legend: { bpm: 150, deep: true, drum: [1,0,0,0,0,0,1,0], lead: [-1,-9,-9,1,-9,2,-9,-9, 4,-9,-9,2,-9,1,-9,-9, -1,-9,-9,-2,-9,-1,-9,-9, 1,-9,-1,-9,-9,-9,-9,-9], bass: [-1,-9,-1,-9,-9,-1,-9,-2, -4,-9,-4,-9,-9,-4,-9,-2] },
    omen:   { bpm: 300, deep: true, drum: [1,0,0,1,0,0,1,0], lead: [-9,-9,-9,-9,-9,-9,-9,-9, 4,-9,-9,-9,2,-9,-9,-9], bass: [-1,-1,-9,-1,-1,-9,-2,-9, -1,-1,-9,-1,0,-9,-2,-9] },
    town:   { bpm: 200, lead: [0,2,4,-9,5,4,2,-9,4,2,0,-9,2,-9,-9,-9, 0,2,4,-9,7,5,4,-9,5,4,2,1,0,-9,-9,-9], bass: [0,-9,3,-9,1,-9,3,-9] },
    park:   { bpm: 230, lead: [4,-9,5,7,-9,5,4,-9,2,4,5,-9,4,-9,2,-9, 1,-9,2,4,-9,2,1,-9,0,2,1,-9,0,-9,-9,-9], bass: [0,3,0,3,2,4,2,4] },
// The battle themes are recordings, in music.js.
  },
  start() { if (!this.ctx) { try { this.ctx = new AudioContext(); } catch (e) { return; } setInterval(() => this.tick(), 60); for (const k in MUSIC) this.decode(k).catch(() => {}); this.cue(); } this.ctx.resume(); },
  hz(n) { const s = [0, 2, 4, 7, 9], o = Math.floor(n / 5); return 440 * 2 ** ((s[((n % 5) + 5) % 5] + o * 12 - 2) / 12); },
  note(f, t, d, v, type = 'square', to) {
    if (!this.ctx || this.mute) return;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + d);
  },
  play(name) { if (this.song !== name) { this.song = name; this.step = 0; if (this.ctx) this.cue(); } },
  // A burst of filtered noise: drums, wind, water, impacts
  noise(t, d, v, from = 4000, to = from, type = 'bandpass', q = .8) {
    if (!this.ctx || this.mute) return; if (!this.hiss) { const n = this.ctx.sampleRate; this.hiss = this.ctx.createBuffer(1, n, n); const a = this.hiss.getChannelData(0); for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1; }
    const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain(); s.buffer = this.hiss; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, to), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f).connect(g).connect(this.ctx.destination); s.start(t); s.stop(t + d);
  },
  // Recorded tracks: decoded once, then looped
  decode(name) { const m = MUSIC[name]; if (!m.wait) m.wait = this.ctx.decodeAudioData(Uint8Array.from(atob(m.mp3), c => c.charCodeAt(0)).buffer).then(b => { m.buffer = b; delete m.mp3; return b; }); return m.wait; },
  cue() {
    if (this.deck && this.deck.name !== this.song) { const { s, g } = this.deck, t = this.ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .05); s.stop(t + .3); this.deck = null; }
    const name = this.song, m = MUSIC[name]; if (!this.ctx || !m || this.deck) return; if (!m.buffer) { this.decode(name).then(() => this.cue(), () => {}); return; }
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = m.buffer; s.loop = true; s.loopStart = m.from; s.loopEnd = m.to; g.gain.value = this.mute || !SET.music ? 0 : .5; s.connect(g).connect(this.ctx.destination); s.start(); this.deck = { name, s, g };
  },
  tick() {
    if (this.deck) this.deck.g.gain.setTargetAtTime(this.mute || !SET.music ? 0 : .5, this.ctx.currentTime, .03); if (MUSIC[this.song] || !SET.music) return;
    const s = this.songs[this.song]; if (!s) return;
    const now = this.ctx.currentTime, len = 60 / s.bpm; if (this.next < now) this.next = now + .02;
    while (this.next < now + .15) {
      const l = s.lead[this.step % s.lead.length], b = s.bass[this.step % s.bass.length];
      if (l > -9) this.note(this.hz(l), this.next, len * 1.7, .035);
      if (b > -9 && s.deep) { this.note(this.hz(b - 10), this.next, len * 2.2, .045, 'sawtooth'); this.note(this.hz(b - 15), this.next, len * 2.6, .15, 'triangle'); }
      else if (b > -9) this.note(this.hz(b - 10), this.next, len * 1.5, .07, 'triangle');
      if (s.drum && s.drum[this.step % s.drum.length]) this.note(130, this.next, .28, .16, 'triangle', 42);
      this.step++; this.next += len;
    }
  },
  sfx(n) {
    if (!this.ctx || !SET.sound) return; const t = this.ctx.currentTime;
    if (n === 'thud') { this.noise(t, .16, .24, 900, 200, 'lowpass'); this.note(150, t, .14, .14, 'square', 45); }
    if (n === 'hitbig') { this.noise(t, .3, .32, 2400, 180, 'lowpass'); this.note(210, t, .24, .16, 'sawtooth', 38); this.note(90, t + .05, .25, .14, 'square', 30); }
    if (n === 'hitsmall') { this.noise(t, .09, .12, 700, 300, 'lowpass'); this.note(180, t, .08, .06, 'square', 110); }
    if (n === 'swing') this.noise(t, .16, .1, 700, 3200);
    if (n === 'slash') { this.noise(t, .12, .18, 5200, 1700); this.noise(t + .1, .12, .16, 5800, 1900); }
    if (n === 'fire') { this.noise(t, .75, .2, 500, 1500, 'lowpass'); for (let i = 0; i < 7; i++) this.noise(t + i * .09, .05, .12, 2600 + i * 300, 1500); }
    if (n === 'water') { this.noise(t, .8, .15, 900, 2600); for (let i = 0; i < 9; i++) this.note(420 + (i * 173) % 500, t + i * .07, .08, .05, 'sine', 900 + (i * 97) % 500); }
    if (n === 'wind') this.noise(t, .65, .17, 700, 2900);
    if (n === 'zap') for (let i = 0; i < 8; i++) { this.note(1500 - i * 90, t + i * .07, .05, .07, 'sawtooth', 240); this.noise(t + i * .07, .03, .12, 6000, 3000); }
    if (n === 'rumble') { this.noise(t, .8, .3, 260, 90, 'lowpass'); for (let i = 0; i < 5; i++) this.note(100, t + .14 * i, .12, .12, 'triangle', 38); }
    if (n === 'clang') { this.note(1240, t + .1, .4, .07, 'square', 1190); this.note(1870, t + .1, .3, .05, 'triangle'); this.noise(t + .1, .06, .15, 6000); }
    if (n === 'eerie') { this.note(300, t, .6, .07, 'sawtooth', 130); this.note(318, t, .6, .06, 'square', 142); }
    if (n === 'roar') { this.note(260, t, .42, .11, 'sawtooth', 110); this.noise(t, .4, .1, 900, 300); }
    if (n === 'chirp') [0, 4, 7, 11].forEach((k, i) => this.note(760 * 2 ** (k / 12), t + i * .06, .14, .06, 'triangle'));
    if (n === 'statup') for (let i = 0; i < 6; i++) this.note(330 * 2 ** (i / 4), t + i * .06, .09, .06);
    if (n === 'statdown') for (let i = 0; i < 6; i++) this.note(800 * 2 ** (-i / 4), t + i * .06, .09, .06);
    if (n === 'toss') this.note(420, t, .35, .06, 'triangle', 1150);
    if (n === 'pop') { this.noise(t, .22, .2, 3500, 700); this.note(520, t, .22, .1, 'square', 1300); }
    if (n === 'faint') { this.note(520, t, .45, .1, 'square', 70); this.noise(t + .36, .16, .2, 500, 120, 'lowpass'); }
    if (n === 'xp') this.note(420, t, .5, .035, 'square', 1250);
    if (n === 'run') [0, 1, 2, 3].forEach(i => this.noise(t + i * .09, .06, .13, 1600 - i * 250));
    if (n === 'ok') this.note(880, t, .06, .04);
    if (n === 'door') { this.note(330, t, .07, .05, 'triangle', 240); this.note(523, t + .08, .1, .05, 'triangle', 660); }
    if (n === 'knock') { this.note(150, t, .12, .12, 'triangle', 80); this.note(620, t + .02, .08, .04); }
    if (n === 'growl') { this.note(70, t, 1.1, .12, 'sawtooth', 38); this.note(55, t + .1, 1.2, .1, 'square', 30); }
    if (n === 'burst') { this.note(180, t, .5, .1, 'sawtooth', 1400); [0, 4, 7, 9, 12, 14].forEach((k, i) => this.note(this.hz(k), t + .12 + i * .07, .4, .06, i % 2 ? 'square' : 'triangle')); }
    if (n === 'cry-FIRE') { this.note(500, t, .12, .07, 'square', 900); this.note(900, t + .12, .22, .07, 'square', 420); }
    if (n === 'cry-WATER') { this.note(700, t, .16, .08, 'triangle', 1150); this.note(820, t + .17, .24, .08, 'triangle', 1300); }
    if (n === 'cry-GRASS') { this.note(330, t, .16, .09, 'triangle', 460); this.note(400, t + .18, .26, .09, 'triangle', 300); }
    if (n === 'hit') this.note(220, t, .18, .1, 'sawtooth', 50);
    if (n === 'up') [0, 2, 4, 7].forEach((k, i) => this.note(this.hz(k + 3), t + i * .08, .15, .06));
    if (n === 'heal') [0, 4, 5, 9].forEach((k, i) => this.note(this.hz(k), t + i * .12, .25, .07, 'triangle'));
    if (n === 'no') this.note(160, t, .15, .06);
    if (n === 'meet') [0, 5, 0, 5, 9].forEach((k, i) => this.note(this.hz(k), t + i * .07, .08, .06));
  },
};
