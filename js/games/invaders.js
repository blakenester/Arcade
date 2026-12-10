/* SPACE INVADERS - pixel-sprite marching formation shooter */
(function () {
'use strict';

/* ---------------------------------------------------------------- sprites */
function mkSprite(rows, sc, c1, c2, eye, glow) {
  const w = rows[0].length * sc, h = rows.length * sc, pad = 6;
  const t = document.createElement('canvas'); t.width = w; t.height = h; const x = t.getContext('2d');
  x.fillStyle = '#000';
  for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) if (rows[j][i] !== '.') x.fillRect(i * sc, j * sc, sc, sc);
  x.globalCompositeOperation = 'source-in';
  const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c1); gr.addColorStop(1, c2); x.fillStyle = gr; x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = 'source-over';
  x.fillStyle = 'rgba(255,255,255,0.28)';
  for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) if (rows[j][i] === 'x' && (j === 0 || rows[j - 1][i] === '.')) x.fillRect(i * sc, j * sc, sc, 1);
  x.fillStyle = eye || '#101030';
  for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) if (rows[j][i] === 'e') x.fillRect(i * sc, j * sc, sc, sc);
  const f = document.createElement('canvas'); f.width = w + pad * 2; f.height = h + pad * 2; const y = f.getContext('2d');
  y.shadowColor = glow || c1; y.shadowBlur = 8; y.drawImage(t, pad, pad); y.shadowBlur = 0; y.drawImage(t, pad, pad);
  return f;
}
const BM = {
  squid: [[
    '....xxx....', '..xxxxxxx..', '.xxxxxxxxx.', '.xxexxxexx.', '.xxxxxxxxx.', '...x.x.x...', '..x.x.x.x..', '.x.......x.'],
  ['....xxx....', '..xxxxxxx..', '.xxxxxxxxx.', '.xxexxxexx.', '.xxxxxxxxx.', '..x.x.x.x..', '.x..x.x..x.', '..x.....x..']],
  crab: [[
    '..x.....x..', '...x...x...', '..xxxxxxx..', '.xx.xxx.xx.', 'xxxxxxxxxxx', 'x.xxxxxxx.x', 'x.x.....x.x', '...xx.xx...'],
  ['..x.....x..', 'x..x...x..x', 'x.xxxxxxx.x', 'xxx.xxx.xxx', 'xxxxxxxxxxx', '.xxxxxxxxx.', '..x.....x..', '.x.......x.']],
  octo: [[
    '...xxxxx...', '.xxxxxxxxx.', 'xxxxxxxxxxx', 'xxxexxxexxx', 'xxxxxxxxxxx', '..xx...xx..', '.xx.xxx.xx.', 'xx.......xx'],
  ['...xxxxx...', '.xxxxxxxxx.', 'xxxxxxxxxxx', 'xxxexxxexxx', 'xxxxxxxxxxx', '...xx.xx...', '..xx.x.xx..', '...xx.xx...']],
};
const COLS = { squid: ['#f6f', '#82c'], crab: ['#6ef', '#28d'], octo: ['#9f5', '#2a4'], gold: ['#ffd', '#d90'] };
const TYPES = ['squid', 'crab', 'octo'];
const SPR = { n: [], a: [], w: [] };
TYPES.forEach((tp, i) => {
  SPR.n[i] = BM[tp].map(r => mkSprite(r, 3, COLS[tp][0], COLS[tp][1]));
  SPR.a[i] = BM[tp].map(r => mkSprite(r, 3, COLS.gold[0], COLS.gold[1], '#400', '#fa0'));
  SPR.w[i] = BM[tp].map(r => mkSprite(r, 3, '#fff', '#fff', '#fff', '#fff'));
});
const SHIP_BM = {
  cannon: ['......x......', '.....xxx.....', '.....xxx.....', '.xxxxxxxxxxx.', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx'],
  fighter: ['......x......', '......x......', '.....xxx.....', 'x....xxx....x', 'x...xxxxx...x', 'xx.xxxexxx.xx', 'xxxxxxxxxxxxx', 'xx..xxxxx..xx'],
};
const SKINS = [
  { name: 'STANDARD', c: ['#8f8', '#2a4'], need: 0 }, { name: 'CRIMSON', c: ['#fa8', '#d22'], need: 4000 },
  { name: 'AMBER', c: ['#ffd', '#e90'], need: 15000 }, { name: 'PHANTOM', c: ['#aef', '#46f'], need: 40000 },
  { name: 'AURORA', c: ['#fff', '#d4f'], need: 100000 },
];
const SHIPS = {};
function shipSprite(kind, i) {
  const k = kind + i; if (!SHIPS[k]) SHIPS[k] = mkSprite(SHIP_BM[kind], 3, SKINS[i].c[0], SKINS[i].c[1], '#fff'); return SHIPS[k];
}
const UFO_SPR = (() => {
  const c = document.createElement('canvas'); c.width = 64; c.height = 32; const x = c.getContext('2d');
  x.shadowColor = '#f44'; x.shadowBlur = 8;
  const g1 = x.createLinearGradient(0, 8, 0, 26); g1.addColorStop(0, '#f88'); g1.addColorStop(1, '#a11');
  x.fillStyle = g1; x.beginPath(); x.ellipse(32, 19, 26, 7, 0, 0, 6.3); x.fill();
  x.shadowBlur = 0; const g2 = x.createLinearGradient(0, 5, 0, 16); g2.addColorStop(0, '#fcc'); g2.addColorStop(1, '#d44');
  x.fillStyle = g2; x.beginPath(); x.ellipse(32, 14, 13, 9, 0, Math.PI, 0); x.fill();
  x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.ellipse(29, 10, 5, 3, 0, 0, 6.3); x.fill();
  return c;
})();
const OVERLAY = (() => {
  const c = document.createElement('canvas'); c.width = 800; c.height = 570; const x = c.getContext('2d');
  const vg = x.createRadialGradient(400, 285, 220, 400, 285, 520); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)');
  x.fillStyle = vg; x.fillRect(0, 0, 800, 570);
  x.fillStyle = 'rgba(0,0,0,.15)'; for (let y = 0; y < 570; y += 3) x.fillRect(0, y, 800, 1);
  return c;
})();
const BGS = {};
function bgFor(modern) {
  const k = modern ? 'm' : 'c'; if (BGS[k]) return BGS[k];
  const c = document.createElement('canvas'); c.width = 800; c.height = 570; const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 570);
  if (modern) { gr.addColorStop(0, '#0a0620'); gr.addColorStop(0.6, '#10103a'); gr.addColorStop(1, '#1a0a30'); }
  else { gr.addColorStop(0, '#000'); gr.addColorStop(1, '#021208'); }
  x.fillStyle = gr; x.fillRect(0, 0, 800, 570);
  const ng = x.createRadialGradient(620, 120, 10, 620, 120, 260); ng.addColorStop(0, modern ? 'rgba(160,60,255,.22)' : 'rgba(40,160,80,.10)'); ng.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = ng; x.fillRect(0, 0, 800, 570);
  const g2 = x.createLinearGradient(0, 548, 0, 570); g2.addColorStop(0, modern ? '#3a2a7a' : '#1a6a30'); g2.addColorStop(1, '#000');
  x.fillStyle = g2; x.fillRect(0, 556, 800, 14);
  x.fillStyle = modern ? '#8af' : '#4f8'; x.fillRect(0, 555, 800, 2);
  return BGS[k] = c;
}

