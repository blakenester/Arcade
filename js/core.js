/* ULTIMATE ARCADE - core framework. See GAME_API.md for the game contract. */
(function () {
'use strict';
const CW = 800, CH = 600, HUD = 30, W = 800, H = 570;
const CATS = {
  space:   { name: 'SPACE SHOOTERS',  color: '#4af' },
  missile: { name: 'MISSILE DEFENCE', color: '#f84' },
  classic: { name: 'CLASSIC ARCADE',  color: '#fd3' },
  other:   { name: 'OTHER ARCADE',    color: '#6f8' },
};
const TESTMODE = /[?&]test/.test(location.search);
const games = [];
let canvas, g;

/* ---------------------------------------------------------------- storage */
const Store = {
  d: { scores: {}, ach: {}, save: {}, mute: false, vol: 0.6, diff: 1, name: 'AAA' },
  load() { try { const s = localStorage.getItem('ultimateArcade.v1'); if (s) Object.assign(this.d, JSON.parse(s)); } catch (e) {} },
  flush() { try { localStorage.setItem('ultimateArcade.v1', JSON.stringify(this.d)); } catch (e) {} },
};

/* ------------------------------------------------------------------ audio */
const SFXNAMES = ['shoot','laser','explode','bigexplode','hit','pickup','coin','jump','powerup','death','blip','select','start','win','lose','bounce','drop','rotate','lineclear','thud','alarm','launch','siren','step','bonus','warp','splash','click','beep','zap','whoosh'];
const A = {
  ctx: null, master: null, musicGain: null, sfxGain: null, noiseBuf: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      this.ctx = new C();
      this.master = this.ctx.createGain(); this.master.gain.value = Store.d.mute ? 0 : Store.d.vol; this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain(); this.musicGain.gain.value = 0.45; this.musicGain.connect(this.master);
      this.sfxGain = this.ctx.createGain(); this.sfxGain.gain.value = 0.9; this.sfxGain.connect(this.master);
      const n = this.ctx.sampleRate; this.noiseBuf = this.ctx.createBuffer(1, n, n);
      const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { this.ctx = null; }
  },
  applyMute() { if (this.master) this.master.gain.value = Store.d.mute ? 0 : Store.d.vol; },
  tone(f, dur, type, vol, slide, delay, dest) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime + (delay || 0);
    const o = c.createOscillator(), gn = c.createGain(); o.type = type || 'square';
    o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * slide), t + dur);
    gn.gain.setValueAtTime(vol == null ? 0.15 : vol, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(gn); gn.connect(dest || this.sfxGain); o.start(t); o.stop(t + dur + 0.03);
  },
  noise(dur, vol, freq, slide, delay, dest, type) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime + (delay || 0);
    const s = c.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true;
    const f = c.createBiquadFilter(); f.type = type || 'lowpass'; f.frequency.setValueAtTime(freq || 1500, t);
    if (slide) f.frequency.exponentialRampToValueAtTime(Math.max(40, freq * slide), t + dur);
    const gn = c.createGain(); gn.gain.setValueAtTime(vol == null ? 0.2 : vol, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(gn); gn.connect(dest || this.sfxGain); s.start(t); s.stop(t + dur + 0.03);
  },
  sfx(name) {
    if (SFXNAMES.indexOf(name) < 0) { console.error('Unknown sfx: ' + name); return; }
    if (!this.ctx || Store.d.mute) return;
    const t = (f, d, ty, v, s, dl) => this.tone(f, d, ty, v, s, dl), n = (d, v, f, s, dl, ty) => this.noise(d, v, f, s, dl, null, ty);
    switch (name) {
      case 'shoot': t(900, .12, 'square', .09, .35); break;
      case 'laser': t(1500, .2, 'sawtooth', .08, .2); break;
      case 'zap': t(300, .15, 'sawtooth', .1, 4); t(1200, .1, 'square', .05, .5, .03); break;
      case 'explode': n(.35, .25, 2500, .1); t(120, .3, 'sawtooth', .1, .4); break;
      case 'bigexplode': n(.9, .4, 2000, .05); t(80, .8, 'sawtooth', .18, .3); t(50, .9, 'square', .1, .5); break;
      case 'hit': n(.1, .2, 3000, .3); t(220, .1, 'square', .1, .5); break;
      case 'pickup': t(660, .08, 'square', .1); t(990, .12, 'square', .1, 1, .07); break;
      case 'coin': t(988, .07, 'square', .1); t(1319, .25, 'square', .1, 1, .07); break;
      case 'jump': t(260, .18, 'square', .1, 2.6); break;
      case 'powerup': for (let i = 0; i < 5; i++) t(400 * Math.pow(1.26, i), .1, 'square', .09, 1, i * .06); break;
      case 'bonus': t(784, .1, 'triangle', .15); t(1047, .1, 'triangle', .15, 1, .09); t(1568, .2, 'triangle', .15, 1, .18); break;
      case 'death': t(500, .7, 'sawtooth', .13, .08); n(.5, .15, 1500, .1); break;
      case 'blip': t(700, .04, 'square', .07); break;
      case 'beep': t(440, .1, 'square', .08); break;
      case 'select': t(520, .06, 'square', .08); t(780, .08, 'square', .08, 1, .05); break;
      case 'click': t(1200, .03, 'square', .06); break;
      case 'start': [262, 330, 392, 523].forEach((f, i) => t(f, .12, 'square', .1, 1, i * .09)); break;
      case 'win': [523, 659, 784, 1047, 784, 1047].forEach((f, i) => t(f, .16, 'square', .1, 1, i * .12)); break;
      case 'lose': [392, 349, 311, 262].forEach((f, i) => t(f, .25, 'sawtooth', .1, .98, i * .22)); break;
      case 'bounce': t(300, .12, 'sine', .2, 2); break;
      case 'drop': t(600, .25, 'sine', .15, .3); break;
      case 'rotate': t(500, .05, 'square', .07); t(700, .05, 'square', .07, 1, .04); break;
      case 'lineclear': [523, 659, 784, 1047].forEach((f, i) => t(f, .12, 'triangle', .15, 1, i * .06)); break;
      case 'thud': t(90, .15, 'sine', .3, .5); n(.1, .15, 400, .5); break;
      case 'alarm': t(880, .15, 'square', .08); t(660, .15, 'square', .08, 1, .17); break;
      case 'launch': n(.4, .15, 800, 4); t(200, .4, 'sawtooth', .06, 3); break;
      case 'siren': t(400, .4, 'sine', .1, 2); t(800, .4, 'sine', .1, .5, .4); break;
      case 'step': t(140, .05, 'triangle', .1); break;
      case 'warp': t(200, .5, 'sawtooth', .1, 8); break;
      case 'splash': n(.4, .2, 1200, .2); break;
      case 'whoosh': n(.3, .12, 600, 6, 0, 'bandpass'); break;
    }
  },
};

