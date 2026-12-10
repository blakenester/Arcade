/* CRAWLER STORM - original segmented-centipede shooter */
(function () {
'use strict';
const COLS = 40, ROWS = 28, CS = 20, ZONE = 22; // player zone = rows 22..27
const PAL = [
  { cap: '#ff4a6a', spot: '#ffe0e8', stem: '#e8d0b0', body: '#5aff6a', head: '#c8ff3a', bg: '#06100c' },
  { cap: '#4ab0ff', spot: '#e0f4ff', stem: '#d8d8c0', body: '#ffd23a', head: '#ff8a2a', bg: '#06081a' },
  { cap: '#c05cff', spot: '#f4e0ff', stem: '#e0d0c8', body: '#ff6aa8', head: '#ffd0e8', bg: '#10061a' },
  { cap: '#ffa83a', spot: '#fff2d0', stem: '#e8e0b8', body: '#4adfff', head: '#a8f4ff', bg: '#140a04' },
];
const SKINS = [
  { name: 'EMERALD', a: '#5aff9a', b: '#0a8a4a', need: 0 },
  { name: 'AMBER', a: '#ffd23a', b: '#b86a00', need: 2 },
  { name: 'PLASMA', a: '#ff7ae0', b: '#8a1ab0', need: 4 },
  { name: 'ICE', a: '#b0f0ff', b: '#2a70d0', need: 6 },
  { name: 'SOLAR', a: '#ffffff', b: '#ff5a2a', need: 9 },
];
const cache = {};
function mushSprite(hp, poison, pi) {
  const key = hp + '_' + (poison ? 1 : 0) + '_' + pi;
  if (cache[key]) return cache[key];
  const cv = document.createElement('canvas'); cv.width = CS; cv.height = CS; const k = cv.getContext('2d');
  const pal = PAL[pi];
  const capA = poison ? '#d070ff' : pal.cap, capB = poison ? '#5a1a8a' : '#701030';
  k.fillStyle = pal.stem; k.fillRect(7, 11, 6, 8); k.fillStyle = 'rgba(0,0,0,.25)'; k.fillRect(11, 11, 2, 8);
  const gr = k.createLinearGradient(0, 1, 0, 13); gr.addColorStop(0, capA); gr.addColorStop(1, capB);
  k.fillStyle = gr; k.beginPath(); k.moveTo(1, 12); k.quadraticCurveTo(1, 1, 10, 1); k.quadraticCurveTo(19, 1, 19, 12); k.closePath(); k.fill();
  k.fillStyle = poison ? '#7aff5a' : pal.spot; k.beginPath(); k.arc(6, 7, 2, 0, 6.3); k.arc(13, 5, 1.6, 0, 6.3); k.arc(11, 9, 1.4, 0, 6.3); k.fill();
  k.globalCompositeOperation = 'destination-out';
  if (hp <= 3) { k.beginPath(); k.moveTo(20, 0); k.lineTo(12, 0); k.lineTo(20, 8); k.fill(); }
  if (hp <= 2) { k.fillRect(11, 0, 9, 20); k.beginPath(); k.moveTo(0, 0); k.lineTo(5, 0); k.lineTo(0, 7); k.fill(); }
  if (hp <= 1) { k.fillRect(0, 0, 20, 7); k.fillRect(13, 0, 7, 20); }
  k.globalCompositeOperation = 'source-over';
  return cache[key] = cv;
}

function drawSeg(g, x, y, head, pi, t, dx, i, poison) {
  const pal = PAL[pi];
  // legs
  g.strokeStyle = '#d0ffd0'; g.lineWidth = 1.5; g.beginPath();
  const w = Math.sin(t * 18 + i * 1.3) * 3;
  g.moveTo(x - 3, y + 6); g.lineTo(x - 5 + w, y + 11); g.moveTo(x + 3, y + 6); g.lineTo(x + 5 - w, y + 11);
  g.moveTo(x - 3, y - 6); g.lineTo(x - 5 - w, y - 11); g.moveTo(x + 3, y - 6); g.lineTo(x + 5 + w, y - 11);
  g.stroke();
  const gr = g.createRadialGradient(x - 3, y - 3, 1, x, y, 10);
  gr.addColorStop(0, head ? '#ffffff' : pal.head); gr.addColorStop(0.35, head ? pal.head : pal.body); gr.addColorStop(1, '#103018');
  g.fillStyle = poison ? '#d070ff' : gr; g.beginPath(); g.arc(x, y, head ? 9.5 : 9, 0, 6.3); g.fill();
  if (head) {
    const f = dx >= 0 ? 1 : -1;
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + f * 3, y - 3, 3, 0, 6.3); g.arc(x + f * 3, y + 3, 3, 0, 6.3); g.fill();
    g.fillStyle = '#c00'; g.beginPath(); g.arc(x + f * 4, y - 3, 1.5, 0, 6.3); g.arc(x + f * 4, y + 3, 1.5, 0, 6.3); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + f * 8, y - 4); g.lineTo(x + f * 13, y - 2); g.moveTo(x + f * 8, y + 4); g.lineTo(x + f * 13, y + 2); g.stroke();
  } else { g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.arc(x, y, 4, 0, 6.3); g.fill(); }
}
function drawSpider(g, x, y, t) {
  g.strokeStyle = '#ff9aff'; g.lineWidth = 2; g.beginPath();
  for (let i = 0; i < 4; i++) { const w = Math.sin(t * 16 + i) * 4; g.moveTo(x - 4, y); g.lineTo(x - 14 - i * 1.5, y - 8 + i * 5 + w); g.moveTo(x + 4, y); g.lineTo(x + 14 + i * 1.5, y - 8 + i * 5 - w); }
  g.stroke();
  const gr = g.createRadialGradient(x - 3, y - 4, 1, x, y, 11); gr.addColorStop(0, '#ffc0ff'); gr.addColorStop(1, '#8a1a9a'); g.fillStyle = gr;
  g.beginPath(); g.ellipse(x, y, 11, 8, 0, 0, 6.3); g.fill();
  g.fillStyle = '#fff'; g.fillRect(x - 6, y - 4, 4, 4); g.fillRect(x + 2, y - 4, 4, 4); g.fillStyle = '#f00'; g.fillRect(x - 5, y - 3, 2, 2); g.fillRect(x + 3, y - 3, 2, 2);
}
function drawFlea(g, x, y, t, fast) {
  const gr = g.createLinearGradient(x, y - 10, x, y + 10); gr.addColorStop(0, fast ? '#ff6a3a' : '#ffe14a'); gr.addColorStop(1, '#a03000');
  g.fillStyle = gr; g.beginPath(); g.moveTo(x, y + 11); g.lineTo(x - 7, y - 3); g.quadraticCurveTo(x, y - 12, x + 7, y - 3); g.closePath(); g.fill();
  g.fillStyle = '#fff'; g.fillRect(x - 4, y - 4, 3, 3); g.fillRect(x + 1, y - 4, 3, 3);
  g.strokeStyle = '#ffd0a0'; g.lineWidth = 1.5; const w = Math.sin(t * 20) * 3; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x - 10, y + 4 + w); g.moveTo(x + 6, y); g.lineTo(x + 10, y + 4 - w); g.stroke();
}
function drawScorp(g, x, y, t, f) {
  g.save(); g.translate(x, y); g.scale(f, 1);
  g.strokeStyle = '#ff5a5a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(-16, -4, -14, -14); g.quadraticCurveTo(-12, -18, -8, -15); g.stroke();
  g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(-8, -15, 2, 0, 6.3); g.fill();
  const gr = g.createRadialGradient(0, -2, 1, 0, 0, 12); gr.addColorStop(0, '#ff9a8a'); gr.addColorStop(1, '#a01818'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 11, 6, 0, 0, 6.3); g.fill();
  g.strokeStyle = '#ff7a7a'; g.lineWidth = 1.5; g.beginPath(); const w = Math.sin(t * 20) * 2;
  for (let i = -1; i <= 1; i++) { g.moveTo(i * 4, 4); g.lineTo(i * 4 + w, 10); } g.moveTo(10, -2); g.lineTo(17, -6); g.lineTo(15, -1); g.stroke();
  g.fillStyle = '#fff'; g.fillRect(6, -4, 2, 2);
  g.restore();
}
function drawGun(g, x, y, sk, t, flash) {
  g.save(); g.translate(x, y);
  g.fillStyle = 'rgba(80,255,150,.12)'; g.beginPath(); g.arc(0, 0, 16 + Math.sin(t * 6), 0, 6.3); g.fill();
  const gr = g.createLinearGradient(-10, 0, 10, 0); gr.addColorStop(0, sk.b); gr.addColorStop(0.5, sk.a); gr.addColorStop(1, sk.b);
  g.fillStyle = gr; g.beginPath(); g.moveTo(-11, 9); g.lineTo(-7, -1); g.lineTo(7, -1); g.lineTo(11, 9); g.closePath(); g.fill();
  g.fillStyle = sk.a; g.fillRect(-3, -11, 6, 12); g.fillStyle = '#fff'; g.fillRect(-1, -11, 2, 9);
  g.fillStyle = sk.b; g.fillRect(-12, 7, 24, 3);
  if (flash > 0) { g.fillStyle = 'rgba(255,255,200,' + flash + ')'; g.beginPath(); g.arc(0, -13, 5, 0, 6.3); g.fill(); }
  g.restore();
}

