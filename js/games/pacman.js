/* MAZE CHOMPER - original tile-maze chase game */
(function () {
'use strict';
const COLS = 31, ROWS = 27, TS = 20, OX = 90, OY = 15;
const HX = 15, HY = 13, DOORY = 12; // ghost house centre / door row
const THEMES = [
  { wall: '#0c1850', edge: '#4a8cff', bg: '#040716' },
  { wall: '#2a0d44', edge: '#c765ff', bg: '#0a0414' },
  { wall: '#0a3427', edge: '#3fe0a0', bg: '#03100b' },
  { wall: '#46180f', edge: '#ff9248', bg: '#120504' },
];
const LAYOUTS = [
  { seed: 11, extra: 0.10, tun: [9, 19] },
  { seed: 2024, extra: 0.16, tun: [5, 21] },
  { seed: 77, extra: 0.06, tun: [13] },
  { seed: 9001, extra: 0.22, tun: [7, 17] },
];
const SKINS = [
  { name: 'SUNNY', a: '#ffe14a', b: '#ff9a1f', need: 0 },
  { name: 'MINT', a: '#9dffb0', b: '#1fbf6a', need: 2 },
  { name: 'BERRY', a: '#ff8ad8', b: '#b12ac0', need: 4 },
  { name: 'FROST', a: '#c8f4ff', b: '#3aa0ff', need: 6 },
  { name: 'GOLD', a: '#fff6b0', b: '#d9a400', need: 9 },
];
const DIRS = [[0, -1], [-1, 0], [0, 1], [1, 0]];

function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }

function genMaze(seed, extra, tun) {
  const R = rng(seed);
  const g = []; for (let r = 0; r < ROWS; r++) g.push(new Array(COLS).fill(1));
  const valid = (r, c) => r >= 1 && r <= 25 && c >= 1 && c <= 29 && (r & 1) && (c & 1) && !(r === HY && (c === 13 || c === 15 || c === 17));
  const setSlot = (r, c, v) => { g[r][c] = v; g[r][COLS - 1 - c] = v; };
  // growing-tree on the left half (cols 1..15)
  const vis = new Set(), list = [[1, 1]]; vis.add(1 * 100 + 1); g[1][1] = 0; setSlot(1, 1, 0);
  while (list.length) {
    const i = R() < 0.5 ? list.length - 1 : Math.floor(R() * list.length), [r, c] = list[i];
    const nb = [];
    for (const [dx, dy] of DIRS) { const nr = r + dy * 2, nc = c + dx * 2; if (nc <= 15 && valid(nr, nc) && !vis.has(nr * 100 + nc)) nb.push([nr, nc, dx, dy]); }
    if (!nb.length) { list.splice(i, 1); continue; }
    const [nr, nc, dx, dy] = nb[Math.floor(R() * nb.length)];
    vis.add(nr * 100 + nc); setSlot(r + dy, c + dx, 0); setSlot(nr, nc, 0); list.push([nr, nc]);
  }
  // braid dead ends & add loops (symmetric)
  const openCount = (r, c) => { let n = 0; for (const [dx, dy] of DIRS) if (g[r + dy][c + dx] === 0) n++; return n; };
  for (let pass = 0; pass < 2; pass++)
    for (let r = 1; r <= 25; r += 2) for (let c = 1; c <= 15; c += 2) {
      if (!valid(r, c) || openCount(r, c) > 1) continue;
      const cand = [];
      for (const [dx, dy] of DIRS) if (g[r + dy][c + dx] === 1 && valid(r + dy * 2, c + dx * 2) && c + dx > 0 && c + dx < 30) cand.push([dx, dy]);
      if (cand.length) { const [dx, dy] = cand[Math.floor(R() * cand.length)]; setSlot(r + dy, c + dx, 0); }
    }
  for (let r = 1; r <= 25; r++) for (let c = 1; c <= 15; c++) {
    if (g[r][c] !== 1) continue;
    if ((r & 1) !== (c & 1) && valid(r & 1 ? r : r - 1, r & 1 ? c - 1 : c) && R() < extra) {
      // slot between two valid cells
      const a = r & 1 ? [r, c - 1] : [r - 1, c], b = r & 1 ? [r, c + 1] : [r + 1, c];
      if (valid(a[0], a[1]) && valid(b[0], b[1])) setSlot(r, c, 0);
    }
  }
  // ghost house
  for (let c = 13; c <= 17; c++) g[HY][c] = 3;
  g[DOORY][HX] = 2;
  for (const r of tun) { g[r][0] = 0; g[r][COLS - 1] = 0; }
  return g;
}

function bfsFrom(grid, sx, sy) {
  const d = []; for (let r = 0; r < ROWS; r++) d.push(new Array(COLS).fill(999));
  const q = [[sx, sy]]; d[sy][sx] = 0;
  for (let i = 0; i < q.length; i++) {
    const [x, y] = q[i];
    for (const [dx, dy] of DIRS) {
      let nx = x + dx; const ny = y + dy; if (nx < 0) nx = COLS - 1; else if (nx >= COLS) nx = 0;
      if (ny < 0 || ny >= ROWS || grid[ny][nx] === 1 || d[ny][nx] < 999) continue;
      d[ny][nx] = d[y][x] + 1; q.push([nx, ny]);
    }
  }
  return d;
}

function buildMaze(idx, random) {
  const L = LAYOUTS[idx % LAYOUTS.length];
  const seed = random ? Math.floor(Math.random() * 1e9) : L.seed + Math.floor(idx / LAYOUTS.length) * 131;
  const grid = genMaze(seed, random ? 0.1 + Math.random() * 0.15 : L.extra, random ? [[7, 19], [5, 21], [13], [9, 17]][Math.floor(Math.random() * 4)] : L.tun);
  const th = THEMES[idx % THEMES.length];
  const dist = bfsFrom(grid, HX, HY);
  const dots = []; for (let r = 0; r < ROWS; r++) dots.push(new Array(COLS).fill(0));
  let n = 0;
  for (let r = 0; r < ROWS; r++) for (let c = 1; c < COLS - 1; c++) if (grid[r][c] === 0 && dist[r][c] < 999) { dots[r][c] = 1; n++; }
  const tuns = []; for (let r = 0; r < ROWS; r++) if (grid[r][0] === 0) tuns.push(r);
  // clear dots around start spots
  const clear = (x, y) => { if (dots[y][x]) { dots[y][x] = 0; n--; } };
  clear(15, 19); clear(15, 11);
  const pel = [[1, 1], [29, 1], [1, 25], [29, 25]];
  for (const [x, y] of pel) { if (!dots[y][x]) n++; dots[y][x] = 2; }
  // offscreen render
  const cv = document.createElement('canvas'); cv.width = COLS * TS; cv.height = ROWS * TS;
  const k = cv.getContext('2d');
  k.fillStyle = th.bg; k.fillRect(0, 0, cv.width, cv.height);
  const isW = (x, y) => x < 0 || y < 0 || x >= COLS || y >= ROWS || grid[y][x] === 1;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (grid[r][c] !== 1) continue;
    const x = c * TS, y = r * TS;
    const gr = k.createLinearGradient(x, y, x + TS, y + TS); gr.addColorStop(0, th.wall); gr.addColorStop(1, th.bg);
    k.fillStyle = gr; k.fillRect(x, y, TS, TS);
    // inner bevel dot
    k.fillStyle = th.edge; k.globalAlpha = 0.18; k.fillRect(x + 8, y + 8, 4, 4); k.globalAlpha = 1;
  }
  for (const pass of [0, 1]) {
    k.strokeStyle = th.edge; k.lineWidth = pass ? 2 : 6; k.globalAlpha = pass ? 1 : 0.18; k.lineCap = 'round'; k.beginPath();
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      if (grid[r][c] !== 1) continue;
      const x = c * TS, y = r * TS, ins = pass ? 1 : 0;
      if (r > 0 && !isW(c, r - 1)) { k.moveTo(x + 2, y + ins); k.lineTo(x + TS - 2, y + ins); }
      if (r < ROWS - 1 && !isW(c, r + 1)) { k.moveTo(x + 2, y + TS - ins); k.lineTo(x + TS - 2, y + TS - ins); }
      if (c > 0 && !isW(c - 1, r)) { k.moveTo(x + ins, y + 2); k.lineTo(x + ins, y + TS - 2); }
      if (c < COLS - 1 && !isW(c + 1, r)) { k.moveTo(x + TS - ins, y + 2); k.lineTo(x + TS - ins, y + TS - 2); }
    }
    k.stroke();
  }
  k.globalAlpha = 1;
  // ghost house floor & door
  k.fillStyle = 'rgba(255,255,255,0.05)'; k.fillRect(13 * TS, HY * TS, 5 * TS, TS);
  k.fillStyle = '#ff8ad8'; k.fillRect(HX * TS + 1, DOORY * TS + 8, TS - 2, 4);
  return { grid, dots, dist, th, cv, total: n, tuns };
}

