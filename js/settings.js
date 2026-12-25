// ---- Settings: kept on this computer, for every save slot ----
const SET = { music: true, sound: true, text: 1, scenes: true, level: 1, auto: true, big: false };
try { Object.assign(SET, JSON.parse(localStorage.getItem('shenmon-settings') || '{}')); } catch (e) { /* storage is blocked: play with the defaults */ }
const TEXT_SPEED = [.03, .05, .2], LEVELS = ['EASY', 'NORMAL', 'HARD'];
async function settings() {
  let i = 0; while (true) {
    const on = v => v ? 'ON' : 'OFF', L = [`MUSIC: ${on(SET.music)}`, `SOUNDS: ${on(SET.sound)}`, `TEXT SPEED: ${['SLOW', 'NORMAL', 'FAST'][SET.text]}`, `BATTLE SCENES: ${on(SET.scenes)}`, `DIFFICULTY: ${LEVELS[SET.level]}`, `AUTO SAVE: ${on(SET.auto)}`, `BIGGER TEXT: ${on(SET.big)}`, 'DONE'];
    i = await choose(L, { title: 'SETTINGS', x: 90, y: 30, w: 140, start: i }); if (i < 0 || i === 7) return;
    if (i === 0) SET.music = !SET.music; if (i === 1) SET.sound = !SET.sound; if (i === 2) SET.text = (SET.text + 1) % 3; if (i === 3) SET.scenes = !SET.scenes; if (i === 4) SET.level = (SET.level + 1) % 3; if (i === 5) SET.auto = !SET.auto; if (i === 6) SET.big = !SET.big;
    try { localStorage.setItem('shenmon-settings', JSON.stringify(SET)); } catch (e) { /* not kept */ }
  }
}