function art(g, t) {
  const gr = g.createLinearGradient(0, 0, 0, 600); gr.addColorStop(0, '#04120a'); gr.addColorStop(1, '#0a0a24'); g.fillStyle = gr; g.fillRect(0, 0, 800, 600);
  const pi = 0;
  for (let i = 0; i < 26; i++) { const x = (i * 131) % 760 + 20, y = 140 + (i * 47) % 160; g.drawImage(mushSprite(4 - (i % 3), i % 7 === 0, pi), x, y, 40, 40); }
  for (let i = 0; i < 14; i++) {
    const a = t * 1.8 - i * 0.32, x = 400 + Math.cos(a) * 300, y = 215 + Math.sin(a * 2) * 42;
    g.save(); g.translate(x, y); g.scale(2, 2); drawSeg(g, 0, 0, i === 0, pi, t, Math.cos(a) > 0 ? -1 : 1, i, false); g.restore();
  }
  g.save(); g.translate(400, 300); g.scale(2.4, 2.4); drawGun(g, 0, 0, SKINS[0], t, 0); g.restore();
  g.fillStyle = '#7aff9a'; for (let i = 0; i < 3; i++) g.fillRect(398, 220 - i * 30 - (t * 300 % 30), 4, 14);
}

Arcade.register({
  id: 'centipede', name: 'CRAWLER STORM', category: 'classic', color: '#5aff6a',
  tagline: 'Shatter the segmented crawler',
  modes: [
    { id: 'classic', name: 'CLASSIC', desc: 'Wave after wave, three lives' },
    { id: 'endless', name: 'ENDLESS', desc: 'Crawlers keep coming - mushrooms regrow, speed climbs' },
    { id: 'poison', name: 'POISON FIELD', desc: 'Toxic mushrooms make crawlers dive at you' },
  ],
  instructions: [
    'A giant crawler winds through a mushroom field toward your blaster. Shoot every segment - a hit segment turns into a mushroom and splits the crawler in two, so each half hunts you separately.',
    'Head segments are worth 100, body segments 10. Mushrooms take 4 shots to clear. Crawlers drop a row whenever they hit one, so a wall of mushrooms slows them - but they also trap you.',
    'SPIDER bounces through your area and eats mushrooms (shoot it close for 900). FLEA dives down dropping new mushrooms. SCORPION poisons mushrooms - crawlers touching poison dive straight to the bottom.',
    'After a death damaged mushrooms regrow for bonus points. Each wave starts one segment shorter with extra loose heads, and is faster. Move with keys or the mouse (click to fire). Press C to cycle unlocked blaster colours.',
  ],
  controls: [['ARROWS / WASD', 'Move blaster'], ['SPACE / Z (hold)', 'Fire'], ['MOUSE', 'Optional: move + click to fire'], ['C', 'Cycle unlocked blaster'], ['P / ESC', 'Pause']],
  achievements: [
    { id: 'hit', name: 'First Strike', desc: 'Shoot a crawler segment' },
    { id: 'head', name: 'Headhunter', desc: 'Destroy a crawler head' },
    { id: 'spider', name: 'Spider Squasher', desc: 'Shoot the spider' },
    { id: 'close', name: 'Point Blank', desc: 'Shoot a spider for 900 points' },
    { id: 'flea', name: 'Flea Market', desc: 'Shoot a flea' },
    { id: 'scorp', name: 'Stinger Stopped', desc: 'Shoot a scorpion' },
    { id: 'wave1', name: 'Wave Cleared', desc: 'Clear a crawler wave' },
    { id: 'wave5', name: 'Veteran', desc: 'Reach wave 5' },
    { id: 'garden', name: 'Gardener', desc: 'Earn regrowth bonus of 100+ points' },
    { id: 'score10k', name: 'Ten Thousand', desc: 'Score 10000' },
  ],
  music: {
    bpm: 146, root: 45, wave: 'sawtooth', bassWave: 'square', stepsPerBeat: 2, vol: 0.75,
    lead: [0, null, 1, null, 0, null, 3, null, 0, null, 7, null, 6, null, 3, null, 0, 1, 0, null, -2, null, 0, null, 3, null, 1, null, 0, null, null, null],
    bass: [0, null, 0, 0, null, 0, null, 0, -2, null, -2, -2, null, -2, null, -2, -4, null, -4, -4, null, -4, null, -4, -5, null, -5, -5, null, -2, null, -2],
    perc: 'k.hsk.h.k.hskhh.',
  },
  art,
  create(api, modeId) {
    const endless = modeId === 'endless', poisonMode = modeId === 'poison';
    const dm = api.diffMul;
    let lives = api.diff === 0 ? 4 : 3, level = 1, tt = 0, state = 'ready', stT = 1.5;
    let field, poison, chains = [], bullets = [], spider = null, flea = null, scorp = null;
    let spiderT = 8, fleaT = 6, scorpT = 14, headT = 6, waveT = 0, fireCd = 0, muzzle = 0;
    let queue = [], regrowT = 0, regrowPts = 0, extraAt = 12000, nextExtra = 12000, deathT = 0, lastMouse = { x: -1, y: -1 }, useMouse = false, chainCountAtClear = 0;
    let skinIdx = Math.min(api.save.get('skin', 0), SKINS.length - 1);
    const pl = { x: 400, y: 520 };
    const palIdx = () => (level - 1) % PAL.length;
    const cell = v => Math.floor(v / CS);
    const segSpeed = () => Math.min(13, 5.0 + 0.55 * (level - 1) + (endless ? Math.min(3, tt / 60) : 0)) * (0.85 + 0.15 * dm);

    function initField() {
      field = []; poison = [];
      for (let r = 0; r < ROWS; r++) { field.push(new Array(COLS).fill(0)); poison.push(new Array(COLS).fill(false)); }
      const n = 40 + Math.min(20, level * 2);
      for (let i = 0; i < n; i++) { const r = 1 + Math.floor(Math.random() * (ZONE - 2)), c = Math.floor(Math.random() * COLS); field[r][c] = 4; if (poisonMode && Math.random() < 0.3) poison[r][c] = true; }
    }
    function newSeg(cx, cy, dir, poisoned) { return { cx, cy, nx: cx + dir, ny: cy, t: 0, dir, vdir: 1, poison: !!poisoned, z: false, flash: 0 }; }
    function spawnWave() {
      const total = 12, bodyN = Math.max(0, total - 1 - (level - 1)), heads = Math.min(10, level - 1);
      const ch = []; for (let i = 0; i <= bodyN; i++) ch.push(newSeg(-i, 0, 1));
      chains.push(ch);
      for (let h = 0; h < heads; h++) { const left = h % 2 === 0; chains.push([newSeg(left ? -3 - h * 2 : COLS + 2 + h * 2, 0 + (h % 3 === 0 ? 0 : 0), left ? 1 : -1)]); }
    }
    function newRun() { initField(); chains = []; spawnWave(); api.hud.level = level; }
    function countSegs() { let n = 0; for (const c of chains) n += c.length; return n; }

    function chooseNext(s) {
      if (s.poison && s.cy < ROWS - 1) { s.nx = s.cx; s.ny = s.cy + 1; return; }
      let forceTurn = false;
      if (s.poison) { s.poison = false; s.vdir = -1; forceTurn = true; }
      const tx = s.cx + s.dir, ty = s.cy, inF = s.cx >= 0 && s.cx < COLS;
      let blocked = forceTurn, pois = false;
      if (tx >= 0 && tx < COLS) { if (field[ty][tx] > 0) { blocked = true; if (poison[ty][tx]) pois = true; } }
      else if (inF) blocked = true;
      if (!blocked) { s.nx = tx; s.ny = ty; return; }
      if (pois) s.poison = true;
      let ny;
      if (s.cy >= ZONE) s.z = true;
      if (s.vdir === 1) { ny = s.cy + 1; if (ny > ROWS - 1) { s.vdir = -1; ny = s.cy - 1; } }
      else { ny = s.cy - 1; if (ny < ZONE) { s.vdir = 1; ny = s.cy + 1; } }
      if (ny < 0) ny = 1; if (ny > ROWS - 1) ny = ROWS - 1;
      s.dir = -s.dir; s.nx = s.cx; s.ny = ny;
    }

    function segPos(s) { return [(s.cx + (s.nx - s.cx) * s.t) * CS + CS / 2, (s.cy + (s.ny - s.cy) * s.t) * CS + CS / 2]; }

    function killPlayer() {
      if (state !== 'play') return;
      state = 'dying'; stT = 1.6; api.sfx('death'); api.fx.shake(8); api.fx.flash('#fff', .4);
      api.fx.burst(pl.x, pl.y, '#5aff9a', 36, 220, 1, 4); api.fx.ring(pl.x, pl.y, '#fff', 70, .6);
    }

    function hitMush(r, c) {
      field[r][c]--; api.sfx('hit');
      api.fx.burst(c * CS + 10, r * CS + 10, PAL[palIdx()].cap, 5, 80, .3, 2);
      if (field[r][c] <= 0) { field[r][c] = 0; poison[r][c] = false; api.addScore(1); api.fx.burst(c * CS + 10, r * CS + 10, PAL[palIdx()].cap, 10, 110, .4, 3); }
      else api.addScore(1);
    }

    function damagedList() {
      const q = [];
      for (let r = ROWS - 1; r >= 0; r--) for (let c = 0; c < COLS; c++) if ((field[r][c] > 0 && field[r][c] < 4) || poison[r][c]) q.push([r, c]);
      return q;
    }

    function killSeg(ci, si) {
      const ch = chains[ci], s = ch[si], p = segPos(s), isHead = si === 0;
      const pts = isHead ? 100 : 10; api.addScore(pts); api.sfx(isHead ? 'explode' : 'hit'); api.unlock('hit'); if (isHead) api.unlock('head');
      api.fx.burst(p[0], p[1], PAL[palIdx()].body, 14, 150, .6, 3); if (isHead) api.fx.text(p[0], p[1] - 10, '+100', '#e8ff8a', 13);
      const r = Math.max(0, Math.min(ROWS - 1, Math.round(p[1] / CS - 0.5))), c = Math.max(0, Math.min(COLS - 1, Math.round(p[0] / CS - 0.5)));
      if (p[0] > 0 && p[0] < 800) { field[r][c] = 4; poison[r][c] = false; }
      const tail = ch.slice(si + 1), front = ch.slice(0, si);
      chains.splice(ci, 1);
      if (front.length) chains.push(front);
      if (tail.length) chains.push(tail);
    }

    function startRegrow(after) { queue = damagedList(); regrowT = 0; regrowPts = 0; state = 'regrow'; stT = 0; deferAfter = after; }
    let deferAfter = null;

    function update(dt) {
      tt += dt; muzzle = Math.max(0, muzzle - dt * 6);
      if (api.pressed('KeyC')) { const n = SKINS.filter(s => s.need <= Math.max(level, api.save.get('bestLevel', 0))).length; skinIdx = (skinIdx + 1) % Math.max(1, n); api.save.set('skin', skinIdx); api.sfx('select'); api.fx.text(400, 30, SKINS[skinIdx].name, '#fff', 16); }
      if (api.score >= 10000) api.unlock('score10k');
      if (!endless && api.score >= nextExtra) { nextExtra += extraAt; lives++; api.hud.lives = lives; api.sfx('powerup'); api.fx.text(400, 300, 'EXTRA LIFE', '#7f7', 20); }
      api.hud.extra = 'BUGS ' + countSegs();
      if (state === 'ready') { stT -= dt; if (stT <= 0) state = 'play'; return; }
      if (state === 'dying') {
        stT -= dt; if (stT <= 0) {
          lives--; api.hud.lives = lives;
          if (lives <= 0) { api.gameOver(false); state = 'over'; return; }
          spider = flea = scorp = null; bullets = [];
          // restart crawler from the top with the same segment total
          const n = countSegs(); chains = []; const heads = Math.max(0, n - Math.max(1, Math.min(12, n)));
          const ch = []; for (let i = 0; i < Math.min(n, 12); i++) ch.push(newSeg(-i, 0, 1)); if (ch.length) chains.push(ch);
          startRegrow(null);
        }
        return;
      }
      if (state === 'regrow') {
        regrowT -= dt;
        while (regrowT <= 0) {
          regrowT += queue.length > 30 ? 0.03 : 0.07;
          const q = queue.shift(); if (!q) break;
          field[q[0]][q[1]] = 4; poison[q[0]][q[1]] = false; api.addScore(5); regrowPts += 5; api.sfx('blip'); api.fx.burst(q[1] * CS + 10, q[0] * CS + 10, '#fff', 4, 50, .3, 2);
        }
        if (!queue.length) { if (regrowPts >= 100) api.unlock('garden'); state = 'ready'; stT = 0.8; pl.x = 400; pl.y = 520; if (chains.length === 0) { level++; api.hud.level = level; spawnWave(); } }
        return;
      }
      if (state === 'clear') {
        stT -= dt; if (stT <= 0) { api.unlock('wave1'); level++; if (level >= 5) api.unlock('wave5'); api.save.set('bestLevel', Math.max(api.save.get('bestLevel', 0), level)); api.hud.level = level; api.setMusicSpeed(Math.min(1.5, 1 + 0.04 * level)); spider = flea = scorp = null; spiderT = 5; fleaT = 5; spawnWave(); startRegrow(null); }
        return;
      }
      // ---- play
      // player
      const mx = api.mouse;
      if (mx.inside && (Math.abs(mx.x - lastMouse.x) > 2 || Math.abs(mx.y - lastMouse.y) > 2)) useMouse = true;
      lastMouse.x = mx.x; lastMouse.y = mx.y;
      const ax = api.axisX(), ay = api.axisY();
      if (api.left() || api.right() || api.up() || api.down()) useMouse = false;
      const sp = 290;
      if (useMouse) {
        const tx = Math.max(10, Math.min(790, mx.x)), ty = Math.max(ZONE * CS + 12, Math.min(ROWS * CS - 12, mx.y));
        const dx = tx - pl.x, dy = ty - pl.y, d = Math.hypot(dx, dy), m = Math.min(d, 700 * dt);
        if (d > 0.1) { pl.x += dx / d * m; pl.y += dy / d * m; }
      } else {
        pl.x += (api.right() ? 1 : 0) * sp * dt - (api.left() ? 1 : 0) * sp * dt; pl.y += (api.down() ? 1 : 0) * sp * dt - (api.up() ? 1 : 0) * sp * dt;
      }
      pl.x = Math.max(10, Math.min(790, pl.x)); pl.y = Math.max(ZONE * CS + 12, Math.min(ROWS * CS - 12, pl.y));
      // don't walk into mushrooms: push back
      for (let k = 0; k < 2; k++) {
        const c = cell(pl.x), r = cell(pl.y);
        if (field[r] && field[r][c] > 0) { /* soft push out */ const cx = c * CS + 10, cy = r * CS + 10; const dx = pl.x - cx, dy = pl.y - cy; if (Math.abs(dx) > Math.abs(dy)) pl.x = cx + Math.sign(dx || 1) * 12; else pl.y = cy + Math.sign(dy || 1) * 12; }
      }
      pl.x = Math.max(10, Math.min(790, pl.x)); pl.y = Math.max(ZONE * CS + 12, Math.min(ROWS * CS - 12, pl.y));
      fireCd -= dt;
      if ((api.fire() || mx.down) && fireCd <= 0 && bullets.length < 3) { bullets.push({ x: pl.x, y: pl.y - 12 }); fireCd = 0.13; muzzle = 1; api.sfx('shoot'); }
      // bullets
      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i]; let dead = false;
        for (let st = 0; st < 3 && !dead; st++) {
          b.y -= 780 * dt / 3;
          if (b.y < -10) { dead = true; break; }
          const r = cell(b.y), c = cell(b.x);
          if (r >= 0 && r < ROWS && field[r][c] > 0) { hitMush(r, c); dead = true; break; }
          // crawler
          outer: for (let ci = 0; ci < chains.length; ci++) for (let si = 0; si < chains[ci].length; si++) {
            const p = segPos(chains[ci][si]);
            if (Math.abs(p[0] - b.x) < 11 && Math.abs(p[1] - b.y) < 11) { killSeg(ci, si); dead = true; break outer; }
          }
          if (dead) break;
          if (spider && Math.abs(spider.x - b.x) < 15 && Math.abs(spider.y - b.y) < 11) {
            const d = Math.hypot(spider.x - pl.x, spider.y - pl.y), pts = d < 80 ? 900 : d < 160 ? 600 : 300;
            api.addScore(pts); api.sfx('bigexplode'); api.fx.text(spider.x, spider.y - 14, '+' + pts, '#ff9aff', 16); api.fx.burst(spider.x, spider.y, '#ff7aff', 24, 200, .7, 3); api.unlock('spider'); if (pts === 900) api.unlock('close');
            spider = null; spiderT = Math.max(2.5, 8 - level * 0.4); dead = true; break;
          }
          if (flea && Math.abs(flea.x - b.x) < 11 && Math.abs(flea.y - b.y) < 12) {
            flea.hits++; api.sfx('hit');
            if (flea.hits >= (level >= 3 ? 2 : 1)) { api.addScore(200); api.sfx('explode'); api.fx.text(flea.x, flea.y - 12, '+200', '#ffe14a', 14); api.fx.burst(flea.x, flea.y, '#ffa040', 16, 160, .6, 3); api.unlock('flea'); flea = null; fleaT = 6; }
            else { flea.vy *= 1.8; api.fx.burst(flea.x, flea.y, '#fff', 6, 100, .3, 2); }
            dead = true; break;
          }
          if (scorp && Math.abs(scorp.x - b.x) < 16 && Math.abs(scorp.y - b.y) < 10) {
            api.addScore(1000); api.sfx('bigexplode'); api.fx.text(scorp.x, scorp.y - 14, '+1000', '#ff7a7a', 18); api.fx.burst(scorp.x, scorp.y, '#ff4a4a', 26, 200, .8, 3); api.unlock('scorp'); scorp = null; scorpT = 12; dead = true; break;
          }
        }
        if (dead) bullets.splice(i, 1);
      }
      // crawler update
      const v = segSpeed();
      for (const ch of chains) for (const s of ch) {
        const m = ch === chains[0] ? 1 : 1; s.t += v * dt * m;
        let guard = 0;
        while (s.t >= 1 && guard++ < 3) { s.t -= 1; s.cx = s.nx; s.cy = s.ny; chooseNext(s); }
        const p = segPos(s);
        if (Math.abs(p[0] - pl.x) < 13 && Math.abs(p[1] - pl.y) < 13) { killPlayer(); return; }
      }
      // single heads harass from the sides when crawler reached the zone
      let inZone = false; for (const ch of chains) for (const s of ch) if (s.cy >= ZONE) inZone = true;
      if (inZone) { headT -= dt; if (headT <= 0) { headT = Math.max(2.5, 8 - level * 0.5); const left = Math.random() < 0.5, h = newSeg(left ? -1 : COLS, 24 + Math.floor(Math.random() * 3), left ? 1 : -1); h.vdir = -1; h.z = true; chains.push([h]); } }
      // wave end
      if (chains.length === 0) {
        if (endless) { level++; api.hud.level = level; api.unlock('wave1'); if (level >= 5) api.unlock('wave5'); spawnWave(); api.sfx('start'); }
        else { state = 'clear'; stT = 1.2; api.sfx('win'); api.fx.flash('#aaffcc', .3); return; }
      }
      if (endless) { waveT += dt; if (waveT > 26) { waveT = 0; level++; api.hud.level = level; if (level >= 5) api.unlock('wave5'); spawnWave(); api.fx.text(400, 100, 'WAVE ' + level, '#fff', 22); }
        regrowT -= dt; if (regrowT <= 0) { regrowT = 1.4; const q = damagedList(); if (q.length) { const e = q[Math.floor(Math.random() * q.length)]; field[e[0]][e[1]] = 4; poison[e[0]][e[1]] = false; api.addScore(5); } } }
      // spider
      if (!spider) { spiderT -= dt; if (spiderT <= 0) { const left = Math.random() < 0.5; spider = { x: left ? -15 : 815, y: ZONE * CS + 30 + Math.random() * 60, vx: (left ? 1 : -1) * (85 + 9 * level) * (0.85 + 0.15 * dm), vy: 90, t: 0.8 }; api.sfx('siren'); } }
      else {
        const s = spider; s.x += s.vx * dt; s.y += s.vy * dt; s.t -= dt;
        if (s.t <= 0) { s.t = 0.5 + Math.random() * 0.8; s.vy = (Math.random() < 0.5 ? -1 : 1) * (70 + Math.random() * 90); }
        if (s.y < ZONE * CS - 20) { s.y = ZONE * CS - 20; s.vy = Math.abs(s.vy); } if (s.y > 548) { s.y = 548; s.vy = -Math.abs(s.vy); }
        const r = cell(s.y), c = cell(s.x); if (c >= 0 && c < COLS && field[r] && field[r][c] > 0) { field[r][c] = 0; poison[r][c] = false; api.fx.burst(c * CS + 10, r * CS + 10, '#ff7aff', 6, 80, .3, 2); }
        if (Math.abs(s.x - pl.x) < 15 && Math.abs(s.y - pl.y) < 12) { killPlayer(); return; }
        if (s.x < -30 || s.x > 830) { spider = null; spiderT = Math.max(2.5, 8 - level * 0.4); }
      }
      // flea
      if (!flea) {
        fleaT -= dt;
        let cnt = 0; for (let r = ZONE; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (field[r][c]) cnt++;
        if (fleaT <= 0) { if (cnt < 5 + level || level >= 4 && Math.random() < 0.01) { flea = { x: (Math.floor(Math.random() * COLS) + 0.5) * CS, y: -10, vy: 170 + 8 * level, hits: 0, lastR: -1 }; api.sfx('whoosh'); } else fleaT = 1.5; }
      } else {
        const f = flea; f.y += f.vy * dt; const r = cell(f.y);
        if (r !== f.lastR) { f.lastR = r; if (r > 0 && r < ROWS - 1 && field[r][cell(f.x)] === 0 && Math.random() < 0.35) field[r][cell(f.x)] = 4; }
        if (Math.abs(f.x - pl.x) < 13 && Math.abs(f.y - pl.y) < 14) { killPlayer(); return; }
        if (f.y > 590) { flea = null; fleaT = 5 + Math.random() * 4; }
      }
      // scorpion
      if (!scorp && (level >= 2 || poisonMode)) { scorpT -= dt; if (scorpT <= 0) { const left = Math.random() < 0.5; scorp = { x: left ? -20 : 820, y: (3 + Math.floor(Math.random() * 14)) * CS + 10, vx: (left ? 1 : -1) * (100 + 6 * level) }; scorpT = (poisonMode ? 6 : 14) + Math.random() * 6; api.sfx('alarm'); } }
      else if (scorp) {
        const s = scorp; s.x += s.vx * dt; const r = cell(s.y), c = cell(s.x);
        if (c >= 0 && c < COLS && field[r][c] > 0 && !poison[r][c]) { poison[r][c] = true; api.fx.burst(c * CS + 10, r * CS + 10, '#d070ff', 4, 60, .3, 2); }
        if (Math.abs(s.x - pl.x) < 15 && Math.abs(s.y - pl.y) < 10) { killPlayer(); return; }
        if (s.x < -40 || s.x > 840) scorp = null;
      }
    }

    function draw(g) {
      const pal = PAL[palIdx()];
      g.fillStyle = pal.bg; g.fillRect(0, 0, 800, 570);
      g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 40; i++) g.fillRect((i * 193) % 800, (i * 89) % 430, 1.5, 1.5);
      // player zone tint
      const zg = g.createLinearGradient(0, ZONE * CS, 0, 570); zg.addColorStop(0, 'rgba(90,255,150,.0)'); zg.addColorStop(1, 'rgba(90,255,150,.1)'); g.fillStyle = zg; g.fillRect(0, ZONE * CS, 800, 130);
      g.strokeStyle = 'rgba(90,255,150,.18)'; g.setLineDash([6, 8]); g.beginPath(); g.moveTo(0, ZONE * CS); g.lineTo(800, ZONE * CS); g.stroke(); g.setLineDash([]);
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const h = field[r][c]; if (h > 0) g.drawImage(mushSprite(h, poison[r][c], palIdx()), c * CS, r * CS); }
      if (state === 'regrow') for (const q of queue) { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(q[1] * CS + 6, q[0] * CS + 6, 8, 8); }
      for (const ch of chains) for (let i = ch.length - 1; i >= 0; i--) {
        const s = ch[i], p = segPos(s), dx = s.nx > s.cx ? 1 : (s.nx < s.cx ? -1 : s.dir);
        drawSeg(g, p[0], p[1], i === 0, palIdx(), tt, dx, i, s.poison);
      }
      if (spider) drawSpider(g, spider.x, spider.y, tt);
      if (flea) drawFlea(g, flea.x, flea.y, tt, flea.hits > 0 || level >= 5);
      if (scorp) drawScorp(g, scorp.x, scorp.y, tt, scorp.vx > 0 ? 1 : -1);
      g.fillStyle = '#c8ffd8';
      for (const b of bullets) { g.fillStyle = 'rgba(140,255,190,.35)'; g.fillRect(b.x - 3, b.y - 2, 6, 16); g.fillStyle = '#fff'; g.fillRect(b.x - 1.5, b.y, 3, 12); }
      if (state !== 'dying' && state !== 'over') drawGun(g, pl.x, pl.y, SKINS[skinIdx], tt, muzzle);
      if (state === 'ready') api.text('WAVE ' + level, 400, 300, 24, '#fff', 'center', true);
      if (state === 'regrow') api.text('MUSHROOM REGROWTH +5', 400, 300, 16, '#aaffcc', 'center', true);
      if (useMouse) { g.strokeStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.arc(api.mouse.x, api.mouse.y, 8, 0, 6.3); g.stroke(); }
    }

    api.hud.lives = lives; api.hud.level = 1;
    newRun();
    return { update, draw };
  },
});
})();
