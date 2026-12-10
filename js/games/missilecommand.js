/* MISSILE COMMAND - ULTIMATE ARCADE flagship. Modes: classic, survival, campaign. */
(function () {
'use strict';
const W = 800, H = 570, GY = 516, TAU = Math.PI * 2;
const SILO_X = [48, 400, 752];
const CITY_X = [118, 196, 274, 526, 604, 682];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rnd = (a, b) => a + Math.random() * (b - a);
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function rng(seed) { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

/* ------------------------------------------------------------- themes */
const THEMES = [
  { name: 'DUSTLINE', sky: ['#1a0a2a', '#7a2a44', '#ff9a4a'], stars: 40, orb: { x: 610, y: 300, r: 44, c: '255,210,120' }, far: '#5a2a48', near: '#2e1a30', ground: '#241618', top: '#5a3a2c', glow: '#ffcc66', bldg: '#2a1a28', fx: 'dust' },
  { name: 'FROZEN REACH', sky: ['#030c1c', '#0c3556', '#68aac4'], stars: 130, aurora: true, far: '#2c5a78', near: '#1a3550', ground: '#1a2c3e', top: '#a8d0e8', glow: '#aaf0ff', bldg: '#14283c', fx: 'snow' },
  { name: 'NEON METROPOLIS', sky: ['#05020f', '#1c0a40', '#5a1a78'], stars: 60, city: true, far: '#2a1050', near: '#180a34', ground: '#10081c', top: '#503080', glow: '#66ffee', bldg: '#160a2c', fx: 'none' },
  { name: 'EMBER FRONT', sky: ['#120303', '#4a0e08', '#e0501a'], stars: 20, lava: true, far: '#2c0c08', near: '#1c0805', ground: '#160a08', top: '#a83a14', glow: '#ffa040', bldg: '#200c0a', fx: 'ember' },
  { name: 'IRON TIDE', sky: ['#021420', '#06405a', '#2aa8a8'], stars: 70, orb: { x: 160, y: 120, r: 30, c: '210,255,255' }, far: '#0a3a4a', near: '#062a38', ground: '#06202c', top: '#1a7a88', glow: '#aaffee', bldg: '#08222e', fx: 'wave' },
  { name: 'LAST LIGHT', sky: ['#000008', '#10062a', '#3a0e60'], stars: 220, planet: true, far: '#281450', near: '#160c34', ground: '#120e28', top: '#6a44b0', glow: '#ffb0ff', bldg: '#150c30', fx: 'dust2' },
];
const REGION_DESC = ['Dust Frontier', 'Frozen Reach', 'Neon Metropolis', 'Ember Front', 'Iron Tide', 'Last Light'];

const bgCache = {};
function getBg(ti) {
  if (bgCache[ti]) return bgCache[ti];
  const th = THEMES[ti], r = rng(ti * 977 + 13), o = {};
  o.sky = mk(W, H); let c = o.sky.getContext('2d');
  let gr = c.createLinearGradient(0, 0, 0, GY + 10); gr.addColorStop(0, th.sky[0]); gr.addColorStop(0.55, th.sky[1]); gr.addColorStop(1, th.sky[2]);
  c.fillStyle = gr; c.fillRect(0, 0, W, H);
  for (let i = 0; i < th.stars; i++) { const a = 0.25 + r() * 0.7; c.fillStyle = 'rgba(255,255,255,' + a + ')'; const s = r() < 0.12 ? 2 : 1; c.fillRect(r() * W, r() * GY * 0.78, s, s); }
  if (th.orb) { const q = th.orb, rg = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r * 4); rg.addColorStop(0, 'rgba(' + q.c + ',0.5)'); rg.addColorStop(1, 'rgba(' + q.c + ',0)'); c.fillStyle = rg; c.fillRect(q.x - q.r * 4, q.y - q.r * 4, q.r * 8, q.r * 8); c.fillStyle = 'rgb(' + q.c + ')'; c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.fill(); }
  if (th.planet) { const px = 150, py = 210, pr = 82; const pg = c.createRadialGradient(px - 25, py - 25, 5, px, py, pr); pg.addColorStop(0, '#c890ff'); pg.addColorStop(0.6, '#5a2a9a'); pg.addColorStop(1, '#14082e'); c.fillStyle = pg; c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,200,255,0.5)'; c.lineWidth = 5; c.beginPath(); c.ellipse(px, py, pr * 1.7, pr * 0.3, -0.35, 0, TAU); c.stroke(); }
  o.far = mk(W + 60, 220); c = o.far.getContext('2d');
  gr = c.createLinearGradient(0, 0, 0, 220); gr.addColorStop(0, th.far); gr.addColorStop(1, th.near); c.fillStyle = gr;
  if (th.city) {
    for (let x = 0; x < W + 60; x += 0) { const w = 14 + r() * 26, h = 40 + r() * 130; c.fillStyle = th.far; c.fillRect(x, 220 - h, w, h);
      c.fillStyle = 'rgba(120,255,240,0.5)'; for (let yy = 220 - h + 5; yy < 214; yy += 7) for (let xx = x + 3; xx < x + w - 3; xx += 5) if (r() < 0.28) c.fillRect(xx, yy, 2, 3);
      if (r() < 0.3) { c.fillStyle = '#f48'; c.fillRect(x + w / 2, 220 - h - 8, 1, 8); } x += w + 2; }
  } else {
    const p1 = r() * 6, p2 = r() * 6, p3 = r() * 6; c.beginPath(); c.moveTo(0, 220);
    for (let x = 0; x <= W + 60; x += 6) c.lineTo(x, 220 - (60 + 42 * Math.sin(x * 0.011 + p1) + 26 * Math.sin(x * 0.027 + p2) + 12 * Math.sin(x * 0.07 + p3)));
    c.lineTo(W + 60, 220); c.closePath(); c.fill();
  }
  o.near = mk(W + 100, 120); c = o.near.getContext('2d'); c.fillStyle = th.near; { const p1 = r() * 6, p2 = r() * 6; c.beginPath(); c.moveTo(0, 120);
    for (let x = 0; x <= W + 100; x += 5) c.lineTo(x, 120 - (34 + 22 * Math.sin(x * 0.017 + p1) + 10 * Math.sin(x * 0.05 + p2))); c.lineTo(W + 100, 120); c.closePath(); c.fill(); }
  o.ground = mk(W, H - GY + 16); c = o.ground.getContext('2d');
  gr = c.createLinearGradient(0, 14, 0, H - GY + 16); gr.addColorStop(0, th.top); gr.addColorStop(0.18, th.ground); gr.addColorStop(1, '#000'); c.fillStyle = gr;
  c.beginPath(); c.moveTo(0, H); c.lineTo(0, 14); for (let x = 0; x <= W; x += 8) c.lineTo(x, 14 + Math.sin(x * 0.05) * 1.5 + r() * 2); c.lineTo(W, 14); c.lineTo(W, H); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 15); c.lineTo(W, 15); c.stroke();
  c.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 70; i++) c.fillRect(r() * W, 22 + r() * (H - GY - 6), 4 + r() * 14, 1);
  return (bgCache[ti] = o);
}
const spriteCache = {};
function citySprites(i, ti) {
  const key = i + ':' + ti; if (spriteCache[key]) return spriteCache[key];
  const th = THEMES[ti], r = rng(i * 131 + 7 + ti), out = {};
  out.alive = mk(60, 64); let c = out.alive.getContext('2d'); let x = 2;
  while (x < 54) {
    const w = 6 + (r() * 8 | 0), h = 12 + r() * 34; const gr = c.createLinearGradient(x, 62 - h, x + w, 62);
    gr.addColorStop(0, '#3a3a58'); gr.addColorStop(1, th.bldg); c.fillStyle = gr; c.fillRect(x, 62 - h, w, h);
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x, 62 - h, 1, h); c.fillRect(x, 62 - h, w, 1);
    for (let yy = 62 - h + 4; yy < 58; yy += 5) for (let xx = x + 2; xx < x + w - 2; xx += 4) { if (r() < 0.6) { c.fillStyle = th.glow; c.globalAlpha = 0.5 + r() * 0.5; c.fillRect(xx, yy, 2, 3); c.globalAlpha = 1; } }
    if (r() < 0.35) { c.fillStyle = '#9ab'; c.fillRect(x + w / 2, 62 - h - 7, 1, 7); c.fillStyle = '#f44'; c.fillRect(x + w / 2 - 1, 62 - h - 8, 2, 2); }
    x += w + 1;
  }
  c.fillStyle = th.top; c.globalAlpha = 0.6; c.fillRect(0, 61, 60, 3); c.globalAlpha = 1;
  out.ruin = mk(60, 64); c = out.ruin.getContext('2d'); x = 2;
  while (x < 54) { const w = 6 + (r() * 8 | 0), h = 3 + r() * 13; c.fillStyle = '#1a1620'; c.beginPath(); c.moveTo(x, 62); c.lineTo(x, 62 - h); c.lineTo(x + w * 0.3, 62 - h + 3 + r() * 4); c.lineTo(x + w * 0.6, 62 - h - r() * 3); c.lineTo(x + w, 62 - h + 4); c.lineTo(x + w, 62); c.fill();
    if (r() < 0.5) { c.fillStyle = '#ff6a20'; c.globalAlpha = 0.7; c.fillRect(x + 2, 62 - 3 - r() * 5, 2, 2); c.globalAlpha = 1; } x += w + 1; }
  out.glow = mk(120, 80); c = out.glow.getContext('2d'); const rg = c.createRadialGradient(60, 50, 0, 60, 50, 60); const gc = th.glow;
  rg.addColorStop(0, gc + 'aa'); rg.addColorStop(1, gc + '00'); c.fillStyle = rg; c.fillRect(0, 0, 120, 80);
  return (spriteCache[key] = out);
}
const BALLPAL = [
  [[255, 255, 240], [255, 200, 80], [255, 90, 20]], [[240, 255, 255], [110, 230, 255], [30, 120, 255]],
  [[240, 255, 220], [160, 255, 90], [40, 170, 40]], [[255, 240, 255], [255, 150, 255], [150, 60, 255]],
  [[255, 255, 230], [255, 225, 110], [230, 150, 10]], [[255, 230, 200], [255, 110, 60], [190, 20, 10]],
];
const ballCache = [];
function ballSpr(i) {
  if (ballCache[i]) return ballCache[i];
  const p = BALLPAL[i], s = mk(128, 128), c = s.getContext('2d'), q = (a, al) => 'rgba(' + a[0] + ',' + a[1] + ',' + a[2] + ',' + al + ')';
  const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, q(p[0], 1)); gr.addColorStop(0.28, q(p[0], 0.95)); gr.addColorStop(0.55, q(p[1], 0.88)); gr.addColorStop(0.86, q(p[2], 0.55)); gr.addColorStop(1, q(p[2], 0));
  c.fillStyle = gr; c.fillRect(0, 0, 128, 128);
  const r = rng(i * 31 + 5); c.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 9; k++) { const a = r() * TAU, d = 14 + r() * 26; const bg = c.createRadialGradient(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, 0, 64 + Math.cos(a) * d, 64 + Math.sin(a) * d, 16); bg.addColorStop(0, q(p[1], 0.3)); bg.addColorStop(1, q(p[1], 0)); c.fillStyle = bg; c.fillRect(0, 0, 128, 128); }
  c.strokeStyle = q(p[0], 0.45); c.lineWidth = 2; c.beginPath(); c.arc(64, 64, 54, 0, TAU); c.stroke();
  return (ballCache[i] = s);
}
let headSpr = null;
function headGlow() { if (headSpr) return headSpr; headSpr = mk(32, 32); const c = headSpr.getContext('2d'), gr = c.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,170,90,0.8)'); gr.addColorStop(1, 'rgba(255,60,20,0)'); c.fillStyle = gr; c.fillRect(0, 0, 32, 32); return headSpr; }