/* ------------------------------------------------------------------ music */
const NOTE = m => 440 * Math.pow(2, (m - 69) / 12);
const Music = {
  def: null, timer: null, step: 0, next: 0, mul: 1, vol: 1,
  play(def) {
    this.stop(); if (!def || !A.ctx) { this.def = def || null; return; }
    this.def = def; this.step = 0; this.next = A.ctx.currentTime + 0.08; this.mul = 1;
    A.musicGain.gain.value = 0.45 * (def.vol == null ? 1 : def.vol);
    this.timer = setInterval(() => this.pump(), 30);
  },
  stop() { if (this.timer) clearInterval(this.timer); this.timer = null; },
  setLevel(v) { if (A.musicGain && this.def) A.musicGain.gain.value = 0.45 * (this.def.vol == null ? 1 : this.def.vol) * v; },
  pump() {
    const d = this.def, c = A.ctx; if (!d || !c) return;
    const spb = d.stepsPerBeat || 2, dur = 60 / (d.bpm * this.mul) / spb;
    while (this.next < c.currentTime + 0.15) {
      const s = this.step, tt = this.next - c.currentTime;
      const ln = d.lead && d.lead.length ? d.lead[s % d.lead.length] : null;
      const bn = d.bass && d.bass.length ? d.bass[s % d.bass.length] : null;
      const pc = d.perc ? d.perc[s % d.perc.length] : '.';
      const root = d.root == null ? 57 : d.root;
      if (typeof ln === 'number') A.tone(NOTE(root + 12 + ln), dur * 0.9, d.wave || 'square', 0.07, 0, tt, A.musicGain);
      if (typeof bn === 'number') A.tone(NOTE(root + bn), dur * 1.6, d.bassWave || 'triangle', 0.13, 0, tt, A.musicGain);
      if (pc === 'k') A.tone(140, 0.12, 'sine', 0.22, 0.2, tt, A.musicGain);
      else if (pc === 's') A.noise(0.1, 0.09, 2500, 0.5, tt, A.musicGain, 'highpass');
      else if (pc === 'h') A.noise(0.04, 0.045, 7000, 1, tt, A.musicGain, 'highpass');
      this.step++; this.next += dur;
    }
  },
};
const THEME = { bpm: 128, root: 57, wave: 'square', bassWave: 'triangle', stepsPerBeat: 2,
  lead: [0, null, 4, null, 7, null, 12, null, 11, null, 7, null, 4, null, 7, null, 5, null, 9, null, 12, null, 16, null, 14, null, 12, null, 9, null, 7, null],
  bass: [0, null, 0, null, 0, null, 0, null, -3, null, -3, null, -3, null, -3, null, -5, null, -5, null, -5, null, -5, null, -7, null, -7, null, -7, null, -7, null],
  perc: 'k.h.s.h.k.hks.h.' };

