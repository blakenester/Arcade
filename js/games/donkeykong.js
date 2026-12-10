/* GORILLA CLIMB - original girder-climbing platformer */
(function () {
'use strict';
const SPD = 100, CLIMB = 70, GRAV = 900, JV = 320;
const SKINS = [
  { name: 'JACK RED', shirt: '#e63a2e', cap: '#e63a2e', over: '#2a4fd6', need: 0 },
  { name: 'LIME', shirt: '#7ad94a', cap: '#2e9a2e', over: '#3a3a9a', need: 1 },
  { name: 'ROYAL', shirt: '#b25cff', cap: '#7a2ad6', over: '#e8c030', need: 2 },
  { name: 'SNOW', shirt: '#f4f8ff', cap: '#4ab0ff', over: '#2a3a6a', need: 4 },
  { name: 'GOLD', shirt: '#ffd23a', cap: '#d98a00', over: '#7a3a1a', need: 7 },
];
const yAt = (p, x) => p.ya + (p.yb - p.ya) * (x - p.x1) / (p.x2 - p.x1);
const P = (x1, ya, x2, yb, o) => Object.assign({ x1, x2, ya, yb, conv: 0, ele: false }, o || {});

/* ------------------------------------------------------------- stages */
function buildStage(n) {
  const S = { plats: [], lads: [], rivets: [], hammers: [], items: [], start: { x: 80, p: 0 }, ape: null, princess: null, fireSpawn: [], name: '' };
  const L = (x, lo, hi) => S.lads.push({ x, lo, hi });
  if (n === 0) {
    S.name = 'STAGE 1 - GIRDERS';
    S.plats = [P(0, 545, 800, 545), P(0, 458, 760, 482), P(40, 397, 780, 373), P(0, 278, 760, 302), P(40, 205, 780, 180), P(0, 100, 700, 100)];
    L(200, 0, 1); L(640, 0, 1); L(330, 1, 2); L(720, 1, 2); L(110, 2, 3); L(500, 2, 3); L(640, 3, 4); L(270, 3, 4); L(560, 4, 5);
    S.hammers = [{ x: 50, p: 3 }, { x: 735, p: 2 }];
    S.ape = { x: 75, p: 5 }; S.princess = { x: 650, p: 5 };
  } else if (n === 1) {
    S.name = 'STAGE 2 - CONVEYORS';
    S.plats = [P(0, 545, 800, 545), P(0, 450, 250, 450, { conv: -40 }), P(480, 330, 800, 330, { conv: 40 }), P(540, 210, 800, 210, { conv: -40 }), P(300, 110, 720, 110),
      P(290, 538, 346, 538, { ele: true, ph: 0 }), P(400, 218, 456, 218, { ele: true, ph: Math.PI })];
    L(60, 0, 1); L(210, 0, 1); L(700, 2, 3); L(670, 3, 4);
    S.start = { x: 720, p: 0 };
    S.items = [{ x: 150, p: 1, t: 'hat' }, { x: 620, p: 2, t: 'purse' }, { x: 770, p: 3, t: 'brolly' }];
    S.ape = { x: 345, p: 4 }; S.princess = { x: 470, p: 4 };
    S.fireSpawn = [[350, 4], [740, 3], [600, 0]];
  } else {
    S.name = 'STAGE 3 - RIVETS';
    S.plats = [P(0, 545, 800, 545), P(40, 440, 760, 440), P(40, 335, 760, 335), P(40, 230, 760, 230), P(40, 125, 760, 125)];
    L(200, 0, 1); L(600, 0, 1); L(300, 1, 2); L(500, 1, 2); L(150, 2, 3); L(650, 2, 3); L(250, 3, 4); L(550, 3, 4);
    for (let i = 1; i <= 4; i++) { S.rivets.push({ x: 80, p: i, on: true }, { x: 720, p: i, on: true }); }
    S.hammers = [{ x: 400, p: 1 }, { x: 400, p: 3 }];
    S.ape = { x: 430, p: 4 }; S.princess = { x: 340, p: 4 };
    S.fireSpawn = [[100, 2], [700, 3], [400, 1]];
  }
  for (const l of S.lads) { l.yt = yAt(S.plats[l.hi], l.x); l.yb = yAt(S.plats[l.lo], l.x); }
  S.cv = renderStage(S);
  return S;
}

function girder(k, p) {
  const len = p.x2 - p.x1, steps = Math.ceil(len / 16);
  k.fillStyle = '#7a1f16'; k.beginPath(); k.moveTo(p.x1, p.ya); k.lineTo(p.x2, p.yb); k.lineTo(p.x2, p.yb + 11); k.lineTo(p.x1, p.ya + 11); k.fill();
  k.strokeStyle = '#ff7a4a'; k.lineWidth = 2; k.beginPath(); k.moveTo(p.x1, p.ya + 1); k.lineTo(p.x2, p.yb + 1); k.stroke();
  k.strokeStyle = '#d6452a'; k.lineWidth = 2; k.beginPath(); k.moveTo(p.x1, p.ya + 10); k.lineTo(p.x2, p.yb + 10); k.stroke();
  k.strokeStyle = '#e8613a'; k.lineWidth = 1.5; k.beginPath();
  for (let i = 0; i < steps; i++) {
    const x = p.x1 + i * 16, x2 = Math.min(p.x2, x + 16);
    k.moveTo(x, yAt(p, x) + 2); k.lineTo(x2, yAt(p, x2) + 10); k.moveTo(x2, yAt(p, x2) + 2); k.lineTo(x, yAt(p, x) + 10);
  }
  k.stroke();
}
function ladder(k, x, yt, yb) {
  k.strokeStyle = '#4de2ff'; k.lineWidth = 3; k.beginPath(); k.moveTo(x - 9, yt); k.lineTo(x - 9, yb); k.moveTo(x + 9, yt); k.lineTo(x + 9, yb); k.stroke();
  k.lineWidth = 2; k.beginPath(); for (let y = yt + 6; y < yb; y += 9) { k.moveTo(x - 9, y); k.lineTo(x + 9, y); } k.stroke();
}
function renderStage(S) {
  const cv = document.createElement('canvas'); cv.width = 800; cv.height = 570; const k = cv.getContext('2d');
  const gr = k.createLinearGradient(0, 0, 0, 570); gr.addColorStop(0, '#0a0620'); gr.addColorStop(1, '#1a0c36'); k.fillStyle = gr; k.fillRect(0, 0, 800, 570);
  k.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 50; i++) k.fillRect((i * 97) % 800, (i * 53) % 560, 2, 2);
  // skyline silhouette
  k.fillStyle = '#120a2a'; for (let i = 0; i < 14; i++) { const h = 60 + (i * 37) % 120; k.fillRect(i * 58, 545 - h, 44, h); }
  k.fillStyle = 'rgba(255,220,120,.35)'; for (let i = 0; i < 14; i++) for (let j = 0; j < 5; j++) if ((i * 7 + j * 3) % 4) k.fillRect(i * 58 + 6 + (j % 2) * 18, 545 - 40 - j * 22 - (i * 37) % 60, 6, 8);
  for (const l of S.lads) ladder(k, l.x, l.yt, l.yb);
  for (const p of S.plats) if (!p.ele && !p.conv) girder(k, p);
  for (const p of S.plats) if (!p.ele && p.conv) girder(k, p);
  return cv;
}

/* ------------------------------------------------------------ sprites */
function drawBarrel(g, x, y, rot) {
  g.save(); g.translate(x, y); g.rotate(rot);
  const gr = g.createRadialGradient(-2, -2, 1, 0, 0, 9); gr.addColorStop(0, '#d89a4a'); gr.addColorStop(1, '#7a4418');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 8.5, 0, 6.3); g.fill();
  g.strokeStyle = '#2a1608'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 8, 0, 6.3); g.moveTo(-8, 0); g.lineTo(8, 0); g.moveTo(0, -8); g.lineTo(0, 8); g.stroke();
  g.fillStyle = '#c8c8d8'; g.beginPath(); g.arc(0, 0, 2.2, 0, 6.3); g.fill();
  g.restore();
}
function drawFlame(g, x, y, t, big) {
  const s = big ? 1.25 : 1;
  g.save(); g.translate(x, y); g.scale(s, s);
  const f = Math.sin(t * 14) * 2;
  const gr = g.createRadialGradient(0, -2, 1, 0, -2, 11); gr.addColorStop(0, '#ffffa0'); gr.addColorStop(0.5, '#ff9a20'); gr.addColorStop(1, '#d01800');
  g.fillStyle = gr; g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(-10, -9, -3 + f, -15); g.quadraticCurveTo(0, -9, 2, -17 - f); g.quadraticCurveTo(4, -9, 8, -12); g.quadraticCurveTo(10, -4, 8, 0); g.closePath(); g.fill();
  g.fillStyle = '#fff'; g.fillRect(-4, -8, 3, 3); g.fillRect(2, -8, 3, 3); g.fillStyle = '#300'; g.fillRect(-3, -7, 1.5, 2); g.fillRect(3, -7, 1.5, 2);
  g.restore();
}
function drawHero(g, h, t, sk) {
  g.save(); g.translate(h.x, h.y); const f = h.face || 1;
  const st = h.st, walking = h.moving, ph = Math.floor(t * 10) % 2;
  if (st === 'dead') g.rotate(h.spin || 0);
  g.scale(f, 1);
  const lw = st === 'climb' ? (Math.floor(h.cy / 8) % 2 ? 3 : -3) : (walking && st === 'stand' ? (ph ? 3 : -3) : 0);
  g.fillStyle = sk.over; // legs
  if (st === 'air') { g.fillRect(-6, -9, 5, 9); g.fillRect(1, -8, 7, 4); }
  else if (st === 'climb') { g.fillRect(-6, -9 + lw, 5, 9); g.fillRect(1, -9 - lw, 5, 9); }
  else { g.fillRect(-6 - lw * 0.5, -9, 5, 9); g.fillRect(1 + lw * 0.5, -9, 5, 9); }
  g.fillStyle = '#3a1a10'; if (st !== 'climb') { g.fillRect(-7 - lw * .5, -2, 7, 2); g.fillRect(1 + lw * .5, -2, 7, 2); }
  g.fillStyle = sk.over; g.fillRect(-7, -18, 14, 10); // overalls
  g.fillStyle = sk.shirt; g.fillRect(-7, -19, 14, 4); g.fillRect(-7, -17, 3, 6); g.fillRect(4, -17, 3, 6);
  g.fillStyle = '#ffd23a'; g.fillRect(-3, -15, 2, 2); g.fillRect(2, -15, 2, 2);
  // arms
  g.fillStyle = '#f2b98a';
  if (st === 'climb') { g.fillRect(-9, -26 + lw, 3, 8); g.fillRect(6, -26 - lw, 3, 8); }
  else if (h.hammer > 0) { g.fillRect(5, -23, 7, 3); }
  else if (st === 'air') { g.fillRect(-10, -26, 3, 8); g.fillRect(7, -26, 3, 8); }
  else { g.fillRect(-9, -17, 3, 7); g.fillRect(6, -17, 3, 7); }
  // head
  g.fillStyle = '#f2b98a'; g.beginPath(); g.arc(0, -24, 7, 0, 6.3); g.fill();
  g.fillStyle = '#3a1a10'; g.fillRect(1, -22, 7, 2.5); // moustache
  g.fillStyle = '#111'; g.fillRect(3, -27, 2, 3);
  g.fillStyle = sk.cap; g.beginPath(); g.arc(0, -26, 7.2, Math.PI, 0); g.fill(); g.fillRect(0, -27, 10, 2.5);
  g.fillStyle = '#fff'; g.beginPath(); g.arc(-1, -29, 2, 0, 6.3); g.fill();
  if (h.hammer > 0) { // hammer
    const up = Math.floor(t * 8) % 2;
    g.save(); g.translate(10, -22); g.rotate(up ? -1.2 : 0.3);
    g.fillStyle = '#9a6a30'; g.fillRect(-1.5, -16, 3, 16); g.fillStyle = '#c8c8d8'; g.fillRect(-7, -22, 14, 8); g.fillStyle = '#fff'; g.fillRect(-6, -21, 12, 2);
    g.restore();
  }
  g.restore();
}
function drawApe(g, a, t) {
  const x = a.x, y = a.y; const beat = a.mode === 'wind' ? 1 : (a.mode === 'fall' ? 0 : Math.sin(t * 6) * 0.5 + 0.5);
  g.save(); g.translate(x, y);
  if (a.mode === 'fall') g.rotate(a.rot || 0);
  const gr = g.createRadialGradient(0, -34, 5, 0, -30, 46); gr.addColorStop(0, '#9a6a3a'); gr.addColorStop(1, '#4a2a14');
  g.fillStyle = gr; g.beginPath(); g.ellipse(0, -30, 30, 28, 0, 0, 6.3); g.fill(); // torso
  g.fillStyle = '#d6a068'; g.beginPath(); g.ellipse(0, -26, 18, 16, 0, 0, 6.3); g.fill(); // chest
  g.fillStyle = '#4a2a14'; g.beginPath(); g.ellipse(-30, -22, 9, 18, 0.3, 0, 6.3); g.ellipse(30, -22, 9, 18, -0.3, 0, 6.3); g.fill(); // arms
  g.fillStyle = '#3a200e'; g.fillRect(-24, -6, 16, 8); g.fillRect(8, -6, 16, 8); // feet
  // head
  g.fillStyle = '#5a3418'; g.beginPath(); g.ellipse(0, -62, 15, 13, 0, 0, 6.3); g.fill();
  g.fillStyle = '#d6a068'; g.beginPath(); g.ellipse(0, -58, 10, 8, 0, 0, 6.3); g.fill();
  g.fillStyle = '#fff'; g.fillRect(-8, -67, 6, 5); g.fillRect(2, -67, 6, 5); g.fillStyle = '#c00'; g.fillRect(-6, -66, 3, 3); g.fillRect(4, -66, 3, 3);
  g.strokeStyle = '#2a1408'; g.lineWidth = 2; g.beginPath(); g.moveTo(-9, -70); g.lineTo(-2, -67); g.moveTo(9, -70); g.lineTo(2, -67); g.stroke();
  g.fillStyle = '#2a1408'; g.fillRect(-5, -54, 10, 3); g.fillStyle = '#fff'; g.fillRect(-4, -54, 2, 2); g.fillRect(2, -54, 2, 2);
  if (a.mode === 'wind') { drawBarrel(g, 0, -80, 0); }
  if (a.mode === 'idle' || a.mode === 'wind') { /* chest beat flash */ if (beat > 0.8) { g.strokeStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(0, -26, 20, 0, 6.3); g.stroke(); } }
  g.restore();
}
function drawPrincess(g, x, y, t) {
  g.save(); g.translate(x, y);
  g.fillStyle = '#ff7ac8'; g.beginPath(); g.moveTo(-5, -16); g.lineTo(5, -16); g.lineTo(11, 0); g.lineTo(-11, 0); g.fill();
  g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(0, -25, 7.5, 0, 6.3); g.fill(); g.fillRect(-8, -27, 4, 14);
  g.fillStyle = '#f2b98a'; g.beginPath(); g.arc(0, -23, 5.5, 0, 6.3); g.fill();
  g.fillStyle = '#ff3a8a'; g.fillRect(-4, -33, 8, 3);
  g.strokeStyle = '#f2b98a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(5, -16); g.lineTo(11, -26 + Math.sin(t * 8) * 4); g.stroke();
  g.fillStyle = '#111'; g.fillRect(-2, -24, 1.5, 2); g.fillRect(2, -24, 1.5, 2);
  g.restore();
  g.font = 'bold 11px monospace'; g.fillStyle = '#ffd0ee'; g.textAlign = 'center'; if (Math.floor(t * 2) % 2) g.fillText('HELP!', x + 6, y - 42);
}

