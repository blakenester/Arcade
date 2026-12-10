/* SNAKE - neon snake with modes, food types, AI battle and unlockable skins. */
(function () {
'use strict';
const GW = 40, GH = 28, CS = 20, OY = 5, TAU = Math.PI * 2;
const DIRS = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }];
const hsl = (h, s, l) => 'hsl(' + (h % 360 | 0) + ',' + s + '%,' + l + '%)';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

const SKINS = [
  { id: 'neon', name: 'NEON', req: null, desc: 'Always available', col: (u, t) => hsl(150 - u * 40, 100, 58 - u * 12), head: '#9fb' },
  { id: 'fire', name: 'INFERNO', req: 'len20', desc: 'Reach length 20', col: (u, t) => hsl(55 - u * 55, 100, 55 - u * 8), head: '#ffd070' },
  { id: 'gold', name: 'MIDAS', req: 'golden', desc: 'Eat a golden apple', col: (u, t) => hsl(46, 100, 62 - u * 22), head: '#fff2a0' },
  { id: 'ghost', name: 'GHOST', req: 'battle', desc: 'Defeat the AI in BATTLE', col: (u, t) => hsl(200, 30, 92 - u * 40), head: '#ffffff', alpha: 0.75 },
  { id: 'void', name: 'VOID', req: 'portal', desc: 'Use portals 10 times', col: (u, t) => hsl(285 + u * 40, 90, 55 - u * 14), head: '#e8a0ff' },
  { id: 'rainbow', name: 'PRISM', req: 'score1000', desc: 'Score 1000 in one run', col: (u, t) => hsl(t * 120 + u * 300, 100, 60), head: '#ffffff' },
];

function art(g, t) {
  g.fillStyle = '#04081a'; g.fillRect(0, 0, 800, 600);
  g.strokeStyle = 'rgba(0,255,150,0.12)'; g.lineWidth = 1;
  for (let x = 0; x <= 800; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 600); g.stroke(); }
  for (let y = 0; y <= 600; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(800, y); g.stroke(); }
  // big snake path
  const pts = []; for (let i = 0; i < 46; i++) { const u = i / 45, a = u * 9 - t * 1.2; pts.push([60 + u * 680, 220 + Math.sin(a) * 70 + Math.sin(a * 0.5 + 1) * 25]); }
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 45; i++) { const u = i / 45; g.strokeStyle = 'rgba(0,255,140,0.18)'; g.lineWidth = 44 * (0.4 + 0.6 * u); g.beginPath(); g.moveTo(pts[i][0], pts[i][1]); g.lineTo(pts[i + 1][0], pts[i + 1][1]); g.stroke(); }
  g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 45; i++) { const u = i / 45; g.strokeStyle = hsl(160 - (1 - u) * 60, 100, 40 + u * 20); g.lineWidth = 30 * (0.4 + 0.6 * u); g.beginPath(); g.moveTo(pts[i][0], pts[i][1]); g.lineTo(pts[i + 1][0], pts[i + 1][1]); g.stroke(); }
  const hd = pts[45], pr = pts[44], ang = Math.atan2(hd[1] - pr[1], hd[0] - pr[0]);
  g.save(); g.translate(hd[0], hd[1]); g.rotate(ang);
  g.fillStyle = '#9fb'; g.beginPath(); g.arc(0, 0, 22, 0, TAU); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(6, -9, 6, 0, TAU); g.arc(6, 9, 6, 0, TAU); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(8, -9, 3, 0, TAU); g.arc(8, 9, 3, 0, TAU); g.fill();
  g.strokeStyle = '#f33'; g.lineWidth = 3; g.beginPath(); g.moveTo(22, 0); g.lineTo(38, 0); g.lineTo(46, -6); g.moveTo(38, 0); g.lineTo(46, 6); g.stroke(); g.restore();
  // apple
  const ax = 740, ay = 130 + Math.sin(t * 3) * 6; g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,60,60,0.25)'; g.beginPath(); g.arc(ax, ay, 40, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#f33'; g.beginPath(); g.arc(ax, ay, 18, 0, TAU); g.fill(); g.fillStyle = '#fff8'; g.beginPath(); g.arc(ax - 6, ay - 6, 5, 0, TAU); g.fill();
  g.fillStyle = '#fd4'; g.beginPath(); g.arc(80, 330 + Math.sin(t * 2) * 5, 14, 0, TAU); g.fill();
}

const MODE_COL = { classic: '#0f8', obstacles: '#fa0', portal: '#b5f', battle: '#f55', time: '#4cf' };