/* ---------------------------------------------------------------- effects */
const FX = {
  parts: [], rings: [], texts: [], shakeMag: 0, flashA: 0, flashC: '#fff',
  reset() { this.parts.length = 0; this.rings.length = 0; this.texts.length = 0; this.shakeMag = 0; this.flashA = 0; },
  burst(x, y, color, n, speed, life, size) {
    n = n == null ? 12 : n; speed = speed || 120; life = life || 0.6; size = size || 3;
    if (this.parts.length > 900) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, s = speed * (0.25 + Math.random() * 0.9);
      this.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: life * (0.5 + Math.random() * 0.7), max: life, size: size * (0.5 + Math.random()), color: color || '#fff' });
    }
  },
  ring(x, y, color, r, life) { this.rings.push({ x, y, color: color || '#fff', r: r || 40, life: life || 0.4, max: life || 0.4 }); },
  text(x, y, str, color, size) { this.texts.push({ x, y, str: String(str), color: color || '#fff', life: 0.9, size: size || 14 }); },
  shake(m) { this.shakeMag = Math.max(this.shakeMag, m); },
  flash(color, a) { this.flashC = color || '#fff'; this.flashA = a == null ? 0.4 : a; },
  update(dt) {
    for (let i = this.parts.length - 1; i >= 0; i--) { const p = this.parts[i]; p.life -= dt; if (p.life <= 0) { this.parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 1.5 * dt; p.vy *= 1 - 1.5 * dt; }
    for (let i = this.rings.length - 1; i >= 0; i--) { this.rings[i].life -= dt; if (this.rings[i].life <= 0) this.rings.splice(i, 1); }
    for (let i = this.texts.length - 1; i >= 0; i--) { const t = this.texts[i]; t.life -= dt; t.y -= 30 * dt; if (t.life <= 0) this.texts.splice(i, 1); }
    this.shakeMag *= Math.max(0, 1 - 6 * dt); if (this.shakeMag < 0.2) this.shakeMag = 0; this.flashA *= Math.max(0, 1 - 4 * dt);
  },
  draw(c) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const p of this.parts) { c.globalAlpha = Math.max(0, Math.min(1, p.life / p.max)); c.fillStyle = p.color; c.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); }
    for (const r of this.rings) { const k = 1 - r.life / r.max; c.globalAlpha = 1 - k; c.strokeStyle = r.color; c.lineWidth = 3 * (1 - k) + 1; c.beginPath(); c.arc(r.x, r.y, r.r * k, 0, 6.283); c.stroke(); }
    c.restore(); c.save(); c.textAlign = 'center';
    for (const t of this.texts) { c.globalAlpha = Math.min(1, t.life * 2); c.fillStyle = t.color; c.font = 'bold ' + t.size + 'px "Courier New",monospace'; c.fillText(t.str, t.x, t.y); }
    c.restore();
    if (this.flashA > 0.01) { c.save(); c.globalAlpha = this.flashA; c.fillStyle = this.flashC; c.fillRect(0, 0, W, H); c.restore(); }
  },
};

/* ------------------------------------------------------------------ input */
const held = {}, pressedSet = {};
const mouse = { x: -1, y: -1, down: false, pressed: false, inside: false };
const anyHeld = (...codes) => codes.some(c => held[c]);
const GRP = {
  left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'],
  fire: ['Space', 'KeyZ'], fire2: ['KeyX', 'ShiftLeft', 'ShiftRight', 'KeyK'],
};
const grpHeld = k => GRP[k].some(c => held[c]);
const grpPressed = k => GRP[k].some(c => pressedSet[c]);

/* ----------------------------------------------------------------- utils */
function rand(a, b) { return a + Math.random() * (b - a); }
function rint(a, b) { return Math.floor(a + Math.random() * (b - a + 1)); }
function txt(str, x, y, size, color, align, glow) {
  g.font = 'bold ' + (size || 16) + 'px "Courier New",monospace'; g.textAlign = align || 'left'; g.textBaseline = 'middle';
  if (glow) { g.shadowColor = glow === true ? color : glow; g.shadowBlur = 12; }
  g.fillStyle = color || '#fff'; g.fillText(str, x, y); g.shadowBlur = 0;
}
function wrap(str, maxc) {
  const out = []; for (const para of String(str).split('\n')) {
    let line = ''; for (const w of para.split(' ')) { if ((line + ' ' + w).trim().length > maxc) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); } out.push(line);
  } return out;
}

/* ------------------------------------------------------------- game state */
let state = 'launcher', cur = null, curMode = null, inst = null, curMusic = null;
let score = 0, hiScore = 0, newHi = false, isWin = false, dyingT = 0, over = false;
let hud = { lives: null, level: 1, extra: '' };
let runAch = [], toasts = [], regions = [], hover = -1, time = 0;
let launcherSel = 0, titleSel = 0, titleItems = [], panel = null, pauseSel = 0, overSel = 0;
let entryName = 'AAA', entryPos = 0, shownScores = null;
const stars = Array.from({ length: 90 }, () => ({ x: Math.random() * CW, y: Math.random() * CH, z: Math.random() * 2 + 0.3 }));