/* ---------------------------------------------------------------- art */
function art(g, t) {
  const gr = g.createLinearGradient(0, 0, 0, 600); gr.addColorStop(0, '#0a0620'); gr.addColorStop(1, '#2a0e3a'); g.fillStyle = gr; g.fillRect(0, 0, 800, 600);
  const pl = [P(40, 300, 760, 270), P(0, 215, 700, 245)];
  for (const p of pl) girder(g, p);
  ladder(g, 650, 215 + 18, 280); ladder(g, 160, 250, 296);
  drawApe(g, { x: 150, y: 214, mode: 'wind' }, t);
  for (let i = 0; i < 4; i++) { const bx = (t * 120 + i * 170) % 640 + 100; drawBarrel(g, bx, 245 - 10 + (bx - 100) / 700 * 30 - 7, t * 6 + i); }
  drawPrincess(g, 690, 270 - 28 * 0, t);
}
function drawHeroArt() {}

/* --------------------------------------------------------------- game */
Arcade.register({
  id: 'donkeykong', name: 'GORILLA CLIMB', category: 'classic', color: '#ff7a4a',
  tagline: 'Dodge the barrels, scale the girders',
  modes: [
    { id: 'classic', name: 'CLASSIC', desc: 'Girders, conveyors, rivets - then it loops harder' },
    { id: 'barrel', name: 'BARREL BLITZ', desc: 'Stage 1 forever with ever-faster barrels' },
    { id: 'hammer', name: 'HAMMER TIME', desc: 'Hammers respawn, barrels pour down - smash for score' },
  ],
  instructions: [
    'The great ape Boulder has kidnapped Pearl! Climb the ladders to the top as Jack. Reach Pearl to clear each stage.',
    'STAGE 1: dodge rolling barrels - they can also ride ladders. Jump over them for points or grab a hammer to smash them. Oil-drum flames may spring to life.',
    'STAGE 2: ride the elevators and cross the conveyors, collect the items, and avoid fireballs. STAGE 3: walk over all 8 rivets to bring the whole tower down on the ape.',
    'The BONUS counter ticks down - empty means a lost life. Falling too far hurts. Stages loop faster each round. Press C to change your outfit (unlocked by clearing stages).',
  ],
  controls: [['LEFT / RIGHT', 'Walk'], ['UP / DOWN', 'Climb ladders'], ['SPACE / Z', 'Jump'], ['C', 'Cycle unlocked outfit'], ['P / ESC', 'Pause']],
  achievements: [
    { id: 'jump', name: 'Hurdler', desc: 'Jump over a barrel' },
    { id: 'hammer', name: 'Smash!', desc: 'Smash something with the hammer' },
    { id: 'smash5', name: 'Demolition Man', desc: 'Smash 5 things with one hammer' },
    { id: 'st1', name: 'Top of the Girders', desc: 'Clear stage 1' },
    { id: 'st2', name: 'Elevator Pro', desc: 'Clear stage 2' },
    { id: 'st3', name: 'Tower Down', desc: 'Clear stage 3' },
    { id: 'loop', name: 'Second Wind', desc: 'Start the second loop' },
    { id: 'bonus', name: 'Speed Climber', desc: 'Clear a stage with 3000+ bonus left' },
    { id: 'score10k', name: 'Ten Grand', desc: 'Score 10000' },
    { id: 'items', name: 'Collector', desc: 'Collect all three stage 2 items' },
  ],
  music: {
    bpm: 132, root: 50, wave: 'square', bassWave: 'sawtooth', stepsPerBeat: 2, vol: 0.85,
    lead: [0, null, 3, null, 7, null, 3, null, 0, null, 3, 5, 7, null, null, null, 10, null, 7, null, 5, null, 3, null, 5, 3, 0, null, -2, null, null, null],
    bass: [-12, null, -12, null, -9, null, -9, null, -5, null, -5, null, -9, null, -9, null, -10, null, -10, null, -7, null, -7, null, -5, null, -5, null, -12, null, -12, null],
    perc: 'k.h.k.hsk.h.k.hs',
  },
  art,
  create(api, modeId) {
    const order = modeId === 'barrel' ? [0] : [0, 1, 2];
    const hammerMode = modeId === 'hammer';
    let stIdx = 0, loop = 0, lives = api.diff === 0 ? 4 : 3, S, hero, barrels = [], fires = [], ape, bonus = 5000, bonusT = 0, tt = 0;
    let state = 'ready', stT = 1.6, throwT = 2, hammerSpawnT = 0, smashed = 0, extraLife = false, itemsGot = 0, drum = { flare: 0 }, windup = 0, winT = 0, flashLast = 0;
    let skinIdx = Math.min(api.save.get('skin', 0), SKINS.length - 1);
    const cleared = () => api.save.get('stages', 0);
    const dm = api.diffMul;
    const lvl = () => loop + 1;
    api.hud.lives = lives; api.hud.level = 1;

    function loadStage() {
      S = buildStage(order[stIdx % order.length]);
      bonus = 5000; bonusT = 0; api.hud.extra = 'BONUS ' + bonus;
      S.hammerList = S.hammers.map(h => ({ x: h.x, p: S.plats[h.p], on: true }));
      S.itemList = S.items.map(i => ({ x: i.x, p: S.plats[i.p], t: i.t, on: true }));
      S.rivetList = S.rivets.map(r => ({ x: r.x, p: S.plats[r.p], on: true }));
      ape = { x: S.ape.x, y: yAt(S.plats[S.ape.p], S.ape.x), mode: 'idle', rot: 0 };
      spawnHero(); resetThreats();
      state = 'ready'; stT = 1.6;
      api.hud.level = stIdx + 1 + loop * order.length;
    }
    function spawnHero() {
      const p = S.plats[S.start.p];
      hero = { x: S.start.x, y: yAt(p, S.start.x), vx: 0, vy: 0, plat: p, st: 'stand', face: 1, moving: false, cy: 0, lad: null, hammer: 0, apex: 0, spin: 0, ladDir: 0 };
    }
    function resetThreats() {
      barrels = []; fires = []; throwT = 2.2; windup = 0;
      const n = order[stIdx % order.length];
      if (n > 0) { const cnt = Math.min(6, 2 + (n === 2 ? 1 : 0) + Math.floor(loop * 0.7) + (dm > 1 ? 1 : 0)); for (let i = 0; i < cnt; i++) { const sp = S.fireSpawn[i % S.fireSpawn.length]; addFire(sp[0], S.plats[sp[1]]); } }
    }
    function addFire(x, p) { fires.push({ x, y: yAt(p, x), plat: p, dir: Math.random() < 0.5 ? -1 : 1, climb: null, cd: 1 + Math.random() * 2, t: Math.random() * 6, slow: 1 }); }

    function kill() {
      if (hero.st === 'dead') return;
      hero.st = 'dead'; hero.vy = -220; hero.spin = 0; state = 'dying'; stT = 2.0; hero.hammer = 0;
      api.sfx('death'); api.fx.shake(6); api.fx.burst(hero.x, hero.y - 14, '#ff6a3a', 20, 160, .7, 3);
    }
    function platAt(x, y, tol, skip) {
      let best = null, bd = 1e9;
      for (const p of S.plats) { if (x < p.x1 || x > p.x2) continue; const py = yAt(p, x), d = Math.abs(py - y); if (d <= tol && d < bd) { bd = d; best = p; } }
      return best;
    }
    function landing(x, prevY, y) {
      let best = null, by = 1e9;
      for (const p of S.plats) { if (x < p.x1 || x > p.x2) continue; const py = yAt(p, x); if (prevY <= py + 4 && y >= py && py < by) { by = py; best = p; } }
      return best;
    }

    function nextStage() {
      const done = order[stIdx % order.length];
      api.save.set('stages', cleared() + 1);
      api.unlock(['st1', 'st2', 'st3'][done]);
      if (bonus >= 3000) api.unlock('bonus');
      api.addScore(bonus); api.fx.text(400, 250, 'BONUS +' + bonus, '#ffe14a', 22);
      stIdx++;
      if (stIdx % order.length === 0) { loop++; if (loop >= 1) api.unlock('loop'); }
      api.setMusicSpeed(Math.min(1.5, 1 + 0.06 * loop));
      loadStage();
    }

    function updateHero(dt) {
      const h = hero;
      const mv = (api.right() ? 1 : 0) - (api.left() ? 1 : 0), up = api.up(), dn = api.down();
      h.moving = false;
      if (h.hammer > 0) h.hammer -= dt;
      if (h.st === 'stand') {
        const p = h.plat;
        if (mv) { h.x += mv * SPD * dt; h.face = mv; h.moving = true; }
        if (p.conv) h.x += p.conv * dt;
        let py = yAt(p, h.x);
        if (h.x < p.x1 || h.x > p.x2) {
          const np = platAt(h.x, h.y, 9);
          if (np) { h.plat = np; } else { h.st = 'air'; h.vy = 0; h.vx = mv * SPD; h.apex = h.y; h.x = Math.max(p.x1 - 1, Math.min(p.x2 + 1, h.x)); }
        }
        if (h.st === 'stand') {
          h.y = yAt(h.plat, h.x);
          if (h.x < 10) h.x = 10; if (h.x > 790) h.x = 790;
          if (api.firePressed() && h.hammer <= 0) { h.st = 'air'; h.vy = -JV; h.vx = mv * SPD; h.apex = h.y; api.sfx('jump'); h.jumpT = 0; }
          else if (h.hammer <= 0 && (up || dn)) {
            for (const l of S.lads) {
              if (Math.abs(h.x - l.x) > 10) continue;
              if (up && l.lo === S.plats.indexOf(h.plat) && h.y > l.yt + 3) { h.st = 'climb'; h.lad = l; break; }
              if (dn && l.hi === S.plats.indexOf(h.plat) && h.y < l.yb - 3) { h.st = 'climb'; h.lad = l; break; }
            }
            if (h.st === 'climb') { h.x = h.lad.x; h.cy = h.y; if (dn && !up) h.y += 3; }
          }
        }
      } else if (h.st === 'air') {
        h.vy += GRAV * dt; const prev = h.y; h.y += h.vy * dt;
        const target = mv * SPD; h.vx += Math.sign(target - h.vx) * Math.min(Math.abs(target - h.vx), 160 * dt);
        h.x += h.vx * dt; if (h.x < 10) h.x = 10; if (h.x > 790) h.x = 790;
        if (h.y < h.apex) h.apex = h.y;
        if (mv) h.face = mv;
        if (h.vy > 0) {
          const lp = landing(h.x, prev, h.y);
          if (lp) {
            h.y = yAt(lp, h.x); h.plat = lp; h.st = 'stand'; h.vy = 0;
            if (h.y - h.apex > 135) { kill(); return; }
            api.sfx('step');
          }
        }
      } else if (h.st === 'climb') {
        const l = h.lad; let d = 0; if (up) d = -1; else if (dn) d = 1;
        h.y += d * CLIMB * dt; h.cy = h.y; h.moving = !!d; if (d && Math.floor(h.y / 8) !== Math.floor((h.y - d) / 8) && (tt * 10 | 0) % 3 === 0) api.sfx('step');
        if (h.y <= l.yt) { h.y = l.yt; h.plat = S.plats[l.hi]; h.st = 'stand'; }
        else if (h.y >= l.yb) { h.y = l.yb; h.plat = S.plats[l.lo]; h.st = 'stand'; }
      }
      // pickups
      if (h.st === 'stand' || h.st === 'air') {
        for (const hm of S.hammerList) if (hm.on && Math.abs(hm.x - h.x) < 14 && Math.abs(yAt(hm.p, hm.x) - h.y) < 22) { hm.on = false; h.hammer = 12; smashed = 0; api.sfx('powerup'); api.fx.ring(h.x, h.y - 14, '#ffd23a', 40, .5); if (hammerMode) hammerSpawnT = 14; }
        for (const it of S.itemList) if (it.on && Math.abs(it.x - h.x) < 14 && Math.abs(yAt(it.p, it.x) - h.y) < 24) {
          it.on = false; api.addScore(300); api.sfx('bonus'); api.fx.text(it.x, yAt(it.p, it.x) - 30, '+300', '#ffe14a', 16); api.fx.burst(it.x, yAt(it.p, it.x) - 10, '#ffe14a', 14, 120, .5, 3);
          itemsGot++; if (itemsGot >= 3) api.unlock('items');
        }
        for (const r of S.rivetList) if (r.on && h.st === 'stand' && h.plat === r.p && Math.abs(r.x - h.x) < 9) {
          r.on = false; api.addScore(100); api.sfx('coin'); api.fx.text(r.x, h.y - 30, '+100', '#ffe14a', 14); api.fx.burst(r.x, h.y - 4, '#ffd23a', 14, 140, .5, 3); api.fx.shake(3);
          if (S.rivetList.every(q => !q.on)) { state = 'win3'; winT = 3; api.sfx('bigexplode'); api.fx.flash('#fff', .5); ape.mode = 'fall'; api.fx.shake(10); }
        }
      }
      // goal
      if (S.rivets.length === 0 && state === 'play' && h.st === 'stand' && h.plat === S.plats[S.princess.p] && Math.abs(h.x - S.princess.x) < 26) {
        state = 'win'; winT = 2.2; h.hammer = 0; api.sfx('win'); api.fx.burst(S.princess.x, h.y - 30, '#ff7ac8', 30, 200, 1, 4);
      }
    }

    function spawnBarrel() {
      const sp = (92 + 9 * lvl() + (modeId === 'barrel' ? 5 * Math.min(10, loop + 1) : 0)) * (0.85 + 0.15 * dm);
      barrels.push({ x: ape.x + 46, y: yAt(S.plats[S.ape.p], ape.x + 46) - 9, plat: S.plats[S.ape.p], dir: 1, st: 'roll', vy: 0, rot: 0, sp, jumped: false, lad: null, ck: 0 });
      api.sfx('thud'); api.fx.shake(2);
    }

    function updateBarrels(dt) {
      for (let i = barrels.length - 1; i >= 0; i--) {
        const b = barrels[i]; b.rot += b.dir * dt * 8;
        if (b.st === 'roll') {
          b.x += b.dir * b.sp * dt; const p = b.plat;
          if (b.x < p.x1 || b.x > p.x2) { b.st = 'fall'; b.vy = 40; b.x = b.dir > 0 ? p.x2 + 2 : p.x1 - 2; }
          else {
            b.y = yAt(p, b.x) - 9;
            const pi = S.plats.indexOf(p);
            for (const l of S.lads) if (l.hi === pi && Math.abs(b.x - l.x) < 3 && b.lad !== l) { b.lad = l; if (Math.random() < 0.3 + 0.03 * loop) { b.st = 'ladder'; b.x = l.x; } break; }
          }
        } else if (b.st === 'ladder') {
          b.y += 70 * dt; const l = b.lad;
          if (b.y + 9 >= l.yb) { b.plat = S.plats[l.lo]; b.y = l.yb - 9; b.st = 'roll'; const p = b.plat; b.dir = p.yb > p.ya + 1 ? 1 : (p.yb < p.ya - 1 ? -1 : -1); }
        } else {
          const prev = b.y; b.vy += 700 * dt; b.y += b.vy * dt; if (b.x < 4 || b.x > 796) b.dir = -b.dir;
          const lp = landing(b.x, prev + 9, b.y + 9);
          if (lp) {
            b.plat = lp; b.y = yAt(lp, b.x) - 9; b.st = 'roll'; b.lad = null;
            b.dir = lp.yb > lp.ya + 1 ? 1 : (lp.yb < lp.ya - 1 ? -1 : -1);
            if (Math.abs(lp.ya - lp.yb) < 2) b.dir = b.dir; // flat: keep chosen
          }
        }
        if (b.plat === S.plats[0] && b.x < 34 && b.st === 'roll') {
          barrels.splice(i, 1); drum.flare = 0.6; api.fx.burst(22, 520, '#ff8a2a', 8, 90, .4, 3);
          if (fires.length < 2 + Math.floor(loop / 2) && Math.random() < 0.35 && order[stIdx % order.length] === 0) { addFire(30, S.plats[0]); api.sfx('whoosh'); }
          continue;
        }
        if (b.y > 600) { barrels.splice(i, 1); continue; }
        // jump scoring
        const h = hero;
        if (!b.jumped && h.st === 'air' && Math.abs(b.x - h.x) < 12 && h.y < b.y - 6 && h.y > b.y - 50) { b.jumped = true; api.addScore(100); api.sfx('coin'); api.unlock('jump'); api.fx.text(h.x, h.y - 40, '+100', '#7ff', 14); }
        // hammer / collision
        if (h.st === 'dead') continue;
        if (h.hammer > 0 && hamHit(b.x, b.y)) {
          api.addScore(300); smash(b.x, b.y, 300, '#c8863a'); barrels.splice(i, 1); continue;
        }
        if (Math.abs(b.x - h.x) < 11 && b.y > h.y - 28 && b.y < h.y + 2 && (h.st !== 'climb' || true)) { kill(); }
      }
    }
    function hamHit(x, y) {
      const h = hero; const fx = h.x + h.face * 14;
      return Math.abs(x - fx) < 22 && y > h.y - 40 && y < h.y + 6;
    }
    function smash(x, y, pts, col) {
      api.sfx('explode'); api.fx.burst(x, y, col, 18, 180, .7, 4); api.fx.ring(x, y, '#ffe14a', 40, .35); api.fx.text(x, y - 14, '+' + pts, '#ffe14a', 16); api.fx.shake(3);
      smashed++; api.unlock('hammer'); if (smashed >= 5) api.unlock('smash5');
    }

    function updateFires(dt) {
      const h = hero;
      for (let i = fires.length - 1; i >= 0; i--) {
        const f = fires[i]; f.t += dt; f.cd -= dt;
        const sp = (38 + 5 * lvl() + (order[stIdx % order.length] === 2 ? 8 : 0)) * (0.85 + 0.15 * dm) * f.slow;
        if (f.climb) {
          const c = f.climb; f.y += c.dir * 42 * dt; f.x = c.l.x;
          if (c.dir < 0 && f.y <= c.l.yt) { f.y = c.l.yt; f.plat = S.plats[c.l.hi]; f.climb = null; }
          else if (c.dir > 0 && f.y >= c.l.yb) { f.y = c.l.yb; f.plat = S.plats[c.l.lo]; f.climb = null; }
          if (!f.climb) f.dir = h.x > f.x ? 1 : -1;
        } else {
          const p = f.plat;
          f.x += f.dir * sp * dt;
          if (p.conv) f.x += p.conv * dt * 0.5;
          if (f.x < p.x1 + 2) { f.x = p.x1 + 2; f.dir = 1; } else if (f.x > p.x2 - 2) { f.x = p.x2 - 2; f.dir = -1; }
          f.y = yAt(p, f.x);
          if (f.cd <= 0) {
            f.cd = 0.5;
            const pi = S.plats.indexOf(p);
            for (const l of S.lads) {
              if (Math.abs(f.x - l.x) > 4) continue;
              let dir = 0; if (l.lo === pi) dir = -1; else if (l.hi === pi) dir = 1; if (!dir) continue;
              const want = h.y < f.y - 10 ? -1 : (h.y > f.y + 10 ? 1 : 0);
              if ((want === dir && Math.random() < 0.7) || (want !== dir && Math.random() < 0.15)) { f.climb = { l, dir }; f.cd = 1.5; break; }
            }
            if (!f.climb && Math.random() < 0.15) f.dir = -f.dir;
            if (!f.climb && Math.abs(h.y - f.y) < 12 && Math.random() < 0.4) f.dir = h.x > f.x ? 1 : -1;
          }
        }
        if (h.st === 'dead') continue;
        if (h.hammer > 0 && hamHit(f.x, f.y - 8)) { api.addScore(500); smash(f.x, f.y - 8, 500, '#ff8a2a'); fires.splice(i, 1); if (hammerMode || order[stIdx % order.length] > 0) setTimeout(() => {}, 0); respawnFire = 6; continue; }
        if (Math.abs(f.x - h.x) < 11 && f.y - 8 > h.y - 30 && f.y - 8 < h.y + 4) kill();
      }
    }
    let respawnFire = 0;

    function update(dt) {
      tt += dt; drum.flare = Math.max(0, drum.flare - dt);
      if (api.pressed('KeyC')) { const n = SKINS.filter(s => s.need <= cleared()).length; skinIdx = (skinIdx + 1) % Math.max(1, n); api.save.set('skin', skinIdx); api.sfx('select'); api.fx.text(400, 40, SKINS[skinIdx].name, '#fff', 16); }
      if (api.score >= 10000) api.unlock('score10k');
      if (!extraLife && api.score >= 20000) { extraLife = true; lives++; api.hud.lives = lives; api.sfx('powerup'); api.fx.text(400, 270, '1UP!', '#7f7', 22); }
      if (state === 'ready') { stT -= dt; hero.moving = false; if (stT <= 0) state = 'play'; return; }
      if (state === 'dying') {
        const h = hero; stT -= dt; h.vy += GRAV * dt; h.y += h.vy * dt; h.spin += dt * 9;
        if (stT <= 0) {
          lives--; api.hud.lives = lives;
          if (lives <= 0) { api.gameOver(false); stT = 99; state = 'over'; return; }
          spawnHero(); resetThreats(); bonus = Math.max(bonus, 3000); state = 'ready'; stT = 1.4;
          if (!S.rivetList.length) { /* keep */ }
        }
        return;
      }
      if (state === 'win' || state === 'win3') {
        winT -= dt;
        if (state === 'win3') { ape.rot += dt * 2; ape.y += 140 * dt; if (Math.random() < 0.5) api.fx.burst(ape.x, ape.y - 30, '#ffa040', 4, 140, .6, 4); }
        if (winT <= 0) nextStage();
        return;
      }
      // bonus
      bonusT += dt; if (bonusT > Math.max(1.2, 2.4 - 0.1 * loop)) { bonusT = 0; bonus -= 100; api.hud.extra = 'BONUS ' + Math.max(0, bonus); if (bonus <= 0) { bonus = 0; kill(); return; } }
      // elevators
      for (const p of S.plats) if (p.ele) { const y = 378 + 160 * Math.sin(tt * 0.62 + p.ph); p.ya = p.yb = y; }
      // ape
      const stg = order[stIdx % order.length];
      if (stg === 0 || hammerMode && stg === 0) {
        throwT -= dt;
        if (throwT <= 0.55 && ape.mode === 'idle') { ape.mode = 'wind'; }
        if (throwT <= 0) { ape.mode = 'idle'; spawnBarrel(); throwT = Math.max(hammerMode ? 0.7 : 1.0, (hammerMode ? 1.5 : 2.6) - 0.2 * lvl() - (modeId === 'barrel' ? 0.05 * loop : 0)) / (0.8 + 0.2 * dm) * (0.8 + Math.random() * 0.5); if (Math.random() < 0.1) throwT *= 0.4; }
      } else if (stg === 1) {
        throwT -= dt; ape.mode = 'idle'; if (throwT <= 0) { throwT = 8 - Math.min(4, loop); if (fires.length < 4 + loop && S.plats[S.ape.p]) { addFire(ape.x + 20, S.plats[S.ape.p]); api.sfx('whoosh'); } }
      }
      if (respawnFire > 0) { respawnFire -= dt; if (respawnFire <= 0 && stg > 0 && fires.length < 3) { const sp = S.fireSpawn[Math.floor(Math.random() * S.fireSpawn.length)]; addFire(sp[0], S.plats[sp[1]]); } }
      if (hammerMode) { hammerSpawnT -= dt; if (hammerSpawnT <= 0 && S.hammerList.length) { hammerSpawnT = 16; const hm = S.hammerList[Math.floor(Math.random() * S.hammerList.length)]; hm.on = true; } }
      updateHero(dt);
      if (state !== 'play') return;
      updateBarrels(dt); updateFires(dt);
    }

    function drawConv(g, p) {
      const len = p.x2 - p.x1;
      g.fillStyle = '#3a3a52'; g.beginPath(); g.moveTo(p.x1, p.ya - 1); g.lineTo(p.x2, p.yb - 1); g.lineTo(p.x2, p.yb + 11); g.lineTo(p.x1, p.ya + 11); g.fill();
      g.strokeStyle = '#ffd23a'; g.lineWidth = 2; g.beginPath(); const off = (tt * p.conv * 0.9) % 20;
      for (let x = p.x1 - 20; x < p.x2; x += 20) { const xx = x + off + (off < 0 ? 20 : 0); if (xx < p.x1 || xx > p.x2 - 8) continue; const d = Math.sign(p.conv) * 4; g.moveTo(xx - d, p.ya + 2); g.lineTo(xx + d, p.ya + 5.5); g.lineTo(xx - d, p.ya + 9); }
      g.stroke(); g.strokeStyle = '#8a8aa8'; g.beginPath(); g.moveTo(p.x1, p.ya - 1); g.lineTo(p.x2, p.ya - 1); g.stroke();
      g.fillStyle = '#6a6a88'; g.beginPath(); g.arc(p.x1, p.ya + 5, 7, 0, 6.3); g.arc(p.x2, p.ya + 5, 7, 0, 6.3); g.fill();
    }

    function draw(g) {
      g.drawImage(S.cv, 0, 0);
      for (const p of S.plats) {
        if (p.conv) drawConv(g, p);
        if (p.ele) {
          g.fillStyle = '#4de2ff'; g.fillRect(p.x1, p.ya, p.x2 - p.x1, 6); g.fillStyle = '#1a6a8a'; g.fillRect(p.x1, p.ya + 6, p.x2 - p.x1, 4);
          g.strokeStyle = 'rgba(77,226,255,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo((p.x1 + p.x2) / 2, 120); g.lineTo((p.x1 + p.x2) / 2, p.ya); g.stroke();
        }
      }
      // elevator rails
      if (order[stIdx % order.length] === 1) { g.fillStyle = '#334'; for (const x of [290, 346, 400, 456]) g.fillRect(x - 1, 215, 2, 330); }
      // oil drum
      if (order[stIdx % order.length] === 0) {
        g.fillStyle = '#2a60c0'; g.fillRect(8, 508, 34, 37); g.fillStyle = '#4a8aff'; g.fillRect(8, 508, 34, 5); g.fillRect(8, 526, 34, 3); g.fillStyle = '#fff'; g.font = 'bold 10px monospace'; g.textAlign = 'center'; g.fillText('OIL', 25, 540);
        drawFlame(g, 25, 508, tt, drum.flare > 0 || true);
      }
      // rivets
      for (const r of S.rivetList) if (r.on) { const y = yAt(r.p, r.x); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(r.x, y - 4, 5, Math.PI, 0); g.fill(); g.fillRect(r.x - 5, y - 4, 10, 4); g.fillStyle = '#fff'; g.fillRect(r.x - 2, y - 8, 2, 2); }
      // hammers & items
      for (const hm of S.hammerList) if (hm.on) { const y = yAt(hm.p, hm.x); g.save(); g.translate(hm.x, y - 8 + Math.sin(tt * 4) * 2); g.rotate(-0.5); g.fillStyle = '#9a6a30'; g.fillRect(-2, -2, 4, 16); g.fillStyle = '#e8e8f8'; g.fillRect(-8, -9, 16, 9); g.fillStyle = '#fff'; g.fillRect(-7, -8, 14, 2); g.restore(); }
      for (const it of S.itemList) if (it.on) {
        const y = yAt(it.p, it.x) - 8 + Math.sin(tt * 4) * 1.5; g.save(); g.translate(it.x, y);
        if (it.t === 'hat') { g.fillStyle = '#ff5ab0'; g.fillRect(-9, 0, 18, 3); g.beginPath(); g.arc(0, 0, 6, Math.PI, 0); g.fill(); }
        else if (it.t === 'purse') { g.fillStyle = '#4ad6ff'; g.fillRect(-7, -4, 14, 10); g.strokeStyle = '#2a8aa8'; g.lineWidth = 2; g.beginPath(); g.arc(0, -4, 5, Math.PI, 0); g.stroke(); }
        else { g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(0, -3, 9, Math.PI, 0); g.fill(); g.strokeStyle = '#8a5a10'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -3); g.lineTo(0, 8); g.stroke(); }
        g.restore();
      }
      // princess & ape
      const pr = S.princess; drawPrincess(g, pr.x, yAt(S.plats[pr.p], pr.x), tt);
      ape.mode = ape.mode || 'idle'; drawApe(g, ape, tt);
      // fires
      for (const f of fires) drawFlame(g, f.x, f.y, tt + f.t, false);
      for (const b of barrels) drawBarrel(g, b.x, b.y, b.rot);
      // hero
      const sk = SKINS[skinIdx];
      if (!(state === 'win3' && false)) { hero.st !== undefined && drawHero(g, hero, tt, sk); }
      if (state === 'ready') { api.text(S.name, 400, 300, 22, '#ffd23a', 'center', true); api.text('GET READY', 400, 330, 16, '#fff', 'center'); }
      if (state === 'win3') { api.text('TOWER DOWN!', 400, 280, 26, '#ffd23a', 'center', true); }
      if (state === 'win') { api.text('SAVED!', 400, 280, 26, '#ff7ac8', 'center', true); }
      if (hero.hammer > 0) { api.text('HAMMER ' + Math.ceil(hero.hammer), 740, 14, 12, '#ffd23a', 'right'); }
    }

    { const q = /[?&]stage=(\d)/.exec(location.search); if (q && /[?&]test/.test(location.search)) stIdx = +q[1]; }
    loadStage();
    return { update, draw };
  },
});
})();