/* ------------------------------------------------------------- formations */
const FORMS = [
  ['xxxxxxxxxxx', 'xxxxxxxxxxx', 'xxxxxxxxxxx', 'xxxxxxxxxxx', 'xxxxxxxxxxx'],
  ['....xxx....', '..xxxxxxx..', 'xxxxxxxxxxx', '..xxxxxxx..', '....xxx....'],
  ['x.x.x.x.x.x', '.x.x.x.x.x.', 'x.x.x.x.x.x', '.x.x.x.x.x.', 'x.x.x.x.x.x'],
  ['xxxx...xxxx', 'xxxxx.xxxxx', 'xxxxxxxxxxx', '.xxxxxxxxx.', '..xxxxxxx..'],
  ['xxx.xxx.xxx', 'xxx.xxx.xxx', 'xxx.xxx.xxx', 'xxx.xxx.xxx', 'xxx.xxx.xxx'],
  ['....xxx....', '...xxxxx...', '..xxxxxxx..', '.xxxxxxxxx.', 'xxxxxxxxxxx'],
  ['xxxxxxxxxxx', 'x.........x', 'x.xxxxxxx.x', 'x.........x', 'xxxxxxxxxxx'],
  ['xx.......xx', '.xx.....xx.', '..xx...xx..', '...xx.xx...', 'xxxxxxxxxxx'],
];
const ROWTYPE = [0, 1, 1, 2, 2];
const ACH = [
  { id: 'first', name: 'First Contact', desc: 'Destroy an invader' },
  { id: 'ufo', name: 'Mystery Solved', desc: 'Shoot down a mystery UFO' },
  { id: 'ufo300', name: 'Jackpot', desc: 'Hit a UFO worth 300 points' },
  { id: 'wave3', name: 'Wave Rider', desc: 'Reach wave 3' },
  { id: 'wave8', name: 'Veteran', desc: 'Reach wave 8' },
  { id: 'flawless', name: 'Flawless Wave', desc: 'Clear a wave without losing a life' },
  { id: 'fortress', name: 'Fortress', desc: 'Clear a wave with every bunker over half intact' },
  { id: 'blitz', name: 'Blitz', desc: 'Clear a wave in under 40 seconds' },
  { id: 'boss', name: 'Mothership Down', desc: 'Destroy a boss mothership' },
  { id: 'score10k', name: 'Ten Grand', desc: 'Score 10,000 points' },
  { id: 'collector', name: 'Power Hungry', desc: 'Collect 5 power-ups in one run' },
  { id: 'champion', name: 'Earth Defender', desc: 'Win the NEO WAVE campaign' },
];

/* -------------------------------------------------------------------- art */
function drawArt(g, t) {
  const gr = g.createLinearGradient(0, 0, 0, 600); gr.addColorStop(0, '#02020c'); gr.addColorStop(1, '#0a1a10');
  g.fillStyle = gr; g.fillRect(0, 0, 800, 600);
  for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.3 + 0.5 * ((i * 7) % 5) / 5) + ')'; g.fillRect((i * 137) % 800, (i * 59 + t * (8 + i % 5 * 4)) % 420, 2, 2); }
  const off = Math.sin(t * 1.3) * 60, fr = ((t * 2) | 0) % 2;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) {
    const tp = ROWTYPE[r], s = SPR.n[tp][fr];
    g.drawImage(s, 400 + (c - 4) * 62 + off - s.width / 2, 150 + r * 42 - s.height / 2, s.width * 1.2, s.height * 1.2);
  }
  const sh = shipSprite('cannon', 0), sx = 400 + Math.sin(t * 0.9) * 200;
  g.drawImage(sh, sx - sh.width, 330, sh.width * 2, sh.height * 2);
  g.fillStyle = '#cff'; g.globalAlpha = 0.8; g.fillRect(sx - 2, 200 + ((t * 300) % 130), 4, 18); g.globalAlpha = 1;
  g.fillStyle = '#3d6'; for (let b = 0; b < 4; b++) { g.fillRect(100 + b * 200 - 30, 330, 60, 28); g.fillRect(100 + b * 200 - 20, 322, 40, 10); }
  g.drawImage(UFO_SPR, ((t * 90) % 900) - 50, 100, 64, 32);
}

