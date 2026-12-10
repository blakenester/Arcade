/* TETRIS - ULTIMATE ARCADE. Modes: Marathon, Sprint, Ultra. */
(function () {
'use strict';
const COLS = 10, ROWS = 22, HID = 2, CS = 26, BX = 270, BY = 25;
const COL = [[60, 221, 255], [255, 221, 51], [204, 85, 255], [68, 238, 102], [255, 68, 85], [68, 119, 255], [255, 153, 51], [136, 140, 155]];
const SH = [
  [[0, 1], [1, 1], [2, 1], [3, 1]], // I
  [[1, 0], [2, 0], [1, 1], [2, 1]], // O
  [[1, 0], [0, 1], [1, 1], [2, 1]], // T
  [[1, 0], [2, 0], [0, 1], [1, 1]], // S
  [[0, 0], [1, 0], [1, 1], [2, 1]], // Z
  [[0, 0], [0, 1], [1, 1], [2, 1]], // J
  [[2, 0], [0, 1], [1, 1], [2, 1]], // L
];
const T_I = 0, T_O = 1, T_T = 2;
const ROT = SH.map((cells, ti) => {
  const n = ti === T_I ? 4 : 3, out = [cells];
  for (let r = 1; r < 4; r++) out.push(ti === T_O ? cells : out[r - 1].map(([x, y]) => [n - 1 - y, x]));
  return out;
});
const KJ = { '01': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]], '10': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '12': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]], '21': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  '23': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]], '32': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '30': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]], '03': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]] };
const KI = { '01': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]], '10': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  '12': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]], '21': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  '23': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]], '32': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  '30': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]], '03': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]] };
const SKINS = ['GLOSS', 'NEON', 'RETRO', 'GEM'], SKIN_LINES = [0, 40, 120, 300];
const THEMES = ['NEON CITY', 'DEEP SEA', 'SUNSET', 'FOREST', 'COSMOS', 'MAGMA', 'AURORA', 'CIRCUIT'];
const TG = [['#1a0b3a', '#0a1a4a'], ['#04204a', '#02081a'], ['#4a1a4a', '#c2552a'], ['#06240f', '#0a1608'], ['#0a0620', '#1a0a3a'], ['#2a0606', '#0e0202'], ['#052a30', '#0a0a2a'], ['#021a10', '#020a08']];

function rgb(c, k) { const f = k >= 0 ? v => v + (255 - v) * k : v => v * (1 + k); return 'rgb(' + c.map(v => Math.round(f(v))).join(',') + ')'; }
function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
const spriteCache = {};
function sprite(skin, ci) {
  const k = skin + '_' + ci; if (spriteCache[k]) return spriteCache[k];
  const s = CS, c = COL[ci], cv = document.createElement('canvas'); cv.width = cv.height = s; const x = cv.getContext('2d');
  if (skin === 0) {
    const gr = x.createLinearGradient(0, 0, 0, s); gr.addColorStop(0, rgb(c, 0.5)); gr.addColorStop(0.5, rgb(c, 0)); gr.addColorStop(1, rgb(c, -0.45));
    x.fillStyle = gr; rr(x, 1, 1, s - 2, s - 2, 5); x.fill();
    x.fillStyle = 'rgba(255,255,255,.38)'; rr(x, 4, 3, s - 8, 5, 2.5); x.fill();
    x.strokeStyle = rgb(c, -0.6); x.lineWidth = 1; rr(x, 1.5, 1.5, s - 3, s - 3, 5); x.stroke();
  } else if (skin === 1) {
    x.fillStyle = rgb(c, -0.82); x.fillRect(1, 1, s - 2, s - 2);
    x.strokeStyle = rgb(c, 0.2); x.lineWidth = 2; x.shadowColor = rgb(c, 0); x.shadowBlur = 5; x.strokeRect(3, 3, s - 6, s - 6); x.shadowBlur = 0;
    x.fillStyle = rgb(c, 0.1); x.globalAlpha = 0.5; x.fillRect(8, 8, s - 16, s - 16); x.globalAlpha = 1;
  } else if (skin === 2) {
    x.fillStyle = rgb(c, 0); x.fillRect(0, 0, s, s);
    x.fillStyle = rgb(c, 0.55); x.beginPath(); x.moveTo(0, 0); x.lineTo(s, 0); x.lineTo(s - 5, 5); x.lineTo(5, 5); x.lineTo(5, s - 5); x.lineTo(0, s); x.fill();
    x.fillStyle = rgb(c, -0.5); x.beginPath(); x.moveTo(s, s); x.lineTo(0, s); x.lineTo(5, s - 5); x.lineTo(s - 5, s - 5); x.lineTo(s - 5, 5); x.lineTo(s, 0); x.fill();
    x.fillStyle = rgb(c, 0.15); x.fillRect(5, 5, s - 10, s - 10);
  } else {
    const m = s / 2, P = [[0, 0], [s, 0], [s, s], [0, s]], sh = [0.5, 0.05, -0.45, -0.15];
    for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; x.fillStyle = rgb(c, sh[i]); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.lineTo(m, m); x.fill(); }
    x.fillStyle = rgb(c, 0.1); x.fillRect(7, 7, s - 14, s - 14); x.strokeStyle = 'rgba(255,255,255,.5)'; x.strokeRect(0.5, 0.5, s - 1, s - 1);
  }
  return (spriteCache[k] = cv);
}