/* ------------------------------------------------------------- sprites */
function drawFruit(g, type, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s || 1, s || 1);
  const t = type % 6;
  if (t === 0) { // cherries
    g.strokeStyle = '#3c9a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-4, 4); g.quadraticCurveTo(-2, -6, 4, -9); g.moveTo(5, 4); g.quadraticCurveTo(5, -4, 4, -9); g.stroke();
    for (const dx of [-4.5, 5]) { const gr = g.createRadialGradient(dx - 1, 2, 1, dx, 4, 5); gr.addColorStop(0, '#ff9090'); gr.addColorStop(1, '#c00020'); g.fillStyle = gr; g.beginPath(); g.arc(dx, 4, 4.5, 0, 6.3); g.fill(); }
  } else if (t === 1) { // berry
    g.fillStyle = '#e8203a'; g.beginPath(); g.moveTo(-8, -4); g.quadraticCurveTo(0, -9, 8, -4); g.quadraticCurveTo(6, 8, 0, 10); g.quadraticCurveTo(-6, 8, -8, -4); g.fill();
    g.fillStyle = '#ffe9a0'; for (const [a, b] of [[-3, -1], [3, -1], [0, 3], [-3, 5], [3, 5]]) g.fillRect(a - .5, b - .5, 1.5, 2);
    g.fillStyle = '#3fbf3a'; g.fillRect(-5, -8, 10, 3);
  } else if (t === 2) { // orange
    const gr = g.createRadialGradient(-2, -2, 1, 0, 0, 9); gr.addColorStop(0, '#ffd27a'); gr.addColorStop(1, '#ff7a00'); g.fillStyle = gr; g.beginPath(); g.arc(0, 1, 8.5, 0, 6.3); g.fill();
    g.fillStyle = '#3fbf3a'; g.beginPath(); g.ellipse(3, -8, 4, 2, -0.5, 0, 6.3); g.fill();
  } else if (t === 3) { // bell
    g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(-8, 7); g.quadraticCurveTo(-8, -9, 0, -9); g.quadraticCurveTo(8, -9, 8, 7); g.closePath(); g.fill();
    g.fillStyle = '#fff6b0'; g.fillRect(-4, -5, 2, 8); g.fillStyle = '#b07a00'; g.beginPath(); g.arc(0, 8, 2.5, 0, 6.3); g.fill();
  } else if (t === 4) { // key
    g.strokeStyle = '#7ff0ff'; g.lineWidth = 3; g.beginPath(); g.arc(0, -4, 4, 0, 6.3); g.moveTo(0, 0); g.lineTo(0, 10); g.moveTo(0, 7); g.lineTo(4, 7); g.moveTo(0, 10); g.lineTo(4, 10); g.stroke();
  } else { // gem
    g.fillStyle = '#c05cff'; g.beginPath(); g.moveTo(-8, -2); g.lineTo(-4, -8); g.lineTo(4, -8); g.lineTo(8, -2); g.lineTo(0, 9); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(-4, -8); g.lineTo(0, -2); g.lineTo(4, -8); g.fill();
  }
  g.restore();
}