const api = {
  W, H, FX, fx: FX, rand, rint,
  get g() { return g; },
  diff: 1, diffMul: 1, mode: null, over: false, hud, mouse,
  left: () => grpHeld('left'), right: () => grpHeld('right'), up: () => grpHeld('up'), down: () => grpHeld('down'),
  fire: () => grpHeld('fire'), fire2: () => grpHeld('fire2'),
  firePressed: () => grpPressed('fire'), fire2Pressed: () => grpPressed('fire2'),
  leftPressed: () => grpPressed('left'), rightPressed: () => grpPressed('right'), upPressed: () => grpPressed('up'), downPressed: () => grpPressed('down'),
  held: c => !!held[c], pressed: c => !!pressedSet[c],
  axisX: () => (grpHeld('right') ? 1 : 0) - (grpHeld('left') ? 1 : 0),
  axisY: () => (grpHeld('down') ? 1 : 0) - (grpHeld('up') ? 1 : 0),
  text: txt,
  sfx: n => A.sfx(n), tone: (f, d, ty, v, s) => A.tone(f, d, ty, v, s),
  addScore(n) { if (state !== 'play') return; score += Math.round(n); if (score > hiScore) { hiScore = score; newHi = true; } },
  get score() { return score; }, get hiScore() { return hiScore; },
  unlock(id) {
    if (!cur) return; const def = cur.achievements.find(a => a.id === id);
    if (!def) { console.error('Unknown achievement ' + id + ' in ' + cur.id); return; }
    const key = cur.id + ':' + id; if (Store.d.ach[key]) return;
    Store.d.ach[key] = Date.now(); Store.flush(); runAch.push(def); toasts.push({ t: 3.2, name: def.name, desc: def.desc }); A.sfx('bonus');
  },
  hasAch: id => !!(cur && Store.d.ach[cur.id + ':' + id]),
  gameOver(win) {
    if (state !== 'play') return; isWin = !!win; state = 'dying'; dyingT = 1.3; api.over = true; Music.stop(); A.sfx(win ? 'win' : 'lose');
  },
  setMusicSpeed(m) { Music.mul = Math.max(0.5, Math.min(2.5, m)); },
  save: {
    get(k, d) { const o = Store.d.save[cur ? cur.id : '_'] || {}; return k in o ? o[k] : d; },
    set(k, v) { const id = cur ? cur.id : '_'; (Store.d.save[id] = Store.d.save[id] || {})[k] = v; Store.flush(); },
  },
};

function register(def) {
  if (!def || !def.id || !def.create || !def.art) throw new Error('Bad game def');
  def.modes = def.modes && def.modes.length ? def.modes : [{ id: 'normal', name: 'CLASSIC', desc: '' }];
  def.achievements = def.achievements || []; def.instructions = def.instructions || []; def.controls = def.controls || [];
  if (!CATS[def.category]) throw new Error('Bad category for ' + def.id);
  games.push(def);
}

/* --------------------------------------------------------- flow functions */
function scoreList(def, mode) { return Store.d.scores[def.id + ':' + mode] || []; }
function bestScore(def) { let b = 0; for (const m of def.modes) for (const s of scoreList(def, m.id)) b = Math.max(b, s.s); return b; }
function openTitle(def) {
  cur = def; state = 'title'; panel = null; titleSel = 0; buildTitleItems();
  Music.stop(); curMusic = def.music; Music.play(def.music); Music.setLevel(0.5);
}
function buildTitleItems() {
  const def = cur, it = [];
  if (def.modes.length === 1) it.push({ t: 'PLAY GAME', a: 'play', m: def.modes[0] });
  else def.modes.forEach(m => it.push({ t: 'PLAY: ' + m.name, a: 'play', m }));
  it.push({ t: 'DIFFICULTY: ' + ['EASY', 'NORMAL', 'HARD'][Store.d.diff], a: 'diff' });
  it.push({ t: 'HOW TO PLAY', a: 'instr' }, { t: 'HIGH SCORES', a: 'scores' }, { t: 'ACHIEVEMENTS', a: 'ach' }, { t: 'BACK TO ARCADE', a: 'back' });
  titleItems = it;
}
function startGame(def, modeId) {
  cur = def; curMode = modeId; api.mode = modeId; api.diff = Store.d.diff; api.diffMul = [0.8, 1, 1.3][Store.d.diff];
  score = 0; newHi = false; isWin = false; over = false; api.over = false; runAch = [];
  hiScore = 0; for (const m of def.modes) if (m.id === modeId) for (const s of scoreList(def, m.id)) hiScore = Math.max(hiScore, s.s);
  hud.lives = null; hud.level = 1; hud.extra = ''; FX.reset();
  for (const k in pressedSet) delete pressedSet[k];
  state = 'play'; A.sfx('start');
  inst = def.create(api, modeId);
  Music.stop(); Music.play(def.music); Music.setLevel(1);
}
function finishRun() {
  const list = scoreList(cur, curMode);
  if (score > 0 && (list.length < 5 || score > list[list.length - 1].s)) { state = 'entry'; entryName = Store.d.name || 'AAA'; entryPos = 0; }
  else { state = 'over'; overSel = 0; }
}
function submitScore() {
  const key = cur.id + ':' + curMode; const list = Store.d.scores[key] = Store.d.scores[key] || [];
  list.push({ n: entryName, s: score }); list.sort((a, b) => b.s - a.s); list.length = Math.min(5, list.length);
  Store.d.name = entryName; Store.flush(); state = 'over'; overSel = 0;
}
function toLauncher() { Music.stop(); state = 'launcher'; cur = null; inst = null; Music.play(THEME); Music.setLevel(0.6); }
function activateTitle(i) {
  const it = titleItems[i]; if (!it) return; A.sfx('select');
  if (it.a === 'play') startGame(cur, it.m.id);
  else if (it.a === 'diff') { Store.d.diff = (Store.d.diff + 1) % 3; Store.flush(); buildTitleItems(); }
  else if (it.a === 'back') toLauncher();
  else panel = it.a;
}
function totalAch() { let have = 0, all = 0; for (const d of games) for (const a of d.achievements) { all++; if (Store.d.ach[d.id + ':' + a.id]) have++; } return [have, all]; }

