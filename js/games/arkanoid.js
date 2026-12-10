/* ARKANOID - ULTIMATE ARCADE. Modes: Classic (12 levels + 3 bosses), Endless. */
(function () {
'use strict';
const W = 800, H = 570, BW = 56, BH = 24, COLS = 13, LEFT = 36, WL = 16, WR = 784, WT = 10, PY = 515, PH = 16;
const BT = {
  r: { c: '#e33', pts: 90 }, o: { c: '#f93', pts: 60 }, y: { c: '#fd3', pts: 120 }, g: { c: '#3c5', pts: 80 }, b: { c: '#38f', pts: 100 },
  p: { c: '#a5f', pts: 110 }, c: { c: '#3dd', pts: 70 }, w: { c: '#eee', pts: 50 }, E: { c: '#f52', pts: 100, boom: true },
  S: { c: '#aab', pts: 150, hp: 2 }, D: { c: '#556', pts: 250, hp: 3 }, X: { c: '#db3', inv: true },
};
const LEVELS = [
  ['rrrrrrrrrrrrr', 'ooooooooooooo', 'yyyyyyyyyyyyy', 'ggggggggggggg', 'bbbbbbbbbbbbb'],
  ['r.r.r.r.r.r.r', '.o.o.o.o.o.o.', 'y.y.y.y.y.y.y', '.g.g.g.g.g.g.', 'b.b.b.b.b.b.b', '.p.p.p.p.p.p.'],
  ['......r......', '.....ooo.....', '....yyyyy....', '...ggggggg...', '..bbbbbbbbb..', '.ppppppppppp.', 'SSSSSSSSSSSSS'],
  ['X...........X', 'X.rrrrrrrrr.X', 'X.ooooooooo.X', 'X.yyyyyyyyy.X', 'X.SSSSSSSSS.X', 'XXXX.....XXXX'],
  ['rrrrrrrrrrrrr', 'XXXX.XXXX.XXX', 'ooooooooooooo', 'yyyyyyyyyyyyy', 'SSSSSSSSSSSSS', 'bbbbbbbbbbbbb'],
  ['......S......', '.....SpS.....', '....SpbpS....', '...SpbgbpS...', '....SpbpS....', '.....SpS.....', '......S......'],
  ['DDDDDDDDDDDDD', 'SSSSSSSSSSSSS', 'ccccccccccccc', 'ppppppppppppp', 'XX.XX.XX.XX.X', 'wwwwwwwwwwwww'],
  ['rrrrErrrErrrr', 'ooooooEoooooo', 'yyEyyyyyyyEyy', 'gggggEgggEggg', 'bbbbbbbbbbbbb', 'X.X.X.X.X.X.X', 'ppppppppppppp'],
  ['..c.......c..', '...c.....c...', '..ccccccccc..', '.cc.ccccc.cc.', 'ggggggggggggg', 'g.ggggggggg.g', 'y.y.......y.y', '...oo...oo...'],
  ['XDDDDDDDDDDDX', 'XSSSSSSSSSSSX', 'XcccccccccccX', 'X.ppppppppp.X', 'X..ggggggg..X', 'X...yyyyy...X', 'X....ooo....X', 'X.....r.....X'],
  ['SDSDSDSDSDSDS', 'DSDSDSDSDSDSD', 'rrrrrrrrrrrrr', 'X.X.X.X.X.X.X', 'bbbbbbbbbbbbb', 'EoooEoooEoooE'],
  ['ESSSSSSSSSSSE', 'SDDDDDDDDDDDS', 'SDcccccccccDS', 'SDcpppppppcDS', 'SDcpXXXXXpcDS', 'SDcpppppppcDS', 'SDcccccccccDS', 'SDDDDDDDDDDDS', 'ESSSSSSSSSSSE'],
];
const LEVEL_NAMES = ['WARM UP', 'CHECKER', 'PYRAMID', 'FORTRESS', 'STRIPES', 'DIAMOND', 'ARMOURY', 'POWDER KEG', 'INVADER', 'TUNNEL', 'LATTICE', 'GRAND FINALE'];
const BOSSES = [
  { name: 'SENTINEL', w: 150, h: 110, hp: 26, col: '#4cf', shield: ['..S.......S..', '..S.......S..', '.............', 'SS.........SS'] },
  { name: 'HIVE QUEEN', w: 190, h: 100, hp: 40, col: '#fb3', shield: ['S....SSS....S', 'D....XXX....D', '.............', 'DD.........DD'] },
  { name: 'OVERMIND', w: 210, h: 130, hp: 56, col: '#f6c', shield: ['D..D.....D..D', 'S..S..X..S..S', '.............', 'XX.........XX'] },
];
const PU = {
  C: { n: 'CATCH', c: '#4d6' }, L: { n: 'LASER', c: '#f44' }, M: { n: 'MULTI', c: '#4cf' }, E: { n: 'EXPAND', c: '#58f' },
  S: { n: 'SLOW', c: '#fa3' }, W: { n: 'WARP', c: '#d5f' }, P: { n: '1UP', c: '#fff' }, F: { n: 'FIRE', c: '#f80' },
};
const PUW = [['E', 20], ['C', 14], ['L', 14], ['M', 14], ['S', 14], ['F', 8], ['P', 3], ['W', 3]];
const SKINS = [
  { n: 'STANDARD', a: '#8cf', b: '#26a', ball: '#fff', tr: '120,200,255', u: 0 },
  { n: 'EMBER', a: '#fb6', b: '#a30', ball: '#ffd', tr: '255,150,60', u: 300 },
  { n: 'AQUA', a: '#6fd', b: '#087', ball: '#dff', tr: '80,255,210', u: 1000 },
  { n: 'GOLD', a: '#fe6', b: '#a70', ball: '#fff7c0', tr: '255,220,80', u: 3000 },
  { n: 'NEON', a: '#f6f', b: '#82a', ball: '#fdf', tr: '255,110,255', u: 6000 },
];

/* ---------- sprites ---------- */
const spr = {};
function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
function lighten(hex, k) { const n = parseInt(hex.length === 4 ? '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3] : hex, 16) || parseInt(hex.slice(1), 16); let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; const f = k >= 0 ? v => v + (255 - v) * k : v => v * (1 + k); return 'rgb(' + [r, g, b].map(v => Math.round(f(v))).join(',') + ')'; }
function brickSprite(type, hp) {
  const key = type + hp; if (spr[key]) return spr[key];
  const cv = document.createElement('canvas'); cv.width = BW; cv.height = BH; const x = cv.getContext('2d'), d = BT[type];
  const gr = x.createLinearGradient(0, 0, 0, BH); gr.addColorStop(0, lighten(d.c, 0.45)); gr.addColorStop(0.5, d.c); gr.addColorStop(1, lighten(d.c, -0.45));
  x.fillStyle = gr; rr(x, 1, 1, BW - 2, BH - 2, 4); x.fill();
  x.strokeStyle = lighten(d.c, -0.6); x.lineWidth = 1; rr(x, 1.5, 1.5, BW - 3, BH - 3, 4); x.stroke();
  x.fillStyle = 'rgba(255,255,255,.35)'; rr(x, 4, 3, BW - 8, 4, 2); x.fill();
  if (type === 'S') { x.strokeStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(8 + i * 12, BH - 5); x.lineTo(14 + i * 12, 6); x.stroke(); } if (hp === 1) { x.strokeStyle = '#334'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(10, 3); x.lineTo(22, 12); x.lineTo(18, 20); x.moveTo(34, 21); x.lineTo(40, 10); x.lineTo(50, 4); x.stroke(); } }
  if (type === 'D') { x.fillStyle = '#9ab'; for (const p of [[6, 6], [BW - 6, 6], [6, BH - 6], [BW - 6, BH - 6]]) { x.beginPath(); x.arc(p[0], p[1], 2, 0, 7); x.fill(); } for (let i = 0; i < hp; i++) { x.fillStyle = '#5df'; x.fillRect(BW / 2 - 14 + i * 10, BH / 2 - 3, 8, 6); } if (hp < 3) { x.strokeStyle = '#000'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(6, 12); x.lineTo(16, 8); x.lineTo(24, 16); x.stroke(); } }
  if (type === 'X') { x.save(); rr(x, 1, 1, BW - 2, BH - 2, 4); x.clip(); x.strokeStyle = 'rgba(80,40,0,.5)'; x.lineWidth = 5; for (let i = -2; i < 9; i++) { x.beginPath(); x.moveTo(i * 12, BH); x.lineTo(i * 12 + 22, 0); x.stroke(); } x.restore(); x.strokeStyle = '#fe8'; x.lineWidth = 2; rr(x, 2, 2, BW - 4, BH - 4, 3); x.stroke(); }
  if (type === 'E') { x.fillStyle = '#300'; x.beginPath(); x.arc(BW / 2, BH / 2 + 1, 6, 0, 7); x.fill(); x.strokeStyle = '#ff8'; x.lineWidth = 2; x.beginPath(); x.moveTo(BW / 2 + 2, BH / 2 - 4); x.lineTo(BW / 2 + 6, BH / 2 - 8); x.stroke(); x.fillStyle = '#ff0'; x.beginPath(); x.arc(BW / 2 + 7, BH / 2 - 9, 2, 0, 7); x.fill(); }
  return (spr[key] = cv);
}
function ballSprite(col) {
  const key = 'ball' + col; if (spr[key]) return spr[key];
  const cv = document.createElement('canvas'); cv.width = cv.height = 32; const x = cv.getContext('2d');
  const gr = x.createRadialGradient(16, 16, 2, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(0.3, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.beginPath(); x.arc(16, 16, 16, 0, 7); x.fill();
  const g2 = x.createRadialGradient(13, 13, 1, 16, 16, 8); g2.addColorStop(0, '#fff'); g2.addColorStop(1, col); x.fillStyle = g2; x.beginPath(); x.arc(16, 16, 7, 0, 7); x.fill();
  return (spr[key] = cv);
}

function genLevel(n) {
  const rows = 5 + (Math.random() * 4 | 0), style = Math.random() * 4 | 0, cols = 'rogybpc', out = [];
  for (let r = 0; r < rows; r++) {
    let line = ''; const half = [];
    for (let c = 0; c < 7; c++) {
      let ch = '.';
      if (style === 0) ch = cols[(r + c) % 7];
      else if (style === 1) ch = (r + c) % 2 ? '.' : cols[r % 7];
      else if (style === 2) ch = Math.random() < 0.75 ? cols[(r * 2) % 7] : '.';
      else ch = (c >= 3 - Math.min(r, 3) && c <= 3 + 3) ? cols[(r + c) % 7] : '.';
      if (ch !== '.') { const ar = Math.min(0.55, n * 0.035); const q = Math.random(); if (q < ar * 0.6) ch = 'S'; else if (q < ar) ch = 'D'; else if (q < ar + 0.04) ch = 'E'; else if (q < ar + 0.07 && r > 1) ch = 'X'; }
      half.push(ch);
    }
    for (let c = 0; c < 7; c++) line += half[c]; for (let c = 5; c >= 0; c--) line += half[c];
    out.push(line);
  }
  return out;
}

Arcade.register({
  id: 'arkanoid', name: 'ARKANOID', category: 'classic', color: '#4cf',
  tagline: 'Smash bricks, catch power-ups, topple the bosses',
  modes: [
    { id: 'classic', name: 'CLASSIC', desc: '12 handcrafted levels and 3 bosses. Win by beating the OVERMIND.' },
    { id: 'endless', name: 'ENDLESS', desc: 'Procedural levels, tougher armour, a boss every 5th stage.' },
  ],
  instructions: [
    'Bounce the ball off your paddle to destroy every brick. Where the ball hits the paddle sets its angle: hit near the edge for a sharp angle. Do not let the last ball fall!',
    'Bricks: coloured = 1 hit, SILVER = 2 hits, DARK STEEL = 3 hits, GOLD = indestructible, RED BOMB = explodes the bricks around it. Destroyed bricks sometimes drop capsules - catch them with the paddle.',
    'C Catch (ball sticks, fire to release)  L Laser (fire bolts)  M Multiball  E Expand  S Slow  F Fireball (smashes through bricks)  W Warp (skip the level)  P Extra life.',
    'Every 4th stage in Classic is a BOSS: dodge its shots (they stun your paddle) and hit it with the ball or lasers until its health bar is empty. Unlock paddle skins by breaking bricks over many runs (press V).',
  ],
  controls: [['MOUSE / LEFT RIGHT / A D', 'Move paddle'], ['SPACE / CLICK', 'Launch ball / fire laser'], ['SHIFT', 'Hold for fine (slow) keyboard move'], ['V', 'Change paddle skin (unlockable)'], ['P / ESC', 'Pause']],
  achievements: [
    { id: 'first', name: 'First Crack', desc: 'Destroy a brick' },
    { id: 'multi', name: 'Triple Threat', desc: 'Catch a Multiball' },
    { id: 'laser', name: 'Pew Pew', desc: 'Destroy a brick with the laser' },
    { id: 'armor', name: 'Armour Piercer', desc: 'Break a dark steel brick' },
    { id: 'boom', name: 'Chain Reaction', desc: 'Destroy 4+ bricks with one explosion' },
    { id: 'streak', name: 'Untouchable Streak', desc: 'Break 15 bricks without touching the paddle' },
    { id: 'warp', name: 'Warp Jumper', desc: 'Use a Warp capsule' },
    { id: 'flawless', name: 'Flawless', desc: 'Clear a level without losing a ball' },
    { id: 'boss1', name: 'Sentinel Down', desc: 'Defeat the SENTINEL' },
    { id: 'boss2', name: 'Queen Slayer', desc: 'Defeat the HIVE QUEEN' },
    { id: 'champion', name: 'Champion', desc: 'Defeat the OVERMIND' },
    { id: 'tenk', name: 'Ten Thousand', desc: 'Score 10000 points' },
  ],
  music: { bpm: 126, root: 50, wave: 'square', bassWave: 'sawtooth', stepsPerBeat: 4, vol: 0.8,
    lead: [0, null, 7, null, 12, null, 7, null, 15, null, 12, null, 7, null, 3, null, -4, null, 3, null, 8, null, 3, null, 12, null, 8, null, 3, null, 0, null,
      -2, null, 5, null, 10, null, 5, null, 12, null, 10, null, 5, null, 3, null, -1, null, 2, null, 7, null, 2, null, 14, null, 11, null, 7, null, 2, null],
    bass: [0, null, 0, 0, null, null, 0, null, 0, null, 0, 0, null, null, 12, null, -4, null, -4, -4, null, null, -4, null, -4, null, -4, -4, null, null, 8, null,
      -2, null, -2, -2, null, null, -2, null, -2, null, -2, -2, null, null, 10, null, -5, null, -5, -5, null, null, -5, null, -5, null, -5, -5, null, null, 7, null],
    perc: 'k.h.s.h.k.hks.h.' },
  art(g, t) {
    const bg = g.createLinearGradient(0, 0, 0, 600); bg.addColorStop(0, '#060a24'); bg.addColorStop(1, '#14083a'); g.fillStyle = bg; g.fillRect(0, 0, 800, 600);
    g.fillStyle = '#fff'; for (let i = 0; i < 50; i++) { g.globalAlpha = 0.3 + 0.4 * Math.abs(Math.sin(t + i)); g.fillRect((i * 137) % 800, (i * 59 + t * 8 * (1 + i % 3)) % 600, 2, 2); } g.globalAlpha = 1;
    const pal = ['r', 'o', 'y', 'g', 'b', 'p']; for (let r = 0; r < 6; r++) for (let c = 0; c < 13; c++) { if ((r === 2 && c > 4 && c < 8)) continue; g.drawImage(brickSprite(pal[r], 1), 36 + c * 56, 130 + r * 24 + Math.sin(t * 2 + c * 0.5) * 2); }
    const bx = 400 + Math.sin(t * 1.3) * 250, by = 330 + Math.abs(Math.sin(t * 2.1)) * -120;
    for (let i = 8; i > 0; i--) { g.globalAlpha = 0.07 * (9 - i); g.drawImage(ballSprite('#8cf'), bx - 16 - i * 7 * Math.cos(t * 1.3) * 1.2, by - 16 + i * 6, 32, 32); } g.globalAlpha = 1;
    g.drawImage(ballSprite('#fff'), bx - 16, by - 16);
    const px = 400 + Math.sin(t * 1.3 + 0.2) * 250; const gr = g.createLinearGradient(0, 400, 0, 416); gr.addColorStop(0, '#cdf'); gr.addColorStop(1, '#26a'); g.fillStyle = gr; g.shadowColor = '#6af'; g.shadowBlur = 14; rr(g, px - 50, 400, 100, 16, 8); g.fill(); g.shadowBlur = 0;
    g.fillStyle = '#f44'; rr(g, px - 50, 400, 14, 16, 6); g.fill(); rr(g, px + 36, 400, 14, 16, 6); g.fill();
  },
  create(api, modeId) {
    const endless = modeId === 'endless';
    let lives = api.diff === 0 ? 4 : api.diff === 2 ? 2 : 3;
    const diffSp = api.diffMul < 1 ? 0.92 : api.diffMul > 1 ? 1.1 : 1;
    let stage = 0, state = 'play', stT = 0, t = 0, nextLife = 20000;
    let bricks = [], remaining = 0, brickTop = 70, balls = [], caps = [], bolts = [], bullets = [], boss = null, banner = null, bossDeadFlag = 0;
    const pad = { x: 400, w: 96, tw: 96, stun: 0, catch: false, laser: 0, fire: 0, slow: 0, expand: false, cool: 0, flash: 0 };
    let speedUp = 0, ballsLostThisLevel = 0, streak = 0, totalBricks = api.save.get('bricks', 0), skin = api.save.get('skin', 0), lastMx = -1, useMouse = false, autoT = 0, beams = [];
    let stars = []; for (let i = 0; i < 60; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, z: 0.3 + Math.random() });
    if (skin >= SKINS.length || totalBricks < SKINS[skin].u) skin = 0;
    const stagesClassic = []; for (let i = 0; i < 12; i++) { stagesClassic.push({ lvl: i }); if (i % 4 === 3) stagesClassic.push({ boss: (i / 4) | 0 }); }
    let cur = null, endlessBossCycle = 0;

    function stageDef(n) { // n starting at 1
      if (!endless) return stagesClassic[n - 1];
      if (n % 5 === 0) return { boss: ((n / 5 - 1) % 3), scale: 1 + 0.3 * Math.floor((n / 5 - 1) / 3) };
      return n <= 4 ? { lvl: (n - 1) % 12 } : Math.random() < 0.5 ? { gen: genLevel(n) } : { lvl: Math.floor(Math.random() * 12), arm: true };
    }
    function loadLayout(rows, top, armor) {
      bricks = []; remaining = 0; brickTop = top;
      for (let r = 0; r < rows.length; r++) {
        const row = []; for (let c = 0; c < COLS; c++) {
          let ch = rows[r][c] || '.'; if (ch === '.') { row.push(null); continue; }
          if (armor && 'rogybpcw'.indexOf(ch) >= 0 && Math.random() < Math.min(0.6, stage * 0.03)) ch = Math.random() < 0.6 ? 'S' : 'D';
          const d = BT[ch]; row.push({ t: ch, hp: d.hp || 1, flash: 0 }); if (!d.inv) remaining++;
        } bricks.push(row);
      }
    }
    function startStage() {
      stage++; cur = stageDef(stage); caps = []; bolts = []; bullets = []; beams = []; boss = null; state = 'play'; ballsLostThisLevel = 0; speedUp = 0;
      api.hud.level = stage;
      if (cur.boss != null) {
        const B = BOSSES[cur.boss]; loadLayout(B.shield, 215, false);
        const hp = Math.round(B.hp * (cur.scale || 1) * (api.diffMul < 1 ? 0.85 : api.diffMul > 1 ? 1.2 : 1));
        boss = { kind: cur.boss, x: 400, y: -130, w: B.w, h: B.h, hp, max: hp, t: 0, intro: 2.2, inv: 0, flash: 0, a1: 1.5, a2: 3.5, a3: 5, beam: null, dead: false, col: B.col };
        banner = { str: 'WARNING', sub: B.name, t: 2.6 }; api.sfx('siren');
      } else {
        if (cur.gen) loadLayout(cur.gen, 70, false); else loadLayout(LEVELS[cur.lvl], 70, !!cur.arm);
        banner = { str: 'STAGE ' + stage, sub: cur.gen ? 'ENDLESS' : (LEVEL_NAMES[cur.lvl] || ''), t: 2 };
      }
      resetPaddleState(); newBall();
    }
    function resetPaddleState() { pad.catch = false; pad.laser = 0; pad.slow = 0; pad.expand = false; pad.tw = 96; pad.stun = 0; }
    function baseSpeed() { return (365 + 10 * Math.min(stage, 18)) * diffSp; }
    function newBall() { balls = [{ x: pad.x, y: PY - 8, vx: 0, vy: 0, stuck: true, off: 0, trail: [] }]; autoT = 0; streak = 0; }
    function popup(x, y, s, c, sz) { api.fx.text(x, y, s, c, sz); }

    function destroyBrick(r, c, src, chain) {
      const b = bricks[r][c]; if (!b) return 0; bricks[r][c] = null; remaining--; let n = 1;
      const d = BT[b.t], x = LEFT + c * BW + BW / 2, y = brickTop + r * BH + BH / 2;
      api.addScore(d.pts); totalBricks++; if (totalBricks % 10 === 0) api.save.set('bricks', totalBricks); streak++; if (streak >= 15) api.unlock('streak');
      api.unlock('first'); if (b.t === 'D') api.unlock('armor'); if (src === 'laser') api.unlock('laser');
      api.fx.burst(x, y, d.c, 9, 140, 0.6, 3); api.tone(420 + Math.min(streak, 14) * 38, 0.07, 'square', 0.06);
      for (let i = 0; i < SKINS.length; i++) if (totalBricks === SKINS[i].u && i > 0) { api.save.set('bricks', totalBricks); popup(400, 300, 'SKIN UNLOCKED: ' + SKINS[i].n, '#fd5', 18); }
      if (api.score >= 10000) api.unlock('tenk');
      if (api.score >= nextLife) { nextLife += 20000; lives++; api.hud.lives = lives; api.sfx('powerup'); popup(400, 280, '1UP!', '#f66', 24); }
      if (d.boom) {
        api.sfx('explode'); api.fx.shake(6); api.fx.ring(x, y, '#fa4', 70, 0.4); api.fx.burst(x, y, '#fd5', 18, 220, 0.6, 4);
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const rr2 = r + dr, cc = c + dc; if ((dr || dc) && bricks[rr2] && bricks[rr2][cc] && !BT[bricks[rr2][cc].t].inv) { const nb = bricks[rr2][cc]; nb.hp--; if (nb.hp <= 0) n += destroyBrick(rr2, cc, 'boom', true); else nb.flash = 0.15; } }
        if (!chain && n >= 5) api.unlock('boom');
      }
      if (!boss || Math.random() < 0.3) maybeDrop(x, y);
      return n;
    }
    function maybeDrop(x, y) {
      if (Math.random() > 0.17) return; let tot = 0; const list = boss ? PUW.filter(p => p[0] !== 'W') : PUW; for (const p of list) tot += p[1];
      let q = Math.random() * tot, k = 'E'; for (const p of list) { q -= p[1]; if (q <= 0) { k = p[0]; break; } }
      caps.push({ x, y, k, t: 0 });
    }
    function hitBrick(r, c, dmg, src) {
      const b = bricks[r][c]; if (!b) return; const d = BT[b.t], x = LEFT + c * BW + BW / 2, y = brickTop + r * BH + BH / 2;
      if (d.inv) { api.fx.burst(x, y, '#fe8', 3, 90, 0.3, 2); api.sfx('hit'); b.flash = 0.15; return; }
      b.hp -= dmg; if (b.hp <= 0) destroyBrick(r, c, src); else { b.flash = 0.15; api.sfx('hit'); api.fx.burst(x, y, '#fff', 4, 100, 0.3, 2); }
    }
    function bossHit(dmg, bx, by) {
      if (boss.inv > 0 || boss.dead) return; boss.hp -= dmg; boss.inv = 0.22; boss.flash = 0.2; api.sfx('hit'); api.fx.burst(bx, by, '#fff', 12, 180, 0.5, 3); api.fx.shake(3); api.addScore(20 * dmg);
      if (boss.hp <= 0) killBoss();
    }
    function killBoss() {
      boss.dead = true; bullets = []; beams = []; api.addScore(5000); api.sfx('bigexplode'); api.fx.flash('#fff', 0.7); api.fx.shake(14);
      api.unlock(boss.kind === 0 ? 'boss1' : boss.kind === 1 ? 'boss2' : 'champion');
      for (let i = 0; i < 6; i++) api.fx.burst(boss.x + (Math.random() - 0.5) * boss.w, boss.y + (Math.random() - 0.5) * boss.h, boss.col, 20, 260, 1.2, 5);
      for (let r = 0; r < bricks.length; r++) for (let c = 0; c < COLS; c++) if (bricks[r][c]) { api.fx.burst(LEFT + c * BW + 28, brickTop + r * BH + 12, BT[bricks[r][c].t].c, 6, 160, 0.8, 3); bricks[r][c] = null; } remaining = 0;
      endStage('BOSS DEFEATED', '+5000', 3.2);
    }
    function endStage(str, sub, dur) {
      state = 'clear'; stT = dur || 2; banner = { str, sub, t: dur || 2 }; caps = []; bolts = []; bullets = []; balls.forEach(b => b.trail = []);
      if (ballsLostThisLevel === 0 && !boss) { api.unlock('flawless'); banner.sub = (sub ? sub + ' ' : '') + 'FLAWLESS +1000'; api.addScore(1000); }
      if (!boss) api.sfx('win');
    }
    function collectCap(k) {
      api.sfx('powerup'); api.addScore(100); popup(pad.x, PY - 24, PU[k].n, PU[k].c, 14); api.fx.ring(pad.x, PY, PU[k].c, 50, 0.4);
      if (k === 'C') { pad.catch = true; pad.laser = 0; }
      else if (k === 'L') { pad.laser = 18; pad.catch = false; }
      else if (k === 'M') { const add = []; for (const b of balls) { if (b.stuck) continue; for (const da of [-0.4, 0.4]) { const a = Math.atan2(b.vy, b.vx) + da; const s = Math.hypot(b.vx, b.vy); add.push({ x: b.x, y: b.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, stuck: false, off: 0, trail: [] }); } } balls.push(...add.slice(0, 8)); if (!add.length && balls.length) { const b = balls[0]; b.stuck = false; b.vy = -baseSpeed(); } api.unlock('multi'); }
      else if (k === 'E') { pad.expand = true; pad.tw = 152; }
      else if (k === 'S') pad.slow = 10;
      else if (k === 'F') pad.fire = 8;
      else if (k === 'P') { lives++; api.hud.lives = lives; popup(400, 280, '1UP!', '#f66', 24); }
      else if (k === 'W') {
        if (boss) { pad.fire = 8; return; }
        api.unlock('warp'); api.addScore(3000); api.sfx('warp'); api.fx.flash('#d5f', 0.6);
        for (let r = 0; r < bricks.length; r++) for (let c = 0; c < COLS; c++) if (bricks[r][c]) api.fx.burst(LEFT + c * BW + 28, brickTop + r * BH + 12, '#d5f', 4, 200, 0.7, 3);
        endStage('WARP!', '+3000', 1.6); for (const row of bricks) row.fill(null); remaining = 0;
      }
    }
    function bossShoot(x, y, vx, vy, r) { bullets.push({ x, y, vx, vy, r: r || 6 }); }
    function updateBoss(dt) {
      boss.t += dt; boss.inv = Math.max(0, boss.inv - dt); boss.flash = Math.max(0, boss.flash - dt);
      if (boss.dead) return;
      if (boss.intro > 0) { boss.intro -= dt; boss.y = -130 + (1 - Math.max(0, boss.intro) / 2.2) * 225; return; }
      const rage = boss.hp < boss.max * 0.45 ? 1.45 : 1, k = boss.kind;
      boss.x = 400 + Math.sin(boss.t * (0.55 + k * 0.15) * rage) * (190 - boss.w * 0.3 + (k === 1 ? 40 : 0)); boss.y = 98 + Math.sin(boss.t * 1.3) * 10 + (k === 2 ? Math.sin(boss.t * 2.3) * 8 : 0);
      const aim = (spd, spread) => { const dx = pad.x - boss.x, dy = PY - boss.y, d = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx) + spread; bossShoot(boss.x, boss.y + boss.h / 2 - 10, Math.cos(a) * spd, Math.sin(a) * spd); };
      boss.a1 -= dt * rage; boss.a2 -= dt * rage; boss.a3 -= dt * rage;
      if (k === 0) {
        if (boss.a1 <= 0) { boss.a1 = 1.9; aim(230, 0); api.sfx('zap'); }
        if (boss.a2 <= 0) { boss.a2 = 6; for (let i = -2; i <= 2; i++) aim(200, i * 0.25); api.sfx('laser'); }
      } else if (k === 1) {
        if (boss.a1 <= 0) { boss.a1 = 2.8; const gap = 1 + (Math.random() * 9 | 0); for (let i = 0; i < 12; i++) if (Math.abs(i - gap) > 1) bossShoot(60 + i * 62, boss.y + 40, 0, 150, 6); api.sfx('whoosh'); }
        if (boss.a2 <= 0) { boss.a2 = 3.6; aim(240, -0.15); aim(240, 0.15); api.sfx('zap'); }
      } else {
        if (boss.a1 <= 0) { boss.a1 = 3.4; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + boss.t; bossShoot(boss.x, boss.y, Math.cos(a) * 150, Math.sin(a) * 150, 6); } api.sfx('laser'); }
        if (boss.a2 <= 0) { boss.a2 = 2.2; aim(260, 0); aim(260, 0.2); aim(260, -0.2); api.sfx('zap'); }
        if (boss.a3 <= 0) { boss.a3 = 7; beams.push({ x: pad.x, t: 0 }); api.sfx('alarm'); }
      }
      for (let i = beams.length - 1; i >= 0; i--) {
        const bm = beams[i]; bm.t += dt; if (bm.t > 1.0 && bm.t < 1.45 && Math.abs(pad.x - bm.x) < pad.w / 2 + 18 && pad.stun <= 0) stunPad(1.6);
        if (bm.t > 1.5) beams.splice(i, 1);
      }
    }
    function stunPad(s) { pad.stun = s; pad.flash = 0.4; api.sfx('zap'); api.fx.shake(5); api.fx.burst(pad.x, PY, '#ff6', 14, 150, 0.5, 3); }
    function loseLife() {
      lives--; api.hud.lives = lives; api.sfx('death'); api.fx.shake(10); api.fx.flash('#f44', 0.3); api.fx.burst(pad.x, PY, '#8cf', 30, 260, 0.9, 4);
      ballsLostThisLevel++; caps = []; bolts = []; bullets = []; beams = [];
      if (lives <= 0) { api.gameOver(false); state = 'over'; return; }
      state = 'dying'; stT = 1.1; resetPaddleState();
    }
    function resolveRect(b, rx, ry, rw, rh) { // returns normal or null, pushes ball out
      const px = Math.max(rx, Math.min(b.x, rx + rw)), py = Math.max(ry, Math.min(b.y, ry + rh)), dx = b.x - px, dy = b.y - py, d2 = dx * dx + dy * dy, R = 7;
      if (d2 >= R * R) return null;
      let nx, ny;
      if (d2 > 1e-6) { const d = Math.sqrt(d2); nx = dx / d; ny = dy / d; b.x += nx * (R - d); b.y += ny * (R - d); }
      else { const l = b.x - rx, rgt = rx + rw - b.x, tp = b.y - ry, bt = ry + rh - b.y, m = Math.min(l, rgt, tp, bt); if (m === tp) { nx = 0; ny = -1; b.y = ry - R; } else if (m === bt) { nx = 0; ny = 1; b.y = ry + rh + R; } else if (m === l) { nx = -1; ny = 0; b.x = rx - R; } else { nx = 1; ny = 0; b.x = rx + rw + R; } }
      return [nx, ny];
    }
    function stepBall(b, dt, ts) {
      const dist = ts * dt, n = Math.max(1, Math.ceil(dist / 3.5)), sdt = dt / n, R = 7;
      for (let s = 0; s < n; s++) {
        b.x += b.vx * sdt; b.y += b.vy * sdt;
        if (b.x < WL + R) { b.x = WL + R; b.vx = Math.abs(b.vx); api.sfx('click'); } else if (b.x > WR - R) { b.x = WR - R; b.vx = -Math.abs(b.vx); api.sfx('click'); }
        if (b.y < WT + R) { b.y = WT + R; b.vy = Math.abs(b.vy); api.sfx('click'); }
        // paddle
        if (b.vy > 0 && b.y + R >= PY && b.y + R <= PY + PH + 10 && b.x >= pad.x - pad.w / 2 - 5 && b.x <= pad.x + pad.w / 2 + 5) {
          const rel = Math.max(-1, Math.min(1, (b.x - pad.x) / (pad.w / 2))), ang = rel * 1.08; const sp = Math.hypot(b.vx, b.vy);
          b.vx = Math.sin(ang) * sp; b.vy = -Math.cos(ang) * sp; b.y = PY - R; streak = 0; api.sfx('bounce'); pad.flash = 0.15;
          if (pad.catch) { b.stuck = true; b.off = (b.x - pad.x); b.stuckT = 0; }
          speedUp = Math.min(0.28, speedUp + 0.003);
        }
        // bricks
        const c0 = Math.floor((b.x - R - LEFT) / BW), c1 = Math.floor((b.x + R - LEFT) / BW), r0 = Math.floor((b.y - R - brickTop) / BH), r1 = Math.floor((b.y + R - brickTop) / BH);
        let hit = false;
        for (let r = Math.max(0, r0); r <= Math.min(bricks.length - 1, r1) && !hit; r++) for (let c = Math.max(0, c0); c <= Math.min(COLS - 1, c1) && !hit; c++) {
          const br = bricks[r][c]; if (!br) continue;
          const bx = LEFT + c * BW, by = brickTop + r * BH, inv = BT[br.t].inv;
          if (pad.fire > 0 && !inv) { const px = Math.max(bx, Math.min(b.x, bx + BW)), py = Math.max(by, Math.min(b.y, by + BH)); if ((b.x - px) ** 2 + (b.y - py) ** 2 < R * R) { hitBrick(r, c, 3, 'ball'); api.fx.burst(b.x, b.y, '#f80', 3, 100, 0.3, 3); } continue; }
          const nv = resolveRect(b, bx, by, BW, BH); if (!nv) continue; hit = true;
          const dot = b.vx * nv[0] + b.vy * nv[1]; if (dot < 0) { b.vx -= 2 * dot * nv[0]; b.vy -= 2 * dot * nv[1]; }
          hitBrick(r, c, 1, 'ball'); speedUp = Math.min(0.28, speedUp + 0.0015);
        }
        if (boss && !boss.dead && boss.intro <= 0) {
          const nv = resolveRect(b, boss.x - boss.w / 2, boss.y - boss.h / 2, boss.w, boss.h);
          if (nv) { const dot = b.vx * nv[0] + b.vy * nv[1]; if (dot < 0) { b.vx -= 2 * dot * nv[0]; b.vy -= 2 * dot * nv[1]; } bossHit(pad.fire > 0 ? 3 : 1, b.x, b.y); }
        }
      }
    }
    function fireLaser() {
      pad.cool = 0.22; api.sfx('laser'); bolts.push({ x: pad.x - pad.w / 2 + 8, y: PY - 6 }, { x: pad.x + pad.w / 2 - 8, y: PY - 6 });
    }
    function addBanner() {}

    lives = lives; api.hud.lives = lives; startStage();

    return {
      dbg: () => ({ bricks, balls, pad, boss, state, stage, remaining, caps, lives, bullets }),
      update(dt) {
        t += dt; if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; }
        for (const s of stars) { s.y += s.z * 14 * dt; if (s.y > H) { s.y = 0; s.x = Math.random() * W; } }
        for (const row of bricks) for (const b of row) if (b && b.flash > 0) b.flash -= dt;
        pad.flash = Math.max(0, pad.flash - dt);
        if (api.pressed('KeyV')) { let n = skin; for (let k = 0; k < SKINS.length; k++) { n = (n + 1) % SKINS.length; if (totalBricks >= SKINS[n].u) break; } skin = n; api.save.set('skin', skin); api.sfx('select'); popup(400, 300, 'SKIN: ' + SKINS[skin].n, '#fff', 16); }
        api.hud.extra = boss ? 'BOSS ' + Math.max(0, Math.ceil(boss.hp)) + '/' + boss.max : 'BRICKS ' + remaining;
        if (state === 'dying') { stT -= dt; if (stT <= 0) { state = 'play'; newBall(); } return; }
        if (state === 'clear') { stT -= dt; if (boss && boss.dead) { boss.t += dt; boss.fade = Math.max(0, stT / 3.2); if (Math.random() < 0.3) api.fx.burst(boss.x + (Math.random() - 0.5) * boss.w, boss.y + (Math.random() - 0.5) * boss.h, boss.col, 8, 200, 0.7, 4); }
          if (stT <= 0) { if (!endless && stage >= stagesClassic.length) { api.gameOver(true); state = 'over'; return; } startStage(); } return; }
        if (state === 'over') return;
        // ---- paddle
        pad.stun = Math.max(0, pad.stun - dt); pad.cool = Math.max(0, pad.cool - dt);
        pad.w += (pad.tw - pad.w) * Math.min(1, dt * 12);
        pad.fire = Math.max(0, pad.fire - dt); pad.slow = Math.max(0, pad.slow - dt); if (pad.laser > 0) pad.laser -= dt;
        const mx = api.mouse.x; if (api.mouse.inside && Math.abs(mx - lastMx) > 0.5) { useMouse = true; } lastMx = mx;
        const ax = api.axisX(); if (ax) useMouse = false;
        if (pad.stun <= 0) {
          if (useMouse) pad.x += (mx - pad.x) * Math.min(1, dt * 28); else pad.x += ax * (api.held('ShiftLeft') || api.held('ShiftRight') ? 260 : 680) * dt;
          pad.x = Math.max(WL + pad.w / 2, Math.min(WR - pad.w / 2, pad.x));
        }
        const trigger = api.firePressed() || api.mouse.pressed, trigHeld = api.fire() || api.mouse.down;
        // ---- balls
        const ts = baseSpeed() * (1 + speedUp) * (pad.slow > 0 ? 0.68 : 1);
        let launched = false;
        for (const b of balls) {
          if (b.stuck) {
            b.x = Math.max(WL + 7, Math.min(WR - 7, pad.x + b.off)); b.y = PY - 8; b.stuckT = (b.stuckT || 0) + dt;
            if (pad.stun <= 0 && (trigger || b.stuckT > (pad.catch ? 4 : 6))) { b.stuck = false; const rel = Math.max(-1, Math.min(1, b.off / (pad.w / 2))), a = rel * 0.9 + (b.off === 0 ? (Math.random() - 0.5) * 0.4 : 0); b.vx = Math.sin(a) * ts; b.vy = -Math.cos(a) * ts; launched = true; api.sfx('launch'); }
          }
        }
        if (launched && pad.laser > 0) { /* launching shouldn't fire laser same frame */ pad.cool = 0.2; }
        for (let i = balls.length - 1; i >= 0; i--) {
          const b = balls[i]; if (b.stuck) continue;
          const sp = Math.hypot(b.vx, b.vy) || 1, k = ts / sp; b.vx *= k; b.vy *= k;
          const minV = ts * 0.26; if (Math.abs(b.vy) < minV) { const sgn = b.vy < 0 ? -1 : 1; b.vy = sgn * minV; const rem = Math.sqrt(Math.max(1, ts * ts - minV * minV)); b.vx = (b.vx < 0 ? -1 : 1) * rem; }
          stepBall(b, dt, ts);
          b.trail.push(b.x, b.y); if (b.trail.length > 18) b.trail.splice(0, 2);
          if (b.y > H + 20) { balls.splice(i, 1); }
        }
        if (state !== 'play') return;
        if (balls.length === 0) { loseLife(); return; }
        // ---- laser
        if (pad.laser > 0 && pad.stun <= 0 && trigHeld && pad.cool <= 0 && !balls.some(b => b.stuck && trigger)) fireLaser();
        for (let i = bolts.length - 1; i >= 0; i--) {
          const bo = bolts[i]; bo.y -= 760 * dt; let dead = bo.y < WT;
          if (!dead) { const c = Math.floor((bo.x - LEFT) / BW), r = Math.floor((bo.y - brickTop) / BH); if (bricks[r] && bricks[r][c]) { hitBrick(r, c, 1, 'laser'); dead = true; } }
          if (!dead && boss && !boss.dead && boss.intro <= 0 && Math.abs(bo.x - boss.x) < boss.w / 2 && Math.abs(bo.y - boss.y) < boss.h / 2) { bossHit(0.5, bo.x, bo.y); dead = true; }
          if (dead) { api.fx.burst(bo.x, bo.y, '#f66', 3, 80, 0.25, 2); bolts.splice(i, 1); }
        }
        // ---- capsules
        for (let i = caps.length - 1; i >= 0; i--) {
          const c = caps[i]; c.y += 125 * dt; c.t += dt;
          if (c.y > PY - 4 && c.y < PY + PH + 10 && Math.abs(c.x - pad.x) < pad.w / 2 + 16) { collectCap(c.k); caps.splice(i, 1); if (state !== 'play') return; continue; }
          if (c.y > H + 20) caps.splice(i, 1);
        }
        // ---- boss
        if (boss) {
          updateBoss(dt);
          for (let i = bullets.length - 1; i >= 0; i--) {
            const bl = bullets[i]; bl.x += bl.vx * dt; bl.y += bl.vy * dt;
            if (bl.y > H + 10 || bl.x < -10 || bl.x > W + 10 || bl.y < -20) { bullets.splice(i, 1); continue; }
            if (bl.y > PY - 4 && bl.y < PY + PH + 4 && Math.abs(bl.x - pad.x) < pad.w / 2 + 4) { bullets.splice(i, 1); if (pad.stun <= 0) stunPad(1.1); }
          }
        }
        // ---- level complete
        if (state === 'play' && remaining <= 0 && (!boss)) endStage('STAGE CLEAR', '', 2);
      },
      draw(g) {
        // background
        const wi = Math.floor((Math.max(1, stage) - 1) / 4) % 3, hues = [['#070b2a', '#10083a'], ['#1a0828', '#2a0a1a'], ['#06242a', '#07101e']];
        const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, hues[wi][0]); bg.addColorStop(1, hues[wi][1]); g.fillStyle = bg; g.fillRect(0, 0, W, H);
        g.fillStyle = '#fff'; for (const s of stars) { g.globalAlpha = 0.25 + s.z * 0.3; g.fillRect(s.x, s.y, s.z * 1.6, s.z * 1.6); } g.globalAlpha = 1;
        g.strokeStyle = 'rgba(120,160,255,.05)'; g.lineWidth = 1; g.beginPath(); for (let x = WL; x < WR; x += 56) { g.moveTo(x, WT); g.lineTo(x, H); } for (let y = WT; y < H; y += 48) { g.moveTo(WL, y + (t * 6) % 48); g.lineTo(WR, y + (t * 6) % 48); } g.stroke();
        // walls
        const wg = g.createLinearGradient(0, 0, WL, 0); wg.addColorStop(0, '#223'); wg.addColorStop(0.6, '#68a'); wg.addColorStop(1, '#abd'); g.fillStyle = wg; g.fillRect(0, 0, WL, H);
        const wg2 = g.createLinearGradient(WR, 0, W, 0); wg2.addColorStop(0, '#abd'); wg2.addColorStop(0.4, '#68a'); wg2.addColorStop(1, '#223'); g.fillStyle = wg2; g.fillRect(WR, 0, W - WR, H);
        const tg = g.createLinearGradient(0, 0, 0, WT); tg.addColorStop(0, '#223'); tg.addColorStop(1, '#abd'); g.fillStyle = tg; g.fillRect(0, 0, W, WT);
        g.fillStyle = 'rgba(255,255,255,.18)'; for (let y = 20; y < H; y += 40) { g.fillRect(2, y, 10, 3); g.fillRect(WR + 4, y, 10, 3); }
        // bricks
        for (let r = 0; r < bricks.length; r++) for (let c = 0; c < COLS; c++) {
          const b = bricks[r][c]; if (!b) continue; const x = LEFT + c * BW, y = brickTop + r * BH;
          g.drawImage(brickSprite(b.t, b.hp), x, y);
          if (b.flash > 0) { g.fillStyle = 'rgba(255,255,255,' + b.flash * 4 + ')'; g.fillRect(x + 2, y + 2, BW - 4, BH - 4); }
          if (b.t === 'X' || b.t === 'S') { const sh = (t * 0.6 + c * 0.2 + r * 0.15) % 3; if (sh < 0.4) { g.fillStyle = 'rgba(255,255,255,' + (0.5 - Math.abs(sh - 0.2)) + ')'; g.fillRect(x + sh * 120 - 6, y + 2, 6, BH - 4); } }
        }
        // boss
        if (boss) drawBoss(g, boss, t, balls);
        // beams
        for (const bm of beams) {
          if (bm.t < 1.0) { g.fillStyle = 'rgba(255,60,120,' + (0.15 + 0.15 * Math.sin(bm.t * 30)) + ')'; g.fillRect(bm.x - 3, boss ? boss.y : 0, 6, H); }
          else if (bm.t < 1.45) { const gr = g.createLinearGradient(bm.x - 20, 0, bm.x + 20, 0); gr.addColorStop(0, 'rgba(255,0,100,0)'); gr.addColorStop(0.5, '#fff'); gr.addColorStop(1, 'rgba(255,0,100,0)'); g.fillStyle = gr; g.fillRect(bm.x - 20, boss ? boss.y : 0, 40, H); }
        }
        // capsules
        for (const c of caps) {
          const p = PU[c.k], x = c.x + Math.sin(c.t * 5) * 3; g.save(); g.shadowColor = p.c; g.shadowBlur = 8;
          const gr = g.createLinearGradient(0, c.y - 9, 0, c.y + 9); gr.addColorStop(0, '#fff'); gr.addColorStop(0.3, p.c); gr.addColorStop(1, '#223'); g.fillStyle = gr; rr(g, x - 20, c.y - 9, 40, 18, 9); g.fill(); g.restore();
          g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.5; rr(g, x - 20, c.y - 9, 40, 18, 9); g.stroke(); api.text(c.k, x, c.y + 1, 13, '#000', 'center');
        }
        // bolts
        g.fillStyle = '#f66'; for (const bo of bolts) { g.fillRect(bo.x - 1.5, bo.y, 3, 14); g.fillStyle = '#fff'; g.fillRect(bo.x - 0.5, bo.y, 1, 8); g.fillStyle = '#f66'; }
        // boss bullets
        for (const bl of bullets) { g.fillStyle = '#f4a'; g.beginPath(); g.arc(bl.x, bl.y, bl.r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(bl.x, bl.y, bl.r * 0.45, 0, 7); g.fill(); g.globalAlpha = 0.3; g.fillStyle = '#f4a'; g.beginPath(); g.arc(bl.x, bl.y, bl.r * 1.8, 0, 7); g.fill(); g.globalAlpha = 1; }
        // balls
        const S = SKINS[skin], fireOn = pad.fire > 0;
        for (const b of balls) {
          const tr = b.trail; for (let i = 0; i < tr.length; i += 2) { const k = i / tr.length; g.globalAlpha = k * 0.35; g.drawImage(ballSprite(fireOn ? '#f80' : S.ball), tr[i] - 6 * k - 4, tr[i + 1] - 6 * k - 4, 8 + 12 * k, 8 + 12 * k); } g.globalAlpha = 1;
          g.drawImage(ballSprite(fireOn ? '#fa3' : S.ball), b.x - 16, b.y - 16);
        }
        // paddle
        if (state !== 'dying' && state !== 'over') drawPaddle(g, pad, S, t);
        // launch hint
        if (state === 'play' && balls.length && balls[0].stuck) { api.text(pad.catch ? 'RELEASE: SPACE / CLICK' : 'SPACE / CLICK TO LAUNCH', 400, 480, 13, 'rgba(255,255,255,' + (0.5 + 0.4 * Math.sin(t * 5)) + ')', 'center'); }
        // status icons
        let ix = 28; const icon = (s, c) => { api.text(s, ix, H - 14, 11, c, 'left'); ix += 70; };
        if (pad.laser > 0) icon('LASER ' + Math.ceil(pad.laser), '#f66'); if (pad.catch) icon('CATCH', '#4d6'); if (pad.slow > 0) icon('SLOW ' + Math.ceil(pad.slow), '#fa3'); if (pad.fire > 0) icon('FIRE ' + Math.ceil(pad.fire), '#f80'); if (pad.expand) icon('EXPAND', '#58f');
        // boss hp bar
        if (boss && !boss.dead) { const bw = 360, p = Math.max(0, boss.hp / boss.max); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(W / 2 - bw / 2 - 2, 14, bw + 4, 12); g.fillStyle = p > 0.45 ? boss.col : '#f44'; g.fillRect(W / 2 - bw / 2, 16, bw * p, 8); api.text(BOSSES[boss.kind].name, W / 2, 38, 12, '#fff', 'center'); }
        if (banner) { g.globalAlpha = Math.min(1, banner.t * 2); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, 250, W, 80); api.text(banner.str, W / 2, 280, 34, boss && !boss.dead ? '#f66' : '#8cf', 'center', true); if (banner.sub) api.text(banner.sub, W / 2, 314, 16, '#fd5', 'center'); g.globalAlpha = 1; }
      },
    };
  },
});