function drawHero(g, x, y, ang, mouth, sk, scale) {
  g.save(); g.translate(x, y); g.scale(scale || 1, scale || 1);
  const gr = g.createRadialGradient(-3, -4, 1, 0, 0, 11); gr.addColorStop(0, sk.a); gr.addColorStop(1, sk.b);
  g.fillStyle = gr; g.beginPath();
  if (mouth > 0.01) { g.moveTo(0, 0); g.arc(0, 0, 9.5, ang + mouth, ang + 6.2832 - mouth); } else g.arc(0, 0, 9.5, 0, 6.3);
  g.closePath(); g.fill();
  // eye + brow tuft
  const ex = Math.cos(ang - 1.1) * 4.5, ey = Math.sin(ang - 1.1) * 4.5 - 1;
  const flip = Math.cos(ang) < -0.1;
  g.fillStyle = '#fff'; g.beginPath(); g.arc(flip ? ex : ex, Math.min(ey, -2), 2.6, 0, 6.3); g.fill();
  g.fillStyle = '#102'; g.beginPath(); g.arc(ex + Math.cos(ang) * 0.9, Math.min(ey, -2), 1.3, 0, 6.3); g.fill();
  g.strokeStyle = sk.b; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-1, -9.5); g.lineTo(-3, -13); g.moveTo(2, -9.5); g.lineTo(3, -13); g.stroke();
  g.restore();
}

const GH = [
  { id: 'blaze', col: '#ff3d3d', name: 'BLAZE' },
  { id: 'pinch', col: '#ff7ad9', name: 'PINCH' },
  { id: 'sentry', col: '#3fe6ff', name: 'SENTRY' },
  { id: 'wisp', col: '#ffa83a', name: 'WISP' },
];

function drawGhost(g, x, y, id, col, dx, dy, t, mode, flash) {
  // mode: 0 normal, 1 fright, 2 eyes
  const r = 9;
  if (mode !== 2) {
    const body = mode === 1 ? (flash ? '#fff' : '#2a40ff') : col;
    g.fillStyle = body;
    if (mode === 0) { // accessories behind dome
      g.beginPath();
      if (id === 'blaze') { g.moveTo(x - 7, y - 6); g.lineTo(x - 9, y - 14); g.lineTo(x - 2, y - 9); g.moveTo(x + 7, y - 6); g.lineTo(x + 9, y - 14); g.lineTo(x + 2, y - 9); }
      else if (id === 'wisp') { const f = Math.sin(t * 12) * 2; g.moveTo(x - 5, y - 8); g.lineTo(x - 3 + f, y - 15); g.lineTo(x, y - 9); g.lineTo(x + 2 - f, y - 17); g.lineTo(x + 5, y - 8); }
      g.fill();
      if (id === 'pinch') { g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + 3, y - 13); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 3, y - 14, 2.4, 0, 6.3); g.fill(); g.fillStyle = body; }
    }
    g.beginPath(); g.arc(x, y - 1, r, Math.PI, 0);
    const w = Math.sin(t * 16) * 1.5;
    g.lineTo(x + r, y + r - 1);
    for (let i = 1; i <= 4; i++) g.lineTo(x + r - (2 * r / 4) * i + (i % 2 ? 0 : 0), y + r - 1 - ((i % 2) ? 3 + w : 0));
    g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(x - 3, y - 6, 3, 2, -0.5, 0, 6.3); g.fill();
    if (mode === 0 && id === 'sentry') { g.fillStyle = 'rgba(10,20,60,.55)'; g.fillRect(x - r, y - 8, 2 * r, 3); }
  }
  if (mode === 1) {
    g.fillStyle = flash ? '#f33' : '#ffd0a0'; g.fillRect(x - 4, y - 3, 2, 2); g.fillRect(x + 2, y - 3, 2, 2);
    g.strokeStyle = g.fillStyle; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x - 6, y + 4); for (let i = 0; i < 6; i++) g.lineTo(x - 6 + i * 2.4 + 1.2, y + (i % 2 ? 4 : 2)); g.stroke();
  } else {
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - 3.5, y - 2, 3, 3.6, 0, 0, 6.3); g.ellipse(x + 3.5, y - 2, 3, 3.6, 0, 0, 6.3); g.fill();
    g.fillStyle = mode === 2 ? '#39f' : '#112'; g.beginPath(); g.arc(x - 3.5 + dx * 1.6, y - 2 + dy * 1.6, 1.6, 0, 6.3); g.arc(x + 3.5 + dx * 1.6, y - 2 + dy * 1.6, 1.6, 0, 6.3); g.fill();
  }
}