/* ---------- backgrounds ---------- */
function drawBg(g, th, t, W, H) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, TG[th][0]); gr.addColorStop(1, TG[th][1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.save();
  if (th === 0) { g.strokeStyle = 'rgba(255,80,220,.25)'; g.lineWidth = 1; const hz = 330;
    for (let i = -10; i <= 10; i++) { g.beginPath(); g.moveTo(400 + i * 20, hz); g.lineTo(400 + i * 130, H); g.stroke(); }
    for (let i = 0; i < 12; i++) { const y = hz + Math.pow(((i + t * 0.6) % 12) / 12, 2.2) * (H - hz); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.fillStyle = 'rgba(255,60,200,.25)'; g.beginPath(); g.arc(400, hz - 10, 90, Math.PI, 0); g.fill();
  } else if (th === 1) { g.fillStyle = 'rgba(120,200,255,.12)';
    for (let i = 0; i < 30; i++) { const x = (i * 97) % W + Math.sin(t + i) * 15, y = H - ((t * (20 + i % 7 * 6) + i * 61) % (H + 20)); g.beginPath(); g.arc(x, y, 3 + i % 5, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(100,180,255,.15)'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { g.beginPath(); for (let x = 0; x <= W; x += 20) g.lineTo(x, 120 + k * 130 + Math.sin(x / 70 + t + k) * 14); g.stroke(); }
  } else if (th === 2) { g.fillStyle = '#ffb347'; g.beginPath(); g.arc(400, 400, 130, Math.PI, 0); g.fill();
    g.fillStyle = 'rgba(80,20,80,.8)'; for (let i = 0; i < 6; i++) g.fillRect(270, 400 - i * 22 - 4, 260, 2 + i * 2);
    g.fillStyle = 'rgba(40,10,50,.9)'; g.fillRect(0, 400, W, H - 400);
    g.fillStyle = 'rgba(255,255,255,.15)'; for (let i = 0; i < 5; i++) g.fillRect((i * 200 + t * 15) % (W + 200) - 100, 80 + i * 40, 120, 8);
  } else if (th === 3) { g.fillStyle = 'rgba(0,0,0,.35)';
    for (let i = 0; i < 12; i++) { const x = i * 75 - 20; g.beginPath(); g.moveTo(x, H); g.lineTo(x + 38, 250 + (i % 3) * 40); g.lineTo(x + 76, H); g.fill(); }
    g.fillStyle = 'rgba(160,230,90,.5)'; for (let i = 0; i < 24; i++) { const x = (i * 83 + Math.sin(t + i) * 30) % W, y = ((t * 30 + i * 47) % (H + 20)) - 10; g.save(); g.translate(x, y); g.rotate(t + i); g.beginPath(); g.ellipse(0, 0, 6, 3, 0, 0, 7); g.fill(); g.restore(); }
  } else if (th === 4) { g.fillStyle = 'rgba(160,80,255,.1)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(150 + i * 200, 200 + Math.sin(t * 0.3 + i) * 60, 150, 0, 7); g.fill(); }
    g.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { g.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(t + i)); g.fillRect((i * 131) % W, (i * 71) % H, 2, 2); }
  } else if (th === 5) { g.fillStyle = 'rgba(255,120,20,.5)'; for (let i = 0; i < 40; i++) { const x = (i * 59 + Math.sin(t + i) * 20) % W, y = H - ((t * (30 + i % 5 * 12) + i * 33) % (H + 10)); g.fillRect(x, y, 3, 3); }
    const lg = g.createLinearGradient(0, H - 100, 0, H); lg.addColorStop(0, 'rgba(255,80,0,0)'); lg.addColorStop(1, 'rgba(255,100,0,.5)'); g.fillStyle = lg; g.fillRect(0, H - 100, W, 100);
  } else if (th === 6) { for (let k = 0; k < 3; k++) { g.strokeStyle = ['rgba(80,255,200,.18)', 'rgba(120,160,255,.15)', 'rgba(200,100,255,.12)'][k]; g.lineWidth = 40; g.beginPath(); for (let x = 0; x <= W; x += 20) g.lineTo(x, 160 + k * 70 + Math.sin(x / 120 + t * 0.7 + k * 2) * 50); g.stroke(); }
    g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) g.fillRect((i * 173) % W, (i * 91) % (H / 2), 1.5, 1.5);
  } else { g.strokeStyle = 'rgba(60,255,140,.14)'; g.lineWidth = 1; for (let x = 0; x < W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.fillStyle = 'rgba(80,255,160,.6)'; for (let i = 0; i < 14; i++) { const p = (t * 80 + i * 150) % (W + H); g.fillRect(Math.floor(p / 40) % 2 ? Math.floor(i * 57 % 20) * 40 : p % W, (i * 40) % H, 8, 3); }
  }
  g.restore();
}

function drawMiniPiece(g, ti, cx, cy, sz, skin, alpha) {
  const cells = SH[ti]; let minx = 9, maxx = 0, miny = 9, maxy = 0;
  for (const c of cells) { minx = Math.min(minx, c[0]); maxx = Math.max(maxx, c[0]); miny = Math.min(miny, c[1]); maxy = Math.max(maxy, c[1]); }
  const ox = cx - (minx + maxx + 1) / 2 * sz, oy = cy - (miny + maxy + 1) / 2 * sz, sp = sprite(skin, ti);
  g.globalAlpha = alpha == null ? 1 : alpha; for (const c of cells) g.drawImage(sp, ox + c[0] * sz, oy + c[1] * sz, sz, sz); g.globalAlpha = 1;
}

Arcade.register({
  id: 'tetris', name: 'TETRIS', category: 'other', color: '#4df',
  tagline: 'Stack, clear, chase the perfect line',
  modes: [
    { id: 'marathon', name: 'MARATHON', desc: 'Clear 150 lines. Speed rises every 10 lines.' },
    { id: 'sprint', name: 'SPRINT', desc: '40 lines as fast as you can. Faster time = higher score.' },
    { id: 'ultra', name: 'ULTRA', desc: 'Score as much as possible in 2 minutes.' },
  ],
  instructions: [
    'Rotate and slide falling tetrominoes to fill complete horizontal rows. Full rows vanish and score points. If the stack reaches the top, the game ends.',
    'Scoring: 1/2/3/4 lines = 100/300/500/800 x level. TETRIS (4 lines) and T-SPINS (rotate a T into a tight slot) are "difficult" clears: chain them for a x1.5 BACK-TO-BACK bonus. Consecutive clears build a COMBO. Clearing the whole board is a PERFECT CLEAR. Soft drop = 1 pt per row, hard drop = 2 pts per row.',
    'You get a lock delay: pieces can still slide and spin for half a second after landing. Hold stores a piece for later. The background theme changes every level. Unlock block skins by clearing lines over many runs (press V to cycle).',
    'SPRINT score = 1000 + (300 - seconds) x 100, so a faster finish scores more. Marathon and Ultra score by points.',
  ],
  controls: [['LEFT / RIGHT', 'Move (hold to auto-repeat)'], ['DOWN', 'Soft drop'], ['SPACE', 'Hard drop'], ['UP / X / W', 'Rotate clockwise'], ['Z / CTRL', 'Rotate counter-clockwise'], ['SHIFT / C', 'Hold piece'], ['V', 'Cycle block skin']],
  achievements: [
    { id: 'first_line', name: 'First Line', desc: 'Clear a line' },
    { id: 'tetris', name: 'TETRIS!', desc: 'Clear 4 lines at once' },
    { id: 'tspin', name: 'Spin Doctor', desc: 'Perform a T-Spin line clear' },
    { id: 'combo5', name: 'Combo Machine', desc: 'Reach a x5 combo' },
    { id: 'b2b', name: 'Back-to-Back', desc: 'Chain two difficult clears' },
    { id: 'perfect', name: 'Perfect Clear', desc: 'Empty the whole board' },
    { id: 'sprint_done', name: 'Sprinter', desc: 'Finish a 40-line Sprint' },
    { id: 'sprint_fast', name: 'Speed Demon', desc: 'Finish Sprint in under 90 seconds' },
    { id: 'level10', name: 'Rising Tide', desc: 'Reach level 10' },
    { id: 'ultra20k', name: 'Point Hunter', desc: 'Score 20000 in Ultra' },
    { id: 'marathon_win', name: 'Marathoner', desc: 'Clear 150 lines in Marathon' },
    { id: 'hundred', name: 'Line Veteran', desc: 'Clear 100 lines in total' },
  ],
  music: { bpm: 148, root: 57, wave: 'square', bassWave: 'triangle', stepsPerBeat: 2, vol: 0.9,
    lead: [0, null, 3, null, 7, null, 3, null, 5, null, 8, null, 12, null, 8, null, 7, null, 10, null, 14, null, 10, 7, 11, null, 14, null, 11, null, null, null,
      12, null, 10, null, 7, null, 10, null, 8, null, 5, null, 8, null, 12, null, 14, null, 12, 10, 7, null, 5, null, 7, null, 11, null, 14, null, null, null],
    bass: [0, null, 12, null, 0, null, 12, 0, -4, null, 8, null, -4, null, 8, -4, -2, null, 10, null, -2, null, 10, -2, -5, null, 7, null, -5, null, 7, -5,
      0, null, 12, null, 0, null, 12, 0, -4, null, 8, null, -4, null, 8, -4, -7, null, 5, null, -7, null, 5, -7, -5, null, 7, null, -5, null, 7, 11],
    perc: 'k.hhs.hhk.hhs.hk' },
  art(g, t) {
    const gr = g.createLinearGradient(0, 0, 0, 600); gr.addColorStop(0, '#0c0830'); gr.addColorStop(1, '#16083a'); g.fillStyle = gr; g.fillRect(0, 0, 800, 600);
    g.strokeStyle = 'rgba(80,200,255,.12)'; g.lineWidth = 1; for (let x = 0; x < 800; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 600); g.stroke(); }
    for (let y = 0; y < 600; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(800, y); g.stroke(); }
    for (let i = 0; i < 14; i++) {
      const ti = i % 7, sz = 28 + (i % 3) * 8, x = (i * 151 + 40) % 760, y = ((t * (30 + i * 4) + i * 90) % 520) - 40, r = Math.floor(t * 0.5 + i) % 4;
      g.save(); g.translate(x + 40, y + 40); g.rotate(Math.sin(t + i) * 0.1); g.translate(-40, -40);
      const col = COL[ti]; for (const c of ROT[ti][r]) {
        const px = c[0] * sz, py = c[1] * sz, gg = g.createLinearGradient(px, py, px, py + sz); gg.addColorStop(0, rgb(col, 0.5)); gg.addColorStop(1, rgb(col, -0.4));
        g.fillStyle = gg; g.globalAlpha = 0.85; g.fillRect(px, py, sz - 2, sz - 2);
      } g.restore();
    }
    g.globalAlpha = 1;
    // central stack of blocks
    const ox = 340, oy = 140, s = 24; const pat = ['..T......', '.TTT.OO..', 'IIIIOOZZ.', 'JSSLLLZZJ'];
    const cm = { T: 2, O: 1, I: 0, Z: 4, S: 3, J: 5, L: 6 };
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(ox - 10, oy - 10, 9 * s + 20, 4 * s + 20);
    pat.forEach((row, ry) => [...row].forEach((ch, rx) => { if (ch === '.') return; const c = COL[cm[ch]], gg = g.createLinearGradient(0, oy + ry * s, 0, oy + ry * s + s); gg.addColorStop(0, rgb(c, 0.5)); gg.addColorStop(1, rgb(c, -0.4)); g.fillStyle = gg; g.shadowColor = rgb(c, 0); g.shadowBlur = 8; g.fillRect(ox + rx * s, oy + ry * s, s - 2, s - 2); }));
    g.shadowBlur = 0;
  },
  create(api, modeId) {
    const W = api.W, H = api.H;
    const lvStart = api.diff === 2 ? 3 : 1, gMul = api.diffMul;
    const board = []; for (let r = 0; r < ROWS; r++) board.push(new Array(COLS).fill(0));
    let bag = [], queue = [], piece = null, hold = -1, canHold = true;
    let state = 'ready', readyT = 2.4, clearT = 0, clearRows = [], lastCount = 4;
    let fall = 0, lockT = 0, resets = 0, lowY = 0, lastRot = false, kickIdx = 0;
    let dasDir = 0, dasT = 0, arrT = 0;
    let lines = 0, level = lvStart, time = 0, combo = -1, b2b = false, tsCount = 0, holds = 0, pieces = 0;
    let skin = api.save.get('skin', 0), totalLines = api.save.get('lines', 0);
    let bannerList = [], t = 0, theme = (level - 1) % 8, themeFlash = 0, lastDrop = null;
    const DAS = 0.13, ARR = 0.03, LOCK = 0.5;
    if (skin >= SKINS.length || totalLines < SKIN_LINES[skin]) skin = 0;
    const goal = modeId === 'sprint' ? 40 : modeId === 'marathon' ? 150 : 0;

    function addPts(n) { if (modeId === 'sprint') return; api.addScore(n); }
    function fillBag() { const b = [0, 1, 2, 3, 4, 5, 6]; for (let i = 6; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } bag.push(...b); }
    function nextType() { while (queue.length < 6) { if (!bag.length) fillBag(); queue.push(bag.shift()); } return queue.shift(); }
    function collide(ti, r, px, py) {
      const cells = ROT[ti][r]; for (let i = 0; i < 4; i++) { const x = px + cells[i][0], y = py + cells[i][1]; if (x < 0 || x >= COLS || y >= ROWS || (y >= 0 && board[y][x])) return true; } return false;
    }
    // spawn helper that keeps the queue intact
    function spawnPiece(ti) {
      let t0 = ti;
      if (t0 == null) t0 = nextType();
      while (queue.length < 6) { if (!bag.length) fillBag(); queue.push(bag.shift()); }
      piece = { t: t0, r: 0, x: 3, y: 1 }; fall = 0; lockT = 0; resets = 0; lowY = piece.y; lastRot = false;
      if (collide(t0, 0, piece.x, piece.y)) topOut();
    }
    function topOut() {
      state = 'over'; api.fx.shake(14); api.fx.flash('#f44', 0.4); api.sfx('bigexplode');
      for (let i = 0; i < 40; i++) api.fx.burst(BX + Math.random() * COLS * CS, BY + Math.random() * 300, '#f66', 3, 160, 0.9, 4);
      api.gameOver(false);
    }
    function banner(str, col, size) { bannerList.unshift({ str, col, t: 1.8, size: size || 20 }); if (bannerList.length > 5) bannerList.pop(); }
    function tryMove(dx, dy) { if (!collide(piece.t, piece.r, piece.x + dx, piece.y + dy)) { piece.x += dx; piece.y += dy; return true; } return false; }
    function grounded() { return collide(piece.t, piece.r, piece.x, piece.y + 1); }
    function touchMove() { if (grounded()) { if (resets < 15) { lockT = 0; resets++; } } lastRot = false; }
    function rotate(dir) {
      if (piece.t === T_O) return;
      const nr = (piece.r + dir + 4) % 4, key = '' + piece.r + nr, tbl = (piece.t === T_I ? KI : KJ)[key];
      for (let i = 0; i < 5; i++) {
        const nx = piece.x + tbl[i][0], ny = piece.y - tbl[i][1];
        if (!collide(piece.t, nr, nx, ny)) {
          piece.r = nr; piece.x = nx; piece.y = ny; lastRot = true; kickIdx = i; api.sfx('rotate');
          if (grounded()) { if (resets < 15) { lockT = 0; resets++; } }
          if (piece.y > lowY) { lowY = piece.y; resets = 0; }
          return;
        }
      }
    }
    function ghostY() { let y = piece.y; while (!collide(piece.t, piece.r, piece.x, y + 1)) y++; return y; }
    function hardDrop() {
      const gy = ghostY(), n = gy - piece.y;
      if (n > 0) { addPts(n * 2); lastDrop = { x: piece.x, y0: piece.y, y1: gy, t: piece.t, r: piece.r, a: 0.5 }; piece.y = gy; lastRot = false; }
      api.sfx('thud'); api.fx.shake(3); lockPiece(true);
    }
    function doHold() {
      if (!canHold) return; canHold = false; holds++; api.sfx('blip');
      const cur = piece.t;
      if (hold < 0) { hold = cur; spawnPiece(); } else { const h = hold; hold = cur; spawnPiece(h); }
    }
    function isTspin() {
      if (piece.t !== T_T || !lastRot) return 0;
      const occ = (cx, cy) => { const x = piece.x + cx, y = piece.y + cy; return x < 0 || x >= COLS || y >= ROWS || (y >= 0 && board[y][x] > 0); };
      const cs = [[0, 0], [2, 0], [0, 2], [2, 2]]; let n = 0; for (const c of cs) if (occ(c[0], c[1])) n++;
      if (n < 3) return 0;
      const fr = [[[0, 0], [2, 0]], [[2, 0], [2, 2]], [[0, 2], [2, 2]], [[0, 0], [0, 2]]][piece.r];
      const bothFront = occ(fr[0][0], fr[0][1]) && occ(fr[1][0], fr[1][1]);
      return bothFront || kickIdx === 4 ? 2 : 1; // 2 = full, 1 = mini
    }
    function lockPiece() {
      const ts = isTspin(), cells = ROT[piece.t][piece.r]; let allHidden = true;
      for (const c of cells) { const x = piece.x + c[0], y = piece.y + c[1]; if (y >= 0) board[y][x] = piece.t + 1; if (y >= HID) allHidden = false; }
      pieces++;
      // detect full rows
      const full = []; for (let r = 0; r < ROWS; r++) { let f = true; for (let x = 0; x < COLS; x++) if (!board[r][x]) { f = false; break; } if (f) full.push(r); }
      const n = full.length; piece = null; canHold = true;
      if (allHidden && !n) { topOut(); return; }
      if (n === 0) {
        if (ts) { addPts((ts === 2 ? 400 : 100) * level); banner(ts === 2 ? 'T-SPIN' : 'T-SPIN MINI', '#d6f'); api.sfx('powerup'); }
        combo = -1; api.sfx('drop'); spawnPiece(); return;
      }
      combo++;
      let pts = [0, 100, 300, 500, 800][n], title = ['', 'SINGLE', 'DOUBLE', 'TRIPLE', 'TETRIS'][n];
      if (ts) { pts = ts === 2 ? [0, 800, 1200, 1600][n] : [0, 200, 400, 400][n]; title = (ts === 2 ? 'T-SPIN ' : 'T-SPIN MINI ') + title; tsCount++; api.unlock('tspin'); }
      const diff = n === 4 || ts > 0;
      pts *= level;
      if (diff && b2b) { pts = Math.round(pts * 1.5); banner('BACK-TO-BACK', '#fd5', 18); api.unlock('b2b'); }
      if (diff) b2b = true; else b2b = false;
      if (combo > 0) { pts += 50 * combo * level; banner('COMBO x' + combo, '#8ef', 18); if (combo >= 5) api.unlock('combo5'); }
      banner(title, n === 4 ? '#4df' : ts ? '#d6f' : '#fff', n === 4 ? 26 : 20);
      addPts(pts); api.unlock('first_line'); if (n === 4) api.unlock('tetris');
      api.sfx('lineclear'); if (n >= 3) api.sfx('powerup');
      api.fx.shake(n * 3); if (n === 4) api.fx.flash('#8ff', 0.5);
      for (const r of full) for (let x = 0; x < COLS; x++) api.fx.burst(BX + x * CS + CS / 2, BY + (r - HID) * CS + CS / 2, 'rgb(' + COL[board[r][x] - 1 || 0].join(',') + ')', n === 4 ? 4 : 2, 170, 0.8, 4);
      api.fx.text(BX + COLS * CS / 2, BY + (full[0] - HID) * CS, '+' + pts, '#fff', 18);
      clearRows = full; clearT = n === 4 ? 0.55 : 0.4; lastCount = n; state = 'clear';
      lines += n; if (modeId === 'sprint') api.addScore(n * 10); totalLines += n; api.save.set('lines', totalLines); if (totalLines >= 100) api.unlock('hundred');
      for (let i = 0; i < SKIN_LINES.length; i++) if (totalLines >= SKIN_LINES[i] && totalLines - n < SKIN_LINES[i] && i > 0) { banner('SKIN UNLOCKED: ' + SKINS[i] + ' (V)', '#fd5', 14); }
    }
    function finishClear() {
      for (const r of clearRows) { board.splice(r, 1); board.unshift(new Array(COLS).fill(0)); }
      clearRows = []; state = 'play';
      let empty = true; for (let r = 0; r < ROWS && empty; r++) for (let x = 0; x < COLS; x++) if (board[r][x]) { empty = false; break; }
      if (empty) { addPts((lastCount === 4 ? 3500 : 1500) * level); banner('PERFECT CLEAR!', '#fd5', 28); api.unlock('perfect'); api.fx.flash('#fff', 0.6); api.sfx('win'); }
      const nl = Math.min(30, lvStart + Math.floor(lines / 10));
      if (nl > level) { level = nl; api.sfx('powerup'); banner('LEVEL ' + level, '#8f8', 22); theme = (level - 1) % 8; themeFlash = 1; api.setMusicSpeed(Math.min(1.5, 1 + (level - 1) * 0.04)); if (level >= 10) api.unlock('level10'); }
      if (goal && lines >= goal) { finish(); return; }
      spawnPiece();
    }
    function finish() {
      state = 'done';
      if (modeId === 'sprint') {
        const final = 1000 + Math.round(Math.max(0, 300 - time) * 100); api.addScore(final - api.score);
        api.unlock('sprint_done'); if (time < 90) api.unlock('sprint_fast');
        banner('TIME ' + fmt(time), '#fd5', 24);
      } else { api.unlock('marathon_win'); }
      api.fx.flash('#fff', 0.5); api.gameOver(true);
    }
    function fmt(s) { const m = Math.floor(s / 60), r = s - m * 60; return m + ':' + (r < 10 ? '0' : '') + r.toFixed(2); }
    function gravInterval() { const L = level - 1; return Math.max(0.0005, Math.pow(0.8 - L * 0.007, L)) / gMul; }

    spawnPiece(); // initial
    api.hud.level = level;

    return {
      update(dt) {
        t += dt; themeFlash = Math.max(0, themeFlash - dt * 1.5);
        for (let i = bannerList.length - 1; i >= 0; i--) { bannerList[i].t -= dt; if (bannerList[i].t <= 0) bannerList.splice(i, 1); }
        if (lastDrop) { lastDrop.a -= dt * 3; if (lastDrop.a <= 0) lastDrop = null; }
        if (api.pressed('KeyV')) {
          let n = skin; for (let k = 0; k < SKINS.length; k++) { n = (n + 1) % SKINS.length; if (totalLines >= SKIN_LINES[n]) break; }
          skin = n; api.save.set('skin', skin); api.sfx('select'); banner('SKIN: ' + SKINS[skin], '#fff', 14);
        }
        api.hud.level = level;
        api.hud.extra = modeId === 'sprint' ? 'TIME ' + fmt(time) + '  ' + lines + '/40' : modeId === 'ultra' ? 'TIME ' + fmt(Math.max(0, 120 - time)) : 'LINES ' + lines + '/150';
        if (state === 'ready') {
          const prev = Math.ceil(readyT); readyT -= dt; if (Math.ceil(readyT) !== prev && readyT > 0) api.sfx('beep');
          if (readyT <= 0) { state = 'play'; api.sfx('start'); } return;
        }
        if (state === 'clear') { clearT -= dt; time += dt; if (clearT <= 0) finishClear(); return; }
        if (state !== 'play' || !piece) return;
        time += dt;
        if (modeId === 'ultra' && time >= 120) { time = 120; state = 'done'; if (api.score >= 20000) api.unlock('ultra20k'); banner('TIME UP', '#fd5', 28); api.gameOver(true); return; }
        // --- input
        if (api.pressed('ShiftLeft') || api.pressed('ShiftRight') || api.pressed('KeyC')) { doHold(); if (!piece) return; }
        if (api.upPressed() || api.pressed('KeyX')) rotate(1);
        if (api.pressed('KeyZ') || api.pressed('ControlLeft') || api.pressed('ControlRight')) rotate(-1);
        const L = api.left(), R = api.right();
        if (api.leftPressed() && L) { dasDir = -1; dasT = 0; arrT = 0; if (tryMove(-1, 0)) { touchMove(); api.sfx('blip'); } }
        else if (api.rightPressed() && R) { dasDir = 1; dasT = 0; arrT = 0; if (tryMove(1, 0)) { touchMove(); api.sfx('blip'); } }
        if (dasDir === -1 && !L) dasDir = R ? 1 : 0, dasT = 0, arrT = 0;
        else if (dasDir === 1 && !R) dasDir = L ? -1 : 0, dasT = 0, arrT = 0;
        if (dasDir) {
          dasT += dt;
          if (dasT >= DAS) { arrT += dt; let moved = false; while (arrT >= ARR) { arrT -= ARR; if (tryMove(dasDir, 0)) { moved = true; touchMove(); } else break; } if (moved && Math.random() < 0.3) api.sfx('step'); }
        }
        if (api.pressed('Space')) { hardDrop(); return; }
        // --- gravity
        const soft = api.down(), gi = gravInterval(), iv = soft ? Math.min(gi, 0.045) : gi;
        fall += dt; let steps = 0;
        while (fall >= iv && steps < 25) {
          if (!grounded()) { piece.y++; fall -= iv; steps++; lastRot = false; if (soft) addPts(1); if (piece.y > lowY) { lowY = piece.y; resets = 0; lockT = 0; } }
          else { fall = 0; break; }
        }
        if (grounded()) { lockT += dt; if (lockT >= LOCK || (soft && lockT >= 0.25 && false)) { api.sfx('thud'); lockPiece(); } }
        else lockT = 0;
      },
      draw(g) {
        drawBg(g, theme, t, W, H);
        if (themeFlash > 0) { g.fillStyle = 'rgba(255,255,255,' + themeFlash * 0.4 + ')'; g.fillRect(0, 0, W, H); }
        g.save();
        // board panel
        g.shadowColor = '#4df'; g.shadowBlur = 14; g.fillStyle = 'rgba(2,4,16,.72)'; g.fillRect(BX, BY, COLS * CS, 20 * CS); g.shadowBlur = 0;
        g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = 1; g.beginPath();
        for (let x = 1; x < COLS; x++) { g.moveTo(BX + x * CS + .5, BY); g.lineTo(BX + x * CS + .5, BY + 20 * CS); }
        for (let y = 1; y < 20; y++) { g.moveTo(BX, BY + y * CS + .5); g.lineTo(BX + COLS * CS, BY + y * CS + .5); } g.stroke();
        g.strokeStyle = '#8cf'; g.lineWidth = 2; g.strokeRect(BX - 1, BY - 1, COLS * CS + 2, 20 * CS + 2);
        // settled cells
        const cl = state === 'clear' ? clearRows : null;
        for (let r = HID; r < ROWS; r++) for (let x = 0; x < COLS; x++) { const v = board[r][x]; if (v) g.drawImage(sprite(skin, v - 1), BX + x * CS, BY + (r - HID) * CS); }
        if (cl) {
          const p = 1 - clearT / (lastCount === 4 ? 0.55 : 0.4);
          for (const r of cl) {
            const y = BY + (r - HID) * CS, w = COLS * CS * (1 - Math.max(0, p - 0.3) / 0.7);
            g.fillStyle = 'rgba(255,255,255,' + (0.9 - p * 0.3) + ')'; g.fillRect(BX + (COLS * CS - w) / 2, y, w, CS);
            g.fillStyle = 'rgba(120,230,255,.5)'; g.fillRect(BX, y + CS * 0.4, COLS * CS, CS * 0.2 * (1 - p));
          }
        }
        if (piece && state !== 'ready') {
          const gy = ghostY(), cells = ROT[piece.t][piece.r], sp = sprite(skin, piece.t);
          if (lastDrop) { g.fillStyle = 'rgba(' + COL[lastDrop.t].join(',') + ',' + lastDrop.a * 0.35 + ')'; for (const c of ROT[lastDrop.t][lastDrop.r]) g.fillRect(BX + (lastDrop.x + c[0]) * CS + 4, BY + (lastDrop.y0 + c[1] - HID) * CS, CS - 8, (lastDrop.y1 - lastDrop.y0) * CS); }
          g.globalAlpha = 0.28; for (const c of cells) { const y = gy + c[1]; if (y >= HID) g.drawImage(sp, BX + (piece.x + c[0]) * CS, BY + (y - HID) * CS); }
          g.strokeStyle = 'rgba(' + COL[piece.t].join(',') + ',.7)'; g.globalAlpha = 0.8; g.lineWidth = 1;
          for (const c of cells) { const y = gy + c[1]; if (y >= HID) g.strokeRect(BX + (piece.x + c[0]) * CS + 1.5, BY + (y - HID) * CS + 1.5, CS - 3, CS - 3); }
          g.globalAlpha = 1;
          const lk = grounded() ? Math.min(1, lockT / LOCK) : 0;
          for (const c of cells) { const y = piece.y + c[1]; if (y >= HID) { g.drawImage(sp, BX + (piece.x + c[0]) * CS, BY + (y - HID) * CS); if (lk > 0) { g.fillStyle = 'rgba(255,255,255,' + lk * 0.45 + ')'; g.fillRect(BX + (piece.x + c[0]) * CS + 2, BY + (y - HID) * CS + 2, CS - 4, CS - 4); } } }
        }
        g.restore();
        // ready countdown
        if (state === 'ready') { const n = Math.ceil(readyT), s = n > 0 ? String(Math.min(3, n)) : 'GO'; const f = readyT - Math.floor(readyT); api.text(readyT > 0.2 ? s : 'GO', BX + COLS * CS / 2, BY + 200, 80 + f * 40, '#fff', 'center', '#4df'); api.text('GET READY', BX + COLS * CS / 2, BY + 120, 20, '#cde', 'center'); }
        // hold panel
        const panel = (x, y, w, h, title) => { g.fillStyle = 'rgba(2,4,16,.7)'; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(140,200,255,.7)'; g.lineWidth = 2; g.strokeRect(x, y, w, h); api.text(title, x + w / 2, y - 12, 14, '#8cf', 'center'); };
        panel(130, BY + 20, 110, 90, 'HOLD'); if (hold >= 0) drawMiniPiece(g, hold, 185, BY + 65, 20, skin, canHold ? 1 : 0.35);
        panel(550, BY + 20, 110, 300, 'NEXT');
        for (let i = 0; i < 5; i++) drawMiniPiece(g, queue[i], 605, BY + 55 + i * (i === 0 ? 0 : 1) * 0 + i * 56, i === 0 ? 22 : 18, skin);
        // stats
        const sx = 130; let sy = BY + 170;
        const stat = (l, v, c) => { api.text(l, sx, sy, 12, '#89a', 'left'); api.text(String(v), sx + 110, sy + 18, 20, c || '#fff', 'right'); sy += 46; };
        stat('SCORE', api.score, '#fff'); stat('LEVEL', level, '#8f8'); stat('LINES', lines, '#8cf'); stat(modeId === 'ultra' ? 'TIME LEFT' : 'TIME', fmt(modeId === 'ultra' ? Math.max(0, 120 - time) : time), '#fd5');
        if (b2b) api.text('B2B READY', sx, sy, 13, '#fd5', 'left', true);
        if (combo > 0) api.text('COMBO x' + combo, sx, sy + 20, 13, '#8ef', 'left');
        api.text(THEMES[theme], 605, BY + 345, 12, '#9bd', 'center');
        api.text('SKIN: ' + SKINS[skin] + ' [V]', 605, BY + 365, 11, '#789', 'center');
        if (goal) { // progress bar
          const p = Math.min(1, lines / goal); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(550, BY + 385, 110, 10); g.fillStyle = '#4df'; g.fillRect(550, BY + 385, 110 * p, 10);
          api.text(modeId === 'sprint' ? 'SPRINT 40' : 'MARATHON 150', 605, BY + 410, 11, '#9ab', 'center');
        } else { const p = Math.min(1, time / 120); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(550, BY + 385, 110, 10); g.fillStyle = p > 0.8 ? '#f55' : '#fd5'; g.fillRect(550, BY + 385, 110 * p, 10); api.text('ULTRA 2:00', 605, BY + 410, 11, '#9ab', 'center'); }
        // banners
        bannerList.forEach((b, i) => { g.globalAlpha = Math.min(1, b.t * 1.5); api.text(b.str, BX + COLS * CS / 2, BY + 300 + i * 0 + (i - 0) * 28 - 60, b.size, b.col, 'center', true); });
        g.globalAlpha = 1;
      },
    };
  },
});
})();