Arcade.register({
  id: 'snake', name: 'NEON SNAKE', category: 'other', color: '#0f8',
  tagline: 'Eat, grow, glow. Smooth neon snake.',
  modes: [
    { id: 'classic', name: 'CLASSIC', desc: 'Walls are deadly. Speed rises as you grow.' },
    { id: 'obstacles', name: 'OBSTACLES', desc: 'New maze layout every few apples.' },
    { id: 'portal', name: 'PORTAL', desc: 'Edges wrap, portals teleport you.' },
    { id: 'battle', name: 'BATTLE', desc: 'Outlive the AI snake. Make it crash for bonus points.' },
    { id: 'time', name: 'TIME ATTACK', desc: '90 seconds. Apples add time. Chain for combos.' },
  ],
  instructions: [
    'Steer the snake with the arrow keys or WASD. Eat apples to grow; hitting a wall, an obstacle or any snake body ends the run.',
    'Special food: BLUE STAR bonus (+50, expires), YELLOW BOLT speeds you up with double points, PURPLE shrinks you by 3, GOLDEN apple (+150, grows 3, rare).',
    'Eat quickly to build a combo multiplier (up to x4). In BATTLE the AI snake respawns each time it crashes (+500) and gets smarter. In TIME ATTACK apples add seconds.',
    'Before each run choose a skin with LEFT/RIGHT. Skins unlock via achievements.',
  ],
  controls: [['ARROWS / WASD', 'Steer'], ['LEFT / RIGHT', 'Pick skin (pre-game)'], ['ENTER / SPACE', 'Start run'], ['P / ESC', 'Pause']],
  achievements: [
    { id: 'first', name: 'First Bite', desc: 'Eat an apple' },
    { id: 'len20', name: 'Long Boi', desc: 'Reach length 20 (unlocks INFERNO skin)' },
    { id: 'len40', name: 'Anaconda', desc: 'Reach length 40' },
    { id: 'golden', name: 'Golden Touch', desc: 'Eat a golden apple (unlocks MIDAS skin)' },
    { id: 'speed', name: 'Need For Speed', desc: 'Eat a speed bolt' },
    { id: 'combo', name: 'Combo King', desc: 'Reach a x4 combo' },
    { id: 'portal', name: 'Portal Hopper', desc: 'Use portals 10 times (unlocks VOID skin)' },
    { id: 'battle', name: 'Snake Slayer', desc: 'Make the AI crash in BATTLE (unlocks GHOST skin)' },
    { id: 'obs3', name: 'Maze Runner', desc: 'Reach level 3 in OBSTACLES' },
    { id: 'score1000', name: 'Thousandaire', desc: 'Score 1000 in one run (unlocks PRISM skin)' },
    { id: 'time', name: 'Beat The Clock', desc: 'Score 600 in TIME ATTACK' },
  ],
  music: { bpm: 126, root: 52, wave: 'square', bassWave: 'triangle', stepsPerBeat: 2, vol: 0.85,
    lead: [0, null, 4, null, 7, 4, null, 7, 9, null, 7, null, 4, null, 2, null, 0, null, 4, null, 7, null, 12, null, 11, null, 9, null, 7, null, null, null,
           5, null, 9, null, 12, 9, null, 12, 14, null, 12, null, 9, null, 7, null, 4, null, 7, null, 11, null, 7, null, 9, 7, 4, null, 2, null, 0, null],
    bass: [0, null, 0, 12, null, 0, 7, null, 5, null, 5, 17, null, 5, 12, null, 7, null, 7, 19, null, 7, 14, null, 4, null, 4, 16, null, 4, 11, null],
    perc: 'k.h.s.h.k.hks.h.' },
  art,
  create(api, modeId) {
    const mode = modeId, accent = MODE_COL[mode] || '#0f8';
    const wrap = mode === 'portal';
    let phase = 'select', time = 0, selSkin = Math.max(0, SKINS.findIndex(s => s.id === api.save.get('skin', 'neon')));
    let shakeLock = 0;
    const solid = new Uint8Array(GW * GH);
    let portals = [];
    let foods = [], specialT = 6, foodsEaten = 0, levelFoods = 0, level = 1, combo = 0, comboT = 0, portalUses = 0, timeLeft = 90, kills = 0;
    let acc = 0, boostT = 0, banner = '', bannerT = 0, aiRespawn = 0;
    let stat = null;
    const base = (api.diff === 0 ? 0.15 : api.diff === 2 ? 0.105 : 0.125);
    const isUnlocked = s => !s.req || api.hasAch(s.req);

    const player = { body: [], dir: DIRS[0], q: [], grow: 3, popped: null, alive: true, tele: false };
    const ai = { body: [], dir: DIRS[2], q: [], grow: 3, popped: null, alive: false, tele: false, level: 0 };

    function idx(x, y) { return y * GW + x; }
    function cellOcc(x, y) {
      if (solid[idx(x, y)]) return true;
      for (const s of [player, ai]) { if (!s.alive) continue; for (let i = 0; i < s.body.length; i++) if (s.body[i].x === x && s.body[i].y === y) return true; }
      for (const f of foods) if (f.x === x && f.y === y) return true;
      for (const p of portals) if (p.x === x && p.y === y) return true;
      return false;
    }
    function freeCell() { for (let i = 0; i < 400; i++) { const x = (Math.random() * GW) | 0, y = (Math.random() * GH) | 0; if (!cellOcc(x, y)) return { x, y }; } return null; }
    function addFood(type) {
      const c = freeCell(); if (!c) return; foods.push({ x: c.x, y: c.y, type, life: type === 'normal' ? 1e9 : type === 'golden' ? 6 : 8, max: type === 'golden' ? 6 : 8, t: Math.random() * 9 });
    }

    /* ---- levels / static layer */
    function rect(out, x, y, w, h) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) out.push([x + i, y + j]); }
    function layout(lv) {
      const o = [], k = (lv - 1) % 6;
      if (k === 0) { rect(o, 10, 6, 2, 6); rect(o, 28, 6, 2, 6); rect(o, 10, 18, 2, 6); rect(o, 28, 18, 2, 6); rect(o, 19, 11, 2, 6); }
      else if (k === 1) { rect(o, 12, 8, 16, 1); rect(o, 12, 19, 16, 1); rect(o, 4, 4, 1, 8); rect(o, 35, 16, 1, 8); rect(o, 19, 12, 2, 4); }
      else if (k === 2) { rect(o, 5, 4, 8, 1); rect(o, 5, 4, 1, 6); rect(o, 27, 4, 8, 1); rect(o, 34, 4, 1, 6); rect(o, 5, 23, 8, 1); rect(o, 5, 18, 1, 6); rect(o, 27, 23, 8, 1); rect(o, 34, 18, 1, 6); rect(o, 18, 12, 4, 4); }
      else if (k === 3) { rect(o, 8, 0, 1, 18); rect(o, 16, 10, 1, 18); rect(o, 24, 0, 1, 18); rect(o, 32, 10, 1, 18); }
      else if (k === 4) { for (let i = 0; i < 7; i++) { rect(o, 6 + i * 4, 4 + i * 3, 2, 2); rect(o, 32 - i * 4, 4 + i * 3, 2, 2); } }
      else { rect(o, 6, 5, 28, 1); rect(o, 6, 22, 28, 1); rect(o, 6, 5, 1, 7); rect(o, 6, 16, 1, 7); rect(o, 33, 5, 1, 7); rect(o, 33, 16, 1, 7); rect(o, 18, 13, 4, 2); }
      if (lv > 6) { let s = lv * 7919; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 6 + lv; i++) rect(o, 3 + (r() * 33 | 0), 2 + (r() * 24 | 0), 2, 2); }
      return o;
    }
    function applyLayout(lv) {
      solid.fill(0);
      for (const [x, y] of layout(lv)) { if (x < 0 || y < 0 || x >= GW || y >= GH) continue; if (lv === 1 && x <= 12 && Math.abs(y - 14) <= 2) continue; solid[idx(x, y)] = 1; }
      for (const b of player.body) solid[idx(b.x, b.y)] = 0;
      const h = player.body[0]; if (h) { for (let i = 1; i <= 3; i++) { const nx = h.x + player.dir.x * i, ny = h.y + player.dir.y * i; if (nx >= 0 && ny >= 0 && nx < GW && ny < GH) solid[idx(nx, ny)] = 0; } }
      foods = foods.filter(f => !solid[idx(f.x, f.y)]);
      if (!foods.some(f => f.type === 'normal')) addFood('normal');
      buildStatic();
    }
    function buildStatic() {
      if (!stat) { stat = document.createElement('canvas'); stat.width = 800; stat.height = 570; }
      const c = stat.getContext('2d');
      const bg = c.createLinearGradient(0, 0, 0, 570); bg.addColorStop(0, '#050a1c'); bg.addColorStop(1, '#0a0620'); c.fillStyle = bg; c.fillRect(0, 0, 800, 570);
      c.strokeStyle = 'rgba(80,140,255,0.09)'; c.lineWidth = 1; c.beginPath();
      for (let x = 0; x <= GW; x++) { c.moveTo(x * CS + 0.5, OY); c.lineTo(x * CS + 0.5, OY + GH * CS); }
      for (let y = 0; y <= GH; y++) { c.moveTo(0, OY + y * CS + 0.5); c.lineTo(GW * CS, OY + y * CS + 0.5); }
      c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.025)'; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if ((x + y) % 2) c.fillRect(x * CS, OY + y * CS, CS, CS);
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (solid[idx(x, y)]) {
        const px = x * CS, py = OY + y * CS;
        c.fillStyle = 'rgba(255,170,0,0.18)'; c.fillRect(px - 2, py - 2, CS + 4, CS + 4);
        c.fillStyle = '#2a1a05'; c.fillRect(px + 1, py + 1, CS - 2, CS - 2);
        c.strokeStyle = '#fb2'; c.lineWidth = 1.5; c.strokeRect(px + 1.5, py + 1.5, CS - 3, CS - 3);
        c.fillStyle = 'rgba(255,200,80,0.5)'; c.fillRect(px + 6, py + 6, 8, 8);
      }
      c.lineWidth = 3; c.strokeStyle = accent; c.shadowColor = accent; c.shadowBlur = 12;
      if (wrap) c.setLineDash([10, 8]); c.strokeRect(1.5, OY + 1.5, GW * CS - 3, GH * CS - 3); c.setLineDash([]); c.shadowBlur = 0;
    }

    /* ---- init */
    function resetPlayer() {
      player.body = []; for (let i = 0; i < 3; i++) player.body.push({ x: 6 - i, y: 14 }); player.dir = DIRS[0]; player.q = []; player.grow = 2; player.popped = null; player.alive = true;
    }
    function spawnAI() {
      ai.body = []; const y = 14; for (let i = 0; i < 4; i++) ai.body.push({ x: 33 + i, y }); ai.dir = DIRS[2]; ai.q = []; ai.grow = 2; ai.popped = null; ai.alive = true;
      for (const b of ai.body) solid[idx(b.x, b.y)] = 0;
    }
    resetPlayer();
    if (mode === 'obstacles') applyLayout(1);
    else { buildStatic(); }
    if (mode === 'portal') {
      for (let p = 0; p < 2; p++) { const a = freeCell(), cellA = a; portals.push({ x: a.x, y: a.y, pair: p, id: p * 2 }); const b = freeCell(); portals.push({ x: b.x, y: b.y, pair: p, id: p * 2 + 1 }); }
      for (const p of portals) { if (Math.abs(p.y - 14) < 2 && p.x < 14) { p.y = (p.y + 6) % GH; } }
    }
    if (mode === 'battle') spawnAI();
    addFood('normal');
    if (mode === 'time') api.hud.extra = 'TIME 90';

    /* ---- logic */
    function interval() { const lv = Math.floor(foodsEaten / 5); return Math.max(0.062, base - lv * 0.0075) * (boostT > 0 ? 0.62 : 1) * (mode === 'time' ? 0.9 : 1); }
    function queueDir(s, d) {
      const last = s.q.length ? s.q[s.q.length - 1] : s.dir;
      if (d.x === -last.x && d.y === -last.y) return; if (d === last) return; if (s.q.length < 2) s.q.push(d);
    }
    function stepSnake(s) {
      const d = s.q.length ? s.q.shift() : s.dir; s.dir = d; const h = s.body[0]; let nx = h.x + d.x, ny = h.y + d.y; s.tele = false;
      if (wrap) { nx = (nx + GW) % GW; ny = (ny + GH) % GH; if (nx !== h.x + d.x || ny !== h.y + d.y) s.tele = true; }
      for (const p of portals) if (p.x === nx && p.y === ny) {
        const o = portals.find(q => q.pair === p.pair && q !== p); nx = o.x; ny = o.y; s.tele = true;
        if (s === player) { portalUses++; api.sfx('warp'); api.fx.ring(p.x * CS + 10, OY + p.y * CS + 10, '#c6f', 40, 0.4); api.fx.ring(nx * CS + 10, OY + ny * CS + 10, '#c6f', 40, 0.4); api.fx.burst(nx * CS + 10, OY + ny * CS + 10, '#c6f', 14, 120, 0.5, 3); if (portalUses >= 10) api.unlock('portal'); }
        break;
      }
      s.body.unshift({ x: nx, y: ny });
      if (s.grow > 0) { s.grow--; s.popped = null; } else s.popped = s.body.pop();
    }
    function hitsBody(s, h, skipHead) { for (let i = skipHead ? 1 : 0; i < s.body.length; i++) if (s.body[i].x === h.x && s.body[i].y === h.y) return true; return false; }
    function crashed(s, other) {
      const h = s.body[0];
      if (h.x < 0 || h.y < 0 || h.x >= GW || h.y >= GH) return true;
      if (solid[idx(h.x, h.y)]) return true;
      if (hitsBody(s, h, true)) return true;
      if (other.alive && hitsBody(other, h, false)) return true;
      return false;
    }
    function cx(c) { return c.x * CS + CS / 2; } function cy(c) { return OY + c.y * CS + CS / 2; }
    function popFx(s, col, n) { for (let i = 0; i < s.body.length; i += 2) api.fx.burst(cx(s.body[i]), cy(s.body[i]), col, n || 4, 160, 0.9, 4); }

    function eat(s, f) {
      const isP = s === player; const x = cx(f), y = OY + f.y * CS + 10;
      foods.splice(foods.indexOf(f), 1);
      let pts = 10, g = 1, col = '#f44';
      if (f.type === 'bonus') { pts = 50; col = '#4cf'; api.sfx('bonus'); }
      else if (f.type === 'speed') { pts = 25; col = '#fd2'; if (isP) { boostT = 5; api.unlock('speed'); } api.sfx('whoosh'); }
      else if (f.type === 'shrink') { pts = 30; col = '#c6f'; api.sfx('drop'); const n = Math.min(3, s.body.length - 3); for (let i = 0; i < n; i++) { const t = s.body.pop(); api.fx.burst(cx(t), cy(t), '#c6f', 8, 120, 0.6, 3); } g = 0; }
      else if (f.type === 'golden') { pts = 150; g = 3; col = '#fd2'; api.sfx('powerup'); if (isP) api.unlock('golden'); api.fx.flash('#fd2', 0.25); }
      else api.sfx('pickup');
      s.grow += g;
      if (isP) {
        if (comboT > 0) combo++; else combo = 1; comboT = 3.2; const mult = Math.min(4, 1 + Math.floor((combo - 1) / 3));
        if (mult >= 4) api.unlock('combo');
        const gain = pts * mult * (boostT > 0 ? 2 : 1); api.addScore(gain); api.fx.text(x, y - 12, '+' + gain + (mult > 1 ? ' x' + mult : ''), col, 14 + mult);
        foodsEaten++; levelFoods++; api.unlock('first');
        if (mode === 'time') timeLeft += f.type === 'golden' ? 6 : f.type === 'normal' ? 2 : 3;
        if (api.score >= 1000) api.unlock('score1000'); if (mode === 'time' && api.score >= 600) api.unlock('time');
        api.setMusicSpeed(1 + Math.min(0.4, foodsEaten * 0.01));
      }
      api.fx.burst(x, y, col, 14, 130, 0.5, 3); api.fx.ring(x, y, col, 28, 0.3);
      if (f.type === 'normal') addFood('normal');
    }
    function killPlayer() {
      player.alive = false; popFx(player, '#0f8', 5); api.fx.shake(14); api.fx.flash('#f44', 0.35); api.sfx('death');
      api.gameOver(mode === 'time' ? false : false);
    }
    function killAI() {
      ai.alive = false; aiRespawn = 3; kills++; ai.level++;
      popFx(ai, '#f55', 5); api.fx.shake(8); api.sfx('explode'); api.addScore(500); api.fx.text(400, 200, 'SNAKE DOWN +500', '#f88', 24); api.unlock('battle');
    }

    /* ---- AI */
    function aiFree(x, y) {
      if (x < 0 || y < 0 || x >= GW || y >= GH) return false; if (solid[idx(x, y)]) return false;
      if (hitsBody(player, { x, y }, false)) return false;
      for (let i = 0; i < ai.body.length - 1; i++) if (ai.body[i].x === x && ai.body[i].y === y) return false;
      return true;
    }
    function flood(x, y, lim) {
      const seen = new Set([y * GW + x]), qu = [[x, y]]; let n = 0;
      while (qu.length && n < lim) { const [a, b] = qu.shift(); n++; for (const d of DIRS) { const nx = a + d.x, ny = b + d.y, k = ny * GW + nx; if (!seen.has(k) && aiFree(nx, ny)) { seen.add(k); qu.push([nx, ny]); } } }
      return n;
    }
    function aiThink() {
      const h = ai.body[0]; let tgt = null, bd = 1e9;
      for (const f of foods) { if (f.type === 'shrink') continue; const d = Math.abs(f.x - h.x) + Math.abs(f.y - h.y); if (d < bd) { bd = d; tgt = f; } }
      let best = null, bs = -1e9; const noise = [4, 2, 0.8][api.diff] * Math.max(0.3, 1 - ai.level * 0.2);
      for (const d of DIRS) {
        if (d.x === -ai.dir.x && d.y === -ai.dir.y) continue; const nx = h.x + d.x, ny = h.y + d.y; if (!aiFree(nx, ny)) continue;
        let sc = tgt ? -(Math.abs(tgt.x - nx) + Math.abs(tgt.y - ny)) : 0;
        const fl = flood(nx, ny, ai.body.length + 14); if (fl < ai.body.length + 6) sc -= 60 + (ai.body.length + 6 - fl) * 2;
        const ph = player.body[0]; if (Math.abs(ph.x - nx) + Math.abs(ph.y - ny) <= 1) sc -= 25;
        sc += Math.random() * noise; if (d === ai.dir) sc += 0.3;
        if (sc > bs) { bs = sc; best = d; }
      }
      if (best) ai.q = [best];
    }

    /* ---- main step */
    function tickStep() {
      const p = player;
      if (mode === 'battle' && ai.alive) aiThink();
      stepSnake(p); if (mode === 'battle' && ai.alive) stepSnake(ai);
      let pDead = crashed(p, ai), aDead = mode === 'battle' && ai.alive && crashed(ai, p);
      if (pDead) { killPlayer(); if (aDead) { ai.alive = false; } return; }
      if (aDead) killAI();
      // food
      const h = p.body[0];
      for (const f of foods) if (f.x === h.x && f.y === h.y) { eat(p, f); break; }
      if (ai.alive) { const ah = ai.body[0]; for (const f of foods) if (f.x === ah.x && f.y === ah.y) { eat(ai, f); break; } }
      const len = p.body.length + p.grow; if (len >= 20) api.unlock('len20'); if (len >= 40) api.unlock('len40');
      if (mode === 'obstacles' && levelFoods >= 6) { level++; levelFoods = 0; applyLayout(level); banner = 'LEVEL ' + level; bannerT = 1.8; api.fx.flash('#fa0', 0.3); api.sfx('win'); if (level >= 3) api.unlock('obs3'); }
    }

    function update(dt) {
      time += dt; shakeLock -= dt;
      if (phase === 'select') {
        if (api.leftPressed()) { selSkin = (selSkin + SKINS.length - 1) % SKINS.length; api.sfx('blip'); }
        if (api.rightPressed()) { selSkin = (selSkin + 1) % SKINS.length; api.sfx('blip'); }
        const m = api.mouse; let go = api.firePressed() || api.pressed('Enter');
        if (m.pressed) { SKINS.forEach((s, i) => { const x = 130 + i * 90, y = 360; if (m.x > x - 38 && m.x < x + 38 && m.y > y - 38 && m.y < y + 38) { if (selSkin === i) go = true; selSkin = i; api.sfx('blip'); } }); }
        if (go) { const s = SKINS[selSkin]; if (isUnlocked(s)) { api.save.set('skin', s.id); phase = 'ready'; acc = 0; time = 0; api.sfx('start'); } else if (shakeLock <= 0) { shakeLock = 0.4; api.sfx('hit'); } }
        return;
      }
      if (phase === 'ready') { if (time > 0.9) { phase = 'play'; time = 0; } return; }
      bannerT -= dt;
      for (let i = 0; i < 4; i++) { const d = DIRS[i]; if ([api.rightPressed, api.downPressed, api.leftPressed, api.upPressed][i]()) queueDir(player, d); }
      comboT -= dt; if (comboT <= 0) combo = 0; boostT -= dt;
      if (mode === 'time') { timeLeft -= dt; if (timeLeft <= 0) { timeLeft = 0; api.fx.flash('#4cf', 0.4); api.gameOver(true); return; } api.hud.extra = 'TIME ' + Math.ceil(timeLeft); }
      else if (mode === 'battle') api.hud.extra = 'LEN ' + player.body.length + ' KO ' + kills;
      else api.hud.extra = 'LEN ' + player.body.length;
      api.hud.level = mode === 'obstacles' ? level : 1 + Math.floor(foodsEaten / 5);
      // specials
      specialT -= dt;
      if (specialT <= 0) {
        specialT = 7 + Math.random() * 6; if (!foods.some(f => f.type !== 'normal')) {
          const r = Math.random(); addFood(r < 0.12 ? 'golden' : r < 0.45 ? 'bonus' : r < 0.75 ? 'speed' : (player.body.length > 8 ? 'shrink' : 'bonus'));
        }
      }
      for (let i = foods.length - 1; i >= 0; i--) { const f = foods[i]; f.t += dt; if (f.type !== 'normal') { f.life -= dt; if (f.life <= 0) foods.splice(i, 1); } }
      if (mode === 'battle' && !ai.alive) { aiRespawn -= dt; if (aiRespawn <= 0) { if (player.body.some(b => b.x >= 30)) aiRespawn = 0.5; else spawnAI(); } }
      acc += dt;
      let n = 0;
      while (acc >= interval() && n < 3 && player.alive) { acc -= interval(); tickStep(); n++; if (api.over) return; }
    }

    /* ---- drawing */
    function lerpC(a, b, t) { if (Math.abs(a.x - b.x) > 1 || Math.abs(a.y - b.y) > 1) return b; return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }; }
    function snakePts(s, alpha) {
      const b = s.body, n = b.length, pts = [];
      if (n < 2) { pts.push(b[0]); return pts; }
      pts.push(s.tele ? b[0] : lerpC(b[1], b[0], alpha));
      for (let i = 1; i < n; i++) pts.push(b[i]);
      if (s.popped) pts.push(lerpC(s.popped, b[n - 1], alpha)); else pts.push(b[n - 1]);
      return pts;
    }
    function drawSnake(g, s, skin, alpha, isAI) {
      if (!s.alive && !(s === player && api.over)) return;
      const pts = snakePts(s, alpha), n = pts.length;
      g.lineCap = 'round'; g.lineJoin = 'round';
      const colAt = isAI ? (u => hsl(10 + u * 25, 95, 55 - u * 14)) : (u => skin.col(u, time));
      const a = skin.alpha && !isAI ? skin.alpha : 1;
      // glow
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.22 * a;
      for (let i = n - 2; i >= 0; i--) { const u = i / n; g.strokeStyle = colAt(u); g.lineWidth = 26; g.beginPath(); g.moveTo(cx(pts[i]), cy(pts[i])); g.lineTo(cx(pts[i + 1]), cy(pts[i + 1])); g.stroke(); }
      g.restore();
      g.globalAlpha = a;
      for (let i = n - 2; i >= 0; i--) {
        const u = i / n, w = 17 - Math.max(0, (i - (n - 6))) * 1.8 * 0.9;
        g.strokeStyle = colAt(u); g.lineWidth = Math.max(5, w); g.beginPath(); g.moveTo(cx(pts[i]), cy(pts[i])); g.lineTo(cx(pts[i + 1]), cy(pts[i + 1])); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = Math.max(2, w * 0.35); g.beginPath(); g.moveTo(cx(pts[i]) - 2, cy(pts[i]) - 2); g.lineTo(cx(pts[i + 1]) - 2, cy(pts[i + 1]) - 2); g.stroke();
      }
      // head
      const hp = pts[0], hx = cx(hp), hy = cy(hp), d = s.dir;
      g.fillStyle = isAI ? '#ffb090' : skin.head; g.beginPath(); g.arc(hx, hy, 10.5, 0, TAU); g.fill();
      const px = -d.y, py = d.x;
      for (const sd of [-1, 1]) { const ex = hx + d.x * 3 + px * 5 * sd, ey = hy + d.y * 3 + py * 5 * sd; g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey, 3.2, 0, TAU); g.fill(); g.fillStyle = '#103'; g.beginPath(); g.arc(ex + d.x * 1, ey + d.y * 1, 1.6, 0, TAU); g.fill(); }
      if (Math.sin(time * 9 + (isAI ? 2 : 0)) > 0.5) { g.strokeStyle = '#f33'; g.lineWidth = 1.5; g.beginPath(); const tx = hx + d.x * 10, ty = hy + d.y * 10; g.moveTo(tx, ty); g.lineTo(tx + d.x * 6, ty + d.y * 6); g.lineTo(tx + d.x * 9 + px * 3, ty + d.y * 9 + py * 3); g.moveTo(tx + d.x * 6, ty + d.y * 6); g.lineTo(tx + d.x * 9 - px * 3, ty + d.y * 9 - py * 3); g.stroke(); }
      g.globalAlpha = 1;
    }
    function drawFood(g, f) {
      const x = cx(f), y = cy(f), p = Math.sin(f.t * 5) * 0.5 + 0.5; let col = '#f33';
      if (f.type === 'bonus') col = '#4cf'; else if (f.type === 'speed') col = '#fd2'; else if (f.type === 'shrink') col = '#c6f'; else if (f.type === 'golden') col = '#fc0';
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3 + p * 0.25; g.fillStyle = col; g.beginPath(); g.arc(x, y, 15 + p * 4, 0, TAU); g.fill(); g.restore();
      if (f.type !== 'normal' && f.life < 3 && Math.floor(f.t * 8) % 2) return;
      g.save(); g.translate(x, y);
      if (f.type === 'normal') {
        g.fillStyle = '#e22'; g.beginPath(); g.arc(0, 1, 7.5 + p, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(-3, -2, 2.3, 0, TAU); g.fill();
        g.strokeStyle = '#4d4'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -5); g.quadraticCurveTo(2, -9, 5, -9); g.stroke();
      } else if (f.type === 'bonus') {
        g.rotate(f.t * 2); g.fillStyle = '#4cf'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 4 : 10; g.lineTo(Math.cos(i * TAU / 10) * r, Math.sin(i * TAU / 10) * r); } g.fill(); g.fillStyle = '#fff'; g.fillRect(-1.5, -1.5, 3, 3);
      } else if (f.type === 'speed') {
        g.fillStyle = '#fd2'; g.beginPath(); g.moveTo(3, -10); g.lineTo(-6, 1); g.lineTo(-1, 1); g.lineTo(-3, 10); g.lineTo(6, -2); g.lineTo(1, -2); g.closePath(); g.fill();
      } else if (f.type === 'shrink') {
        g.fillStyle = '#a4e'; g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-4, 0); g.lineTo(4, 0); g.stroke();
      } else {
        g.fillStyle = '#fc0'; g.beginPath(); g.arc(0, 1, 9 + p, 0, TAU); g.fill(); g.fillStyle = '#fff6'; g.beginPath(); g.arc(-3, -3, 3, 0, TAU); g.fill();
        g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 12 + p * 2, f.t * 4, f.t * 4 + 2); g.stroke();
      }
      g.restore();
      if (f.type !== 'normal') { g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 13, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(f.life / f.max, 0, 1)); g.stroke(); }
    }
    function drawPortal(g, p) {
      const x = cx(p), y = cy(p), col = p.pair ? '#fa4' : '#c6f';
      g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) { g.strokeStyle = col; g.globalAlpha = 0.9 - i * 0.25; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 9 - i * 2.5, 5 - i * 1.2 + 2, time * (3 - i) * (p.id % 2 ? -1 : 1), 0, TAU); g.stroke(); }
      g.globalAlpha = 0.25; g.fillStyle = col; g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fill(); g.restore();
    }
    function selectScreen(g) {
      const m = SKINS[selSkin];
      g.fillStyle = 'rgba(2,4,16,0.82)'; g.fillRect(0, 0, 800, 570);
      api.text('CHOOSE YOUR SKIN', 400, 70, 34, accent, 'center', true);
      api.text(modeLabel(), 400, 108, 14, '#9ab', 'center');
      // preview snake
      const pts = []; for (let i = 0; i < 30; i++) pts.push([130 + i * 18, 200 + Math.sin(i * 0.5 - time * 4) * 22]);
      g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha = m.alpha || 1;
      const lk = !isUnlocked(m);
      for (let i = 28; i >= 0; i--) { g.strokeStyle = lk ? '#345' : m.col(1 - i / 29, time); g.lineWidth = 8 + i * 0.35; g.beginPath(); g.moveTo(pts[i][0], pts[i][1]); g.lineTo(pts[i + 1][0], pts[i + 1][1]); g.stroke(); }
      g.fillStyle = lk ? '#567' : m.head; g.beginPath(); g.arc(pts[29][0], pts[29][1], 13, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(pts[29][0] + 3, pts[29][1] - 5, 3.5, 0, TAU); g.arc(pts[29][0] + 3, pts[29][1] + 5, 3.5, 0, TAU); g.fill(); g.globalAlpha = 1;
      api.text(m.name, 400, 270, 26, lk ? '#789' : '#fff', 'center', !lk);
      api.text(lk ? 'LOCKED - ' + m.desc : 'UNLOCKED', 400, 298, 14, lk ? '#f98' : '#8f8', 'center');
      SKINS.forEach((s, i) => {
        const x = 130 + i * 90, y = 360, sel = i === selSkin, un = isUnlocked(s);
        g.fillStyle = sel ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.06)'; g.fillRect(x - 38, y - 38, 76, 76); g.strokeStyle = sel ? accent : '#345'; g.lineWidth = sel ? 3 : 1; g.strokeRect(x - 38, y - 38, 76, 76);
        g.lineCap = 'round'; for (let k = 0; k < 6; k++) { g.strokeStyle = un ? s.col(k / 6, time) : '#345'; g.lineWidth = 9; g.beginPath(); g.moveTo(x - 24 + k * 9, y + Math.sin(k) * 6 - 4); g.lineTo(x - 15 + k * 9, y + Math.sin(k + 1) * 6 - 4); g.stroke(); }
        api.text(un ? s.name : '???', x, y + 28, 10, un ? '#fff' : '#567', 'center');
        if (!un) api.text('LOCKED', x, y + 6, 11, '#f88', 'center');
      });
      api.text('LEFT / RIGHT: CHOOSE      ENTER / SPACE: START', 400, 470, 15, '#fd5', 'center');
      api.text('Best run so far: ' + api.hiScore, 400, 500, 13, '#9ab', 'center');
      if (shakeLock > 0) api.text('THAT SKIN IS LOCKED', 400, 530, 18, '#f55', 'center', true);
    }
    function modeLabel() { return { classic: 'CLASSIC', obstacles: 'OBSTACLES', portal: 'PORTAL', battle: 'BATTLE', time: 'TIME ATTACK' }[mode]; }

    function draw(g) {
      if (!stat) buildStatic();
      g.drawImage(stat, 0, 0);
      // drifting motes
      g.fillStyle = 'rgba(120,180,255,0.35)'; for (let i = 0; i < 24; i++) { const x = (i * 131.7 + time * (8 + i % 5 * 3)) % 800, y = (i * 77.3 + Math.sin(time + i) * 12) % 570; g.fillRect(x, y, 2, 2); }
      const skin = SKINS[selSkin];
      if (phase === 'select') { selectScreen(g); return; }
      const alpha = phase === 'play' ? clamp(acc / interval(), 0, 1) : 1;
      for (const p of portals) drawPortal(g, p);
      for (const f of foods) drawFood(g, f);
      if (mode === 'battle') drawSnake(g, ai, skin, alpha, true);
      if (boostT > 0 && player.alive) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,220,40,0.07)'; g.fillRect(0, 0, 800, 570); g.restore(); }
      drawSnake(g, player, skin, alpha, false);
      if (phase === 'select') { selectScreen(g); return; }
      if (phase === 'ready') api.text(time < 0.5 ? 'READY' : 'GO!', 400, 285, 54, '#fff', 'center', accent);
      if (bannerT > 0) api.text(banner, 400, 200, 40, '#fff', 'center', accent);
      if (combo > 1 && comboT > 0) { const mult = Math.min(4, 1 + Math.floor((combo - 1) / 3)); api.text('COMBO x' + combo + (mult > 1 ? '  (x' + mult + ' PTS)' : ''), 400, 22, 13, '#fd5', 'center'); g.fillStyle = '#fd5'; g.fillRect(300, 32, 200 * clamp(comboT / 3.2, 0, 1), 3); }
      if (boostT > 0) api.text('SPEED x2 PTS ' + boostT.toFixed(1), 400, 552, 13, '#fd2', 'center');
    }
    return { update, draw };
  },
});
})();