/* ---------------------------------------------------------------- art */
function art(g, t) {
  const gr = g.createLinearGradient(0, 0, 0, 600); gr.addColorStop(0, '#050a24'); gr.addColorStop(1, '#10063a');
  g.fillStyle = gr; g.fillRect(0, 0, 800, 600);
  g.strokeStyle = 'rgba(74,140,255,.35)'; g.lineWidth = 3;
  for (let i = 0; i < 6; i++) { g.beginPath(); g.roundRect ? g.roundRect(40 + i * 130, 140 + (i % 2) * 90, 90, 46, 14) : g.rect(40 + i * 130, 140 + (i % 2) * 90, 90, 46); g.stroke(); }
  g.fillStyle = '#ffe9a0'; for (let i = 0; i < 20; i++) { const x = (i * 44 + t * 40) % 880 - 40; g.beginPath(); g.arc(x, 246, 4, 0, 6.3); g.fill(); }
  const x0 = ((t * 90) % 1000) - 100;
  const sk = SKINS[0], m = Math.abs(Math.sin(t * 9)) * 0.7;
  g.save(); g.shadowColor = '#ffb020'; g.shadowBlur = 18; drawHero(g, x0 + 560, 246, 0, m, sk, 3.2); g.restore();
  for (let i = 0; i < 4; i++) drawGhost(g, x0 + 320 - i * 80, 246, GH[i].id, GH[i].col, 1, 0, t + i, 0, false);
  drawFruit(g, 0, x0 + 640, 246, 2);
}