/* --------------------------------------------------------------- keyboard */
function onKey(e) {
  const code = e.code; if (/^(Arrow|Space|Tab)/.test(code)) e.preventDefault();
  A.init(); if (!Music.timer && state === 'launcher') { Music.play(THEME); Music.setLevel(0.6); }
  const first = !held[code]; held[code] = true; if (first) pressedSet[code] = true;
  if (code === 'KeyM' && first && state !== 'entry') { Store.d.mute = !Store.d.mute; A.applyMute(); Store.flush(); return; }
  menuKey(code, e, first);
}
function menuKey(code, e, first) {
  const up = code === 'ArrowUp' || code === 'KeyW', dn = code === 'ArrowDown' || code === 'KeyS';
  const lf = code === 'ArrowLeft' || code === 'KeyA', rt = code === 'ArrowRight' || code === 'KeyD';
  const ok = code === 'Enter' || code === 'Space', esc = code === 'Escape' || code === 'Backspace';
  if (state === 'launcher') {
    const n = games.length, cols = 5;
    if (lf) launcherSel = (launcherSel + n - 1) % n; else if (rt) launcherSel = (launcherSel + 1) % n;
    else if (up) launcherSel = (launcherSel - cols + n) % n; else if (dn) launcherSel = (launcherSel + cols) % n;
    else if (ok && first) { A.sfx('select'); openTitle(games[launcherSel]); } else return;
    if (!ok) A.sfx('blip');
  } else if (state === 'title') {
    if (panel) { if ((esc || ok) && first) { panel = null; A.sfx('blip'); } return; }
    const n = titleItems.length;
    if (up) { titleSel = (titleSel + n - 1) % n; A.sfx('blip'); } else if (dn) { titleSel = (titleSel + 1) % n; A.sfx('blip'); }
    else if ((lf || rt) && titleItems[titleSel].a === 'diff') { Store.d.diff = (Store.d.diff + (rt ? 1 : 2)) % 3; Store.flush(); buildTitleItems(); A.sfx('blip'); }
    else if (ok && first) activateTitle(titleSel);
    else if (esc && first) toLauncher();
    else if (code === 'KeyI' && first) panel = 'instr';
  } else if (state === 'play') {
    if ((code === 'KeyP' || code === 'Escape') && first) { state = 'pause'; pauseSel = 0; Music.setLevel(0.25); A.sfx('blip'); }
  } else if (state === 'pause') {
    if (up) pauseSel = (pauseSel + 3) % 4; else if (dn) pauseSel = (pauseSel + 1) % 4;
    else if ((code === 'KeyP' || code === 'Escape') && first) resumeGame();
    else if (ok && first) pauseAct(pauseSel);
    else if (code === 'KeyR' && first) pauseAct(1); else if (code === 'KeyQ' && first) pauseAct(2);
  } else if (state === 'entry') {
    if (code === 'Enter' && first) { submitScore(); return; }
    if (code === 'Backspace') { entryName = entryName.slice(0, -1); return; }
    if (e.key && /^[a-zA-Z0-9]$/.test(e.key) && entryName.length < 6) entryName += e.key.toUpperCase();
  } else if (state === 'over') {
    if (up || dn || lf || rt) overSel = 1 - overSel;
    else if (ok && first) { if (overSel === 0) startGame(cur, curMode); else openTitle(cur); }
    else if (code === 'KeyR' && first) startGame(cur, curMode); else if (esc && first) openTitle(cur);
  }
}
function resumeGame() { state = 'play'; Music.setLevel(1); A.sfx('blip'); for (const k in pressedSet) delete pressedSet[k]; }
function pauseAct(i) {
  A.sfx('select');
  if (i === 0) resumeGame(); else if (i === 1) startGame(cur, curMode); else if (i === 2) { openTitle(cur); }
  else { Store.d.mute = !Store.d.mute; A.applyMute(); Store.flush(); }
}
function mpos(e) {
  const r = canvas.getBoundingClientRect(); mouse.x = (e.clientX - r.left) * CW / r.width; mouse.y = (e.clientY - r.top) * CH / r.height - HUD;
  mouse.inside = mouse.x >= 0 && mouse.x < W && mouse.y >= 0 && mouse.y < H;
}
function regionAt(px, py) { for (let i = 0; i < regions.length; i++) { const r = regions[i]; if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i; } return -1; }
function onMouseMove(e) {
  mpos(e); const i = regionAt(mouse.x, mouse.y + HUD); hover = i;
  if (i >= 0) { const r = regions[i]; if (r.kind === 'tile') launcherSel = r.idx; else if (r.kind === 'title') titleSel = r.idx; else if (r.kind === 'pause') pauseSel = r.idx; else if (r.kind === 'over') overSel = r.idx; }
}
function onMouseDown(e) {
  A.init(); mpos(e); mouse.down = true; mouse.pressed = true; canvas.focus();
  const i = regionAt(mouse.x, mouse.y + HUD); if (i < 0) { if (state === 'title' && panel) panel = null; return; }
  const r = regions[i];
  if (r.kind === 'tile') { launcherSel = r.idx; A.sfx('select'); openTitle(games[r.idx]); }
  else if (r.kind === 'title' && !panel) { titleSel = r.idx; activateTitle(r.idx); }
  else if (r.kind === 'pause') pauseAct(r.idx);
  else if (r.kind === 'over') { if (r.idx === 0) startGame(cur, curMode); else openTitle(cur); }
}