/* ------------------------------------------------------------------- game */
Arcade.register({
  id: 'invaders', name: 'SPACE INVADERS', category: 'space', color: '#6f6',
  tagline: 'Hold the line against the marching horde',
  modes: [
    { id: 'classic', name: 'CLASSIC', desc: 'Pure arcade: one shot at a time, 5x11 horde, faster every wave' },
    { id: 'modern', name: 'NEO WAVE', desc: 'Power-ups, new formations, armored aliens, boss at waves 5 and 10' },
    { id: 'endless', name: 'ENDLESS', desc: 'Random formations and a boss every 5th wave, forever' },
  ],
  instructions: [
    'Earth is under attack! Slide your cannon along the bottom and shoot the descending alien formation before it reaches you. The fewer aliens remain, the faster they march.',
    'Use the four bunkers for cover - they crumble pixel by pixel from your fire and theirs. Alien squids score 30, crabs 20, octopuses 10. The red mystery UFO is worth up to 300 and drops power-ups.',
    'Enemy shots differ: zig-zaggers, fast darts, aimed shots and big bombs that blast holes in your bunkers.',
    'NEO WAVE / ENDLESS: collect capsules - R rapid fire, S spread shot, H shield, T time slow, B smart bomb, + extra life. Golden aliens are armored. Boss motherships have turrets, a core and a deadly beam. Score thresholds unlock ship skins (press C to change).',
  ],
  controls: [['LEFT / RIGHT or A D', 'Move'], ['SPACE / Z', 'Fire'], ['C', 'Cycle unlocked ship skin'], ['P / ESC', 'Pause']],
  achievements: ACH,
  music: {
    bpm: 112, root: 45, wave: 'square', bassWave: 'sawtooth', stepsPerBeat: 2, vol: 0.9,
    lead: [null, null, 12, null, null, null, 10, null, null, null, 7, null, 8, null, 7, null, null, null, 12, null, null, null, 15, null, 14, null, 12, null, 10, null, null, null],
    bass: [0, null, 0, null, -1, null, -1, null, -2, null, -2, null, -3, null, -3, null],
    perc: 'k...h...k.h.s...',
  },
  art: drawArt,

  create(api, modeId) {
    const W = api.W, H = api.H, R = api.rand;
    const classic = modeId === 'classic', endless = modeId === 'endless', modern = !classic;
    const SX = 52, SY = 38, PY = H - 40;
    let total = api.save.get('total', 0), skinIdx = api.save.get('skin', 0);
    const unlockedSkins = () => SKINS.filter(s => total >= s.need).length;
    if (skinIdx >= unlockedSkins()) skinIdx = 0;
    let lives = api.diff === 0 ? 4 : 3, lvl = 0, nextLife = 3000, time = 0, savedT = 0;
    const P = { x: W / 2, alive: true, respT: 0, inv: 1.5, cd: 0, shield: false };
    let enemies = [], fx0 = 0, fy0 = 0, dir = 1, stepT = 0, frame = 0, stepIdx = 0, N0 = 55, aliveN = 0;
    let pb = [], eb = [], pups = [], bunkers = [], ufo = null, ufoT = R(12, 20), boss = null;
    let rapidT = 0, spreadT = 0, slowT = 0, fireT = 1.5, state = 'intro', stT = 2, banner = '', sub = '', lvlTime = 0;
    let started = false, hitThisLevel = false, collected = 0, ufoBeep = 0, shakeBoss = 0;
    const stars = []; for (let i = 0; i < 70; i++) stars.push({ x: R(0, W), y: R(0, H), z: R(0.3, 1.6) });
    const bg = bgFor(modern);

    /* bunkers */
    const BW = 22, BH = 16, BC = 3;
    function makeBunker(cx) {
      const cv = document.createElement('canvas'); cv.width = BW * BC; cv.height = BH * BC; const x = cv.getContext('2d');
      const cells = new Uint8Array(BW * BH);
      for (let j = 0; j < BH; j++) for (let i = 0; i < BW; i++) {
        let on = true;
        if (j < 4 && (i + j < 4 || (BW - 1 - i) + j < 4)) on = false;
        if (j >= 11 && i >= 7 && i <= 14) on = false;
        if (j >= 13 && (i === 6 || i === 15)) on = false;
        if (on) {
          cells[j * BW + i] = 1; const sh = (i * 7 + j * 13) % 5;
          x.fillStyle = modern ? ['#6c8', '#5b7', '#7da', '#4a6', '#6b9'][sh] : ['#3d4', '#3c3', '#4e5', '#2b3', '#3d3'][sh];
          x.fillRect(i * BC, j * BC, BC, BC);
        }
      }
      return { x: cx - BW * BC / 2, y: H - 135, cv, x2: x, cells, count: cells.reduce((a, b) => a + b, 0), max: 0 };
    }
    function resetBunkers() { bunkers = []; for (let i = 0; i < 4; i++) { const b = makeBunker(W * (i + 0.5) / 4); b.max = b.count; bunkers.push(b); } }
    function bunkerAt(px, py) {
      for (const b of bunkers) {
        const i = Math.floor((px - b.x) / BC), j = Math.floor((py - b.y) / BC);
        if (i >= 0 && i < BW && j >= 0 && j < BH && b.cells[j * BW + i]) return [b, i, j];
      } return null;
    }
    function erode(b, ci, cj, r) {
      let n = 0;
      for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) {
        if (i < 0 || j < 0 || i >= BW || j >= BH || !b.cells[j * BW + i]) continue;
        const d = Math.hypot(i - ci, j - cj); if (d > r + 0.4) continue;
        if (d > r * 0.55 && Math.random() < 0.45) continue;
        b.cells[j * BW + i] = 0; b.x2.clearRect(i * BC, j * BC, BC, BC); b.count--; n++;
      }
      if (n) api.fx.burst(b.x + ci * BC, b.y + cj * BC, modern ? '#7da' : '#3d4', 4, 60, 0.4, 2);
    }
    function erodeRect(x0, y0, x1, y1) {
      for (const b of bunkers) {
        if (x1 < b.x || x0 > b.x + BW * BC || y1 < b.y || y0 > b.y + BH * BC) continue;
        for (let j = 0; j < BH; j++) for (let i = 0; i < BW; i++) {
          if (!b.cells[j * BW + i]) continue; const px = b.x + i * BC, py = b.y + j * BC;
          if (px >= x0 && px <= x1 && py >= y0 && py <= y1) { b.cells[j * BW + i] = 0; b.x2.clearRect(i * BC, j * BC, BC, BC); b.count--; }
        }
      }
    }

    /* level setup */
    const isBossLvl = l => modern && l % 5 === 0;
    function startLevel() {
      lvl++; api.hud.level = lvl; pb.length = 0; eb.length = 0; pups.length = 0; ufo = null; ufoT = R(12, 22); boss = null; lvlTime = 0; hitThisLevel = false;
      resetBunkers(); enemies = []; dir = 1; stepT = 0.5; frame = 0;
      if (lvl >= 3) api.unlock('wave3'); if (lvl >= 8) api.unlock('wave8');
      if (isBossLvl(lvl)) {
        const n = lvl / 5, hp = Math.round((70 + 45 * (n - 1)) * (0.85 + api.diffMul * 0.15));
        boss = { x: W / 2, y: -90, tx: 0, hp, max: hp, n, t: 0, atk: 2, atk2: 4, phase: 1, flash: 0, beam: null, beamT: 7, tur: [{ ox: -118, hp: 22 + n * 8, alive: true, f: 0 }, { ox: 118, hp: 22 + n * 8, alive: true, f: 0 }], entering: true, crack: [] };
        for (let i = 0; i < 10; i++) boss.crack.push([R(-150, 150), R(-35, 35), R(-1, 1) * 30, R(10, 28)]);
        banner = 'WARNING'; sub = 'MOTHERSHIP APPROACHING'; api.sfx('alarm'); api.fx.flash('#f22', 0.25);
        aliveN = 1; N0 = 1;
      } else {
        const form = classic ? FORMS[0] : (lvl === 1 ? FORMS[0] : endless ? FORMS[api.rint(0, FORMS.length - 1)] : FORMS[(lvl - 1) % FORMS.length]);
        const rows = form.length, off = classic ? Math.min(lvl - 1, 5) * 14 : Math.min(lvl - 1, 5) * 10;
        fx0 = (W - 10 * SX) / 2; fy0 = 78 + off;
        for (let r = 0; r < rows; r++) for (let c = 0; c < 11; c++) {
          if (form[r][c] !== 'x') continue;
          const type = ROWTYPE[Math.min(r, 4)];
          let hp = 1; if (modern) { if (lvl >= 3 && r === 0) hp = 2; if (lvl >= 6 && r <= 1) hp = 2; if (lvl >= 9 && r <= 2) hp = 2; if (lvl >= 12) hp = 2; }
          enemies.push({ c, r, type, hp, max: hp, alive: true, flash: 0 });
        }
        aliveN = N0 = enemies.length;
        banner = 'WAVE ' + lvl; sub = classic ? '' : (lvl === 1 ? 'GOOD LUCK' : '');
      }
      state = 'intro'; stT = 1.8; api.sfx('start');
    }
    const ex = e => fx0 + e.c * SX, ey = e => fy0 + e.r * SY;

    /* helpers */
    const add = n => { api.addScore(n); total += n; if (api.score >= 10000) api.unlock('score10k'); if (api.score >= nextLife) { nextLife += 5000; lives++; api.hud.lives = lives; api.fx.text(P.x, PY - 30, '1UP!', '#8f8', 18); api.sfx('powerup'); } };
    const saveNow = () => {
      api.save.set('total', total); const have = unlockedSkins(), prev = api.save.get('skinsSeen', 1);
      if (have > prev) { api.save.set('skinsSeen', have); api.fx.text(W / 2, 250, 'SHIP SKIN UNLOCKED: ' + SKINS[have - 1].name, '#ff6', 18); }
    };
    function dropPowerup(x, y, force) {
      if (!modern) return;
      if (!force && Math.random() > 0.075) return;
      const bag = ['R', 'R', 'S', 'S', 'H', 'T', 'B', 'L']; let ty = bag[api.rint(0, bag.length - 1)]; if (ty === 'L' && Math.random() < 0.5) ty = 'H';
      pups.push({ x, y, t: ty });
    }
    function killEnemy(e, byBomb) {
      e.alive = false; aliveN--;
      const pts = [30, 20, 10][e.type] + (e.max > 1 ? 10 : 0); add(pts * (modern && lvl > 6 ? 1 : 1));
      const col = COLS[TYPES[e.type]][0]; api.fx.burst(ex(e), ey(e), col, 14, 170, 0.6, 3); api.fx.burst(ex(e), ey(e), '#fff', 4, 100, 0.3, 2);
      api.sfx('explode'); api.unlock('first'); dropPowerup(ex(e), ey(e), false);
      if (aliveN === 8) api.fx.text(W / 2, 40, 'THEY SPEED UP!', '#fa4', 14);
    }
    function loseLife() {
      if (!P.alive || P.inv > 0) return;
      if (P.shield) { P.shield = false; api.sfx('hit'); api.fx.ring(P.x, PY, '#6cf', 50, 0.4); P.inv = 1; eb.length = 0; return; }
      hitThisLevel = true; P.alive = false; lives--; api.hud.lives = lives; api.sfx('death'); api.fx.burst(P.x, PY, '#8f8', 30, 220, 0.9, 4); api.fx.burst(P.x, PY, '#fff', 10, 160, 0.5, 3);
      api.fx.shake(10); api.fx.flash('#f44', 0.35); rapidT = spreadT = 0; eb.length = 0; saveNow();
      if (lives <= 0) { api.gameOver(false); } else P.respT = 1.4;
    }
    function fireEnemy() {
      const maxShots = Math.min(2 + Math.floor(lvl / 2), 7); if (eb.length >= maxShots) return;
      const bottoms = {}; for (const e of enemies) if (e.alive && (!bottoms[e.c] || bottoms[e.c].r < e.r)) bottoms[e.c] = e;
      const list = Object.values(bottoms); if (!list.length) return;
      let e; if (Math.random() < 0.45) { e = list[0]; for (const o of list) if (Math.abs(ex(o) - P.x) < Math.abs(ex(e) - P.x)) e = o; } else e = list[api.rint(0, list.length - 1)];
      let kind; const rr = Math.random();
      if (e.type === 0) kind = (lvl >= 2 || modern) && rr < 0.6 ? 'aim' : 'fast';
      else if (e.type === 1) kind = rr < 0.8 ? 'zig' : 'fast';
      else kind = lvl >= 2 && rr < 0.45 ? 'bomb' : 'zig';
      spawnShot(ex(e), ey(e) + 12, kind);
    }
    function spawnShot(x, y, kind, ang) {
      const sp = (1 + Math.min(lvl, 12) * 0.03) * (0.9 + api.diffMul * 0.1);
      const s = { x, y, x0: x, vx: 0, vy: 200 * sp, kind, t: R(0, 6), r: 4 };
      if (kind === 'fast') s.vy = 330 * sp; else if (kind === 'bomb') { s.vy = 150 * sp; s.r = 8; }
      else if (kind === 'aim') { const dx = P.x - x, dy = PY - y, d = Math.hypot(dx, dy) || 1; s.vx = dx / d * 250 * sp; s.vy = dy / d * 250 * sp; }
      else if (kind === 'fan') { s.vx = Math.sin(ang) * 230; s.vy = Math.cos(ang) * 230; }
      eb.push(s); api.sfx('blip');
    }
    function firePlayer() {
      const spread = spreadT > 0;
      const mk = (a) => pb.push({ x: P.x + Math.sin(a) * 8, y: PY - 20, vx: Math.sin(a) * 620, vy: -Math.cos(a) * 620 });
      mk(0); if (spread) { mk(-0.2); mk(0.2); }
      api.sfx('shoot'); api.fx.burst(P.x, PY - 18, '#cff', 3, 60, 0.2, 2);
    }
    function hitBoss(x, y, dmg) {
      if (!boss || boss.entering) return false;
      for (const t of boss.tur) if (t.alive && Math.abs(x - (boss.x + t.ox)) < 24 && Math.abs(y - (boss.y + 30)) < 24) {
        t.hp -= dmg; t.f = 0.1; api.sfx('hit'); api.fx.burst(x, y, '#fa4', 4, 100, 0.3, 2);
        if (t.hp <= 0) { t.alive = false; add(500); api.sfx('bigexplode'); api.fx.burst(boss.x + t.ox, boss.y + 30, '#fa4', 30, 240, 0.8, 4); api.fx.shake(8); if (!boss.tur.some(q => q.alive)) { boss.phase = 2; boss.atk = 1.5; api.fx.text(W / 2, 200, 'TURRETS DOWN - HIT THE CORE!', '#ff6', 16); } }
        return true;
      }
      if (Math.abs(x - boss.x) < 160 && Math.abs(y - boss.y) < 44) {
        const anyT = boss.tur.some(q => q.alive); boss.hp -= anyT ? dmg * 0.2 : dmg; boss.flash = 0.08; api.sfx(anyT ? 'blip' : 'hit'); api.fx.burst(x, y, anyT ? '#99b' : '#f84', 3, 90, 0.3, 2);
        if (boss.hp / boss.max < 0.35 && boss.phase < 3) { boss.phase = 3; api.fx.flash('#f40', 0.3); api.fx.text(W / 2, 200, 'CORE OVERLOAD!', '#f64', 18); api.sfx('alarm'); }
        if (boss.hp <= 0) killBoss();
        return true;
      }
      return false;
    }
    function killBoss() {
      add(5000 * boss.n); api.unlock('boss'); api.sfx('bigexplode'); api.fx.shake(18); api.fx.flash('#fff', 0.7);
      for (let i = 0; i < 12; i++) api.fx.burst(boss.x + R(-150, 150), boss.y + R(-40, 40), ['#f84', '#fd4', '#fff'][i % 3], 22, 260, 1, 4);
      api.fx.text(boss.x, boss.y, 'MOTHERSHIP DESTROYED  +' + 5000 * boss.n, '#ff6', 18); dropPowerup(boss.x, boss.y, true); dropPowerup(boss.x - 40, boss.y, true);
      boss = null; aliveN = 0; eb.length = 0;
    }
    function levelClear() {
      state = 'clear'; stT = 2.4; api.sfx('win'); const bonus = 100 * lvl; add(bonus); eb.length = 0;
      api.fx.text(W / 2, 260, 'WAVE CLEAR  +' + bonus, '#8f8', 20);
      if (!hitThisLevel) { api.unlock('flawless'); api.fx.text(W / 2, 290, 'FLAWLESS!', '#ff6', 16); add(250); }
      if (lvlTime < 40 && !boss) api.unlock('blitz');
      if (bunkers.every(b => b.count > b.max * 0.5)) api.unlock('fortress');
      saveNow();
      if (modeId === 'modern' && lvl >= 10) { api.unlock('champion'); saveNow(); api.gameOver(true); }
    }

    /* ---------------------------------------------------------- update */
    function update(dt) {
      time += dt; lvlTime += dt; if (!started) { started = true; api.hud.lives = lives; startLevel(); }
      for (const s of stars) { s.y += s.z * 14 * dt; if (s.y > H) { s.y = 0; s.x = R(0, W); } }
      savedT += dt; if (savedT > 12) { savedT = 0; api.save.set('total', total); }
      if (api.pressed('KeyC')) { const n = unlockedSkins(); skinIdx = (skinIdx + 1) % n; api.save.set('skin', skinIdx); api.sfx('select'); api.fx.text(P.x, PY - 40, SKINS[skinIdx].name, '#fff', 14); }
      for (const e of enemies) if (e.flash > 0) e.flash -= dt;
      if (rapidT > 0) rapidT -= dt; if (spreadT > 0) spreadT -= dt; if (slowT > 0) slowT -= dt;
      if (P.inv > 0) P.inv -= dt;

      /* player */
      if (P.alive) {
        P.x = Math.max(26, Math.min(W - 26, P.x + api.axisX() * 340 * dt));
        P.cd -= dt;
        const can = state === 'play' || state === 'clear';
        if (api.fire() && can) {
          if (classic) { if (pb.length === 0) firePlayer(); }
          else if (P.cd <= 0) { firePlayer(); P.cd = rapidT > 0 ? 0.12 : 0.3; }
        }
      } else if (!api.over) { P.respT -= dt; if (P.respT <= 0) { P.alive = true; P.x = W / 2; P.inv = 2.2; } }

      if (state === 'intro') { stT -= dt; if (stT <= 0) state = 'play'; }
      else if (state === 'clear') { stT -= dt; if (stT <= 0 && !api.over) startLevel(); }

      if (state === 'play') {
        if (boss) updateBoss(dt); else updateFormation(dt);
        if (!boss && aliveN > 0 && modern) { /* nothing */ }
        fireT -= dt;
        if (fireT <= 0 && !boss && P.alive) { fireEnemy(); fireT = Math.max(0.28, R(0.6, 1.3) * Math.max(0.35, 1 - lvl * 0.06)) / api.diffMul * (slowT > 0 ? 1.8 : 1); }
        /* ufo */
        if (!boss) {
          if (!ufo) { ufoT -= dt; if (ufoT <= 0 && aliveN > 6) { const d = Math.random() < 0.5 ? 1 : -1; ufo = { x: d > 0 ? -40 : W + 40, d, pts: [50, 100, 150, 300][api.rint(0, 3)] }; ufoT = R(18, 30); } }
          else { ufo.x += ufo.d * 130 * dt; ufoBeep -= dt; if (ufoBeep <= 0) { ufoBeep = 0.16; api.tone(ufo.d > 0 ? 900 : 880, 0.1, 'sine', 0.05, 1.3); } if (ufo.x < -60 || ufo.x > W + 60) ufo = null; }
        }
        if (!boss && aliveN <= 0) levelClear();
        if (boss === null && state === 'play' && isBossLvl(lvl) && aliveN <= 0) levelClear();
      }

      /* player bullets */
      for (let i = pb.length - 1; i >= 0; i--) {
        const b = pb[i]; const steps = Math.ceil(Math.abs(b.vy * dt) / 4); let gone = false;
        for (let s = 0; s < steps && !gone; s++) {
          b.x += b.vx * dt / steps; b.y += b.vy * dt / steps;
          if (b.y < -10 || b.x < 0 || b.x > W) { gone = true; break; }
          const bh = bunkerAt(b.x, b.y);
          if (bh) { erode(bh[0], bh[1], bh[2], 2); gone = true; api.sfx('click'); break; }
          if (ufo && Math.abs(b.x - ufo.x) < 26 && Math.abs(b.y - 48) < 12) {
            add(ufo.pts); api.unlock('ufo'); if (ufo.pts === 300) api.unlock('ufo300'); api.sfx('bigexplode'); api.fx.burst(ufo.x, 48, '#f66', 30, 220, 0.8, 4); api.fx.text(ufo.x, 40, '+' + ufo.pts, '#ff6', 18); api.fx.shake(4);
            dropPowerup(ufo.x, 52, true); ufo = null; gone = true; break;
          }
          if (boss) { if (hitBoss(b.x, b.y, 1)) { gone = true; break; } }
          else for (const e of enemies) {
            if (!e.alive) continue;
            if (Math.abs(b.x - ex(e)) < 17 && Math.abs(b.y - ey(e)) < 13) {
              e.hp--; e.flash = 0.08; gone = true;
              if (e.hp <= 0) killEnemy(e); else { api.sfx('hit'); api.fx.burst(b.x, b.y, '#fd4', 5, 100, 0.3, 2); }
              break;
            }
          }
        }
        if (gone) pb.splice(i, 1);
      }

      /* enemy bullets */
      for (let i = eb.length - 1; i >= 0; i--) {
        if (i >= eb.length) continue; const b = eb[i]; b.t += dt; const py = b.y; let gone = false;
        const slow = slowT > 0 ? 0.55 : 1;
        b.y += b.vy * dt * slow; if (b.kind === 'zig') b.x = b.x0 + Math.sin(b.t * 9) * 11; else b.x += b.vx * dt * slow;
        for (let yy = py; yy <= b.y + 6 && !gone; yy += 3) { const bh = bunkerAt(b.x, yy + 4); if (bh) { erode(bh[0], bh[1], bh[2], b.kind === 'bomb' ? 5 : 2); if (b.kind === 'bomb') { api.fx.ring(b.x, yy, '#fa4', 24, 0.3); api.sfx('thud'); } gone = true; } }
        if (!gone && P.alive && Math.abs(b.x - P.x) < 14 && Math.abs(b.y - PY) < 13) { gone = true; if (b.kind === 'bomb') api.fx.ring(b.x, b.y, '#fa4', 40, 0.3); loseLife(); }
        if (!gone && (b.y > H - 12 || b.x < -10 || b.x > W + 10)) { gone = true; if (b.kind === 'bomb') { api.fx.burst(b.x, H - 14, '#fa4', 10, 120, 0.4, 3); api.sfx('thud'); } }
        if (gone) eb.splice(i, 1);
      }

      /* powerups */
      for (let i = pups.length - 1; i >= 0; i--) {
        const p = pups[i]; p.y += 95 * dt;
        if (P.alive && Math.abs(p.x - P.x) < 24 && Math.abs(p.y - PY) < 20) {
          pups.splice(i, 1); collected++; if (collected >= 5) api.unlock('collector'); api.sfx('powerup'); api.fx.ring(P.x, PY, '#ff6', 40, 0.4);
          const nm = { R: 'RAPID FIRE', S: 'SPREAD SHOT', H: 'SHIELD', T: 'TIME SLOW', B: 'SMART BOMB', L: 'EXTRA LIFE' }[p.t]; api.fx.text(P.x, PY - 34, nm, '#ff6', 14); add(50);
          if (p.t === 'R') rapidT = 10; else if (p.t === 'S') spreadT = 10; else if (p.t === 'H') P.shield = true; else if (p.t === 'T') slowT = 7;
          else if (p.t === 'L') { lives = Math.min(lives + 1, 9); api.hud.lives = lives; }
          else if (p.t === 'B') {
            api.fx.flash('#fff', 0.5); api.fx.shake(8); api.sfx('bigexplode'); eb.length = 0;
            if (boss) { if (!boss.entering) { boss.hp -= boss.max * 0.08; boss.flash = 0.3; if (boss.hp <= 0) killBoss(); } }
            else { const low = {}; for (const e of enemies) if (e.alive && (!low[e.c] || low[e.c].r < e.r)) low[e.c] = e; for (const k in low) { low[k].hp = 0; killEnemy(low[k]); } }
          }
        } else if (p.y > H) pups.splice(i, 1);
      }
      api.hud.extra = (rapidT > 0 ? 'RAPID ' + Math.ceil(rapidT) + ' ' : '') + (spreadT > 0 ? 'SPREAD ' + Math.ceil(spreadT) + ' ' : '') + (slowT > 0 ? 'SLOW ' : '') + (P.shield ? 'SHIELD' : '');
      if (boss && boss.flash > 0) boss.flash -= dt; if (shakeBoss > 0) shakeBoss -= dt;
    }

    function updateFormation(dt) {
      let n = 0, minX = 1e9, maxX = -1e9, maxY = 0;
      for (const e of enemies) if (e.alive) { n++; const x = ex(e); if (x < minX) minX = x; if (x > maxX) maxX = x; const y = ey(e); if (y > maxY) maxY = y; }
      aliveN = n; if (!n) return;
      const t = Math.min(1, n / Math.max(N0, 34));
      let interval = (0.04 + 0.5 * t) * Math.max(0.4, 1 - 0.05 * (lvl - 1)) / api.diffMul; if (slowT > 0) interval *= 2.6;
      api.setMusicSpeed(1 + (1 - t) * 0.7);
      stepT -= dt;
      if (stepT <= 0) {
        stepT = interval; frame ^= 1; stepIdx++;
        api.tone([110, 98, 87, 82][stepIdx % 4], 0.08, 'square', 0.07, 0.9);
        const stepPx = 12;
        if ((dir > 0 && maxX + stepPx > W - 26) || (dir < 0 && minX - stepPx < 26)) { fy0 += 20; dir = -dir; } else fx0 += dir * stepPx;
        for (const e of enemies) if (e.alive) erodeRect(ex(e) - 16, ey(e) - 12, ex(e) + 16, ey(e) + 12);
        if (maxY + 20 + 12 >= PY - 14 && state === 'play') {
          lives = 1; P.inv = 0; P.shield = false; api.fx.text(W / 2, 300, 'THEY HAVE LANDED!', '#f44', 22); loseLife();
        }
      }
    }

    function updateBoss(dt) {
      const b = boss; b.t += dt;
      if (b.entering) { b.y += (105 - b.y) * Math.min(1, dt * 1.5) + 18 * dt; if (b.y >= 100) { b.y = 105; b.entering = false; } return; }
      const spd = b.phase === 1 ? 0.5 : b.phase === 2 ? 0.7 : 1.0;
      b.x = W / 2 + Math.sin(b.t * spd) * (W / 2 - 190);
      for (const t of b.tur) if (t.f > 0) t.f -= dt;
      const rate = 1 / api.diffMul;
      if (b.phase === 1) {
        b.atk -= dt; if (b.atk <= 0) { b.atk = 1.5 * rate; for (const t of b.tur) if (t.alive) spawnShot(b.x + t.ox, b.y + 50, 'aim'); }
        b.atk2 -= dt; if (b.atk2 <= 0) { b.atk2 = 3.6 * rate; spawnShot(b.x, b.y + 50, 'bomb'); }
      } else {
        b.atk -= dt; if (b.atk <= 0) {
          b.atk = (b.phase === 2 ? 1.5 : 0.95) * rate; const nn = b.phase === 2 ? 5 : 7;
          for (let i = 0; i < nn; i++) spawnShot(b.x, b.y + 45, 'fan', (i - (nn - 1) / 2) * 0.28 + Math.sin(b.t) * 0.1);
        }
        b.atk2 -= dt; if (b.atk2 <= 0) { b.atk2 = 2.2 * rate; spawnShot(b.x - 100, b.y + 50, 'aim'); spawnShot(b.x + 100, b.y + 50, 'aim'); }
      }
      if (b.phase >= 2) {
        b.beamT -= dt;
        if (!b.beam && b.beamT <= 0) { b.beam = { x: P.x, t: 0 }; api.sfx('siren'); }
        if (b.beam) {
          const bm = b.beam; bm.t += dt; if (bm.t < 1.0) bm.x += (P.x - bm.x) * Math.min(1, dt * 2.5);
          else if (bm.t < 1.7) { if (bm.t - dt < 1.0) { api.sfx('laser'); api.fx.shake(6); } if (P.alive && Math.abs(P.x - bm.x) < 15) loseLife(); }
          else { b.beam = null; b.beamT = (b.phase === 3 ? 4 : 6.5) * rate; }
        }
      }
      if (P.alive && Math.abs(b.x - P.x) < 160 && PY < 0) loseLife();
    }

    /* ------------------------------------------------------------ draw */
    function drawBossHull(g) {
      const b = boss, x = b.x, y = b.y, tt = b.t;
      g.save(); g.translate(x, y);
      const gw = g.createLinearGradient(0, -40, 0, 45); gw.addColorStop(0, '#99a'); gw.addColorStop(0.5, '#556'); gw.addColorStop(1, '#223');
      g.fillStyle = gw; g.beginPath(); g.ellipse(0, 10, 170, 36, 0, 0, 6.3); g.fill();
      g.strokeStyle = '#bbd'; g.lineWidth = 1.5; g.stroke();
      const gd = g.createLinearGradient(0, -38, 0, 0); gd.addColorStop(0, '#aab'); gd.addColorStop(1, '#445');
      g.fillStyle = gd; g.beginPath(); g.moveTo(-90, 0); g.lineTo(-60, -34); g.lineTo(60, -34); g.lineTo(90, 0); g.closePath(); g.fill(); g.strokeStyle = '#ccd'; g.stroke();
      g.fillStyle = '#334'; for (const sx of [-140, -85, 85, 140]) { g.beginPath(); g.moveTo(sx - 16, 36); g.lineTo(sx + 16, 36); g.lineTo(sx, 56); g.closePath(); g.fill(); }
      const dome = g.createRadialGradient(-8, -42, 2, 0, -34, 34); dome.addColorStop(0, 'rgba(200,255,255,.9)'); dome.addColorStop(1, 'rgba(40,120,200,.5)');
      g.fillStyle = dome; g.beginPath(); g.ellipse(0, -34, 34, 22, 0, Math.PI, 0); g.fill();
      for (let i = -7; i <= 7; i++) { g.fillStyle = (Math.floor(tt * 4) + i) % 3 === 0 ? '#ff8' : '#a44'; g.fillRect(i * 20 - 2, 14 + Math.abs(i) * -0.6, 4, 4); }
      const k = 1 - b.hp / b.max;
      g.strokeStyle = 'rgba(20,0,0,.8)'; g.lineWidth = 2; for (let i = 0; i < Math.floor(k * 10); i++) { const c = b.crack[i]; g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(c[0] + c[2], c[1] + c[3]); g.stroke(); }
      const open = !b.tur.some(q => q.alive), pr = 14 + Math.sin(tt * 6) * 2 + (b.phase === 3 ? 4 : 0);
      const cg = g.createRadialGradient(0, 14, 2, 0, 14, pr + 6); cg.addColorStop(0, '#fff'); cg.addColorStop(0.4, open ? '#fa2' : '#48f'); cg.addColorStop(1, 'rgba(255,60,0,0)');
      g.fillStyle = cg; g.beginPath(); g.arc(0, 14, pr + 6, 0, 6.3); g.fill();
      for (const t of b.tur) {
        if (!t.alive) { g.fillStyle = '#222'; g.beginPath(); g.arc(t.ox, 30, 12, 0, 6.3); g.fill(); continue; }
        g.fillStyle = t.f > 0 ? '#fff' : '#778'; g.beginPath(); g.arc(t.ox, 30, 20, 0, 6.3); g.fill(); g.strokeStyle = '#ccd'; g.lineWidth = 2; g.stroke();
        g.fillStyle = t.f > 0 ? '#fff' : '#d54'; g.fillRect(t.ox - 4, 30, 8, 26); g.fillStyle = '#fc8'; g.beginPath(); g.arc(t.ox, 30, 7, 0, 6.3); g.fill();
      }
      g.restore();
      if (b.flash > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.fillStyle = '#f84'; g.beginPath(); g.ellipse(x, y + 10, 170, 36, 0, 0, 6.3); g.fill(); g.restore(); }
    }

    function draw(g) {
      g.drawImage(bg, 0, 0);
      for (const s of stars) { g.fillStyle = 'rgba(255,255,255,' + (0.25 + s.z * 0.3) + ')'; g.fillRect(s.x, s.y, s.z > 1 ? 2 : 1, s.z > 1 ? 2 : 1); }
      for (const b of bunkers) g.drawImage(b.cv, b.x, b.y);
      const fr = frame;
      for (const e of enemies) {
        if (!e.alive) continue; const s = (e.flash > 0 ? SPR.w : e.max > 1 ? SPR.a : SPR.n)[e.type][fr];
        g.drawImage(s, ex(e) - s.width / 2, ey(e) - s.height / 2);
      }
      if (boss) drawBossHull(g);
      if (boss && boss.beam) {
        const bm = boss.beam; if (bm.t < 1.0) { g.strokeStyle = 'rgba(255,60,60,' + (0.3 + 0.4 * Math.abs(Math.sin(bm.t * 20))) + ')'; g.lineWidth = 2; g.beginPath(); g.moveTo(bm.x, boss.y + 40); g.lineTo(bm.x, H - 14); g.stroke(); }
        else if (bm.t < 1.7) {
          g.save(); g.globalCompositeOperation = 'lighter'; const w = 30 * Math.sin((bm.t - 1) / 0.7 * Math.PI) + 6;
          g.fillStyle = 'rgba(255,40,40,.5)'; g.fillRect(bm.x - w, boss.y + 40, w * 2, H); g.fillStyle = 'rgba(255,255,220,.9)'; g.fillRect(bm.x - w / 3, boss.y + 40, w * 2 / 3, H); g.restore();
        }
      }
      if (ufo) { g.drawImage(UFO_SPR, ufo.x - 32, 32); g.fillStyle = Math.floor(time * 8) % 2 ? '#ff6' : '#f84'; for (let i = -1; i <= 1; i++) g.fillRect(ufo.x + i * 14 - 1, 52, 3, 3); }
      /* player */
      if (P.alive && (P.inv <= 0 || Math.floor(time * 14) % 2 === 0)) {
        const sp = shipSprite(modern ? 'fighter' : 'cannon', skinIdx); g.drawImage(sp, P.x - sp.width / 2, PY - sp.height / 2);
        if (modern) { g.fillStyle = 'rgba(255,180,80,' + (0.5 + 0.4 * Math.sin(time * 40)) + ')'; g.fillRect(P.x - 3, PY + 11, 6, 6 + Math.sin(time * 50) * 2); }
        if (P.shield) { g.strokeStyle = 'rgba(100,200,255,' + (0.6 + 0.3 * Math.sin(time * 8)) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(P.x, PY, 26, 0, 6.3); g.stroke(); g.fillStyle = 'rgba(100,200,255,.12)'; g.fill(); }
      }
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const b of pb) { g.fillStyle = 'rgba(120,220,255,.35)'; g.fillRect(b.x - 4, b.y - 9, 8, 20); g.fillStyle = '#fff'; g.fillRect(b.x - 1.5, b.y - 8, 3, 15); }
      g.restore();
      for (const b of eb) {
        if (b.kind === 'zig') { g.strokeStyle = '#fe4'; g.lineWidth = 3; g.beginPath(); g.moveTo(b.x - 4, b.y - 8); g.lineTo(b.x + 4, b.y - 3); g.lineTo(b.x - 4, b.y + 2); g.lineTo(b.x + 4, b.y + 7); g.stroke(); }
        else if (b.kind === 'fast') { g.fillStyle = 'rgba(255,60,60,.4)'; g.fillRect(b.x - 4, b.y - 10, 8, 22); g.fillStyle = '#fff'; g.fillRect(b.x - 1.5, b.y - 9, 3, 18); g.fillStyle = '#f44'; g.fillRect(b.x - 1.5, b.y + 3, 3, 6); }
        else if (b.kind === 'bomb') { g.fillStyle = 'rgba(255,140,40,.35)'; g.beginPath(); g.arc(b.x, b.y, 13, 0, 6.3); g.fill(); g.fillStyle = '#fa4'; g.beginPath(); g.arc(b.x, b.y, 7, 0, 6.3); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(b.x - 2, b.y - 2, 3, 0, 6.3); g.fill(); g.strokeStyle = '#f62'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { const a = b.t * 6 + i * 1.57; g.beginPath(); g.moveTo(b.x + Math.cos(a) * 8, b.y + Math.sin(a) * 8); g.lineTo(b.x + Math.cos(a) * 12, b.y + Math.sin(a) * 12); g.stroke(); } }
        else { g.fillStyle = 'rgba(255,80,255,.35)'; g.beginPath(); g.arc(b.x, b.y, 10, 0, 6.3); g.fill(); g.fillStyle = '#f8f'; g.beginPath(); g.moveTo(b.x, b.y - 8); g.lineTo(b.x + 5, b.y); g.lineTo(b.x, b.y + 8); g.lineTo(b.x - 5, b.y); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(b.x - 1, b.y - 3, 2, 6); }
      }
      for (const p of pups) {
        const col = { R: '#f64', S: '#fd3', H: '#4cf', T: '#a8f', B: '#fff', L: '#6f6' }[p.t];
        g.fillStyle = col; g.globalAlpha = 0.3; g.beginPath(); g.arc(p.x, p.y, 17, 0, 6.3); g.fill(); g.globalAlpha = 1;
        g.fillStyle = '#112'; g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.arc(p.x, p.y, 11, 0, 6.3); g.fill(); g.stroke();
        api.text(p.t === 'L' ? '+' : p.t, p.x, p.y + 1, 14, col, 'center');
      }
      if (boss && !boss.entering) { const bw = 300; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(W / 2 - bw / 2 - 2, 12, bw + 4, 12); g.fillStyle = boss.phase === 3 ? '#f44' : '#fa3'; g.fillRect(W / 2 - bw / 2, 14, bw * Math.max(0, boss.hp / boss.max), 8); api.text('MOTHERSHIP', W / 2, 36, 11, '#fff', 'center'); }
      if (state === 'intro' && banner) { const a = Math.min(1, stT * 1.5); g.globalAlpha = a; api.text(banner, W / 2, 260, 40, banner === 'WARNING' ? '#f55' : '#8f8', 'center', true); if (sub) api.text(sub, W / 2, 300, 18, '#fff', 'center'); g.globalAlpha = 1; }
      g.drawImage(OVERLAY, 0, 0);
    }
    return { update, draw };
  },
});
})();