/* --------------------------------------------------------------- game */
Arcade.register({
  id: 'pacman', name: 'MAZE CHOMPER', category: 'classic', color: '#ffd23a',
  tagline: 'Gobble the dots, dodge the gremlins',
  modes: [
    { id: 'classic', name: 'CLASSIC', desc: 'Four mazes, three lives, endless levels' },
    { id: 'mazerun', name: 'MAZE RUN', desc: 'A brand new random maze every level' },
    { id: 'timed', name: 'TIMED', desc: 'Beat the clock - gremlins cost time, not lives' },
  ],
  instructions: [
    'Guide the Chomper through the maze and eat every dot to clear the level. Four gremlins roam the corridors and each hunts differently.',
    'BLAZE (red) chases you head-on. PINCH (pink) ambushes the tiles ahead of you. SENTRY (cyan) patrols the corners but pounces when you get near. WISP (orange) wanders at random.',
    'Eat a glowing power pellet to turn the gremlins blue and gobble them for 200/400/800/1600. Eaten gremlins return home as eyes. Bonus fruit appears twice a level.',
    'Gremlins alternate between SCATTER (heading for corners) and CHASE phases, and get faster every level. Use the side tunnels to escape. Press C to change your colour skin (unlocked by progress). A free life at 10000.',
  ],
  controls: [['ARROWS / WASD', 'Steer (turns are buffered)'], ['C', 'Cycle unlocked skin'], ['P / ESC', 'Pause']],
  achievements: [
    { id: 'first', name: 'First Bite', desc: 'Eat a power pellet' },
    { id: 'ghost', name: 'Gremlin Gobbler', desc: 'Eat a gremlin' },
    { id: 'four', name: 'Quad Chomp', desc: 'Eat 4 gremlins on one pellet' },
    { id: 'clear', name: 'Spotless', desc: 'Clear a level' },
    { id: 'fruit', name: 'Fruit Salad', desc: 'Eat a bonus fruit' },
    { id: 'tunnel', name: 'Tunnel Rat', desc: 'Use the tunnels 10 times' },
    { id: 'flawless', name: 'Untouchable', desc: 'Clear a level without dying (level 2+)' },
    { id: 'score5k', name: 'High Roller', desc: 'Score 5000' },
    { id: 'lvl5', name: 'Maze Master', desc: 'Reach level 5' },
  ],
  music: {
    bpm: 150, root: 52, wave: 'square', bassWave: 'triangle', stepsPerBeat: 2, vol: 0.9,
    lead: [12, null, 7, null, 12, null, 7, null, 11, 12, 14, null, 15, null, 12, null, 10, null, 7, null, 10, null, 7, null, 9, 10, 12, null, 10, null, 7, null,
      12, null, 15, null, 19, null, 15, null, 17, null, 14, null, 12, null, null, null, 10, null, 14, null, 17, null, 14, null, 15, 14, 12, 10, 7, null, null, null],
    bass: [0, null, 7, null, 0, null, 7, null, -2, null, 5, null, -2, null, 5, null, -4, null, 3, null, -4, null, 3, null, -5, null, 2, null, -5, null, 7, null],
    perc: 'k.hhs.hhk.hhs.h.',
  },
  art,
  create(api, modeId) {
    const timed = modeId === 'timed', run = modeId === 'mazerun';
    const G = api.g || null;
    let level = 1, lives = api.diff === 0 ? 4 : 3, mz, ghosts = [], pac, state = 'ready', stT = 2.2;
    let modeIdx = 0, modeT = 0, scatter = true, frT = 0, eatCombo = 0, freeze = 0, freezeTxt = null;
    let fruit = null, fruitSpawned = 0, eaten = 0, tunnelUses = 0, diedThisLevel = false, clockT = 150, flashT = 0, tt = 0, extraLife = false;
    const bestLvl = api.save.get('bestLevel', 0);
    let skinIdx = Math.min(api.save.get('skin', 0), SKINS.length - 1);
    const unlocked = () => SKINS.filter(s => s.need <= Math.max(level, api.save.get('bestLevel', 0))).length;
    const dm = api.diffMul;
    const sched = [7, 20, 7, 20, 5, 20, 5, 1e9];

    const gSpeed = () => (6.4 + 0.35 * Math.min(level - 1, 9)) * (0.8 + 0.2 * dm);
    const pSpeed = () => 7.5 + 0.06 * Math.min(level, 10);
    const frightDur = () => Math.max(1.8, 7 - 0.7 * (level - 1)) / (dm > 1 ? 1.25 : 1);

    function openFor(e, x, y, ghostPass) {
      if (x < 0) x = COLS - 1; else if (x >= COLS) x = 0;
      if (y < 0 || y >= ROWS) return false;
      const v = mz.grid[y][x];
      if (v === 0) return true;
      if (v === 1) return false;
      return ghostPass;
    }

    function newLevel() {
      mz = buildMaze(run ? Math.floor(Math.random() * 99) + level : level - 1, run);
      eaten = 0; fruit = null; fruitSpawned = 0; diedThisLevel = false;
      api.hud.level = level;
      resetActors();
    }
    function resetActors() {
      pac = { tx: 15, ty: 19, prog: 0, dx: 0, dy: 0, want: [-1, 0], mouth: 0, ang: Math.PI, dead: 0 };
      ghosts = GH.map((d, i) => ({
        id: d.id, col: d.col, i, state: i === 0 ? 'normal' : 'house', tx: i === 0 ? 15 : 0, ty: i === 0 ? 11 : 0, prog: 0, dx: i === 0 ? -1 : 0, dy: 0,
        hx: [15, 15, 13, 17][i], hy: 13, release: [0, 2.0, 5.5, 9][i] / (1 + 0.12 * (level - 1)), fright: false, wp: i, ph: i,
      }));
      modeIdx = 0; modeT = 0; scatter = true; frT = 0; eatCombo = 0;
      state = 'ready'; stT = 2.2;
    }
    function reverse(e) { if (e.state !== 'normal') return; if (e.prog > 0) { e.tx += e.dx; e.ty += e.dy; e.prog = 1 - e.prog; } e.dx = -e.dx; e.dy = -e.dy; }

    function advance(e, dist, decide, arrive) {
      let guard = 0;
      while (dist > 1e-6 && guard++ < 8) {
        if (e.prog <= 1e-9) {
          e.prog = 0; decide(e);
          if (!(e.dx || e.dy)) return;
          if (!openFor(e, e.tx + e.dx, e.ty + e.dy, e.state === 'eyes')) { e.dx = e.dy = 0; return; }
        }
        const m = Math.min(1 - e.prog, dist); e.prog += m; dist -= m;
        if (e.prog >= 1 - 1e-9) {
          e.tx += e.dx; e.ty += e.dy; if (e.tx < 0) e.tx = COLS - 1; else if (e.tx >= COLS) e.tx = 0;
          e.prog = 0; arrive(e);
        }
      }
    }
    const posOf = e => ({ x: e.tx + e.dx * e.prog, y: e.ty + e.dy * e.prog });

    function pacDecide(p) {
      const [wx, wy] = p.want;
      if ((wx || wy) && openFor(p, p.tx + wx, p.ty + wy, false)) { p.dx = wx; p.dy = wy; }
      else if (!(p.dx || p.dy) || !openFor(p, p.tx + p.dx, p.ty + p.dy, false)) { p.dx = p.dy = 0; }
    }
    function pacArrive(p) {
      if (p.ty < 0 || p.ty >= ROWS) return;
      if ((p.tx === 0 || p.tx === COLS - 1) && mz.grid[p.ty][p.tx] === 0 && (p.dx)) { tunnelUses++; if (tunnelUses >= 10) api.unlock('tunnel'); }
      const d = mz.dots[p.ty][p.tx];
      if (d) {
        mz.dots[p.ty][p.tx] = 0; eaten++;
        const cx = OX + p.tx * TS + 10, cy = OY + p.ty * TS + 10;
        if (d === 1) { api.addScore(10); if (eaten % 2) api.sfx('blip'); else api.tone(520, 0.05, 'square', 0.06); }
        else {
          api.addScore(50); api.sfx('powerup'); api.fx.ring(cx, cy, '#fff', 40, 0.5); api.unlock('first');
          frT = frightDur(); eatCombo = 0; if (timed) clockT += 3;
          for (const gh of ghosts) if (gh.state === 'normal') { gh.fright = true; reverse(gh); }
        }
        if (fruitSpawned === 1 && eaten >= Math.floor(mz.total * 0.7)) spawnFruit();
        else if (fruitSpawned === 0 && eaten >= Math.floor(mz.total * 0.3)) spawnFruit();
        if (eaten >= mz.total) { state = 'clear'; stT = 2.4; api.sfx('win'); api.fx.flash('#fff', 0.3); }
      }
      if (fruit && fruit.t > 0 && p.tx === fruit.x && p.ty === fruit.y) {
        const pts = 100 * (1 + (level - 1) % 6) * (fruit.type >= 3 ? 2 : 1);
        api.addScore(pts); api.sfx('bonus'); api.unlock('fruit'); api.fx.text(OX + fruit.x * TS + 10, OY + fruit.y * TS, '+' + pts, '#ffe14a', 16);
        api.fx.burst(OX + fruit.x * TS + 10, OY + fruit.y * TS + 10, '#ffe14a', 16, 120, 0.6, 3); fruit = null; if (timed) clockT += 6;
      }
    }
    function spawnFruit() { fruitSpawned++; fruit = { x: 15, y: 17, t: 9.5, type: level - 1 }; }

    function ghostTarget(e) {
      const p = pac, ptx = p.tx, pty = p.ty;
      if (scatter && !run || (scatter && run)) {
        const corners = [[29, 1], [1, 1], [29, 25], [1, 25]]; return corners[e.i];
      }
      if (e.id === 'blaze') return [ptx, pty];
      if (e.id === 'pinch') { const d = (p.dx || p.dy) ? [p.dx, p.dy] : [-1, 0]; return [ptx + d[0] * 4, pty + d[1] * 4]; }
      if (e.id === 'sentry') {
        const d2 = (e.tx - ptx) ** 2 + (e.ty - pty) ** 2;
        if (d2 < 64) return [ptx, pty];
        const wps = [[1, 25], [29, 25], [29, 1], [1, 1]]; const w = wps[e.wp % 4];
        if ((e.tx - w[0]) ** 2 + (e.ty - w[1]) ** 2 < 9) e.wp++;
        return w;
      }
      return [ptx, pty];
    }
    function ghostDecide(e) {
      const cand = [];
      const eyes = e.state === 'eyes';
      for (let k = 0; k < 4; k++) {
        const [dx, dy] = DIRS[k];
        if (dx === -e.dx && dy === -e.dy && (e.dx || e.dy)) continue;
        if (openFor(e, e.tx + dx, e.ty + dy, eyes)) cand.push([dx, dy]);
      }
      if (!cand.length) { e.dx = -e.dx; e.dy = -e.dy; if (!(e.dx || e.dy)) { e.dx = 1; } return; }
      let pick;
      if (eyes) {
        let best = 1e9;
        for (const c of cand) { let nx = e.tx + c[0]; if (nx < 0) nx = COLS - 1; else if (nx >= COLS) nx = 0; const d = mz.dist[e.ty + c[1]][nx]; if (d < best) { best = d; pick = c; } }
      } else if (e.fright || (e.id === 'wisp' && !scatter && Math.random() < 0.7)) {
        pick = cand[Math.floor(Math.random() * cand.length)];
      } else {
        const tg = ghostTarget(e); let best = 1e9;
        for (const c of cand) { const d = (e.tx + c[0] - tg[0]) ** 2 + (e.ty + c[1] - tg[1]) ** 2; if (d < best) { best = d; pick = c; } }
      }
      e.dx = pick[0]; e.dy = pick[1];
    }
    function ghostArrive(e) {
      if (e.state === 'eyes' && e.tx === HX && e.ty === HY) { e.state = 'leave'; e.hx = HX; e.hy = HY; e.fright = false; e.dx = e.dy = 0; e.prog = 0; api.sfx('step'); }
    }

    function killPac() {
      state = 'dying'; stT = 1.7; diedThisLevel = true; api.sfx('death'); api.fx.shake(6); api.hud.extra = api.hud.extra;
      const p = posOf(pac); api.fx.burst(OX + p.x * TS + 10, OY + p.y * TS + 10, '#ffd23a', 30, 180, 0.9, 4);
    }

    function update(dt) {
      tt += dt;
      api.hud.level = level;
      if (api.pressed('KeyC')) { const n = unlocked(); skinIdx = (skinIdx + 1) % Math.max(1, n); api.save.set('skin', skinIdx); api.sfx('select'); api.fx.text(400, 30, SKINS[skinIdx].name + ' SKIN', '#fff', 16); }
      if (flashT > 0) flashT -= dt;
      if (state === 'ready') { stT -= dt; if (stT <= 0) { state = 'play'; } return; }
      if (state === 'dying') {
        stT -= dt; pac.dead = 1.7 - stT;
        if (stT <= 0) {
          if (timed) { clockT = Math.max(1, clockT - 10); resetActors(); return; }
          lives--; api.hud.lives = lives;
          if (lives <= 0) { api.gameOver(false); stT = 99; return; }
          resetActors();
        }
        return;
      }
      if (state === 'clear') {
        stT -= dt; flashT = 1;
        if (stT <= 0) {
          api.unlock('clear'); if (!diedThisLevel && level >= 2) api.unlock('flawless');
          level++; api.save.set('bestLevel', Math.max(api.save.get('bestLevel', 0), level)); if (level >= 5) api.unlock('lvl5');
          if (timed) clockT += 25;
          newLevel(); api.setMusicSpeed(Math.min(1.5, 1 + 0.04 * level));
        }
        return;
      }
      if (freeze > 0) { freeze -= dt; return; }
      if (api.score >= 5000) api.unlock('score5k');
      if (!extraLife && api.score >= 10000 && !timed) { extraLife = true; lives++; api.hud.lives = lives; api.sfx('powerup'); api.fx.text(400, 280, '1UP!', '#7f7', 22); }
      if (timed) {
        clockT -= dt; api.hud.extra = 'TIME ' + Math.max(0, Math.ceil(clockT));
        if (clockT <= 0) { api.gameOver(true); state = 'done'; return; }
      }
      // phases
      if (frT > 0) { frT -= dt; if (frT <= 0) { frT = 0; for (const g of ghosts) g.fright = false; } }
      else {
        modeT += dt;
        const lim = sched[modeIdx] * Math.max(0.4, 1 - 0.08 * (level - 1)) * (scatter ? 1 : 1);
        if (modeT >= lim && modeIdx < sched.length - 1) { modeT = 0; modeIdx++; scatter = !scatter; for (const g of ghosts) reverse(g); }
      }
      // pac input
      const p = pac;
      let w = null;
      if (api.leftPressed()) w = [-1, 0]; else if (api.rightPressed()) w = [1, 0]; else if (api.upPressed()) w = [0, -1]; else if (api.downPressed()) w = [0, 1];
      else {
        const cur = p.want, held = (cur[0] === -1 && api.left()) || (cur[0] === 1 && api.right()) || (cur[1] === -1 && api.up()) || (cur[1] === 1 && api.down());
        if (!held) { if (api.left()) w = [-1, 0]; else if (api.right()) w = [1, 0]; else if (api.up()) w = [0, -1]; else if (api.down()) w = [0, 1]; }
      }
      if (w) p.want = w;
      if (p.prog > 0 && (p.dx || p.dy) && p.want[0] === -p.dx && p.want[1] === -p.dy) { p.tx += p.dx; p.ty += p.dy; p.prog = 1 - p.prog; p.dx = -p.dx; p.dy = -p.dy; }
      else if (p.prog > 0 && (p.dx || p.dy)) { /* keep */ }
      const moving = p.dx || p.dy;
      advance(p, pSpeed() * dt, pacDecide, pacArrive);
      if (state !== 'play') return;
      if (p.dx || p.dy) { p.ang = Math.atan2(p.dy, p.dx); p.mouth = 0.05 + Math.abs(Math.sin(tt * 16)) * 0.65; } else if (moving) p.mouth = 0.3;
      // fruit timer
      if (fruit) { fruit.t -= dt; if (fruit.t <= 0) fruit = null; }
      // ghosts
      const gs = gSpeed();
      for (const e of ghosts) {
        if (e.state === 'house') {
          e.ph += dt * 6; e.release -= dt;
          if (e.release <= 0 && (!e.fright)) { e.state = 'leave'; }
        } else if (e.state === 'leave') {
          const sp = 3.2 * dt;
          if (Math.abs(e.hx - HX) > 0.02) e.hx += Math.sign(HX - e.hx) * Math.min(sp, Math.abs(HX - e.hx));
          else { e.hx = HX; e.hy -= sp; if (e.hy <= 11) { e.state = 'normal'; e.tx = HX; e.ty = 11; e.prog = 0; e.dx = Math.random() < 0.5 ? -1 : 1; e.dy = 0; if (!openFor(e, e.tx + e.dx, e.ty, false)) e.dx = -e.dx; e.fright = frT > 0; } }
        } else {
          let sp = gs;
          if (e.state === 'eyes') sp = 15; else if (e.fright) sp = gs * 0.55;
          else if (mz.grid[e.ty][e.tx] === 0 && (e.tx < 4 || e.tx > COLS - 5) && mz.tuns.indexOf(e.ty) >= 0) sp = gs * 0.6;
          else if (e.id === 'blaze' && !scatter) sp = gs * (1 + Math.min(0.08, (1 - (mz.total - eaten) / mz.total) * 0.1));
          advance(e, sp * dt, ghostDecide, ghostArrive);
        }
      }
      // collisions
      const pp = posOf(p);
      for (const e of ghosts) {
        if (e.state === 'house' || e.state === 'eyes') continue;
        const gp = e.state === 'leave' ? { x: e.hx, y: e.hy } : posOf(e);
        if ((gp.x - pp.x) ** 2 + (gp.y - pp.y) ** 2 < 0.5) {
          if (e.fright) {
            eatCombo++; const pts = 100 * (1 << eatCombo); api.addScore(pts); e.state = 'eyes'; e.fright = false;
            api.sfx('coin'); api.unlock('ghost'); if (eatCombo >= 4) api.unlock('four'); if (timed) clockT += 4;
            const cx = OX + gp.x * TS + 10, cy = OY + gp.y * TS + 10;
            api.fx.text(cx, cy, '+' + pts, '#7ff', 16); api.fx.burst(cx, cy, e.col, 20, 160, 0.6, 3); api.fx.ring(cx, cy, '#7ff', 30, 0.4);
            freeze = 0.45; if (e.state === 'eyes' && e.tx === HX && e.ty === HY) { /* noop */ }
          } else if (e.state !== 'leave' || true) { killPac(); return; }
        }
      }
      api.hud.lives = timed ? null : lives;
    }

    function draw(g) {
      g.fillStyle = mz ? mz.th.bg : '#000'; g.fillRect(0, 0, 800, 570);
      // side decor
      g.fillStyle = mz.th.edge; g.globalAlpha = 0.07;
      for (let i = 0; i < 6; i++) { g.fillRect(8, 40 + i * 90 + Math.sin(tt + i) * 6, 70, 36); g.fillRect(722, 60 + i * 90 + Math.cos(tt + i) * 6, 70, 36); }
      g.globalAlpha = 1;
      g.save(); g.translate(OX, OY);
      if (flashT > 0 && ((tt * 8) | 0) % 2) { g.filter = 'brightness(2.2)'; g.drawImage(mz.cv, 0, 0); g.filter = 'none'; } else g.drawImage(mz.cv, 0, 0);
      // dots
      if (state !== 'clear') {
        g.fillStyle = '#ffe9b0'; g.beginPath();
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (mz.dots[r][c] === 1) g.rect(c * TS + 8, r * TS + 8, 4, 4);
        g.fill();
        const pr = 5 + Math.sin(tt * 8) * 1.5;
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (mz.dots[r][c] === 2) {
          g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.arc(c * TS + 10, r * TS + 10, pr + 3, 0, 6.3); g.fill();
          g.fillStyle = '#fff'; g.beginPath(); g.arc(c * TS + 10, r * TS + 10, pr, 0, 6.3); g.fill();
        }
      }
      if (fruit) { drawFruit(g, fruit.type, fruit.x * TS + 10, fruit.y * TS + 10 + Math.sin(tt * 5) * 1.5, 1); }
      const sk = SKINS[skinIdx];
      // ghosts
      for (const e of ghosts) {
        let x, y, dx = e.dx, dy = e.dy;
        if (e.state === 'house') { x = e.hx; y = e.hy + Math.sin(e.ph) * 0.18; }
        else if (e.state === 'leave') { x = e.hx; y = e.hy; dy = -1; dx = 0; }
        else { const p = posOf(e); x = p.x; y = p.y; }
        const mode = e.state === 'eyes' ? 2 : (e.fright ? 1 : 0);
        const flash = e.fright && frT < 2 && ((tt * 6) | 0) % 2 === 0;
        if (state === 'dying' && pac.dead > 0.3) continue;
        drawGhost(g, x * TS + 10, y * TS + 10, e.id, e.col, dx, dy, tt + e.i, mode, flash);
      }
      // pac
      const pp = posOf(pac);
      if (state === 'dying') {
        const k = Math.min(1, pac.dead / 1.4);
        if (k < 1) { g.save(); g.translate(pp.x * TS + 10, pp.y * TS + 10); const gr = g.createRadialGradient(-3, -4, 1, 0, 0, 11); gr.addColorStop(0, sk.a); gr.addColorStop(1, sk.b); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 9.5 * (1 - k * k * 0.5), -Math.PI / 2 + k * Math.PI, -Math.PI / 2 - k * Math.PI + 6.2832); g.closePath(); g.fill(); g.restore(); }
      } else drawHero(g, pp.x * TS + 10, pp.y * TS + 10, pac.ang, pac.mouth, sk, 1);
      g.restore();
      // text overlays
      if (state === 'ready') { api.text('READY!', 400, OY + 15 * TS + 10 + 0, 20, '#ffe14a', 'center', true); }
      if (freeze > 0) { /* quick pause */ }
      // bottom-left fruit history
      for (let i = 0; i < Math.min(level, 6); i++) drawFruit(g, i, 760 - i * 22, 555, 0.8);
      api.text('LVL ' + level + (run ? ' RUN' : ''), 12, 556, 12, mz.th.edge, 'left');
      if (!run) api.text('MAZE ' + ((level - 1) % LAYOUTS.length + 1), 100, 556, 12, '#8899cc', 'left');
      if (frT > 0) { g.fillStyle = '#2a40ff'; g.fillRect(OX, OY + ROWS * TS + 1, (COLS * TS) * Math.min(1, frT / frightDur()), 3); }
    }

    api.hud.lives = timed ? null : lives; api.hud.level = 1; api.hud.extra = timed ? 'TIME 150' : '';
    newLevel();
    return { update, draw };
  },
});
})();