const BLASTS = [{ name: 'FLARE', req: null, desc: 'default' }, { name: 'PLASMA', req: 'chain5', desc: 'Chain Reaction' }, { name: 'TOXIC', req: 'flawless', desc: 'Flawless Defence' }, { name: 'NOVA', req: 'campaign', desc: 'Liberator' }, { name: 'GOLD', req: 'score25k', desc: 'Big Score' }];
const CROSSES = [{ name: 'CROSS', req: null, desc: 'default' }, { name: 'RING', req: 'first', desc: 'First Intercept' }, { name: 'DIAMOND', req: 'mirv', desc: 'Splitter' }, { name: 'STAR', req: 'wave5', desc: 'Hold the Line' }, { name: 'BRACKETS', req: 'smart', desc: 'Outsmarted' }];

function drawCross(g, x, y, style, t, col) {
  g.save(); g.translate(x, y); g.lineCap = 'round';
  for (let pass = 0; pass < 2; pass++) {
    g.strokeStyle = pass ? col : 'rgba(0,0,0,0.65)'; g.lineWidth = pass ? 1.8 : 4; g.beginPath();
    if (style === 0) { g.moveTo(-15, 0); g.lineTo(-5, 0); g.moveTo(5, 0); g.lineTo(15, 0); g.moveTo(0, -15); g.lineTo(0, -5); g.moveTo(0, 5); g.lineTo(0, 15); g.moveTo(1.5, 0); g.arc(0, 0, 1.5, 0, TAU); }
    else if (style === 1) { g.arc(0, 0, 10, 0, TAU); for (let k = 0; k < 4; k++) { const a = t * 1.5 + k * 1.5708; g.moveTo(Math.cos(a) * 10, Math.sin(a) * 10); g.lineTo(Math.cos(a) * 17, Math.sin(a) * 17); } }
    else if (style === 2) { g.moveTo(0, -13); g.lineTo(13, 0); g.lineTo(0, 13); g.lineTo(-13, 0); g.closePath(); g.moveTo(-3, 0); g.lineTo(3, 0); g.moveTo(0, -3); g.lineTo(0, 3); }
    else if (style === 3) { const p = 15 + Math.sin(t * 6) * 2; g.moveTo(-p, 0); g.lineTo(p, 0); g.moveTo(0, -p); g.lineTo(0, p); g.moveTo(-7, -7); g.lineTo(7, 7); g.moveTo(7, -7); g.lineTo(-7, 7); g.moveTo(5, 0); g.arc(0, 0, 5, 0, TAU); }
    else { for (let sx = -1; sx <= 1; sx += 2) for (let sy = -1; sy <= 1; sy += 2) { g.moveTo(sx * 14, sy * 6); g.lineTo(sx * 14, sy * 14); g.lineTo(sx * 6, sy * 14); } g.moveTo(1.5, 0); g.arc(0, 0, 1.5, 0, TAU); }
    g.stroke();
  }
  g.restore();
}