function drawPaddle(g, pad, S, t) {
  const x = pad.x - pad.w / 2, y = PY, w = pad.w;
  g.save(); g.shadowColor = pad.stun > 0 ? '#ff6' : S.a; g.shadowBlur = 12;
  const gr = g.createLinearGradient(0, y, 0, y + PH); gr.addColorStop(0, '#fff'); gr.addColorStop(0.25, S.a); gr.addColorStop(1, S.b); g.fillStyle = gr; rr(g, x, y, w, PH, 8); g.fill(); g.restore();
  g.fillStyle = pad.stun > 0 ? ((t * 20 | 0) % 2 ? '#ff6' : '#f80') : '#e33'; rr(g, x, y, 16, PH, 7); g.fill(); rr(g, x + w - 16, y, 16, PH, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.5)'; rr(g, x + 20, y + 2, w - 40, 3, 1.5); g.fill();
  if (pad.laser > 0) { g.fillStyle = '#ddd'; g.fillRect(x + 4, y - 6, 6, 8); g.fillRect(x + w - 10, y - 6, 6, 8); g.fillStyle = '#f44'; g.fillRect(x + 5, y - 8, 4, 3); g.fillRect(x + w - 9, y - 8, 4, 3); }
  if (pad.catch) { g.fillStyle = '#4d6'; g.fillRect(x + w / 2 - 10, y + 5, 20, 4); }
  if (pad.flash > 0 && pad.stun <= 0) { g.fillStyle = 'rgba(255,255,255,' + pad.flash * 2 + ')'; rr(g, x, y, w, PH, 8); g.fill(); }
  if (pad.stun > 0) { g.strokeStyle = '#ff6'; g.lineWidth = 2; g.beginPath(); let px = x; g.moveTo(px, y - 4); while (px < x + w) { px += 8; g.lineTo(px, y - 4 - Math.random() * 8); } g.stroke(); }
}

