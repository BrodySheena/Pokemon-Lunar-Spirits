// Original chiptune: short pentatonic phrases written as scale steps.
const Sound = {
  ctx: null, mute: false, song: null, step: 0, next: 0,
  songs: {
    town:   { bpm: 200, lead: [0,2,4,-9,5,4,2,-9,4,2,0,-9,2,-9,-9,-9, 0,2,4,-9,7,5,4,-9,5,4,2,1,0,-9,-9,-9], bass: [0,-9,3,-9,1,-9,3,-9] },
    park:   { bpm: 230, lead: [4,-9,5,7,-9,5,4,-9,2,4,5,-9,4,-9,2,-9, 1,-9,2,4,-9,2,1,-9,0,2,1,-9,0,-9,-9,-9], bass: [0,3,0,3,2,4,2,4] },
    battle: { bpm: 330, lead: [5,5,-9,7,5,-9,4,2,4,4,-9,5,4,-9,2,0, 5,5,-9,7,9,-9,7,5,4,5,4,2,0,2,0,-9], bass: [0,0,3,0,0,0,3,4] },
  },
  start() { if (!this.ctx) { try { this.ctx = new AudioContext(); } catch (e) { return; } setInterval(() => this.tick(), 60); } this.ctx.resume(); },
  hz(n) { const s = [0, 2, 4, 7, 9], o = Math.floor(n / 5); return 440 * 2 ** ((s[((n % 5) + 5) % 5] + o * 12 - 2) / 12); },
  note(f, t, d, v, type = 'square', to) {
    if (!this.ctx || this.mute) return;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + d);
  },
  play(name) { if (this.song !== name) { this.song = name; this.step = 0; } },
  tick() {
    const s = this.songs[this.song]; if (!s) return;
    const now = this.ctx.currentTime, len = 60 / s.bpm; if (this.next < now) this.next = now + .02;
    while (this.next < now + .15) {
      const l = s.lead[this.step % s.lead.length], b = s.bass[this.step % s.bass.length];
      if (l > -9) this.note(this.hz(l), this.next, len * 1.7, .035);
      if (b > -9) this.note(this.hz(b - 10), this.next, len * 1.5, .07, 'triangle');
      this.step++; this.next += len;
    }
  },
  sfx(n) {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    if (n === 'ok') this.note(880, t, .06, .04);
    if (n === 'hit') this.note(220, t, .18, .1, 'sawtooth', 50);
    if (n === 'up') [0, 2, 4, 7].forEach((k, i) => this.note(this.hz(k + 3), t + i * .08, .15, .06));
    if (n === 'heal') [0, 4, 5, 9].forEach((k, i) => this.note(this.hz(k), t + i * .12, .25, .07, 'triangle'));
    if (n === 'no') this.note(160, t, .15, .06);
    if (n === 'meet') [0, 5, 0, 5, 9].forEach((k, i) => this.note(this.hz(k), t + i * .07, .08, .06));
  },
};
