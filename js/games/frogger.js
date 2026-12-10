/* FROGGER - ULTIMATE ARCADE. Modes: Classic, Timed, Endless. */
(function () {
'use strict';
const C = 40, OY = 5, W = 800;
const rowY = r => OY + r * C;
const BAYS = [0, 1, 2, 3, 4].map(i => ({ cx: 80 + i * 160 }));
const SKINS = [
  { n: 'MEADOW', b: '#4c4', d: '#262', bl: '#cf8', s: '#8e8', e: '#ff8', u: 0 },
  { n: 'POISON', b: '#e43', d: '#822', bl: '#fc6', s: '#36f', e: '#fff', u: 5 },
  { n: 'GOLDEN', b: '#fc3', d: '#a60', bl: '#ffe', s: '#fff', e: '#f33', u: 15 },
  { n: 'GLACIER', b: '#6df', d: '#27a', bl: '#eff', s: '#fff', e: '#26f', u: 35 },
  { n: 'NINJA', b: '#445', d: '#112', bl: '#889', s: '#d22', e: '#f22', u: 70 },
];
const ROAD = [
  { row: 12, dir: 1, speed: 55, kind: 'car', w: 52, gaps: [230, 310, 260] },
  { row: 11, dir: -1, speed: 40, kind: 'dozer', w: 58, gaps: [210, 330] },
  { row: 10, dir: 1, speed: 80, kind: 'racer', w: 46, gaps: [370, 300, 420] },
  { row: 9, dir: -1, speed: 62, kind: 'van', w: 62, gaps: [240, 340] },
  { row: 8, dir: 1, speed: 48, kind: 'truck', w: 130, gaps: [300, 240] },
  { row: 7, dir: -1, speed: 92, kind: 'sport', w: 50, gaps: [400, 320] },
];
const RIVER = [
  { row: 5, dir: -1, speed: 46, kind: 'turtle', n: 3, gaps: [130, 110], dive: 2 },
  { row: 4, dir: 1, speed: 54, kind: 'log', w: 150, gaps: [150, 170] },
  { row: 3, dir: 1, speed: 82, kind: 'log', w: 250, gaps: [170, 200], croc: 3 },
  { row: 2, dir: -1, speed: 58, kind: 'turtle', n: 2, gaps: [150, 130], dive: 2 },
  { row: 1, dir: 1, speed: 42, kind: 'log', w: 120, gaps: [130, 150], croc: 5 },
];
const mod = (a, b) => ((a % b) + b) % b;

function buildLane(def, level, spMul) {
  const speed = def.speed * (1 + 0.09 * (level - 1)) * spMul;
  const isRiver = def.kind === 'log' || def.kind === 'turtle';
  const gScale = isRiver ? Math.min(1.3, 1 + 0.03 * (level - 1)) : Math.max(0.7, 1 - 0.035 * (level - 1));
  const w0 = def.kind === 'turtle' ? def.n * C : def.w;
  const items = []; let off = 0, i = 0;
  while (off < 1250 || items.length < 3) {
    let w = w0, croc = false;
    if (def.croc && level >= def.croc && i % 3 === 1) { croc = true; w = 190; }
    items.push({ off, w, croc, ph: Math.random() * 7, dives: def.dive && level >= def.dive && Math.random() < Math.min(0.9, 0.4 + level * 0.1) });
    off += w + def.gaps[i % def.gaps.length] * gScale; i++;
  }
  return { row: def.row, dir: def.dir, speed, kind: def.kind, items, span: off, scroll: 0, def };
}
const itemX = (L, it) => mod(it.off + L.scroll, L.span) - 160;
// 0 surface, 1 sinking/rising (safe), 2 underwater (unsafe)
function dive(it, t) { if (!it.dives) return 0; const c = (t + it.ph) % 7; return c < 4.2 ? 0 : c < 5 ? 1 : c < 6.2 ? 2 : 1; }
const mouthOpen = (it, t) => ((t + it.ph) % 4) < 2;

/* ---------- drawing helpers ---------- */
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function drawFrog(g, cx, cy, ang, st, sk, mode, t) {
  g.save(); g.translate(cx, cy); g.rotate(ang);
  const sc = 1 + st * 0.3; g.scale(sc, mode === 'splat' ? 0.35 * sc : sc); if (mode === 'splat') g.scale(1.5, 1);
  g.fillStyle = sk.d; // hind legs
  const ex = st * 7;
  for (const sx of [-1, 1]) {
    g.save(); g.translate(sx * 11, 7 + ex * 0.4); g.rotate(sx * (0.5 + st * 0.5)); g.beginPath(); g.ellipse(0, ex * 0.4, 4.5, 10 + ex * 0.6, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(sx * 1, 9 + ex * 0.8, 6, 3, 0, 0, 7); g.fill(); g.restore();
    g.beginPath(); g.ellipse(sx * 10, -8 - st * 3, 3, 6, sx * -0.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(sx * 12, -12 - st * 4, 4, 2.2, 0, 0, 7); g.fill();
  }
  const gr = g.createRadialGradient(-3, -4, 2, 0, 0, 17); gr.addColorStop(0, sk.b); gr.addColorStop(1, sk.d);
  g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 11, 14, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(0, -9, 9, 7, 0, 0, 7); g.fill();
  g.fillStyle = sk.s; g.globalAlpha = 0.7; for (const p of [[-4, 3], [4, 6], [0, -1], [-5, 9]]) { g.beginPath(); g.arc(p[0], p[1], 2, 0, 7); g.fill(); } g.globalAlpha = 1;
  g.fillStyle = sk.bl; g.beginPath(); g.ellipse(0, -4, 4, 3, 0, 0, 7); g.fill();
  for (const sx of [-1, 1]) {
    g.fillStyle = sk.b; g.beginPath(); g.arc(sx * 6, -14, 4.6, 0, 7); g.fill();
    if (mode === 'splat') { g.strokeStyle = '#000'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(sx * 6 - 2.5, -16.5); g.lineTo(sx * 6 + 2.5, -11.5); g.moveTo(sx * 6 + 2.5, -16.5); g.lineTo(sx * 6 - 2.5, -11.5); g.stroke(); }
    else { g.fillStyle = '#fff'; g.beginPath(); g.arc(sx * 6, -14.5, 3.4, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(sx * 6, -15.5, 1.9, 0, 7); g.fill(); }
  }
  g.restore();
}
function drawVehicle(g, L, x, y, t) {
  const k = L.kind, w = L.items[0].w, h = 28, d = L.dir; g.save(); g.translate(x + w / 2, y + 20); g.scale(d, 1);
  const wheel = (wx) => { g.fillStyle = '#111'; g.beginPath(); g.arc(wx, 14, 5, 0, 7); g.fill(); g.fillStyle = '#777'; g.beginPath(); g.arc(wx, 14, 2, 0, 7); g.fill(); };
  const body = (c1, c2, bx, by, bw, bh, r) => { const gr = g.createLinearGradient(0, by, 0, by + bh); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; rr(g, bx, by, bw, bh, r); g.fill(); };
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-w / 2 + 2, 11, w - 2, 6);
  if (k === 'car' || k === 'van' || k === 'sport') {
    const pal = k === 'car' ? ['#f55', '#a11'] : k === 'van' ? ['#eee', '#99a'] : ['#4af', '#14a'];
    body(pal[0], pal[1], -w / 2, -10, w, 22, 6); body('#89c', '#456', -w / 2 + w * 0.3, -15, w * 0.4, 9, 3);
    g.fillStyle = '#ffd'; g.fillRect(w / 2 - 4, -4, 4, 5); g.fillStyle = '#d22'; g.fillRect(-w / 2, -4, 3, 5);
    if (k === 'sport') { g.fillStyle = '#fff'; g.fillRect(-w / 2 + 4, 0, w - 8, 3); }
    wheel(-w / 2 + 11); wheel(w / 2 - 11);
  } else if (k === 'racer') {
    body('#fd3', '#a80', -w / 2, -6, w, 16, 7); body('#222', '#000', -4, -11, 12, 8, 3);
    g.fillStyle = '#fff'; g.font = 'bold 9px monospace'; g.textAlign = 'center'; g.fillText('7', 6, 6);
    g.fillStyle = '#111'; g.fillRect(-w / 2 - 2, -9, 5, 20); g.fillRect(w / 2 - 4, -8, 4, 18); wheel(-w / 2 + 9); wheel(w / 2 - 9);
  } else if (k === 'dozer') {
    body('#fb2', '#a60', -w / 2 + 12, -10, w - 12, 22, 4); body('#456', '#123', -w / 2 + 20, -16, 18, 9, 2);
    g.fillStyle = '#aaa'; g.fillRect(w / 2 - 4, -12, 6, 26); g.fillStyle = '#222'; rr(g, -w / 2 + 8, 6, w - 14, 9, 4); g.fill();
    g.fillStyle = '#555'; for (let i = 0; i < 5; i++) g.fillRect(-w / 2 + 12 + i * 8, 9, 4, 3);
  } else if (k === 'truck') {
    body('#dde', '#889', -w / 2, -15, w - 38, 28, 3); g.fillStyle = '#c22'; g.fillRect(-w / 2 + 6, -9, w - 50, 5);
    body('#3a7', '#164', w / 2 - 36, -10, 36, 23, 5); body('#9cf', '#58a', w / 2 - 14, -7, 10, 9, 2);
    g.fillStyle = '#ffd'; g.fillRect(w / 2 - 3, 4, 3, 4); wheel(-w / 2 + 14); wheel(-w / 2 + 34); wheel(w / 2 - 14); wheel(w / 2 - 28);
  }
  g.restore();
}
function drawLog(g, x, y, w) {
  const gr = g.createLinearGradient(0, y + 6, 0, y + 34); gr.addColorStop(0, '#b87a3e'); gr.addColorStop(0.5, '#8a5428'); gr.addColorStop(1, '#5a3418');
  g.fillStyle = 'rgba(0,0,0,.25)'; rr(g, x + 2, y + 10, w, 26, 11); g.fill();
  g.fillStyle = gr; rr(g, x, y + 6, w, 28, 12); g.fill();
  g.strokeStyle = 'rgba(40,20,5,.5)'; g.lineWidth = 1.5; for (let i = 0; i < w / 28; i++) { const lx = x + 20 + i * 28; g.beginPath(); g.moveTo(lx, y + 12); g.quadraticCurveTo(lx + 8, y + 20, lx, y + 28); g.stroke(); }
  g.fillStyle = '#d9a566'; for (const ex of [x + 6, x + w - 6]) { g.beginPath(); g.ellipse(ex, y + 20, 6, 12, 0, 0, 7); g.fill(); g.strokeStyle = '#7a4a22'; g.beginPath(); g.ellipse(ex, y + 20, 3, 7, 0, 0, 7); g.stroke(); }
}
function drawTurtles(g, L, it, x, y, t) {
  const st = dive(it, t), n = Math.round(it.w / C);
  for (let i = 0; i < n; i++) {
    const cx = x + i * C + 20, cy = y + 20, p = Math.sin(t * 3 + i + it.ph) * 2;
    g.save(); g.translate(cx, cy);
    const a = st === 2 ? 0.18 : st === 1 ? 0.65 : 1; g.globalAlpha = a;
    const sink = st === 1 ? 2 + Math.sin(t * 20) : 0; g.translate(0, sink);
    g.fillStyle = '#5a9a3a'; // head + flippers
    g.beginPath(); g.ellipse(L.dir * -15 * -1, p * 0.3, 6, 5, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(-8, -13 + p, 5, 3, 0.5, 0, 7); g.ellipse(8, -13 - p, 5, 3, -0.5, 0, 7); g.ellipse(-8, 13 - p, 5, 3, -0.5, 0, 7); g.ellipse(8, 13 + p, 5, 3, 0.5, 0, 7); g.fill();
    const gr = g.createRadialGradient(-3, -3, 2, 0, 0, 16); gr.addColorStop(0, '#6c4'); gr.addColorStop(1, '#264'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 15, 14, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(20,60,20,.7)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-6, -9); g.lineTo(6, -9); g.lineTo(10, 0); g.lineTo(6, 9); g.lineTo(-6, 9); g.lineTo(-10, 0); g.closePath(); g.moveTo(0, -9); g.lineTo(0, 9); g.moveTo(-10, 0); g.lineTo(10, 0); g.stroke();
    g.fillStyle = '#111'; g.beginPath(); g.arc(L.dir * -17 * -1 + (L.dir > 0 ? 0 : 0), -1.5, 1.2, 0, 7); g.fill();
    g.restore();
  }
  if (st === 2) { g.fillStyle = 'rgba(200,240,255,.5)'; for (let i = 0; i < n; i++) { g.beginPath(); g.arc(x + i * C + 20 + Math.sin(t * 5 + i) * 6, y + 20 - ((t * 20 + i * 9) % 18), 2, 0, 7); g.fill(); } }
}
function drawCroc(g, L, it, x, y, t) {
  const w = it.w, d = L.dir, open = mouthOpen(it, t); g.save(); g.translate(x + w / 2, y + 20); g.scale(d, 1);
  g.fillStyle = 'rgba(0,0,0,.25)'; rr(g, -w / 2 + 2, -8, w, 26, 10); g.fill();
  const gr = g.createLinearGradient(0, -13, 0, 13); gr.addColorStop(0, '#6a4'); gr.addColorStop(1, '#274'); g.fillStyle = gr;
  rr(g, -w / 2, -12, w - 40, 24, 11); g.fill(); // body
  g.beginPath(); g.moveTo(-w / 2 + 4, -8); g.lineTo(-w / 2 - 14, 0); g.lineTo(-w / 2 + 4, 8); g.fill(); // tail
  g.fillStyle = '#8c6'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-w / 2 + 14 + i * 20, -11); g.lineTo(-w / 2 + 20 + i * 20, -17); g.lineTo(-w / 2 + 26 + i * 20, -11); g.fill(); }
  // head at +x
  const hx = w / 2 - 44; g.fillStyle = '#3a6'; rr(g, hx, open ? -17 : -9, 44, open ? 8 : 9, 4); g.fill(); rr(g, hx, open ? 2 : 0, 44, open ? 8 : 9, 4); g.fill();
  if (open) { g.fillStyle = '#a22'; g.fillRect(hx + 4, -9, 38, 11); g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(hx + 5 + i * 7, -9); g.lineTo(hx + 8 + i * 7, -4); g.lineTo(hx + 11 + i * 7, -9); g.fill(); g.beginPath(); g.moveTo(hx + 5 + i * 7, 2); g.lineTo(hx + 8 + i * 7, -3); g.lineTo(hx + 11 + i * 7, 2); g.fill(); } }
  g.fillStyle = '#ff4'; g.beginPath(); g.arc(hx + 8, open ? -18 : -10, 3.5, 0, 7); g.fill(); g.fillStyle = '#000'; g.fillRect(hx + 7, open ? -20 : -12, 2, 5);
  g.restore();
}

Arcade.register({
  id: 'frogger', name: 'FROGGER', category: 'classic', color: '#6e4',
  tagline: 'Cross the road, ride the logs, reach home',
  modes: [
    { id: 'classic', name: 'CLASSIC', desc: 'Fill all 5 bays on 5 levels. Lives and a timer per frog.' },
    { id: 'timed', name: 'TIMED', desc: 'One 2-minute clock. Each home gives time, each death costs time.' },
    { id: 'endless', name: 'ENDLESS', desc: 'Never-ending, speed climbs with every frog saved.' },
  ],
  instructions: [
    'Hop your frog across a busy motorway and a dangerous river to reach one of the five home bays at the top. Cars, trucks and racers squash you; the water drowns you, so you must ride logs and turtles.',
    'Beware: some turtles dive underwater (they sink slowly, watch the shake), crocodiles snap their jaws (the head is deadly when the mouth is open, the back is safe), snakes patrol the median, and crocodiles sometimes hide in home bays. Bays already filled are blocked.',
    'Scoring: 10 per new row, 50 + time bonus per frog home, 200 for a fly in a bay, 1000 for clearing all 5 bays (double if you never died). Extra life every 10000 points. Unlock new frog skins by saving frogs across runs (press C).',
    'Hops are queued: press the next direction while hopping and it fires as soon as you land.',
  ],
  controls: [['ARROWS / WASD', 'Hop'], ['C', 'Change frog skin (unlockable)'], ['P / ESC', 'Pause']],
  achievements: [
    { id: 'home', name: 'Home Safe', desc: 'Get a frog home' },
    { id: 'roadkill', name: 'Road Pizza', desc: 'Get hit by a vehicle' },
    { id: 'splash', name: 'Swimming Lesson', desc: 'Fall into the water' },
    { id: 'fly', name: 'Fly Catcher', desc: 'Eat a bonus fly' },
    { id: 'level', name: 'Pond Cleared', desc: 'Fill all 5 bays' },
    { id: 'flawless', name: 'Untouched', desc: 'Clear a level without dying' },
    { id: 'speedy', name: 'Speedy Frog', desc: 'Reach a bay within 9 seconds' },
    { id: 'croc', name: 'Croc Rider', desc: 'Ride a crocodile back' },
    { id: 'lvl4', name: 'River Master', desc: 'Reach level 4' },
    { id: 'score10k', name: 'Ten Thousand', desc: 'Score 10000 points' },
    { id: 'frogs50', name: 'Amphibian Army', desc: 'Save 50 frogs in total' },
  ],
  music: { bpm: 140, root: 55, wave: 'square', bassWave: 'triangle', stepsPerBeat: 2, vol: 0.85,
    lead: [0, null, 4, null, 7, null, 4, null, 9, null, 7, null, 4, null, 2, null, 0, null, 4, null, 7, null, 12, null, 11, null, 9, null, 7, null, null, null,
      5, null, 9, null, 12, null, 9, null, 7, null, 11, null, 14, null, 11, null, 12, null, 9, null, 7, null, 4, null, 0, 2, 4, null, 0, null, null, null],
    bass: [0, null, 7, null, 0, null, 7, null, 5, null, 12, null, 5, null, 12, null, 7, null, 14, null, 7, null, 14, null, 0, null, 7, null, 0, null, 7, null,
      5, null, 12, null, 5, null, 12, null, 0, null, 7, null, 0, null, 7, null, 7, null, 14, null, 7, null, 14, null, 0, null, 7, null, 12, null, 7, null],
    perc: 'k.h.s.h.k.h.s.hs' },
  art(g, t) {
    const sky = g.createLinearGradient(0, 0, 0, 300); sky.addColorStop(0, '#103a2a'); sky.addColorStop(1, '#0a5a5a'); g.fillStyle = sky; g.fillRect(0, 0, 800, 600);
    g.fillStyle = '#145a9a'; g.fillRect(0, 160, 800, 160);
    g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { g.beginPath(); for (let x = 0; x <= 800; x += 20) g.lineTo(x, 175 + k * 26 + Math.sin(x / 40 + t * 2 + k) * 4); g.stroke(); }
    for (let i = 0; i < 6; i++) { const x = ((i * 190 + t * (i % 2 ? 40 : -40)) % 1000 + 1000) % 1000 - 100; drawLog(g, x, 180 + (i % 3) * 46, 150 + (i % 2) * 60); }
    g.fillStyle = '#2a2a38'; g.fillRect(0, 320, 800, 90); g.fillStyle = '#fd3'; for (let x = 0; x < 800; x += 60) g.fillRect(x, 363, 30, 4);
    const car = { kind: 'car', dir: 1, items: [{ w: 52 }] }, tr = { kind: 'truck', dir: -1, items: [{ w: 130 }] };
    drawVehicle(g, car, ((t * 80) % 900) - 80, 330, t); drawVehicle(g, tr, 800 - ((t * 60) % 1000), 365, t);
    g.fillStyle = '#2b8a2b'; g.fillRect(0, 130, 800, 30);
    const sk = SKINS[0]; g.save(); g.translate(400, 215 + Math.abs(Math.sin(t * 3)) * -20); g.scale(3.2, 3.2); drawFrog(g, 0, 0, 0, Math.abs(Math.sin(t * 3)), sk, '', t); g.restore();
  },
  create(api, modeId) {
    const timed = modeId === 'timed', endless = modeId === 'endless';
    let lives = timed ? null : (api.diff === 0 ? 5 : api.diff === 2 ? 3 : 4);
    let level = 1, spMul = (api.diff === 0 ? 0.85 : api.diff === 2 ? 1.2 : 1), homeSpeed = 1;
    let t = 0, state = 'play', stT = 0, deadType = '', lifeTime = 30, clock = 120, queue = -1, nextLife = 10000;
    let lanes = { road: [], river: [] }, bays = BAYS.map(b => ({ cx: b.cx, filled: false, fly: 0, croc: 0 })), snake = null;
    let frog = null, bestRow = 13, flyT = 6, diedThisLevel = false, banner = null, rideT = 0, spawnT = 0;
    let skin = api.save.get('skin', 0), totalHomes = api.save.get('homes', 0), homes = 0;
    if (skin >= SKINS.length || totalHomes < SKINS[skin].u) skin = 0;
    const bgLilies = []; for (let i = 0; i < 18; i++) bgLilies.push({ x: Math.random() * W, y: rowY(1) + Math.random() * 190, r: 4 + Math.random() * 5 });

    function lifeLimit() { return Math.max(20, 30 - (level - 1)); }
    function buildLevel() {
      lanes.road = ROAD.map(d => buildLane(d, level, spMul * homeSpeed)); lanes.river = RIVER.map(d => buildLane(d, level, spMul * homeSpeed));
      bays.forEach(b => { b.filled = false; b.fly = 0; b.croc = 0; });
      snake = level >= 2 ? { x: 100, dir: 1, speed: 60 + level * 8, w: 90 } : null; diedThisLevel = false;
    }
    function respawn() {
      frog = { x: 380, row: 13, hop: false, k: 0, x0: 380, r0: 13, dx: 0, dr: 0, ang: 0 }; bestRow = 13; queue = -1; lifeTime = lifeLimit(); spawnT = 0; state = 'play'; rideT = 0;
    }
    function frogY() { return frog.hop ? rowY(frog.r0 + frog.dr * frog.k) : rowY(frog.row); }
    function frogX() { return frog.hop ? frog.x0 + frog.dx * frog.k : frog.x; }
    function support() {
      const L = lanes.river.find(l => l.row === frog.row); if (!L) return null; const cx = frog.x + C / 2;
      for (const it of L.items) {
        const x = itemX(L, it);
        if (cx >= x - 2 && cx <= x + it.w + 2) {
          if (L.kind === 'turtle' && dive(it, t) === 2) return null;
          return { L, it, x };
        }
      } return null;
    }
    function die(type) {
      if (state !== 'play') return; state = 'dead'; deadType = type; stT = type === 'splash' ? 1.3 : 1.2; queue = -1; diedThisLevel = true;
      const x = frogX() + C / 2, y = frogY() + C / 2;
      if (type === 'splash') { api.sfx('splash'); api.fx.ring(x, y, '#8cf', 50, 0.6); api.fx.ring(x, y, '#fff', 30, 0.4); api.fx.burst(x, y, '#9df', 22, 140, 0.8, 4); api.unlock('splash'); frog.x = x - C / 2; }
      else if (type === 'car') { api.sfx('hit'); api.sfx('death'); api.fx.shake(8); api.fx.burst(x, y, '#6c4', 20, 150, 0.7, 4); api.fx.burst(x, y, '#cf6', 8, 100, 0.6, 3); api.fx.flash('#f44', 0.2); api.unlock('roadkill'); }
      else if (type === 'croc') { api.sfx('death'); api.sfx('hit'); api.fx.shake(6); api.fx.burst(x, y, '#f64', 18, 130, 0.7, 4); }
      else { api.sfx('death'); api.fx.shake(5); api.fx.burst(x, y, '#aaa', 14, 100, 0.7, 3); }
      if (timed) clock = Math.max(0, clock - 5);
    }
    function addPts(n) { api.addScore(n); if (api.score >= nextLife) { nextLife += 10000; if (lives != null) { lives++; api.hud.lives = lives; api.sfx('powerup'); api.fx.text(400, 300, '1UP!', '#f66', 26); } } if (api.score >= 10000) api.unlock('score10k'); }
    function tryHop(dir) {
      // dir 0 up,1 right,2 down,3 left
      let dx = 0, dr = 0; if (dir === 0) dr = -1; else if (dir === 2) dr = 1; else dx = dir === 1 ? C : -C;
      const nr = frog.row + dr; if (nr < 0 || nr > 13) return false;
      let nx = frog.x + dx; if (nx < 0 || nx > W - C) return false;
      frog.hop = true; frog.k = 0; frog.x0 = frog.x; frog.r0 = frog.row; frog.dx = dx; frog.dr = dr; frog.ang = dir * Math.PI / 2; frog.tx = nx; frog.tr = nr;
      api.sfx('jump'); return true;
    }
    function land() {
      frog.hop = false; frog.x = frog.tx; frog.row = frog.tr;
      if (frog.row < bestRow) { bestRow = frog.row; addPts(10); }
      if (frog.row === 0) {
        const cx = frog.x + C / 2, bay = bays.find(b => Math.abs(cx - b.cx) <= 38);
        if (!bay || bay.filled) { die('wall'); return; }
        if (bay.croc > 0) { die('croc'); return; }
        frog.x = bay.cx - C / 2;
        const bonus = 50 + Math.max(0, Math.floor(lifeTime)) * 10; bay.filled = true; homes++; totalHomes++; api.save.set('homes', totalHomes); if (totalHomes >= 50) api.unlock('frogs50');
        addPts(bonus); api.unlock('home'); if (spawnT < 9) api.unlock('speedy');
        api.sfx('bonus'); api.fx.burst(bay.cx, rowY(0) + 20, '#8f8', 24, 150, 0.9, 4); api.fx.ring(bay.cx, rowY(0) + 20, '#ff8', 50, 0.6); api.fx.text(bay.cx, rowY(0) + 40, '+' + bonus, '#fd5', 16);
        if (bay.fly > 0) { bay.fly = 0; addPts(200); api.unlock('fly'); api.fx.text(bay.cx, rowY(0) + 70, 'FLY +200', '#ff8', 16); api.sfx('coin'); }
        if (timed) { clock += 12; api.fx.text(400, 300, '+12 SEC', '#8ef', 20); }
        if (endless) homeSpeed *= 1.04;
        state = 'home'; stT = 0.8; queue = -1;
        if (bays.every(b => b.filled)) levelClear();
        return;
      }
      const row = frog.row;
      if (row >= 1 && row <= 5) {
        const s = support(); if (!s) { die('splash'); return; }         api.sfx('step');
      } else if (row >= 7 && row <= 12) { /* collision handled continuously */ } else api.sfx('step');
    }
    function levelClear() {
      state = 'levelup'; stT = 2.4; const flawless = !diedThisLevel; if (flawless) api.unlock('flawless'); api.unlock('level');
      const b = 1000 * (flawless ? 2 : 1); addPts(b); api.sfx('win'); api.fx.flash('#8f8', 0.35);
      banner = { str: 'LEVEL ' + level + ' CLEAR!', sub: '+' + b + (flawless ? ' FLAWLESS x2' : ''), t: 2.4 };
      for (let i = 0; i < 5; i++) api.fx.burst(BAYS[i].cx, 60, ['#f66', '#ff6', '#6f6', '#6ff', '#f6f'][i], 25, 200, 1.2, 4);
      if (!endless && !timed && level >= 5) { frog.hop = false; won = true; }
    }
    let won = false;
    buildLevel(); respawn(); api.hud.lives = lives; api.hud.level = level;

    return {
      dbg: () => ({ frog, lanes, bays, state, t, lifeTime, level, lives }),
      update(dt) {
        t += dt; spawnT += dt;
        if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; }
        api.hud.level = level;
        api.hud.extra = timed ? 'TIME ' + Math.ceil(clock) : 'HOME ' + bays.filter(b => b.filled).length + '/5';
        if (api.pressed('KeyC')) { let n = skin; for (let k = 0; k < SKINS.length; k++) { n = (n + 1) % SKINS.length; if (totalHomes >= SKINS[n].u) break; } skin = n; api.save.set('skin', skin); api.sfx('select'); api.fx.text(400, 300, 'SKIN: ' + SKINS[skin].n, '#fff', 16); }
        // lanes
        for (const L of lanes.road) L.scroll += L.dir * L.speed * dt;
        for (const L of lanes.river) L.scroll += L.dir * L.speed * dt;
        if (snake) { snake.x += snake.dir * snake.speed * dt; if (snake.x > W + 60) snake.dir = -1; if (snake.x < -150) snake.dir = 1; }
        // bay specials
        for (const b of bays) { if (b.fly > 0) b.fly -= dt; if (b.croc > 0) b.croc -= dt; }
        if (state === 'play' || state === 'home') {
          flyT -= dt; if (flyT <= 0) {
            flyT = 5 + Math.random() * 5; const empty = bays.filter(b => !b.filled && b.fly <= 0 && b.croc <= 0);
            if (empty.length) { const b = empty[Math.floor(Math.random() * empty.length)]; if (level >= 3 && Math.random() < 0.4) b.croc = 4; else b.fly = 5; }
          }
        }
        if (timed && state !== 'levelup') { clock -= dt; if (clock <= 0) { clock = 0; api.gameOver(true); state = 'dead'; stT = 99; return; } }
        if (state === 'dead') { stT -= dt; if (stT <= 0) { if (lives != null) { lives--; api.hud.lives = lives; if (lives <= 0) { api.gameOver(false); stT = 99; return; } } respawn(); } return; }
        if (state === 'home') { stT -= dt; if (stT <= 0 && state === 'home') respawn(); return; }
        if (state === 'levelup') { stT -= dt; if (stT <= 0) { if (won) { api.gameOver(true); stT = 99; return; } level++; api.hud.level = level; if (level === 4) api.unlock('lvl4'); buildLevel(); respawn(); } return; }
        // --- play
        if (!endless || true) { if (!timed) { lifeTime -= dt; if (lifeTime <= 5 && Math.floor(lifeTime + dt) !== Math.floor(lifeTime)) api.sfx('alarm'); if (lifeTime <= 0) { die('time'); return; } } }
        let want = -1; if (api.upPressed()) want = 0; else if (api.rightPressed()) want = 1; else if (api.downPressed()) want = 2; else if (api.leftPressed()) want = 3;
        if (want >= 0) { if (frog.hop) queue = want; else tryHop(want); }
        if (frog.hop) {
          frog.k += dt / 0.12;
          if (frog.k >= 1) { frog.k = 1; land(); if (state !== 'play') return; if (queue >= 0 && !frog.hop) { const q = queue; queue = -1; tryHop(q); } }
        } else if (queue >= 0) { const q = queue; queue = -1; tryHop(q); }
        // carry
        if (!frog.hop && frog.row >= 1 && frog.row <= 5) {
          const s = support(); if (!s) { die('splash'); return; }
          frog.x += s.L.dir * s.L.speed * dt; if (s.it.croc) { rideT += dt; if (rideT > 1.5) api.unlock('croc'); } else rideT = 0;
          if (s.it.croc && mouthOpen(s.it, t)) { const cx = frog.x + C / 2; if (s.L.dir > 0 ? cx >= s.x + s.it.w - 46 : cx <= s.x + 46) { die('croc'); return; } }
          if (frog.x < -22 || frog.x > W - 18) { die('splash'); return; }
        }
        // collisions: vehicles
        const fyc = frogY() + C / 2, fx1 = frogX() + 10, fx2 = frogX() + C - 10;
        for (const L of lanes.road) {
          if (Math.abs(fyc - (rowY(L.row) + 20)) > 22) continue;
          const w = L.items[0].w;
          for (const it of L.items) { const x = itemX(L, it); if (fx2 > x + 2 && fx1 < x + w - 2) { die('car'); return; } }
        }
        if (snake && Math.abs(fyc - (rowY(6) + 20)) < 16 && fx2 > snake.x + 8 && fx1 < snake.x + snake.w - 8) { die('hit'); return; }
        if (frog.row === 0 && !frog.hop) { /* handled in land */ }
        // landing in bay mid-hop handled at land(); also check river drift while hop target row is water
      },
      draw(g) {
        // background
        const wg = g.createLinearGradient(0, rowY(1), 0, rowY(6)); wg.addColorStop(0, '#0a3a7a'); wg.addColorStop(1, '#1a6ab0'); g.fillStyle = wg; g.fillRect(0, 0, W, rowY(6));
        g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; for (let r = 1; r <= 5; r++) { g.beginPath(); for (let x = 0; x <= W; x += 16) g.lineTo(x, rowY(r) + 10 + Math.sin(x / 30 + t * 1.5 + r * 1.7) * 3); g.stroke(); g.beginPath(); for (let x = 0; x <= W; x += 16) g.lineTo(x, rowY(r) + 30 + Math.sin(x / 24 - t * 1.2 + r) * 3); g.stroke(); }
        // hedge row 0
        g.fillStyle = '#0d4a1a'; g.fillRect(0, rowY(0), W, C);
        g.fillStyle = '#157a2a'; for (let x = 0; x < W; x += 20) { g.beginPath(); g.arc(x + 10, rowY(0) + 8 + (x / 20 % 2) * 4, 12, 0, 7); g.fill(); }
        for (const b of bays) {
          g.fillStyle = '#0a3a7a'; g.fillRect(b.cx - 40, rowY(0), 80, C); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(b.cx - 40, rowY(0) + 8 + Math.sin(t * 2 + b.cx) * 3, 80, 2);
          g.fillStyle = '#2a9a3a'; g.beginPath(); g.ellipse(b.cx, rowY(0) + 30, 30, 8, 0, 0, 7); g.fill();
          if (b.filled) drawFrog(g, b.cx, rowY(0) + 22, 0, 0, SKINS[skin], '', t);
          else if (b.fly > 0) { const fx = b.cx + Math.sin(t * 7) * 10, fy = rowY(0) + 18 + Math.cos(t * 9) * 6; g.fillStyle = '#222'; g.beginPath(); g.ellipse(fx, fy, 4, 3, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(200,240,255,.8)'; g.beginPath(); g.ellipse(fx - 3, fy - 4, 4, 2, -0.5, 0, 7); g.ellipse(fx + 3, fy - 4, 4, 2, 0.5, 0, 7); g.fill(); if (b.fly < 1.5 && Math.floor(t * 8) % 2) { g.strokeStyle = '#ff8'; g.strokeRect(b.cx - 36, rowY(0) + 2, 72, C - 4); } }
          else if (b.croc > 0) { const rise = Math.min(1, (4 - b.croc) * 3, b.croc * 3); g.save(); g.beginPath(); g.rect(b.cx - 40, rowY(0), 80, C); g.clip(); g.fillStyle = '#3a6'; rr(g, b.cx - 24, rowY(0) + C - 24 * rise, 48, 22, 8); g.fill(); g.fillStyle = '#ff4'; g.beginPath(); g.arc(b.cx - 12, rowY(0) + C - 24 * rise + 6, 4, 0, 7); g.arc(b.cx + 12, rowY(0) + C - 24 * rise + 6, 4, 0, 7); g.fill(); g.fillStyle = '#000'; g.fillRect(b.cx - 13, rowY(0) + C - 24 * rise + 3, 2, 6); g.fillRect(b.cx + 11, rowY(0) + C - 24 * rise + 3, 2, 6); g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) g.fillRect(b.cx - 20 + i * 7, rowY(0) + C - 24 * rise + 16, 3, 5); g.restore(); }
        }
        // median
        const mg = g.createLinearGradient(0, rowY(6), 0, rowY(7)); mg.addColorStop(0, '#3aa84a'); mg.addColorStop(1, '#1d6a2c'); g.fillStyle = mg; g.fillRect(0, rowY(6), W, C);
        g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 20; i++) { g.beginPath(); g.arc((i * 83) % W, rowY(6) + 8 + (i * 37) % 24, 1.6, 0, 7); g.fill(); }
        // road
        g.fillStyle = '#2b2d3a'; g.fillRect(0, rowY(7), W, C * 6); g.fillStyle = '#3a3d4c'; g.fillRect(0, rowY(7), W, 3); g.fillRect(0, rowY(13) - 3, W, 3);
        g.fillStyle = 'rgba(255,220,80,.55)'; for (let r = 8; r <= 12; r++) for (let x = 0; x < W; x += 60) g.fillRect(x + 8, rowY(r) - 1, 30, 2);
        // start
        const sg = g.createLinearGradient(0, rowY(13), 0, rowY(14)); sg.addColorStop(0, '#3aa84a'); sg.addColorStop(1, '#1d6a2c'); g.fillStyle = sg; g.fillRect(0, rowY(13), W, H0());
        // lanes: river items
        for (const L of lanes.river) {
          const y = rowY(L.row);
          for (const it of L.items) {
            const x = itemX(L, it); if (x > W + 5 || x + it.w < -5) continue;
            if (L.kind === 'turtle') drawTurtles(g, L, it, x, y, t); else if (it.croc) { drawCroc(g, L, it, x, y, t); } else drawLog(g, x, y, it.w);
          }
        }
        for (const L of lanes.road) {
          const y = rowY(L.row), w = L.items[0].w;
          for (const it of L.items) { const x = itemX(L, it); if (x > W + 5 || x + w < -5) continue; drawVehicle(g, L, x, y, t); }
        }
        if (snake) { const y = rowY(6) + 20; g.save(); g.translate(snake.x, y); g.strokeStyle = '#7c2'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 12; i++) g.lineTo(i * snake.w / 12, Math.sin(i * 0.9 + t * 8 * snake.dir) * 5); g.stroke(); g.strokeStyle = '#d33'; g.lineWidth = 2; g.setLineDash([5, 9]); g.stroke(); g.setLineDash([]); const hx = snake.dir > 0 ? snake.w : 0; g.fillStyle = '#9d3'; g.beginPath(); g.arc(hx, Math.sin(12 * 0.9 + t * 8 * snake.dir) * 5 * (snake.dir > 0 ? 1 : 0), 6, 0, 7); g.fill(); g.restore(); }
        // frog
        if (frog) {
          const sk = SKINS[skin], fx = frogX() + C / 2, fy = frogY() + C / 2;
          if (state === 'dead') {
            if (deadType === 'splash') { const k = Math.min(1, (1.3 - stT) / 0.9); g.save(); g.globalAlpha = 1 - k * 0.8; drawFrog(g, fx, fy + k * 10, frog.ang, 0, sk, '', t); g.restore(); g.strokeStyle = 'rgba(255,255,255,' + (0.8 - k * 0.7) + ')'; g.lineWidth = 2; g.beginPath(); g.ellipse(fx, fy + 8, 12 + k * 26, 5 + k * 12, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(fx, fy + 8, 4 + k * 40, 2 + k * 16, 0, 0, 7); g.stroke(); }
            else if (deadType === 'car') { g.fillStyle = 'rgba(140,40,30,.5)'; g.beginPath(); g.ellipse(fx, fy + 4, 24, 14, 0, 0, 7); g.fill(); drawFrog(g, fx, fy + 4, frog.ang, 0, sk, 'splat', t); }
            else { drawFrog(g, fx, fy, frog.ang + Math.PI * Math.min(1, (1.2 - stT) * 3), 0, sk, 'splat', t); }
          } else if (state !== 'home' || true) {
            if (state !== 'home') {
              const st = frog.hop ? Math.sin(Math.PI * frog.k) : 0;
              g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(fx, fy + 12, 11, 5, 0, 0, 7); g.fill();
              if (state === 'levelup') { /* hidden: frog is in bay */ } else drawFrog(g, fx, fy - st * 8, frog.ang, st, sk, '', t);
            }
          }
        }
        // timer bar
        if (!timed) { const p = Math.max(0, lifeTime / lifeLimit()); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(60, rowY(13) + 28, 680, 8); g.fillStyle = p > 0.3 ? '#8f5' : '#f54'; g.fillRect(60, rowY(13) + 28, 680 * p, 8); api.text('TIME', 30, rowY(13) + 32, 10, '#cfc', 'center'); }
        else { const p = Math.min(1, clock / 120); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(60, rowY(13) + 28, 680, 8); g.fillStyle = p > 0.2 ? '#6df' : '#f54'; g.fillRect(60, rowY(13) + 28, 680 * p, 8); api.text('CLOCK', 28, rowY(13) + 32, 10, '#cef', 'center'); }
        if (banner) { g.globalAlpha = Math.min(1, banner.t); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 240, W, 90); api.text(banner.str, W / 2, 275, 38, '#8f8', 'center', true); api.text(banner.sub, W / 2, 312, 18, '#fd5', 'center'); g.globalAlpha = 1; }
      },
    };
    function H0() { return 45; }
  },
});
})();