/* ---------------------------------------------------------------- drawing */
let vignette = null;
function makeVignette() {
  vignette = document.createElement('canvas'); vignette.width = CW; vignette.height = CH; const c = vignette.getContext('2d');
  const gr = c.createRadialGradient(CW / 2, CH / 2, CH * 0.45, CW / 2, CH / 2, CW * 0.72); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.55)');
  c.fillStyle = gr; c.fillRect(0, 0, CW, CH); c.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = 0; y < CH; y += 3) c.fillRect(0, y, CW, 1);
}
function drawBgStars(dt) {
  g.fillStyle = '#05050f'; g.fillRect(0, 0, CW, CH);
  for (const s of stars) { s.y += s.z * 12 * dt; if (s.y > CH) { s.y = 0; s.x = Math.random() * CW; } g.fillStyle = 'rgba(200,220,255,' + (0.25 + s.z * 0.25) + ')'; g.fillRect(s.x, s.y, s.z, s.z); }
}
function safeArt(def, t, scale) {
  try { def.art(g, t); } catch (e) { if (!def._artErr) { def._artErr = 1; console.error('art error in ' + def.id, e); } g.fillStyle = '#223'; g.fillRect(0, 0, CW, CH); }
}
function drawLauncher(dt) {
  drawBgStars(dt); regions = [];
  txt('ULTIMATE ARCADE', CW / 2, 34, 40, '#fff', 'center', '#6af');
  const [h, al] = totalAch(); txt(games.length + ' GAMES   ·   ACHIEVEMENTS ' + h + '/' + al, CW / 2, 66, 13, '#9ab', 'center');
  const tw = 148, th = 108, gap = 10, x0 = 10, y0 = 84;
  games.forEach((d, i) => {
    const col = i % 5, row = Math.floor(i / 5), x = x0 + col * (tw + gap), y = y0 + row * (th + gap), sel = i === launcherSel, cat = CATS[d.category];
    regions.push({ x, y, w: tw, h: th, kind: 'tile', idx: i });
    g.save(); g.beginPath(); g.rect(x, y, tw, th); g.clip(); g.translate(x, y); g.scale(tw / CW, tw / CW);
    safeArt(d, sel ? time : 1.5); g.restore();
    g.fillStyle = sel ? 'rgba(0,0,0,0.35)' : 'rgba(0,0,0,0.6)'; if (!sel) g.fillRect(x, y, tw, th);
    g.fillStyle = 'rgba(0,0,0,0.75)'; g.fillRect(x, y + th - 34, tw, 34);
    txt(d.name, x + tw / 2, y + th - 22, d.name.length > 14 ? 11 : 13, '#fff', 'center');
    const b = bestScore(d); txt(b ? 'HI ' + b : cat.name, x + tw / 2, y + th - 8, 9, b ? '#fd5' : cat.color, 'center');
    g.strokeStyle = sel ? '#fff' : cat.color; g.lineWidth = sel ? 3 : 1.5; g.shadowColor = cat.color; g.shadowBlur = sel ? 14 : 0; g.strokeRect(x, y, tw, th); g.shadowBlur = 0;
  });
  const d = games[launcherSel]; if (d) txt(d.tagline || '', CW / 2, 566, 12, '#bcd', 'center');
  txt('ARROWS: SELECT   ENTER: PLAY   M: SOUND ' + (Store.d.mute ? 'OFF' : 'ON'), CW / 2, 586, 12, '#789', 'center');
}
function drawTitle(dt) {
  const d = cur; safeArt(d, time);
  const gr = g.createLinearGradient(0, 0, 0, CH); gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.3, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(0,0,10,0.7)'); gr.addColorStop(1, 'rgba(0,0,10,0.9)');
  g.fillStyle = gr; g.fillRect(0, 0, CW, CH);
  regions = [];
  txt(d.name, CW / 2, 62, d.name.length > 14 ? 44 : 56, d.color || '#fff', 'center', true);
  txt(d.tagline || '', CW / 2, 106, 14, '#dde', 'center');
  if (panel) { drawPanel(); return; }
  const big = titleItems.length > 7, y0 = big ? 215 : 300, lh = big ? 30 : 36;
  titleItems.forEach((it, i) => {
    const y = y0 + i * lh, sel = i === titleSel; regions.push({ x: 250, y: y - lh / 2, w: 300, h: lh - 2, kind: 'title', idx: i });
    if (sel) { g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(250, y - 16, 300, 32); txt('▶', 262, y, 16, d.color || '#fff'); }
    txt(it.t, CW / 2, y, 18, sel ? '#fff' : '#9ab', 'center');
  });
  const it = titleItems[titleSel]; const desc = it && it.a === 'play' ? it.m.desc : '';
  if (desc) txt(desc, CW / 2, y0 + titleItems.length * lh + 10, 13, '#ffd', 'center');
  const best = bestScore(d); txt('BEST: ' + best, CW / 2, 572, 14, '#fd5', 'center');
  txt('UP/DOWN + ENTER · M: SOUND · ESC: BACK', CW / 2, 590, 11, '#789', 'center');
}
function panelFrame(title) {
  g.fillStyle = 'rgba(4,6,20,0.93)'; g.fillRect(60, 130, 680, 420); g.strokeStyle = cur.color || '#fff'; g.lineWidth = 2; g.strokeRect(60, 130, 680, 420);
  txt(title, CW / 2, 156, 22, cur.color || '#fff', 'center', true); txt('PRESS ENTER OR ESC TO RETURN', CW / 2, 534, 11, '#789', 'center');
}
function drawPanel() {
  const d = cur;
  if (panel === 'instr') {
    panelFrame('HOW TO PLAY'); let y = 190;
    for (const p of d.instructions) for (const l of wrap(p, 70)) { txt(l, 90, y, 14, '#dde'); y += 20; } y += 10;
    txt('CONTROLS', 90, y, 15, d.color || '#fff'); y += 24;
    for (const c of d.controls) { txt(c[0], 100, y, 13, '#fd5'); txt(c[1], 300, y, 13, '#cde'); y += 19; }
    txt('P/ESC: PAUSE   M: SOUND', 90, y + 10, 13, '#9ab');
  } else if (panel === 'scores') {
    panelFrame('HIGH SCORES'); let x = 90;
    const w = 640 / d.modes.length;
    d.modes.forEach((m, mi) => {
      const cx = 60 + w * mi + w / 2; txt(m.name, cx, 200, 15, '#fd5', 'center'); const l = scoreList(d, m.id);
      for (let i = 0; i < 5; i++) { const s = l[i]; txt((i + 1) + '. ' + (s ? s.n.padEnd(6, ' ') + String(s.s).padStart(8, ' ') : '------   -------'), cx, 240 + i * 30, 15, s ? '#fff' : '#567', 'center'); }
    });
  } else if (panel === 'ach') {
    panelFrame('ACHIEVEMENTS'); let y = 192; const rows = d.achievements;
    const sz = rows.length > 9 ? 12 : 14, lh = Math.min(30, 320 / Math.max(1, rows.length));
    rows.forEach(a => { const has = Store.d.ach[d.id + ':' + a.id]; txt(has ? '★' : '☆', 90, y, 16, has ? '#fd5' : '#567'); txt(a.name, 115, y, sz, has ? '#fff' : '#789'); txt(a.desc, 320, y, sz - 1, has ? '#bcd' : '#567'); y += lh; });
    if (!rows.length) txt('NONE', CW / 2, 300, 16, '#789', 'center');
  }
}
function drawHud() {
  g.fillStyle = '#080818'; g.fillRect(0, 0, CW, HUD); g.fillStyle = cur.color || '#fff'; g.globalAlpha = 0.6; g.fillRect(0, HUD - 2, CW, 2); g.globalAlpha = 1;
  txt('SCORE ' + score, 12, 15, 16, '#fff'); txt('HI ' + hiScore, 250, 15, 14, '#fd5');
  txt('LV ' + hud.level, 400, 15, 14, '#8cf'); if (hud.extra) txt(hud.extra, 480, 15, 13, '#cfa');
  if (hud.lives != null) {
    if (hud.lives <= 6) for (let i = 0; i < hud.lives; i++) { g.fillStyle = '#f46'; const x = CW - 20 - i * 20; g.beginPath(); g.moveTo(x, 20); g.bezierCurveTo(x - 12, 8, x - 4, 4, x, 11); g.bezierCurveTo(x + 4, 4, x + 12, 8, x, 20); g.fill(); }
    else txt('♥ x' + hud.lives, CW - 12, 15, 16, '#f46', 'right');
  }
}
function menuBox(title, items, sel, kind) {
  g.fillStyle = 'rgba(0,0,10,0.75)'; g.fillRect(0, 0, CW, CH);
  txt(title, CW / 2, 200, 44, '#fff', 'center', cur.color || true); regions = [];
  items.forEach((t, i) => { const y = 290 + i * 40, s = i === sel; regions.push({ x: 270, y: y - 17, w: 260, h: 34, kind, idx: i }); if (s) { g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(270, y - 17, 260, 34); } txt(t, CW / 2, y, 20, s ? '#fff' : '#9ab', 'center'); });
}
function render(dt) {
  g.save(); g.clearRect(0, 0, CW, CH);
  if (state === 'launcher') drawLauncher(dt);
  else if (state === 'title') drawTitle(dt);
  else {
    g.save(); g.translate(0, HUD); g.beginPath(); g.rect(0, 0, W, H); g.clip();
    if (FX.shakeMag > 0) g.translate((Math.random() - 0.5) * FX.shakeMag, (Math.random() - 0.5) * FX.shakeMag);
    try { inst.draw(g); } catch (e) { reportError(e); }
    FX.draw(g); g.restore(); drawHud();
    if (state === 'pause') menuBox('PAUSED', ['RESUME', 'RESTART', 'QUIT TO TITLE', 'SOUND: ' + (Store.d.mute ? 'OFF' : 'ON')], pauseSel, 'pause');
    else if (state === 'entry') {
      g.fillStyle = 'rgba(0,0,10,0.8)'; g.fillRect(0, 0, CW, CH);
      txt(isWin ? 'YOU WIN!' : 'GAME OVER', CW / 2, 150, 48, isWin ? '#6f8' : '#f55', 'center', true);
      txt('SCORE ' + score, CW / 2, 215, 28, '#fff', 'center'); txt('NEW HIGH SCORE!', CW / 2, 260, 24, '#fd5', 'center', true);
      txt('ENTER YOUR NAME (TYPE, ENTER TO CONFIRM)', CW / 2, 320, 14, '#9ab', 'center');
      txt(entryName + ((time * 2 | 0) % 2 ? '_' : ' '), CW / 2, 380, 44, '#fff', 'center', true);
    } else if (state === 'over') {
      g.fillStyle = 'rgba(0,0,10,0.8)'; g.fillRect(0, 0, CW, CH);
      txt(isWin ? 'YOU WIN!' : 'GAME OVER', CW / 2, 90, 48, isWin ? '#6f8' : '#f55', 'center', true);
      txt('SCORE ' + score, CW / 2, 145, 28, '#fff', 'center'); const l = scoreList(cur, curMode);
      txt('HIGH SCORES', CW / 2, 190, 16, '#fd5', 'center');
      for (let i = 0; i < 5; i++) { const s = l[i]; txt((i + 1) + '. ' + (s ? s.n.padEnd(6, ' ') + String(s.s).padStart(8, ' ') : '------   -------'), CW / 2, 218 + i * 24, 15, s ? '#fff' : '#567', 'center'); }
      if (runAch.length) { txt('ACHIEVEMENTS UNLOCKED', CW / 2, 360, 14, '#fd5', 'center'); runAch.slice(0, 4).forEach((a, i) => txt('★ ' + a.name + ' — ' + a.desc, CW / 2, 384 + i * 20, 13, '#cfe', 'center')); }
      regions = []; ['PLAY AGAIN  (R)', 'BACK TO TITLE  (ESC)'].forEach((t, i) => { const y = 500 + i * 38, s = i === overSel; regions.push({ x: 270, y: y - 16, w: 260, h: 32, kind: 'over', idx: i }); if (s) { g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(270, y - 16, 260, 32); } txt(t, CW / 2, y, 18, s ? '#fff' : '#9ab', 'center'); });
    }
  }
  // toasts
  toasts.forEach((t, i) => { const a = Math.min(1, t.t * 2); g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(20,20,50,0.95)'; g.fillRect(CW - 330, 40 + i * 54, 320, 48); g.strokeStyle = '#fd5'; g.strokeRect(CW - 330, 40 + i * 54, 320, 48); g.restore(); g.save(); g.globalAlpha = a; txt('★ ' + t.name, CW - 318, 58 + i * 54, 14, '#fd5'); txt(t.desc, CW - 318, 78 + i * 54, 11, '#cde'); g.restore(); });
  if (Store.d.mute) txt('MUTED', CW - 8, CH - 8, 10, '#f88', 'right');
  if (!vignette) makeVignette(); g.drawImage(vignette, 0, 0);
  g.restore();
}
function reportError(e) {
  console.error(e); if (!window.__errors) window.__errors = []; window.__errors.push(String(e && e.stack || e)); if (window.__errors.length > 20) window.__errors.shift();
}

/* ------------------------------------------------------------------- loop */
function tick(dt, noDraw) {
  time += dt;
  for (let i = toasts.length - 1; i >= 0; i--) { toasts[i].t -= dt; if (toasts[i].t <= 0) toasts.splice(i, 1); }
  if (state === 'play') {
    try { inst.update(dt); } catch (e) { reportError(e); }
    FX.update(dt);
  } else if (state === 'dying') {
    FX.update(dt); dyingT -= dt; if (dyingT <= 0) finishRun();
  }
  if (!noDraw) render(dt);
  for (const k in pressedSet) delete pressedSet[k]; mouse.pressed = false;
}
let last = 0;
function frame(ts) {
  const dt = Math.min(0.033, (ts - last) / 1000 || 0.016); last = ts; tick(dt); requestAnimationFrame(frame);
}
function boot() {
  canvas = document.getElementById('game'); g = canvas.getContext('2d'); Store.load();
  if (games.length !== 20) console.warn('Arcade expects exactly 20 games, found ' + games.length);
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', e => { held[e.code] = false; });
  window.addEventListener('blur', () => { for (const k in held) held[k] = false; if (state === 'play') { state = 'pause'; pauseSel = 0; Music.setLevel(0.25); } });
  canvas.addEventListener('mousemove', onMouseMove); canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', () => { mouse.down = false; });
  canvas.addEventListener('mouseleave', () => { mouse.inside = false; });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.focus();
  if (!TESTMODE) requestAnimationFrame(frame); else render(0.016);
}

/* ---------------------------------------------------------- public + test */
window.Arcade = {
  register, boot, games, CATS, W, H,
  test: {
    games, api, get state() { return state; }, get score() { return score; },
    start(id, mode) { const d = games.find(x => x.id === id); if (!d) throw new Error('no game ' + id); startGame(d, mode || d.modes[0].id); },
    step(dt, noDraw) { tick(dt, noDraw); }, press(c) { held[c] = true; pressedSet[c] = true; }, release(c) { held[c] = false; },
    click(x, y) { mouse.x = x; mouse.y = y; mouse.inside = true; mouse.down = true; mouse.pressed = true; },
    release_mouse() { mouse.down = false; }, moveMouse(x, y) { mouse.x = x; mouse.y = y; mouse.inside = true; },
    openTitle(id) { openTitle(games.find(x => x.id === id)); }, openPanel(p) { panel = p; },
    forceOver() { api.gameOver(false); }, key(code) { onKey({ code, key: '', preventDefault() {} }); held[code] = false; },
    errors() { return window.__errors || []; }, clearAch() { Store.d.ach = {}; },
  },
};
})();