/* ----------------------------------------------------------- the game */
Arcade.register({
  id: 'missilecommand', name: 'MISSILE COMMAND', category: 'missile', color: '#ff8844',
  tagline: 'Six cities. Three silos. One sky full of fire.',
  modes: [
    { id: 'classic', name: 'CLASSIC', desc: 'Endless escalating waves. Upgrade between waves.' },
    { id: 'survival', name: 'SURVIVAL', desc: 'No pauses. Ammo trickles back. Free upgrades. Hold out!' },
    { id: 'campaign', name: 'CAMPAIGN', desc: '6 regions, 18 waves, boss dreadnoughts. Win to be crowned.' },
  ],
  instructions: [
    'Enemy ICBMs rain down on your six cities and three missile silos. Aim with the mouse and click (or move the crosshair with the arrow keys and press SPACE) to launch interceptors. Each interceptor detonates at the crosshair and leaves an expanding fireball that destroys any warhead it touches.',
    'CHAIN REACTIONS: every enemy destroyed erupts into its own fireball, which can destroy more. Lead your targets and set off cascades for big score multipliers. Silos hold limited ammo and a ruined silo is silent until repaired. Keys 1-3 force a silo, otherwise the nearest one fires.',
    'Beware MIRV warheads that split into many, bombers and satellites that drop warheads, armoured heavies, and smart bombs that dodge fireballs. After each wave cities and spare ammo score bonuses, you earn salvage credits for the depot (blast size, speed, ammo, shield dome, EMP, city rebuild), and a bonus city rebuilds every 10,000 points.',
    'Unlock new blast styles and crosshairs with achievements. Press B and N in game to cycle them.',
  ],
  controls: [['MOUSE', 'Aim and click to fire'], ['ARROWS / WASD', 'Move crosshair'], ['SPACE Z X C', 'Fire interceptor'], ['1 2 3', 'Choose silo (again = auto)'], ['E / V', 'EMP pulse'], ['B / N', 'Blast style / crosshair'], ['P / ESC', 'Pause']],
  achievements: [
    { id: 'first', name: 'First Intercept', desc: 'Destroy an enemy warhead' },
    { id: 'chain5', name: 'Chain Reaction', desc: '5 kills from one interceptor' },
    { id: 'chain10', name: 'Domino Master', desc: '10 kills from one interceptor' },
    { id: 'mirv', name: 'Splitter', desc: 'Kill a MIRV before it splits' },
    { id: 'bomber', name: 'Air Superiority', desc: 'Shoot down a bomber' },
    { id: 'smart', name: 'Outsmarted', desc: 'Destroy a smart bomb' },
    { id: 'flawless', name: 'Flawless Defence', desc: 'Clear wave 3+ losing no city' },
    { id: 'wave5', name: 'Hold the Line', desc: 'Survive 5 waves' },
    { id: 'wave10', name: 'Veteran Commander', desc: 'Survive 10 waves' },
    { id: 'score25k', name: 'Big Score', desc: 'Reach 25,000 points' },
    { id: 'thrifty', name: 'Thrifty', desc: 'Clear wave 3+ with 18+ missiles left' },
    { id: 'dome', name: 'Dome Sweet Dome', desc: 'Absorb 5 hits with the shield' },
    { id: 'emp', name: 'Pulse Master', desc: 'EMP-kill 8+ enemies at once' },
    { id: 'phoenix', name: 'Phoenix', desc: 'Rebuild a city with a bonus city' },
    { id: 'boss', name: 'Dreadnought Down', desc: 'Destroy a campaign boss' },
    { id: 'campaign', name: 'Liberator', desc: 'Win the campaign' },
    { id: 'survive3', name: 'Siege Survivor', desc: 'Last 3 minutes in Survival' },
  ],
  music: { bpm: 112, root: 45, wave: 'sawtooth', bassWave: 'square', stepsPerBeat: 2, vol: 0.9,
    lead: [0, null, 3, null, 7, null, 3, null, 0, null, 3, null, 8, null, 7, null, -2, null, 2, null, 5, null, 2, null, -2, null, 2, null, 6, null, 5, null,
      0, null, null, 7, null, 12, null, 7, null, 3, null, 7, null, 10, null, null, null, 8, null, 7, null, 3, 5, null, 3, null, 0, null, -1, null, null, null],
    bass: [0, null, 0, 0, null, 0, null, 0, 0, null, 0, 0, null, 0, null, 0, -2, null, -2, -2, null, -2, null, -2, -4, null, -4, -4, null, -5, null, -5],
    perc: 'k...h.s.k.h.k.s.' },
  art(g, t) {
    let gr = g.createLinearGradient(0, 0, 0, 330); gr.addColorStop(0, '#05020f'); gr.addColorStop(0.6, '#3a0e30'); gr.addColorStop(1, '#d8602a'); g.fillStyle = gr; g.fillRect(0, 0, 800, 600);
    g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { g.globalAlpha = 0.3 + 0.4 * Math.abs(Math.sin(t + i)); g.fillRect((i * 193) % 800, (i * 71) % 200, 2, 2); } g.globalAlpha = 1;
    const gy = 330;
    for (let i = 0; i < 7; i++) {
      const ph = (t * 0.28 + i / 7) % 1, sx = (i * 137 + 60) % 800, tx = 80 + ((i * 211 + 40) % 640), hp = Math.min(1, ph / 0.78);
      const hx = sx + (tx - sx) * hp, hy = -20 + (gy + 20) * hp;
      g.strokeStyle = 'rgba(255,120,90,0.7)'; g.lineWidth = 4; g.beginPath(); g.moveTo(sx, -20); g.lineTo(hx, hy); g.stroke();
      if (ph < 0.78) { g.fillStyle = '#fff'; g.beginPath(); g.arc(hx, hy, 6, 0, TAU); g.fill(); }
      else { const k = (ph - 0.78) / 0.22, r = 70 * Math.sin(k * 3.14159); const bg = g.createRadialGradient(tx, gy - 20, 0, tx, gy - 20, r + 1); bg.addColorStop(0, 'rgba(255,255,220,0.95)'); bg.addColorStop(0.5, 'rgba(255,160,50,0.8)'); bg.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = bg; g.beginPath(); g.arc(tx, gy - 20, r + 1, 0, TAU); g.fill(); }
    }
    for (let i = 0; i < 3; i++) {
      const ph = (t * 0.5 + i / 3) % 1, tx = 200 + i * 200 + Math.sin(i * 3) * 30, ty = 120 + 60 * Math.cos(i * 2), sx = i === 1 ? 400 : (i === 0 ? 60 : 740);
      const px = sx + (tx - sx) * Math.min(1, ph / 0.5), py = gy + (ty - gy) * Math.min(1, ph / 0.5);
      g.strokeStyle = 'rgba(120,230,255,0.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(sx, gy); g.lineTo(px, py); g.stroke();
      if (ph > 0.5) { const k = (ph - 0.5) / 0.5, r = 90 * Math.sin(k * 3.14159); const bg = g.createRadialGradient(tx, ty, 0, tx, ty, r + 1); bg.addColorStop(0, 'rgba(255,255,255,1)'); bg.addColorStop(0.4, 'rgba(120,230,255,0.8)'); bg.addColorStop(1, 'rgba(30,100,255,0)'); g.fillStyle = bg; g.beginPath(); g.arc(tx, ty, r + 1, 0, TAU); g.fill(); }
    }
    g.fillStyle = '#12081a'; g.fillRect(0, gy, 800, 300);
    g.fillStyle = '#ffd070'; for (let i = 0; i < 6; i++) { const cx = 100 + i * 110 + (i > 2 ? 80 : 0); for (let b = 0; b < 4; b++) { const bh = 30 + ((i * 7 + b * 13) % 40), bx = cx + b * 14; g.fillStyle = '#1c1030'; g.fillRect(bx, gy - bh, 12, bh); g.fillStyle = '#ffd070'; for (let yy = gy - bh + 4; yy < gy - 3; yy += 7) g.fillRect(bx + 3, yy, 3, 3); } }
    g.fillStyle = '#2a1a36'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc([60, 400, 740][i], gy, 26, Math.PI, 0); g.fill(); }
  },

  create(api, modeId) {
    const dm = api.diffMul, MODE = modeId;
    const up = { blast: 0, speed: 0, ammo: 0, shield: 0, emp: 0 };
    const COSTS = { blast: [12, 18, 26, 36, 50], speed: [10, 16, 24, 34, 46], ammo: [14, 22, 32, 44], shield: [20, 30, 42], emp: [14, 18, 24] };
    const MAXL = { blast: 5, speed: 5, ammo: 4, shield: 3, emp: 3 };
    let credits = 0, wave = 0, region = 0, themeIdx = 0, time = 0, phase = 'banner', phaseT = 0, overT = 0;
    let cx = 400, cy = 250, lastMx = -1, lastMy = -1, selSilo = -1;
    let enemies = [], air = [], shots = [], balls = [], smoke = [], craters = [], amb = [], queue = [], waveT = 0, boss = null;
    let bossDefeated = false, bid = 0, shield = 0, shieldHits = 0, bonusCities = 0, nextBonus = 10000, cityLost = false, kills = 0, waveKills = 0, waveEarned = 0;
    let bannerT = 0, bannerTxt = '', bannerSub = '', alertT = 0, alertTxt = '', seen = {}, sndCd = 0, ammoWarnT = 0, musicT = 0, danger = 1, survT = 0, survStage = 0, survSpawn = 1, survAir = 14, sirenT = 0;
    let shopSel = 0, shopMsg = '', shopMsgT = 0, lastShopMx = -1, lastShopMy = -1, shopRows = [];
    let tally = null, cd = 0, shotFlash = 0, skyFlash = 0;
    const cities = CITY_X.map((x, i) => ({ x, i, alive: true, sprs: null, smokeT: 0, flash: 0 }));
    const silos = SILO_X.map((x, i) => ({ x, i, ammo: 0, alive: true, ang: -1.57, recoil: 0, repair: 0 }));
    let blastStyle = api.save.get('blast', 0), crossStyle = api.save.get('cross', 0);
    const unl = (list, i) => !list[i].req || api.hasAch(list[i].req);
    if (!unl(BLASTS, blastStyle)) blastStyle = 0; if (!unl(CROSSES, crossStyle)) crossStyle = 0;
    for (let i = 0; i < 46; i++) amb.push({ x: Math.random() * W, y: Math.random() * GY, s: Math.random() * 2 + 0.6, p: Math.random() * 6 });

    const blastR = () => 40 + 7 * up.blast;
    const shotSpeed = () => 400 * (1 + 0.17 * up.speed);
    const ammoCap = () => 10 + 2 * up.ammo;
    const aliveCities = () => cities.reduce((n, c) => n + (c.alive ? 1 : 0), 0);
    const totalAmmo = () => silos.reduce((n, s) => n + (s.alive ? s.ammo : 0), 0);
    const level = () => MODE === 'survival' ? survStage : wave;
    const mult = () => Math.min(6, 1 + Math.floor((level() - 1) / 2));
    function sfxCd(n, cdv) { if (sndCd > 0) return; sndCd = cdv || 0.06; api.sfx(n); }
    function addScore(n) {
      api.addScore(n);
      if (api.score >= 25000) api.unlock('score25k');
      while (api.score >= nextBonus) { nextBonus += 10000; bonusCities++; api.fx.text(W / 2, 200, 'BONUS CITY EARNED', '#6f8', 18); api.sfx('powerup'); if (MODE === 'survival') applyBonusCities(); }
    }
    function applyBonusCities() {
      while (bonusCities > 0) { const dead = cities.filter(c => !c.alive); if (!dead.length) break; const c = dead[(Math.random() * dead.length) | 0]; c.alive = true; bonusCities--; api.unlock('phoenix'); api.sfx('bonus'); api.fx.burst(c.x, GY - 20, '#6f8', 24, 140, 0.8, 3); api.fx.text(c.x, GY - 50, 'CITY REBUILT', '#6f8', 13); }
    }
    function setTheme(ti) {
      themeIdx = ti; getBg(ti); cities.forEach(c => { c.sprs = citySprites(c.i, ti); });
      amb.forEach(a => { a.x = Math.random() * W; a.y = Math.random() * GY; });
    }

    /* ------------------------------------------------ wave plan */
    function pickType(L, reg) {
      const r = Math.random();
      let mp = L >= 2 ? Math.min(0.3, 0.05 * (L - 1)) : 0, hp = L >= 7 ? Math.min(0.25, 0.03 * (L - 5)) : 0, sp = L >= 5 ? Math.min(0.18, 0.03 * (L - 3)) : 0;
      if (reg === 1) mp += 0.1; if (reg === 3) hp += 0.12; if (reg === 4) sp += 0.08; if (reg === 5) { mp += 0.05; hp += 0.05; sp += 0.05; }
      if (reg === 3 && L < 7) hp = Math.max(hp, 0.1);
      if (r < mp) return 'mirv'; if (r < mp + hp) return 'heavy'; if (r < mp + hp + sp) return 'smart'; return 'icbm';
    }
    function buildPlan(L, reg) {
      const items = []; let n = Math.min(54, Math.round((7 + 2 * L) * Math.sqrt(dm)));
      const isBoss = MODE === 'campaign' && wave % 3 === 0; if (isBoss) n = Math.round(n * 0.55);
      for (let i = 0; i < n; i++) items.push(pickType(L, reg));
      let nb = L >= 3 ? Math.min(5, Math.floor((L - 1) / 2)) : 0, ns = L >= 4 ? Math.min(3, Math.floor((L - 2) / 3)) : 0;
      if (reg === 2) ns += 1; if (reg === 4 || reg === 0) nb += (L >= 2 ? 1 : 0); if (isBoss) { nb = Math.min(nb, 1); ns = Math.min(ns, 1); }
      for (let i = 0; i < nb; i++) items.push('bomber'); for (let i = 0; i < ns; i++) items.push('sat');
      for (let i = items.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; const t = items[i]; items[i] = items[j]; items[j] = t; }
      const gap = clamp(2.3 - 0.08 * L, 0.5, 2.3) / Math.sqrt(dm), q = []; let t = 2.2;
      for (const type of items) { q.push({ t, type }); t += Math.random() < 0.25 ? 0.15 : gap * (0.5 + Math.random()); }
      return q;
    }
    const missileSpeed = L => Math.min(125, 34 + 3.4 * L) * Math.sqrt(dm) * (region === 1 && MODE === 'campaign' ? 1.12 : 1);

    function startWave() {
      wave++; region = Math.floor((wave - 1) / 3); if (region > 5) region = 5;
      if (MODE === 'campaign') setTheme(region); else setTheme(Math.floor((wave - 1) / 2) % 6);
      enemies = []; air = []; shots = []; boss = null; bossDefeated = false; cityLost = false; waveKills = 0; waveEarned = 0;
      silos.forEach(s => { s.alive = true; s.repair = 0; s.ammo = ammoCap(); });
      shield = up.shield * 2; shieldHits = 0;
      queue = buildPlan(wave, MODE === 'campaign' ? region : -1);
      if (MODE === 'campaign' && wave % 3 === 0) { boss = { x: 400, y: 78, dir: 1, hp: 10 + 4 * region, max: 10 + 4 * region, t: 3, dying: 0, flash: 0 }; }
      phase = 'banner'; bannerT = 2.8; waveT = 0;
      bannerTxt = (MODE === 'campaign' && wave % 3 === 1 ? 'REGION ' + (region + 1) + ': ' + THEMES[region].name : 'WAVE ' + wave);
      bannerSub = MODE === 'campaign' ? (wave % 3 === 0 ? 'BOSS: DREADNOUGHT  -  ' + REGION_DESC[region] : REGION_DESC[region] + '  -  WAVE ' + wave) : (wave === 1 ? 'DEFEND THE CITIES' : 'MULTIPLIER x' + mult());
      if (wave === 1 && MODE !== 'campaign') bannerSub = 'DEFEND THE CITIES';
      api.sfx('siren'); api.hud.level = wave;
    }
    function startSurvival() {
      survStage = 1; setTheme(0); silos.forEach(s => { s.ammo = ammoCap(); }); phase = 'banner'; bannerT = 2.6; bannerTxt = 'SURVIVAL'; bannerSub = 'NO MERCY - NO BREAKS'; api.hud.level = 1; api.sfx('siren');
    }

    /* ------------------------------------------------ spawning */
    function pickTarget() {
      const t = []; cities.forEach(c => { if (c.alive) t.push(c.x); }); silos.forEach(s => { if (s.alive) t.push(s.x); });
      if (!t.length || Math.random() < 0.1) return rnd(30, W - 30);
      return t[(Math.random() * t.length) | 0] + rnd(-6, 6);
    }
    function alertOnce(type, txt) { if (seen[type]) return; seen[type] = 1; alertT = 2.6; alertTxt = txt; api.sfx('alarm'); }
    function spawnMissile(type, x, y, spdMul) {
      const L = level(), spd = missileSpeed(L) * (spdMul || 1) * (type === 'smart' ? 1.05 : type === 'heavy' ? 0.8 : 1) * rnd(0.9, 1.1), tx = pickTarget();
      const e = { type, x, y, tx, ty: GY, speed: spd, vx: 0, vy: 0, hp: type === 'heavy' ? 2 : 1, pts: [x, y], dodgeT: 0, dodgeCD: 0, splitY: rnd(150, 270), id: ++bid, hitBy: 0, dead: false, dodging: false };
      aim(e); enemies.push(e);
      if (type === 'mirv') alertOnce('mirv', 'MIRV WARHEADS - THEY SPLIT!'); else if (type === 'smart') alertOnce('smart', 'SMART BOMBS - THEY DODGE!'); else if (type === 'heavy') alertOnce('heavy', 'ARMOURED WARHEADS - 2 HITS');
      return e;
    }
    function aim(e) { const a = Math.atan2(e.ty - e.y, e.tx - e.x); e.vx = Math.cos(a) * e.speed; e.vy = Math.sin(a) * e.speed; }
    function spawnAir(kind) {
      const dir = Math.random() < 0.5 ? 1 : -1, L = level();
      air.push({ kind, x: dir > 0 ? -40 : W + 40, y: kind === 'bomber' ? rnd(95, 200) : rnd(55, 100), vx: dir * (kind === 'bomber' ? 62 + 3 * Math.min(L, 12) : 34 + L), dir, dropT: rnd(1, 2), id: ++bid, drops: 0, dead: false });
      alertOnce(kind, kind === 'bomber' ? 'BOMBER INBOUND!' : 'ORBITAL PLATFORM OVERHEAD!');
    }
    function spawnFrom(type) {
      if (type === 'bomber' || type === 'sat') spawnAir(type);
      else spawnMissile(type, rnd(25, W - 25), -6);
    }

    /* ------------------------------------------------ explosions */
    function addBall(x, y, R, owner, root, depth, style) {
      const b = { x, y, R, t: 0, owner, root, depth, id: ++bid, bossHit: false, style: style == null ? (owner === 'e' ? 5 : blastStyle) : style, life: owner === 'e' ? 0.9 : 1.4, r: 0 };
      balls.push(b); return b;
    }
    function ballR(b) { const G = b.owner === 'e' ? 0.3 : 0.45, S = b.owner === 'e' ? 0.35 : 0.6, Hd = b.life - G - S; if (b.t < G) { const k = b.t / G; return b.R * (1 - (1 - k) * (1 - k)); } if (b.t < G + Hd) return b.R; const k = (b.t - G - Hd) / S; return b.R * Math.max(0, 1 - k * k); }
    function craterAt(x) { craters.push({ x, r: rnd(12, 22) }); if (craters.length > 26) craters.shift(); }
    function killCity(c) {
      c.alive = false; cityLost = true; c.smokeT = 0; api.sfx('bigexplode'); api.fx.shake(16); api.fx.flash('#ff6030', 0.3);
      api.fx.burst(c.x, GY - 16, '#ffb040', 36, 220, 0.9, 4); api.fx.burst(c.x, GY - 16, '#ff4020', 22, 130, 1.1, 5); api.fx.ring(c.x, GY - 16, '#ff8040', 80, 0.6);
      if (aliveCities() === 0 && phase !== 'over') { phase = 'over'; overT = 2.0; }
    }
    function killSilo(s) { s.alive = false; s.ammo = 0; s.repair = 22; api.sfx('bigexplode'); api.fx.shake(14); api.fx.burst(s.x, GY - 10, '#ffd060', 30, 200, 0.9, 4); api.fx.text(s.x, GY - 50, 'SILO DOWN', '#f66', 13); }
    function impact(e, x) {
      addBall(x, GY - 4, 30, 'e', null, 0); craterAt(x); api.fx.shake(5); sfxCd('thud', 0.08);
      api.fx.burst(x, GY - 4, '#ff8a40', 14, 150, 0.6, 3);
      for (const c of cities) if (c.alive && Math.abs(c.x - x) < 30) killCity(c);
      for (const s of silos) if (s.alive && Math.abs(s.x - x) < 26) killSilo(s);
    }
    function scoreFor(type) { return type === 'smart' ? 125 : type === 'mirv' ? 50 : type === 'heavy' ? 40 : type === 'bomber' || type === 'sat' ? 100 : 25; }
    function killEnemy(e, f, noChain) {
      if (e.dead) return; e.dead = true; kills++; waveKills++; credits += type1(e.type); waveEarned += type1(e.type);
      const depth = f ? f.depth : 0, root = f ? f.root : null; const m = mult(), pts = scoreFor(e.type) * m;
      addScore(pts); api.unlock('first');
      if (e.type === 'mirv') api.unlock('mirv'); if (e.type === 'smart') api.unlock('smart');
      if (root) { root.kills++; if (root.kills >= 5) api.unlock('chain5'); if (root.kills >= 10) api.unlock('chain10'); }
      const big = e.type === 'heavy' || e.type === 'smart' || e.type === 'mirv';
      api.fx.burst(e.x, e.y, '#ffd0a0', big ? 16 : 9, 130, 0.55, 3); sfxCd('explode', 0.05);
      if (root && root.kills >= 3 && !noChain) api.fx.text(e.x, e.y - 14, 'CHAIN x' + root.kills + '  +' + pts, '#8ff', 14); else api.fx.text(e.x, e.y - 8, '+' + pts, '#ffe', 11);
      if (!noChain && f) addBall(e.x, e.y, Math.max(26, f.R * 0.85), 'p', root, depth + 1, f.style);
      else if (!f) addBall(e.x, e.y, 26, 'p', { kills: 0 }, 0);
    }
    function type1(t) { return t === 'smart' ? 3 : t === 'heavy' ? 2 : t === 'bomber' || t === 'sat' ? 4 : t === 'mirv' ? 2 : 1; }
    function killAir(a, f) {
      if (a.dead) return; a.dead = true; kills++; credits += 4; waveEarned += 4; const pts = 100 * mult(); addScore(pts); api.unlock('first'); if (a.kind === 'bomber') api.unlock('bomber');
      api.fx.burst(a.x, a.y, '#ffd060', 28, 200, 0.9, 4); api.fx.shake(6); api.sfx('bigexplode'); api.fx.text(a.x, a.y - 14, '+' + pts, '#ff8', 14);
      if (f) { f.root.kills++; addBall(a.x, a.y, f.R * 0.95, 'p', f.root, f.depth + 1, f.style); if (f.root.kills >= 5) api.unlock('chain5'); if (f.root.kills >= 10) api.unlock('chain10'); }
    }
    function detonate(s) {
      const root = { kills: 0 }; const b = addBall(s.tx, s.ty, blastR(), 'p', root, 0); sfxCd('explode', 0.04);
      api.tone(170, 0.25, 'sawtooth', 0.07, 0.4); api.fx.burst(s.tx, s.ty, '#ffe0a0', 6, 90, 0.4, 2); return b;
    }
    function fireAt(tx, ty, forceSilo) {
      ty = Math.min(ty, GY - 22);
      let best = null, bd = 1e9; const pick = forceSilo >= 0 && silos[forceSilo].alive && silos[forceSilo].ammo > 0 ? silos[forceSilo] : null;
      if (pick) best = pick; else for (const s of silos) { if (!s.alive || s.ammo <= 0) continue; const d = Math.abs(s.x - tx); if (d < bd) { bd = d; best = s; } }
      if (!best) { api.sfx('blip'); if (ammoWarnT <= 0) { api.fx.text(cx, cy - 20, 'NO AMMO', '#f66', 13); ammoWarnT = 0.5; } return; }
      best.ammo--; best.recoil = 1; const sp = shotSpeed() * (best.i === 1 ? 1.25 : 1), sx = best.x, sy = GY - 22, d = Math.hypot(tx - sx, ty - sy) || 1;
      shots.push({ x: sx, y: sy, sx, sy, tx, ty, vx: (tx - sx) / d * sp, vy: (ty - sy) / d * sp, sp }); api.sfx('shoot'); cd = 0.09;
      if (best.ammo === 0) { api.fx.text(best.x, GY - 50, 'SILO EMPTY', '#fa4', 12); api.sfx('alarm'); }
    }
    function fireEMP() {
      if (up.emp <= 0 || phase === 'shop' || phase === 'tally') return; up.emp--; api.sfx('zap'); api.fx.flash('#aef', 0.55); api.fx.shake(12); api.fx.ring(W / 2, GY - 60, '#aef', 700, 0.8); api.fx.ring(W / 2, GY - 60, '#fff', 500, 0.6);
      let n = 0; for (const e of enemies) if (!e.dead) { killEnemy(e, null, true); n++; } for (const a of air) if (!a.dead) { killAir(a, null); n++; }
      if (boss && !boss.dying) { boss.hp -= 5; boss.flash = 0.5; if (boss.hp <= 0) startBossDeath(); }
      if (n >= 8) api.unlock('emp'); api.fx.text(W / 2, 250, 'EMP  x' + n, '#aef', 26);
    }
    function startBossDeath() { boss.dying = 2.2; boss.hp = 0; api.fx.flash('#fff', 0.6); }

    /* ------------------------------------------------ tally / shop */
    function endWave() {
      phase = 'tally'; const m = mult(), ca = aliveCities(), am = totalAmmo();
      const lines = [{ label: 'CITIES SAVED', n: ca, unit: 100 * m, shown: 0 }, { label: 'MISSILES LEFT', n: am, unit: 5 * m, shown: 0 }];
      const perfect = !cityLost; if (perfect) lines.push({ label: 'PERFECT DEFENCE', n: 1, unit: 500 * m, shown: 0 });
      tally = { lines, idx: 0, t: 0, wait: 0 };
      credits += ca * 3 + (am >> 1) + (perfect ? 8 : 0) + 6; waveEarned += ca * 3 + (am >> 1) + (perfect ? 8 : 0) + 6;
      if (perfect && wave >= 3) api.unlock('flawless'); if (am >= 18 && wave >= 3) api.unlock('thrifty');
      if (wave >= 5) api.unlock('wave5'); if (wave >= 10) api.unlock('wave10');
      api.sfx('win'); api.fx.flash('#fff', 0.15);
    }
    function finishTally() {
      let rebuilt = 0; while (bonusCities > 0 && cities.some(c => !c.alive)) { const dead = cities.filter(c => !c.alive); const c = dead[(Math.random() * dead.length) | 0]; c.alive = true; bonusCities--; rebuilt++; api.unlock('phoenix'); api.fx.burst(c.x, GY - 20, '#6f8', 24, 140, 0.8, 3); api.fx.text(c.x, GY - 60, 'BONUS CITY', '#6f8', 14); }
      if (rebuilt) api.sfx('bonus');
      if (MODE === 'campaign' && wave >= 18) { api.unlock('campaign'); api.sfx('win'); phase = 'over'; overT = 1.4; winning = true; return; }
      if (MODE === 'survival') { startWave(); return; }
      phase = 'shop'; shopSel = 0; shopMsg = ''; lastShopMx = api.mouse.x; lastShopMy = api.mouse.y; api.sfx('select');
    }
    let winning = false;
    function updateTally(dt) {
      const T = tally; const skip = api.firePressed() || api.mouse.pressed || api.pressed('Enter');
      const L = T.lines[T.idx];
      if (skip && T.idx < T.lines.length) { T.lines.forEach(l => { if (l.shown < l.n) { addScore((l.n - l.shown) * l.unit); l.shown = l.n; } }); T.idx = T.lines.length; T.wait = 0.2; return; }
      if (!L) { T.wait += dt; if (T.wait > 1.1) { finishTally(); } return; }
      T.t += dt;
      if (L.shown < L.n) { const want = Math.min(L.n, Math.floor(T.t * (L.n > 12 ? 30 : 14)) ); while (L.shown < want) { L.shown++; addScore(L.unit); api.tone(500 + L.shown * 14, 0.05, 'square', 0.06); } }
      else if (T.t > L.n / 14 + 0.5) { T.idx++; T.t = 0; if (T.idx < T.lines.length) api.sfx('blip'); }
      if (L.n === 0 && T.t > 0.4) { T.idx++; T.t = 0; }
    }
    const SHOP = [
      { k: 'blast', name: 'BLAST RADIUS', desc: 'Bigger fireballs' }, { k: 'speed', name: 'INTERCEPTOR SPEED', desc: 'Faster missiles' },
      { k: 'ammo', name: 'AMMO CAPACITY', desc: '+2 missiles per silo' }, { k: 'shield', name: 'SHIELD DOME', desc: '+2 absorbed hits per wave' },
      { k: 'emp', name: 'EMP PULSE', desc: 'Key E: wipes the sky' }, { k: 'city', name: 'REBUILD CITY', desc: 'Restore one lost city' },
      { k: 'blaststyle', name: 'BLAST STYLE', desc: '' }, { k: 'crossstyle', name: 'CROSSHAIR', desc: '' }, { k: 'next', name: 'LAUNCH NEXT WAVE', desc: '' },
    ];
    function shopCost(k) { if (k === 'city') return cities.some(c => !c.alive) ? 20 : null; const a = COSTS[k]; if (!a) return 0; return up[k] >= MAXL[k] ? null : a[up[k]]; }
    function cycleStyle(which, d) {
      const list = which === 'b' ? BLASTS : CROSSES; let i = which === 'b' ? blastStyle : crossStyle;
      for (let n = 0; n < list.length; n++) { i = (i + d + list.length) % list.length; if (unl(list, i)) break; }
      if (which === 'b') { blastStyle = i; api.save.set('blast', i); } else { crossStyle = i; api.save.set('cross', i); } api.sfx('blip');
    }
    function shopAct(i, d) {
      const it = SHOP[i]; if (!it) return;
      if (it.k === 'next') { startWave(); return; }
      if (it.k === 'blaststyle') { cycleStyle('b', d || 1); return; } if (it.k === 'crossstyle') { cycleStyle('c', d || 1); return; }
      if (d && d !== 0 && !it.k) return;
      const c = shopCost(it.k);
      if (c == null) { shopMsg = it.k === 'city' ? 'NO CITY TO REBUILD' : 'MAXED OUT'; shopMsgT = 1.5; api.sfx('blip'); return; }
      if (credits < c) { shopMsg = 'NOT ENOUGH CREDITS'; shopMsgT = 1.5; api.sfx('hit'); return; }
      credits -= c; api.sfx('powerup');
      if (it.k === 'city') { const dead = cities.filter(q => !q.alive); const q = dead[0]; q.alive = true; api.fx.burst(q.x, GY - 20, '#6f8', 20, 120, 0.7, 3); }
      else { up[it.k]++; }
      if (it.k === 'ammo') silos.forEach(s => { s.ammo = ammoCap(); });
      shopMsg = 'PURCHASED: ' + it.name; shopMsgT = 1.5;
    }
    function updateShop(dt) {
      shopMsgT -= dt; const n = SHOP.length, m = api.mouse;
      if (api.upPressed()) { shopSel = (shopSel + n - 1) % n; api.sfx('blip'); } if (api.downPressed()) { shopSel = (shopSel + 1) % n; api.sfx('blip'); }
      if (m.x !== lastShopMx || m.y !== lastShopMy) { lastShopMx = m.x; lastShopMy = m.y; for (const r of shopRows) if (m.x >= r.x && m.x <= r.x + r.w && m.y >= r.y && m.y <= r.y + r.h) shopSel = r.i; }
      if (api.leftPressed()) { const k = SHOP[shopSel].k; if (k === 'blaststyle' || k === 'crossstyle') shopAct(shopSel, -1); }
      if (api.rightPressed()) { const k = SHOP[shopSel].k; if (k === 'blaststyle' || k === 'crossstyle') shopAct(shopSel, 1); }
      if (api.firePressed() || api.pressed('Enter') || api.fire2Pressed()) shopAct(shopSel, 1);
      if (m.pressed) for (const r of shopRows) if (m.x >= r.x && m.x <= r.x + r.w && m.y >= r.y && m.y <= r.y + r.h) { shopSel = r.i; shopAct(r.i, 1); }
    }

    /* ------------------------------------------------ main update */
    function surviveUpgrade() {
      const order = ['blast', 'speed', 'ammo', 'shield', 'blast', 'speed', 'emp', 'ammo', 'blast', 'shield'];
      for (let n = 0; n < order.length; n++) { const k = order[(survStage + n) % order.length]; if (up[k] < MAXL[k]) { up[k]++; api.fx.text(W / 2, 220, 'UPGRADE: ' + SHOP.find(s => s.k === k).name, '#8ff', 18); api.sfx('powerup'); if (k === 'ammo') silos.forEach(s => { if (s.alive) s.ammo = ammoCap(); }); if (k === 'shield') shield += 2; break; } }
    }
    function update(dt) {
      time += dt; sndCd -= dt; ammoWarnT -= dt; cd -= dt; shotFlash -= dt;
      // crosshair
      const m = api.mouse;
      if (m.inside && (m.x !== lastMx || m.y !== lastMy)) { cx = m.x; cy = m.y; lastMx = m.x; lastMy = m.y; }
      cx = clamp(cx + api.axisX() * 420 * dt, 0, W); cy = clamp(cy + api.axisY() * 420 * dt, 20, H); cy = Math.min(cy, GY - 14);
      if (api.pressed('KeyB')) cycleStyle('b', 1); if (api.pressed('KeyN')) cycleStyle('c', 1);
      for (let i = 0; i < 3; i++) if (api.pressed('Digit' + (i + 1)) || api.pressed('Numpad' + (i + 1))) { selSilo = selSilo === i ? -1 : i; api.sfx('click'); }
      if (api.pressed('KeyE') || api.pressed('KeyV')) fireEMP();
      if (phase === 'shop') { updateShop(dt); fxUpdate(dt); return; }
      const canFire = phase === 'banner' || phase === 'wave' || phase === 'over';
      if (canFire && cd <= 0 && (m.pressed || api.firePressed() || api.fire2Pressed() || api.pressed('KeyC'))) fireAt(cx, cy, selSilo);
      if (phase === 'tally') updateTally(dt);
      if (phase === 'banner') { bannerT -= dt; if (bannerT <= 0) phase = 'wave'; }
      if (phase === 'over') { overT -= dt; if (overT <= 0 && !api.over) api.gameOver(winning); }
      // spawning
      if (phase === 'wave') {
        if (MODE === 'survival') {
          survT += dt; const st = 1 + Math.floor(survT / 22);
          if (st !== survStage) { survStage = st; api.hud.level = st; api.fx.text(W / 2, 200, 'STAGE ' + st, '#fd5', 24); api.sfx('siren'); if (st % 2 === 0) surviveUpgrade(); if (st % 3 === 0) setTheme((st / 3) % 6 | 0); }
          if (survT >= 180) api.unlock('survive3');
          survSpawn -= dt; if (survSpawn <= 0) { survSpawn = clamp(2.0 - 0.07 * survStage, 0.45, 2.0) / Math.sqrt(dm) * rnd(0.5, 1.3); spawnFrom(pickType(survStage, -1)); if (Math.random() < 0.2) spawnFrom('icbm'); }
          survAir -= dt; if (survAir <= 0 && survStage >= 3) { survAir = rnd(12, 20) - survStage * 0.3; spawnAir(survStage >= 5 && Math.random() < 0.4 ? 'sat' : 'bomber'); }
          silos.forEach(s => { if (s.alive) { s.repair += dt; if (s.repair > 1.6 && s.ammo < ammoCap()) { s.ammo++; s.repair = 0; } } });
        } else {
          waveT += dt; while (queue.length && queue[0].t <= waveT) spawnFrom(queue.shift().type);
        }
        silos.forEach(s => { if (!s.alive && MODE === 'survival') { s.repair -= dt; if (s.repair <= 0) { s.alive = true; s.ammo = Math.floor(ammoCap() / 2); api.fx.text(s.x, GY - 50, 'SILO ONLINE', '#6f8', 12); } } });
        // boss
        if (boss) {
          if (boss.dying > 0) { boss.dying -= dt; if (Math.random() < dt * 9) { const bx = boss.x + rnd(-60, 60), by = boss.y + rnd(-20, 20); addBall(bx, by, 40, 'p', { kills: 0 }, 0, 4); api.fx.burst(bx, by, '#ffd060', 14, 200, 0.8, 4); api.fx.shake(10); api.sfx('bigexplode'); }
            if (boss.dying <= 0) { api.fx.flash('#fff', 0.8); api.fx.shake(24); addScore(2500 * mult()); credits += 15; waveEarned += 15; api.unlock('boss'); boss = null; bossDefeated = true; } }
          else {
            boss.x += boss.dir * (38 + region * 4) * dt; if (boss.x > 640) boss.dir = -1; if (boss.x < 160) boss.dir = 1; boss.y = 78 + Math.sin(time * 0.8) * 10; boss.flash -= dt;
            boss.t -= dt; if (boss.t <= 0) { boss.t = Math.max(1.4, 3.2 - region * 0.25) / Math.sqrt(dm); const nn = 2 + Math.floor(region / 2) + (Math.random() < 0.5 ? 1 : 0); for (let i = 0; i < nn; i++) { spawnMissile(Math.random() < 0.3 ? 'mirv' : (region >= 3 && Math.random() < 0.3 ? 'heavy' : 'icbm'), boss.x + rnd(-50, 50), boss.y + 18); } api.sfx('launch'); }
          }
        }
        if (!queue.length && !enemies.length && !air.length && !boss && MODE !== 'survival' && !(MODE === 'campaign' && wave % 3 === 0 && !bossDefeated)) endWave();
      }
      // silos barrels
      silos.forEach(s => { const a = Math.atan2(cy - (GY - 22), cx - s.x); s.ang += clamp(a - s.ang, -9 * dt, 9 * dt); s.recoil = Math.max(0, s.recoil - dt * 6); });
      // shots
      for (let i = shots.length - 1; i >= 0; i--) { const s = shots[i]; const d = Math.hypot(s.tx - s.x, s.ty - s.y), step = s.sp * dt; if (d <= step) { detonate(s); shots.splice(i, 1); } else { s.x += s.vx * dt; s.y += s.vy * dt; } }
      // enemies
      for (const e of enemies) {
        if (e.dead) continue;
        if (e.type === 'smart') {
          e.dodgeCD -= dt;
          if (e.dodging) { e.dodgeT -= dt; if (e.dodgeT <= 0) { e.dodging = false; aim(e); e.pts.push(e.x, e.y); } }
          else if (e.dodgeCD <= 0) { for (const f of balls) { if (f.owner !== 'p') continue; const dx = e.x - f.x, dy = e.y - f.y, d = Math.hypot(dx, dy); if (d < f.R * 0.5 + f.r + 26) { const k = e.speed * 1.35 / (d || 1); e.vx = dx * k; e.vy = Math.max(dy * k, e.speed * 0.2); e.dodging = true; e.dodgeT = 0.5; e.dodgeCD = 1.4; e.pts.push(e.x, e.y); break; } } }
        }
        e.x += e.vx * dt; e.y += e.vy * dt;
        if (e.type === 'mirv' && e.y > e.splitY) {
          e.dead = true; const k = 2 + ((Math.random() * 3) | 0); api.sfx('zap'); api.fx.burst(e.x, e.y, '#fff', 12, 120, 0.4, 2); api.fx.ring(e.x, e.y, '#f84', 30, 0.3);
          for (let i = 0; i < k; i++) { const c = spawnMissile('icbm', e.x, e.y, 1.1); c.pts = [e.x, e.y]; } const last = enemies[enemies.length - 1]; if (last) { /* keep */ }
          continue;
        }
        // shield dome
        if (shield > 0 && e.y > GY - 60) { let hitB = null; for (const c of cities) if (c.alive && Math.hypot(c.x - e.x, GY - 16 - e.y) < 40) { hitB = c; break; } if (!hitB) for (const s of silos) if (s.alive && Math.hypot(s.x - e.x, GY - 12 - e.y) < 36) { hitB = s; break; }
          if (hitB) { shield--; shieldHits++; if (shieldHits >= 5) api.unlock('dome'); e.dead = true; hitB.flash = 1; addBall(e.x, e.y, 26, 'e', null, 0); api.fx.ring(hitB.x, GY - 20, '#8cf', 50, 0.5); api.fx.burst(e.x, e.y, '#8cf', 14, 150, 0.5, 2); api.sfx('zap'); api.fx.text(hitB.x, GY - 60, 'SHIELD ' + shield, '#8cf', 12); continue; } }
        if (e.y >= GY) { e.dead = true; impact(e, e.x); }
      }
      // air
      for (const a of air) { if (a.dead) continue; a.x += a.vx * dt; a.dropT -= dt;
        if (a.dropT <= 0 && a.x > 40 && a.x < W - 40) { a.dropT = a.kind === 'bomber' ? rnd(1.1, 2.2) : rnd(2.2, 3.4); spawnMissile(Math.random() < 0.15 ? 'mirv' : 'icbm', a.x, a.y + 8, 1); api.sfx('drop'); }
        if ((a.vx > 0 && a.x > W + 60) || (a.vx < 0 && a.x < -60)) a.dead = true; }
      // balls
      for (const b of balls) {
        b.t += dt; b.r = ballR(b); if (b.owner !== 'p' || b.r < 2) continue; const rr = b.r;
        for (const e of enemies) { if (e.dead) continue; const dx = e.x - b.x, dy = e.y - b.y; if (dx * dx + dy * dy < rr * rr) { if (e.hp > 1 && e.hitBy !== b.id) { e.hp--; e.hitBy = b.id; api.fx.burst(e.x, e.y, '#fff', 8, 100, 0.3, 2); api.sfx('hit'); } else if (e.hitBy !== b.id) killEnemy(e, b); } }
        for (const a of air) { if (a.dead) continue; const dx = a.x - b.x, dy = a.y - b.y, r2 = rr + 14; if (dx * dx + dy * dy < r2 * r2) killAir(a, b); }
        if (boss && boss.dying <= 0 && !b.bossHit) { const dx = Math.abs(boss.x - b.x) - 62, dy = Math.abs(boss.y - b.y) - 20; if (dx < rr && dy < rr && (Math.max(dx, 0) ** 2 + Math.max(dy, 0) ** 2) < rr * rr) { b.bossHit = true; boss.hp--; boss.flash = 0.25; api.fx.burst(b.x, b.y, '#fff', 10, 150, 0.4, 3); api.sfx('hit'); api.fx.shake(4); addScore(50); if (boss.hp <= 0) startBossDeath(); } }
      }
      sweep(); fxUpdate(dt);
      // danger / music
      musicT -= dt; if (musicT <= 0) { musicT = 0.3; const ca = aliveCities(); const tgt = 1 + Math.min(0.5, enemies.length * 0.04 + air.length * 0.05) + (6 - ca) * 0.07 + (phase === 'wave' && totalAmmo() < 6 ? 0.2 : 0) + (boss ? 0.15 : 0); danger += (tgt - danger) * 0.4; api.setMusicSpeed(phase === 'wave' || phase === 'over' ? danger : 1); }
      api.hud.lives = aliveCities(); api.hud.extra = (up.emp ? 'EMP ' + up.emp + ' ' : '') + (shield > 0 ? 'SHIELD ' + shield + ' ' : '') + (MODE === 'survival' ? Math.floor(survT) + 's' : 'CR ' + credits);
    }
    function sweep() {
      for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].dead) enemies.splice(i, 1);
      for (let i = air.length - 1; i >= 0; i--) if (air[i].dead) air.splice(i, 1);
      for (let i = balls.length - 1; i >= 0; i--) if (balls[i].t >= balls[i].life) balls.splice(i, 1);
    }
    function fxUpdate(dt) {
      for (let i = smoke.length - 1; i >= 0; i--) { const s = smoke[i]; s.life -= dt; if (s.life <= 0) { smoke.splice(i, 1); continue; } s.x += s.vx * dt; s.y += s.vy * dt; s.r += dt * 6; }
      for (const c of cities) { if (c.flash > 0) c.flash -= dt * 2; if (!c.alive) { c.smokeT -= dt; if (c.smokeT <= 0 && smoke.length < 70) { c.smokeT = rnd(0.25, 0.5); smoke.push({ x: c.x + rnd(-14, 14), y: GY - 8, vx: rnd(-6, 6), vy: rnd(-26, -14), life: 2.2, max: 2.2, r: 3 }); } } }
      for (const s of silos) { if (s.flash > 0) s.flash -= dt * 2; if (!s.alive && smoke.length < 70 && Math.random() < dt * 2) smoke.push({ x: s.x + rnd(-8, 8), y: GY - 8, vx: rnd(-6, 6), vy: rnd(-26, -14), life: 2, max: 2, r: 3 }); }
      const fx = THEMES[themeIdx].fx;
      for (const a of amb) { if (fx === 'snow') { a.y += (20 + a.s * 10) * dt; a.x += Math.sin(time + a.p) * 12 * dt; } else if (fx === 'ember') { a.y -= (18 + a.s * 12) * dt; a.x += Math.sin(time * 2 + a.p) * 10 * dt; } else if (fx === 'dust') { a.x += (25 + a.s * 12) * dt; a.y += Math.sin(time + a.p) * 4 * dt; } else if (fx === 'dust2') { a.x -= 6 * a.s * dt; } else if (fx === 'wave') { a.x += 8 * a.s * dt; }
        if (a.y > GY) a.y = 0; if (a.y < 0) a.y = GY; if (a.x > W) a.x = 0; if (a.x < 0) a.x = W; }
    }

    /* ------------------------------------------------ drawing */
    function drawSilo(g, s) {
      const x = s.x, y = GY; g.save(); g.translate(x, y);
      if (!s.alive) { g.fillStyle = '#1a141c'; g.beginPath(); g.moveTo(-26, 0); g.lineTo(-18, -8); g.lineTo(-6, -5); g.lineTo(4, -10); g.lineTo(16, -4); g.lineTo(26, 0); g.fill(); g.restore(); return; }
      const gr = g.createLinearGradient(0, -22, 0, 0); gr.addColorStop(0, '#7a8aa8'); gr.addColorStop(1, '#2a3248'); g.fillStyle = gr;
      g.beginPath(); g.moveTo(-30, 2); g.quadraticCurveTo(-20, -20, 0, -22); g.quadraticCurveTo(20, -20, 30, 2); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.3)'; g.lineWidth = 1; g.stroke();
      g.save(); g.translate(0, -22); g.rotate(s.ang); const rc = s.recoil * 4; g.fillStyle = '#c0cce0'; g.fillRect(-rc, -3, 20 - rc, 6); g.fillStyle = '#586078'; g.fillRect(8 - rc, -4, 5, 8); g.restore();
      g.fillStyle = s.ammo > 0 ? '#4fe' : '#f44'; g.globalAlpha = 0.6 + 0.4 * Math.sin(time * 4 + s.i); g.beginPath(); g.arc(0, -10, 2.5, 0, TAU); g.fill(); g.globalAlpha = 1;
      if (selSilo === s.i) { g.strokeStyle = '#ff8'; g.lineWidth = 2; g.strokeRect(-30, -30, 60, 36); }
      if (s.flash > 0) { g.strokeStyle = 'rgba(140,200,255,' + s.flash + ')'; g.lineWidth = 2; g.beginPath(); g.arc(0, -10, 40, Math.PI, 0); g.stroke(); }
      g.restore();
      const txtc = s.ammo === 0 ? '#f55' : s.ammo <= 3 ? '#fa4' : '#cfe'; api.text(s.ammo === 0 ? 'OUT' : String(s.ammo), x, GY + 14, 13, txtc, 'center');
      // ammo pips
      const cap = ammoCap(), pw = Math.min(5, 52 / cap); for (let i = 0; i < cap; i++) { g.fillStyle = i < s.ammo ? '#6df' : 'rgba(255,255,255,0.12)'; g.fillRect(x - cap * pw / 2 + i * pw, GY + 22, Math.max(1.5, pw - 1), 4); }
    }
    function drawEnemyMissile(g, e) {
      g.lineWidth = e.type === 'heavy' ? 2.4 : 1.6; g.strokeStyle = e.type === 'smart' ? 'rgba(200,120,255,0.6)' : e.type === 'mirv' ? 'rgba(255,200,80,0.65)' : 'rgba(255,110,90,0.55)';
      g.beginPath(); g.moveTo(e.pts[0], e.pts[1]); for (let i = 2; i < e.pts.length; i += 2) g.lineTo(e.pts[i], e.pts[i + 1]); g.lineTo(e.x, e.y); g.stroke();
      const sz = e.type === 'heavy' ? 26 : e.type === 'mirv' ? 24 : 18; g.globalCompositeOperation = 'lighter'; g.drawImage(headGlow(), e.x - sz / 2, e.y - sz / 2, sz, sz); g.globalCompositeOperation = 'source-over';
      g.fillStyle = e.type === 'smart' ? '#d8f' : e.type === 'mirv' ? '#fd6' : e.type === 'heavy' ? '#ccd' : '#fff';
      if (e.type === 'heavy') { g.save(); g.translate(e.x, e.y); g.rotate(Math.atan2(e.vy, e.vx)); g.fillRect(-5, -3, 9, 6); g.fillStyle = e.hp > 1 ? '#f84' : '#733'; g.fillRect(-5, -1, 4, 2); g.restore(); }
      else if (e.type === 'mirv') { g.beginPath(); g.arc(e.x, e.y, 3.3, 0, TAU); g.fill(); g.strokeStyle = '#fd6'; g.beginPath(); g.arc(e.x, e.y, 6 + Math.sin(time * 12) * 1.2, 0, TAU); g.stroke(); }
      else if (e.type === 'smart') { g.save(); g.translate(e.x, e.y); g.rotate(time * 5); g.beginPath(); g.moveTo(0, -4.5); g.lineTo(4.5, 0); g.lineTo(0, 4.5); g.lineTo(-4.5, 0); g.fill(); g.restore(); }
      else { g.fillRect(e.x - 1.5, e.y - 1.5, 3, 3); }
    }
    function drawAir(g, a) {
      g.save(); g.translate(a.x, a.y);
      if (a.kind === 'bomber') {
        g.scale(a.dir, 1); g.fillStyle = '#4a5068'; g.beginPath(); g.moveTo(24, 0); g.quadraticCurveTo(10, -7, -18, -4); g.lineTo(-24, -10); g.lineTo(-24, 4); g.lineTo(-10, 5); g.quadraticCurveTo(10, 7, 24, 0); g.fill();
        g.fillStyle = '#6a728c'; g.beginPath(); g.moveTo(-2, 2); g.lineTo(-16, 16); g.lineTo(-8, 16); g.lineTo(8, 3); g.fill(); g.beginPath(); g.moveTo(-2, -2); g.lineTo(-14, -14); g.lineTo(-8, -14); g.lineTo(8, -3); g.fill();
        g.fillStyle = '#8cf'; g.beginPath(); g.arc(14, -2, 3, 0, TAU); g.fill();
        g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,140,60,' + (0.6 + 0.3 * Math.sin(time * 30)) + ')'; g.beginPath(); g.arc(-26, -3, 4, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
        if (((time * 3) | 0) % 2) { g.fillStyle = '#f33'; g.fillRect(-20, -12, 3, 3); }
      } else {
        g.rotate(Math.sin(time * 0.7) * 0.15); g.fillStyle = '#334'; g.fillRect(-34, -4, 24, 8); g.fillRect(10, -4, 24, 8); g.strokeStyle = '#6af'; g.lineWidth = 1; for (let i = -34; i < 34; i += 6) { g.beginPath(); g.moveTo(i, -4); g.lineTo(i, 4); g.stroke(); }
        const gr = g.createLinearGradient(-10, -10, 10, 10); gr.addColorStop(0, '#99a'); gr.addColorStop(1, '#445'); g.fillStyle = gr; g.fillRect(-10, -10, 20, 20); g.fillStyle = '#f33'; g.globalAlpha = 0.5 + 0.5 * Math.sin(time * 6); g.beginPath(); g.arc(0, 0, 4, 0, TAU); g.fill(); g.globalAlpha = 1; g.strokeStyle = '#ccd'; g.beginPath(); g.moveTo(0, -10); g.lineTo(0, -18); g.stroke();
      }
      g.restore();
    }
    function drawBoss(g) {
      const b = boss; g.save(); g.translate(b.x, b.y); const fl = b.flash > 0 ? 1 : 0; if (b.dying > 0) g.translate(rnd(-3, 3), rnd(-3, 3));
      const gr = g.createLinearGradient(0, -22, 0, 24); gr.addColorStop(0, fl ? '#fff' : '#7a6a8a'); gr.addColorStop(1, fl ? '#fcc' : '#2a2038'); g.fillStyle = gr;
      g.beginPath(); g.moveTo(-70, 0); g.lineTo(-48, -16); g.lineTo(-16, -22); g.lineTo(16, -22); g.lineTo(48, -16); g.lineTo(70, 0); g.lineTo(46, 14); g.lineTo(18, 24); g.lineTo(-18, 24); g.lineTo(-46, 14); g.closePath(); g.fill();
      g.strokeStyle = '#d8a0ff'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#18101e'; for (let i = -3; i <= 3; i++) g.fillRect(i * 16 - 4, 10, 8, 10);
      g.globalCompositeOperation = 'lighter'; const p = 0.5 + 0.5 * Math.sin(time * 4); g.fillStyle = 'rgba(255,60,90,' + (0.5 + 0.4 * p) + ')'; g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fill();
      for (const sx of [-52, 52]) { g.fillStyle = 'rgba(120,200,255,0.7)'; g.beginPath(); g.arc(sx, 2, 4, 0, TAU); g.fill(); } g.globalCompositeOperation = 'source-over';
      g.restore();
      const w = 220; g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(W / 2 - w / 2, 14, w, 9); g.fillStyle = '#f46'; g.fillRect(W / 2 - w / 2 + 1, 15, (w - 2) * Math.max(0, b.hp) / b.max, 7); g.strokeStyle = '#fbd'; g.strokeRect(W / 2 - w / 2, 14, w, 9); api.text('DREADNOUGHT', W / 2, 36, 10, '#fbd', 'center');
    }
    function draw(g) {
      const th = THEMES[themeIdx], bg = getBg(themeIdx), px = (cx - 400);
      g.drawImage(bg.sky, 0, 0);
      // animated sky
      if (th.aurora) { g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { g.strokeStyle = ['rgba(60,255,160,0.10)', 'rgba(80,160,255,0.09)', 'rgba(190,90,255,0.07)'][k]; g.lineWidth = 30 + k * 8; g.beginPath(); for (let x = -10; x <= W + 10; x += 20) { const y = 110 + k * 28 + 28 * Math.sin(x * 0.01 + time * 0.4 + k * 2); if (x < 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); } g.restore(); }
      if (th.lava) { const gr = g.createLinearGradient(0, GY - 150, 0, GY); gr.addColorStop(0, 'rgba(255,80,10,0)'); gr.addColorStop(1, 'rgba(255,90,20,' + (0.25 + 0.1 * Math.sin(time * 2)) + ')'); g.fillStyle = gr; g.fillRect(0, GY - 150, W, 150); }
      for (let i = 0; i < 12; i++) { const sx = (i * 67.3) % W, sy = (i * 41.7) % (GY * 0.7); g.fillStyle = 'rgba(255,255,255,' + (0.35 * (0.5 + 0.5 * Math.sin(time * 2 + i * 1.7))) + ')'; g.fillRect(sx, sy, 2, 2); }
      g.drawImage(bg.far, -30 - px * 0.025, GY - 215);
      g.drawImage(bg.near, -50 - px * 0.055, GY - 112);
      // ambient particles
      const fxk = th.fx; if (fxk !== 'none') { g.fillStyle = fxk === 'ember' ? 'rgba(255,150,60,0.8)' : fxk === 'dust' ? 'rgba(255,200,140,0.35)' : fxk === 'snow' ? 'rgba(255,255,255,0.8)' : fxk === 'wave' ? 'rgba(180,255,255,0.3)' : 'rgba(255,200,255,0.5)'; for (const a of amb) g.fillRect(a.x, a.y, a.s, a.s); }
      g.drawImage(bg.ground, 0, GY - 14);
      if (th.fx === 'wave') { g.fillStyle = 'rgba(170,255,255,0.18)'; for (let i = 0; i < 20; i++) { g.fillRect(((i * 53 + time * 20) % W), GY + 8 + (i % 5) * 6, 14 + (i % 4) * 6, 1); } }
      for (const c of craters) { g.fillStyle = 'rgba(0,0,0,0.45)'; g.beginPath(); g.ellipse(c.x, GY + 4, c.r, c.r * 0.28, 0, 0, TAU); g.fill(); }
      // cities
      for (const c of cities) {
        const sp = c.sprs; if (!sp) continue;
        if (c.alive) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55 + 0.15 * Math.sin(time * 1.5 + c.i); g.drawImage(sp.glow, c.x - 60, GY - 60); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(sp.alive, c.x - 30, GY - 62); }
        else g.drawImage(sp.ruin, c.x - 30, GY - 62);
        if (c.alive && shield > 0) { g.save(); g.fillStyle = 'rgba(120,190,255,0.10)'; g.strokeStyle = 'rgba(150,210,255,' + (0.35 + 0.1 * Math.sin(time * 3 + c.i)) + ')'; g.lineWidth = 1.5; g.beginPath(); g.arc(c.x, GY - 4, 38, Math.PI, 0); g.fill(); g.stroke(); if (c.flash > 0) { g.strokeStyle = 'rgba(255,255,255,' + c.flash + ')'; g.lineWidth = 4; g.stroke(); } g.restore(); }
      }
      for (const s of silos) { drawSilo(g, s); if (s.alive && shield > 0) { g.strokeStyle = 'rgba(150,210,255,0.35)'; g.lineWidth = 1.5; g.beginPath(); g.arc(s.x, GY - 4, 36, Math.PI, 0); g.stroke(); } }
      // smoke
      for (const s of smoke) { g.globalAlpha = (s.life / s.max) * 0.35; g.fillStyle = '#322'; g.beginPath(); g.arc(s.x, s.y, s.r, 0, TAU); g.fill(); } g.globalAlpha = 1;
      // enemies
      for (const e of enemies) drawEnemyMissile(g, e);
      for (const a of air) drawAir(g, a);
      if (boss) drawBoss(g);
      // player shots
      for (const s of shots) {
        const gr = g.createLinearGradient(s.sx, s.sy, s.x, s.y); gr.addColorStop(0, 'rgba(120,220,255,0)'); gr.addColorStop(1, 'rgba(180,240,255,0.95)'); g.strokeStyle = gr; g.lineWidth = 2; g.beginPath(); g.moveTo(s.sx, s.sy); g.lineTo(s.x, s.y); g.stroke();
        g.fillStyle = '#fff'; g.fillRect(s.x - 1.5, s.y - 1.5, 3, 3);
        g.strokeStyle = 'rgba(160,240,255,0.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(s.tx - 4, s.ty - 4); g.lineTo(s.tx + 4, s.ty + 4); g.moveTo(s.tx + 4, s.ty - 4); g.lineTo(s.tx - 4, s.ty + 4); g.stroke();
      }
      // fireballs
      for (const b of balls) {
        const r = b.r; if (r < 1) continue; const sp = ballSpr(b.style), fl = r * (1 + 0.04 * Math.sin(time * 40 + b.id)), fade = b.t > b.life - 0.2 ? Math.max(0, (b.life - b.t) / 0.2) : 1;
        g.globalAlpha = fade; g.drawImage(sp, b.x - fl, b.y - fl, fl * 2, fl * 2);
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.28 * fade; g.drawImage(sp, b.x - fl * 1.5, b.y - fl * 1.5, fl * 3, fl * 3); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      }
      // crosshair
      if (phase !== 'shop' && phase !== 'tally') {
        const rr = blastR(); g.strokeStyle = 'rgba(150,240,255,0.22)'; g.lineWidth = 1; g.setLineDash([4, 5]); g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.stroke(); g.setLineDash([]);
        drawCross(g, cx, cy, crossStyle, time, '#8ff');
      }
      // wave progress bar + alerts
      api.text('B: ' + BLASTS[blastStyle].name + '   N: ' + CROSSES[crossStyle].name + '   1-3: SILO ' + (selSilo < 0 ? 'AUTO' : selSilo + 1) + '   E: EMP', W / 2, H - 6, 10, 'rgba(255,255,255,0.45)', 'center');
      if (alertT > 0) { alertT -= 1 / 60; const a = Math.min(1, alertT * 2); g.globalAlpha = a; g.fillStyle = 'rgba(120,0,0,0.5)'; g.fillRect(0, 118, W, 30); api.text('! ' + alertTxt + ' !', W / 2, 133, 18, '#ffd0d0', 'center', '#f33'); g.globalAlpha = 1; }
      if (phase === 'banner') { const k = bannerT, a = Math.min(1, k * 2, (2.8 - k) * 4), sc = 1 + (1 - Math.min(1, (2.8 - k) * 3)) * 0.4; g.save(); g.globalAlpha = Math.max(0, a); g.translate(W / 2, 230); g.scale(sc, sc); api.text(bannerTxt, 0, 0, bannerTxt.length > 14 ? 34 : 54, '#fff', 'center', th.glow); api.text(bannerSub, 0, 44, 16, '#ffd', 'center'); g.restore(); }
      if (phase === 'tally' && tally) drawTally(g);
      if (phase === 'shop') drawShop(g);
      if (phase === 'over' && !winning) { g.fillStyle = 'rgba(80,0,0,' + Math.min(0.45, (2 - overT) * 0.25) + ')'; g.fillRect(0, 0, W, H); }
      if (phase === 'over' && winning) api.text('REGION SECURED - YOU WIN!', W / 2, 250, 32, '#6f8', 'center', true);
    }
    function drawTally(g) {
      g.fillStyle = 'rgba(0,0,12,0.6)'; g.fillRect(150, 100, 500, 300); g.strokeStyle = th0().glow; g.lineWidth = 2; g.strokeRect(150, 100, 500, 300);
      api.text('WAVE ' + wave + ' COMPLETE', W / 2, 135, 26, '#fff', 'center', true); api.text('BONUS MULTIPLIER x' + mult(), W / 2, 165, 14, '#fd5', 'center');
      let y = 215; tally.lines.forEach((l, i) => { if (i > tally.idx) return; api.text(l.label, 190, y, 16, '#cde'); api.text(l.shown + ' x ' + l.unit, 460, y, 15, '#9ab', 'right'); api.text('= ' + l.shown * l.unit, 620, y, 18, '#fd5', 'right'); y += 36; });
      api.text('SALVAGE +' + waveEarned + '   (SPACE / CLICK: SKIP)', W / 2, 380, 12, '#8cf', 'center');
    }
    function th0() { return THEMES[themeIdx]; }
    function drawShop(g) {
      g.fillStyle = 'rgba(4,6,20,0.9)'; g.fillRect(50, 30, 700, 500); g.strokeStyle = '#ff8844'; g.lineWidth = 2; g.strokeRect(50, 30, 700, 500);
      api.text('SUPPLY DEPOT', W / 2, 58, 28, '#ff8844', 'center', true); api.text('CREDITS: ' + credits + '   (WAVE ' + wave + ' DONE)', W / 2, 88, 15, '#fd5', 'center');
      shopRows = []; const y0 = 112, lh = 44;
      SHOP.forEach((it, i) => {
        const y = y0 + i * lh, sel = i === shopSel, x = 70, w = 660; shopRows.push({ i, x, y: y - 18, w, h: 38 });
        if (sel) { g.fillStyle = 'rgba(255,255,255,0.13)'; g.fillRect(x, y - 18, w, 38); }
        let right = '', col = '#cde', sub = it.desc;
        if (it.k === 'blaststyle') { right = '< ' + BLASTS[blastStyle].name + ' >'; sub = 'Unlock more via achievements (' + BLASTS.filter((b, j) => unl(BLASTS, j)).length + '/' + BLASTS.length + ')'; }
        else if (it.k === 'crossstyle') { right = '< ' + CROSSES[crossStyle].name + ' >'; sub = 'Unlock more via achievements (' + CROSSES.filter((b, j) => unl(CROSSES, j)).length + '/' + CROSSES.length + ')'; }
        else if (it.k === 'next') { right = 'GO'; col = '#6f8'; }
        else { const c = shopCost(it.k); right = c == null ? (it.k === 'city' ? 'N/A' : 'MAX') : c + ' CR'; if (c != null && credits < c) col = '#f88'; else if (c != null) col = '#6f8'; }
        api.text(it.name, x + 14, y - 4, 16, sel ? '#fff' : '#9ab'); api.text(sub, x + 14, y + 12, 11, '#789');
        if (MAXL[it.k]) { for (let p = 0; p < MAXL[it.k]; p++) { g.fillStyle = p < up[it.k] ? '#ff8844' : 'rgba(255,255,255,0.15)'; g.fillRect(x + 300 + p * 16, y - 8, 12, 12); } }
        api.text(right, x + w - 14, y, 17, col, 'right');
      });
      if (shopMsgT > 0) api.text(shopMsg, W / 2, 514, 14, '#ffd', 'center');
      else api.text('UP/DOWN + SPACE/ENTER or CLICK.  LEFT/RIGHT cycles styles.', W / 2, 514, 12, '#789', 'center');
    }

    api.hud.lives = 6; api.hud.level = 1;
    if (MODE === 'survival') startSurvival(); else startWave();
    if (/[?&]test/.test(location.search)) window.__MC = { get phase() { return phase; }, get wave() { return wave; }, get enemies() { return enemies; }, get cities() { return cities; }, get credits() { return credits; }, get silos() { return silos; }, boss: () => boss, shopAct, setTheme, setUp: (k, v) => { up[k] = v; }, get shopSel() { return shopSel; } };
    return { update, draw };
  },
});
})();