function drawBoss(g, B, t, balls) {
  g.save(); g.translate(B.x, B.y);
  const dead = B.dead, hurt = B.flash > 0;
  if (dead) { g.globalAlpha = B.fade == null ? 1 : B.fade; g.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6); }
  const tgt = balls.length ? balls[0] : { x: B.x, y: 500 }, ang = Math.atan2(tgt.y - B.y, tgt.x - B.x);
  if (B.kind === 0) { // SENTINEL: armoured eye sphere with orbiting plates
    const R = 52; const gr = g.createRadialGradient(-15, -18, 6, 0, 0, R); gr.addColorStop(0, '#9be'); gr.addColorStop(0.6, '#357'); gr.addColorStop(1, '#123'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
    g.strokeStyle = '#8cf'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke();
    for (let i = 0; i < 4; i++) { const a = t * 1.2 + i * Math.PI / 2; g.save(); g.rotate(a); g.fillStyle = '#4a6a9a'; rr(g, R - 4, -14, 26, 28, 6); g.fill(); g.strokeStyle = '#9cf'; g.lineWidth = 2; g.stroke(); g.restore(); }
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, 30, 22, 0, 0, 7); g.fill(); const ex = Math.cos(ang) * 9, ey = Math.sin(ang) * 7; g.fillStyle = B.hp < B.max * 0.45 ? '#f22' : '#4cf'; g.beginPath(); g.arc(ex, ey, 13, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(ex, ey, 6, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex - 4, ey - 4, 3, 0, 7); g.fill();
  } else if (B.kind === 1) { // HIVE QUEEN: hexagonal hive with glowing cells and mandibles
    g.fillStyle = '#c80'; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.lineTo(Math.cos(a) * 88, Math.sin(a) * 48); } g.closePath(); const gr = g.createLinearGradient(0, -50, 0, 50); gr.addColorStop(0, '#fd5'); gr.addColorStop(1, '#a50'); g.fillStyle = gr; g.fill(); g.strokeStyle = '#fe9'; g.lineWidth = 3; g.stroke();
    for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) { if (Math.abs(i) + Math.abs(j) > 3) continue; const cx = i * 26 + (j % 2) * 13, cy = j * 20; g.fillStyle = 'rgba(' + (120 + 80 * Math.sin(t * 3 + i + j)) + ',60,0,.9)'; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + 0.5; g.lineTo(cx + Math.cos(a) * 11, cy + Math.sin(a) * 11); } g.closePath(); g.fill(); }
    g.fillStyle = '#300'; for (const s of [-1, 1]) { g.save(); g.scale(s, 1); g.beginPath(); g.moveTo(14, 38); g.quadraticCurveTo(40, 66 + Math.sin(t * 6) * 5, 26, 20); g.lineTo(20, 30); g.fill(); g.restore(); }
    g.fillStyle = hurt ? '#fff' : '#f22'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 24, -8, 9, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(s * 24 + Math.cos(ang) * 3, -8 + Math.sin(ang) * 3, 4, 0, 7); g.fill(); g.fillStyle = hurt ? '#fff' : '#f22'; }
    g.strokeStyle = '#ff6'; g.lineWidth = 2; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 20, -36); g.quadraticCurveTo(s * 40, -70 + Math.sin(t * 4) * 6, s * 56, -58); g.stroke(); }
  } else { // OVERMIND: pulsing brain-orb with tentacles and many eyes
    for (let i = 0; i < 8; i++) { g.strokeStyle = 'rgba(200,60,200,.8)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); const a0 = Math.PI * (0.1 + i * 0.115); g.moveTo(Math.cos(a0) * 40, Math.sin(a0) * 40 - 5); for (let k = 1; k <= 6; k++) g.lineTo(Math.cos(a0) * (40 + k * 8) + Math.sin(t * 3 + i + k * 0.7) * 10, Math.sin(a0) * (40 + k * 8) + 0); g.stroke(); }
    const pul = 1 + Math.sin(t * 4) * 0.04; g.scale(pul, pul); const gr = g.createRadialGradient(-20, -25, 8, 0, 0, 80); gr.addColorStop(0, '#fbe'); gr.addColorStop(0.5, '#a3a'); gr.addColorStop(1, '#402'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 100, 62, 0, 0, 7); g.fill(); g.strokeStyle = '#f8f'; g.lineWidth = 3; g.stroke();
    g.strokeStyle = 'rgba(255,200,255,.5)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-70 + i * 10, -30 + i * 8); g.bezierCurveTo(-30, -50 + i * 18, 30, -10 + i * 10, 80 - i * 8, -20 + i * 12); g.stroke(); }
    for (const p of [[-48, -6], [-16, -22], [20, -22], [50, -6], [0, 10]]) { g.fillStyle = hurt ? '#fff' : '#fff'; g.beginPath(); g.arc(p[0], p[1], 10, 0, 7); g.fill(); g.fillStyle = B.hp < B.max * 0.4 ? '#f00' : '#a0f'; g.beginPath(); g.arc(p[0] + Math.cos(ang) * 4, p[1] + Math.sin(ang) * 4, 5, 0, 7); g.fill(); }
  }
  if (hurt) { g.globalAlpha = 0.5; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, B.w / 2, B.h / 2, 0, 0, 7); g.fill(); }
  g.restore();
}
})();
