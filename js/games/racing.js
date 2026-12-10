/* TOP-DOWN ARCADE RACING - spline tracks, drift physics, AI with rubber-banding. */
(function () {
'use strict';
const PI = Math.PI, TAU = PI * 2, VW = 800, VH = 570;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const wrapA = a => { while (a > PI) a -= TAU; while (a < -PI) a += TAU; return a; };
const VEH = [
  { id: 'spark', name: 'SPARK', col: '#ee3333', acc2: '#fff', top: 430, acc: 330, turn: 2.5, grip: 6.5, len: 36, wid: 19, need: null, blurb: 'Balanced all-rounder' },
  { id: 'bruiser', name: 'BRUISER', col: '#f5a020', acc2: '#222', top: 405, acc: 430, turn: 2.35, grip: 7.6, len: 40, wid: 22, need: 'podium', blurb: 'Heavy, great pull and grip', needTxt: 'Finish on the podium' },
  { id: 'viper', name: 'VIPER', col: '#33dd66', acc2: '#111', top: 470, acc: 300, turn: 2.6, grip: 5.4, len: 38, wid: 18, need: 'win', blurb: 'Fast but slippery', needTxt: 'Win a race' },
  { id: 'drifter', name: 'DRIFTER', col: '#c44cff', acc2: '#ff0', top: 420, acc: 340, turn: 2.9, grip: 4.4, len: 34, wid: 18, need: 'drift', blurb: 'Born to slide', needTxt: 'Earn Drift King' },
  { id: 'comet', name: 'COMET', col: '#44ccff', acc2: '#fff', top: 505, acc: 360, turn: 2.55, grip: 6.0, len: 38, wid: 19, need: 'gp', blurb: 'The ultimate machine', needTxt: 'Win a Grand Prix' },
];
const rad = (cx, cy, n, f) => { const o = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; o.push([cx + Math.cos(a) * f(a), cy + Math.sin(a) * f(a)]); } return o; };
const TRACKS = [
  { id: 'valley', name: 'GREEN VALLEY', theme: 'forest', laps: 4, w: 124, pts: [[1200, 250], [1800, 300], [2150, 600], [2000, 1000], [1600, 1100], [1300, 900], [1000, 1050], [900, 1400], [500, 1450], [250, 1100], [400, 700], [600, 450], [900, 300]] },
  { id: 'canyon', name: 'DESERT CANYON', theme: 'desert', laps: 4, w: 118, pts: [[400, 300], [900, 250], [1300, 450], [1700, 300], [2100, 350], [2250, 800], [1800, 900], [1500, 1200], [1900, 1450], [1300, 1580], [800, 1400], [900, 1000], [500, 900], [250, 600]] },
  { id: 'harbor', name: 'HARBOR RUN', theme: 'harbor', laps: 4, w: 118, pts: [[500, 300], [1200, 280], [1900, 300], [2200, 650], [2100, 1100], [1700, 1300], [1450, 1100], [1150, 1200], [1250, 1550], [600, 1580], [280, 1200], [350, 700]] },
  { id: 'frost', name: 'FROST RIDGE', theme: 'snow', laps: 4, w: 120, pts: [[1200, 300], [1700, 480], [1950, 900], [1600, 1200], [1750, 1500], [1100, 1580], [800, 1250], [400, 1380], [250, 900], [600, 700], [500, 400], [850, 250]] },
  { id: 'skyline', name: 'NEON SKYLINE', theme: 'city', laps: 4, w: 116, need: 'gp', needTxt: 'Win a Grand Prix', pts: rad(1250, 900, 18, a => 560 + 190 * Math.sin(3 * a + 0.5) + 60 * Math.sin(5 * a)) },
];
const THEMES = {
  forest: { grass: '#2f7a35', grass2: '#3f9a45', run: '#8a7a4a', road: '#3a3d45', kerb: '#d22', sky: '#5ad' },
  desert: { grass: '#d8b060', grass2: '#e8c878', run: '#c89a50', road: '#4a4440', kerb: '#e63', sky: '#fc8' },
  harbor: { grass: '#7d8794', grass2: '#8f99a6', run: '#6e7782', road: '#2e3238', kerb: '#fc2', sky: '#8cf' },
  snow: { grass: '#dbe8f2', grass2: '#f2f8ff', run: '#aebfce', road: '#4a5260', kerb: '#27d', sky: '#cdf' },
  city: { grass: '#171428', grass2: '#241d40', run: '#2a2347', road: '#22202e', kerb: '#f4f', sky: '#102' },
};
const PTS = [10, 8, 6, 5, 4, 3];
const POSBONUS = [2000, 1300, 900, 600, 400, 250];
const NAMES = ['NOVA', 'BLAZE', 'TURBO', 'GHOST', 'RAVEN', 'ZIGGY', 'MAMBA'];
const ACOL = ['#e33', '#3af', '#fd2', '#3d6', '#d4f', '#f80', '#eee'];

function fmt(t) { if (t == null || !isFinite(t)) return '--:--.--'; const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2); }

/* ------------------------------------------------------------- track build */
const trackCache = {};
function buildTrack(def) {
  if (trackCache[def.id]) return trackCache[def.id];
  const P = def.pts, n = P.length, dense = [];
  for (let i = 0; i < n; i++) {
    const p0 = P[(i + n - 1) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
    for (let k = 0; k < 24; k++) {
      const t = k / 24, t2 = t * t, t3 = t2 * t;
      dense.push([0, 1].map(d => 0.5 * ((2 * p1[d]) + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3)));
    }
  }
  let L = 0; const cum = [0]; for (let i = 1; i <= dense.length; i++) { const a = dense[i - 1], b = dense[i % dense.length]; L += Math.hypot(b[0] - a[0], b[1] - a[1]); cum.push(L); }
  const SP = 16, N = Math.floor(L / SP), px = new Float32Array(N), py = new Float32Array(N); let j = 0;
  for (let i = 0; i < N; i++) {
    const d = i * L / N; while (cum[j + 1] < d) j++;
    const a = dense[j], b = dense[(j + 1) % dense.length], f = (d - cum[j]) / (cum[j + 1] - cum[j] || 1); px[i] = a[0] + (b[0] - a[0]) * f; py[i] = a[1] + (b[1] - a[1]) * f;
  }
  const ang = new Float32Array(N), kap = new Float32Array(N), nx = new Float32Array(N), ny = new Float32Array(N);
  for (let i = 0; i < N; i++) { const a = (i + 1) % N, b = (i + N - 1) % N; ang[i] = Math.atan2(py[a] - py[b], px[a] - px[b]); nx[i] = -Math.sin(ang[i]); ny[i] = Math.cos(ang[i]); }
  for (let i = 0; i < N; i++) kap[i] = wrapA(ang[(i + 3) % N] - ang[(i + N - 3) % N]) / (6 * L / N);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < N; i++) { x0 = Math.min(x0, px[i]); x1 = Math.max(x1, px[i]); y0 = Math.min(y0, py[i]); y1 = Math.max(y1, py[i]); }
  const M = 280, tr = { def, N, px, py, ang, kap, nx, ny, len: L, ox: Math.floor(x0 - M), oy: Math.floor(y0 - M), w: def.w, sp: L / N };
  tr.cw = Math.ceil(x1 - x0 + 2 * M); tr.ch = Math.ceil(y1 - y0 + 2 * M);
  tr.par = L / 330;
  // pads & pickups
  tr.pads = []; tr.picks = [];
  for (let k = 0; k < 7; k++) { const i = Math.floor(N * (k + 0.25) / 7); tr.pads.push({ i, x: px[i] + nx[i] * (k % 2 ? 24 : -24), y: py[i] + ny[i] * (k % 2 ? 24 : -24), a: ang[i] }); }
  for (let k = 0; k < 6; k++) { const i = Math.floor(N * (k + 0.7) / 6) % N, o = (k % 3 - 1) * 30; tr.picks.push({ i, x: px[i] + nx[i] * o, y: py[i] + ny[i] * o, t: 0 }); }
  tr.canvas = renderTrack(tr); tr.mini = renderMini(tr);
  // keep only one heavy track canvas cached
  for (const k in trackCache) { trackCache[k].canvas = null; delete trackCache[k]; }
  trackCache[def.id] = tr; return tr;
}
function renderMini(tr) {
  const c = document.createElement('canvas'); c.width = 150; c.height = 112; const x = c.getContext('2d');
  const sc = Math.min(138 / (tr.cw - 560), 100 / (tr.ch - 560)); tr.mscale = sc; tr.mox = 6 - (tr.ox + 280) * sc + (138 - (tr.cw - 560) * sc) / 2; tr.moy = 6 - (tr.oy + 280) * sc + (100 - (tr.ch - 560) * sc) / 2;
  x.lineJoin = 'round'; x.beginPath(); for (let i = 0; i <= tr.N; i++) { const k = i % tr.N; const X = tr.px[k] * sc + tr.mox, Y = tr.py[k] * sc + tr.moy; if (i) x.lineTo(X, Y); else x.moveTo(X, Y); }
  x.strokeStyle = 'rgba(0,0,0,0.8)'; x.lineWidth = 7; x.stroke(); x.strokeStyle = '#9ab'; x.lineWidth = 4; x.stroke();
  return c;
}
function renderTrack(tr) {
  const th = THEMES[tr.def.theme], c = document.createElement('canvas'); c.width = tr.cw; c.height = tr.ch; const x = c.getContext('2d');
  x.translate(-tr.ox, -tr.oy); let s = 12345 + tr.N; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  x.fillStyle = th.grass; x.fillRect(tr.ox, tr.oy, tr.cw, tr.ch);
  x.fillStyle = th.grass2; x.globalAlpha = 0.3; for (let i = 0; i < 260; i++) { x.beginPath(); x.ellipse(tr.ox + rnd() * tr.cw, tr.oy + rnd() * tr.ch, 30 + rnd() * 80, 20 + rnd() * 50, rnd() * 3, 0, TAU); x.fill(); } x.globalAlpha = 1;
  if (tr.def.theme === 'harbor') { x.fillStyle = '#2a6aa8'; for (let i = 0; i < 7; i++) { x.globalAlpha = 0.9; x.beginPath(); x.ellipse(tr.ox + rnd() * tr.cw, tr.oy + (i % 2 ? 60 : tr.ch - 60), 300, 120, 0, 0, TAU); x.fill(); } x.globalAlpha = 1; }
  const path = new Path2D(); for (let i = 0; i < tr.N; i++) { if (i) path.lineTo(tr.px[i], tr.py[i]); else path.moveTo(tr.px[i], tr.py[i]); } path.closePath();
  const W = tr.w; x.lineJoin = 'round'; x.lineCap = 'butt';
  x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = W + 120; x.stroke(path);
  x.strokeStyle = th.run; x.lineWidth = W + 90; x.stroke(path);
  x.strokeStyle = '#fff'; x.lineWidth = W + 20; x.stroke(path);
  x.strokeStyle = th.kerb; x.lineWidth = W + 20; x.setLineDash([24, 24]); x.stroke(path); x.setLineDash([]);
  x.strokeStyle = th.road; x.lineWidth = W; x.stroke(path);
  x.strokeStyle = 'rgba(255,255,255,0.05)'; x.lineWidth = W * 0.45; x.stroke(path);
  x.strokeStyle = 'rgba(0,0,0,0.12)'; x.lineWidth = W * 0.18; x.stroke(path);
  x.strokeStyle = 'rgba(255,255,255,0.55)'; x.lineWidth = 3; x.setLineDash([26, 30]); x.stroke(path); x.setLineDash([]);
  // start line (checker)
  { const i = 0, ax = tr.ang[i], cx = tr.px[i], cy = tr.py[i]; x.save(); x.translate(cx, cy); x.rotate(ax); for (let r = 0; r < 2; r++) for (let k = 0; k < 12; k++) { x.fillStyle = (r + k) % 2 ? '#fff' : '#111'; x.fillRect(r * 10 - 10, -W / 2 + k * (W / 12), 10, W / 12 + 0.5); } x.restore(); }
  // boost pads
  for (const p of tr.pads) { x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = 'rgba(255,200,40,0.18)'; x.fillRect(-26, -22, 52, 44); x.strokeStyle = '#fd3'; x.lineWidth = 4; for (let k = -1; k <= 1; k++) { x.beginPath(); x.moveTo(k * 14 - 7, -12); x.lineTo(k * 14 + 5, 0); x.lineTo(k * 14 - 7, 12); x.stroke(); } x.restore(); }
  // barrier of tyres / posts
  const bd = W / 2 + 50; x.fillStyle = '#181818'; const bcol = th.kerb;
  for (let i = 0; i < tr.N; i += 1) for (const sg of [-1, 1]) { const X = tr.px[i] + tr.nx[i] * bd * sg, Y = tr.py[i] + tr.ny[i] * bd * sg; x.fillStyle = (i >> 1) % 4 === 0 ? bcol : '#1c1c1c'; x.beginPath(); x.arc(X, Y, 6.5, 0, TAU); x.fill(); x.strokeStyle = 'rgba(255,255,255,0.18)'; x.lineWidth = 1.2; x.stroke(); }
  // scenery
  const near = (X, Y, d) => { for (let i = 0; i < tr.N; i += 3) { const dx = tr.px[i] - X, dy = tr.py[i] - Y; if (dx * dx + dy * dy < d * d) return false; } return true; };
  const th_ = tr.def.theme; let placed = 0;
  for (let t = 0; t < 1400 && placed < 380; t++) {
    const X = tr.ox + 20 + rnd() * (tr.cw - 40), Y = tr.oy + 20 + rnd() * (tr.ch - 40); if (!near(X, Y, W / 2 + 95)) continue; placed++;
    const r = 0.7 + rnd() * 0.8;
    if (th_ === 'forest') { x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.arc(X + 6, Y + 8, 20 * r, 0, TAU); x.fill(); const gr = x.createRadialGradient(X - 5, Y - 6, 2, X, Y, 20 * r); gr.addColorStop(0, '#6c4'); gr.addColorStop(1, '#173f1a'); x.fillStyle = gr; x.beginPath(); x.arc(X, Y, 19 * r, 0, TAU); x.fill(); }
    else if (th_ === 'desert') { if (rnd() < 0.5) { x.fillStyle = 'rgba(0,0,0,0.2)'; x.beginPath(); x.ellipse(X + 6, Y + 6, 24 * r, 16 * r, 0.4, 0, TAU); x.fill(); x.fillStyle = '#a8793c'; x.beginPath(); x.ellipse(X, Y, 22 * r, 15 * r, 0.4, 0, TAU); x.fill(); x.fillStyle = '#c99a58'; x.beginPath(); x.ellipse(X - 3, Y - 3, 14 * r, 9 * r, 0.4, 0, TAU); x.fill(); } else { x.strokeStyle = '#2f7a35'; x.lineWidth = 6 * r; x.lineCap = 'round'; x.beginPath(); x.moveTo(X, Y - 12 * r); x.lineTo(X, Y + 12 * r); x.moveTo(X - 10 * r, Y - 2); x.lineTo(X + 10 * r, Y - 2); x.stroke(); x.lineCap = 'butt'; } }
    else if (th_ === 'snow') { x.fillStyle = 'rgba(0,30,60,0.22)'; x.beginPath(); x.arc(X + 6, Y + 8, 18 * r, 0, TAU); x.fill(); for (let k = 0; k < 3; k++) { x.fillStyle = k % 2 ? '#e8f4ff' : '#1c5a3a'; x.beginPath(); x.arc(X, Y, (18 - k * 5) * r, 0, TAU); x.fill(); } }
    else if (th_ === 'harbor') { const cols = ['#c33', '#37c', '#e92', '#3a6', '#ccc']; x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(X - 14 + 5, Y - 28 + 5, 28 * r, 56 * r); x.fillStyle = cols[(rnd() * 5) | 0]; x.fillRect(X - 14, Y - 28, 28 * r, 56 * r); x.strokeStyle = 'rgba(0,0,0,0.35)'; x.lineWidth = 2; for (let k = 1; k < 5; k++) { x.beginPath(); x.moveTo(X - 14 + k * 5.6 * r, Y - 28); x.lineTo(X - 14 + k * 5.6 * r, Y - 28 + 56 * r); x.stroke(); } }
    else { const hh = 30 + rnd() * 40; x.fillStyle = 'rgba(0,0,0,0.5)'; x.fillRect(X - hh / 2 + 6, Y - hh / 2 + 6, hh, hh); x.fillStyle = '#2b2550'; x.fillRect(X - hh / 2, Y - hh / 2, hh, hh); x.strokeStyle = rnd() < 0.5 ? '#f4f' : '#4ff'; x.lineWidth = 2; x.strokeRect(X - hh / 2, Y - hh / 2, hh, hh); x.fillStyle = '#fd8'; for (let k = 0; k < 6; k++) x.fillRect(X - hh / 2 + 4 + rnd() * (hh - 10), Y - hh / 2 + 4 + rnd() * (hh - 10), 3, 3); }
  }
  return c;
}
const carCache = {}, miniCache = {};
function carSprite(col, acc, len, wid) {
  const key = col + acc + len + wid; if (carCache[key]) return carCache[key];
  const c = document.createElement('canvas'); c.width = len + 14; c.height = wid + 14; const x = c.getContext('2d'); x.translate(c.width / 2, c.height / 2);
  x.fillStyle = 'rgba(0,0,0,0.35)'; x.beginPath(); x.ellipse(2, 3, len / 2 + 2, wid / 2 + 2, 0, 0, TAU); x.fill();
  x.fillStyle = '#111'; for (const sx of [-1, 1]) for (const sy of [-1, 1]) x.fillRect(sx * len * 0.3 - 5, sy * (wid / 2 - 1) - (sy > 0 ? 1 : 3), 10, 4);
  const gr = x.createLinearGradient(0, -wid / 2, 0, wid / 2); gr.addColorStop(0, '#fff'); gr.addColorStop(0.25, col); gr.addColorStop(1, '#000');
  x.fillStyle = col; x.beginPath(); x.moveTo(-len / 2, -wid / 2 + 3); x.quadraticCurveTo(-len / 2, -wid / 2, -len / 2 + 4, -wid / 2); x.lineTo(len / 2 - 8, -wid / 2 + 1); x.quadraticCurveTo(len / 2, -wid / 4, len / 2, 0); x.quadraticCurveTo(len / 2, wid / 4, len / 2 - 8, wid / 2 - 1); x.lineTo(-len / 2 + 4, wid / 2); x.quadraticCurveTo(-len / 2, wid / 2, -len / 2, wid / 2 - 3); x.closePath(); x.fill();
  x.globalAlpha = 0.45; x.fillStyle = gr; x.fill(); x.globalAlpha = 1;
  x.fillStyle = acc; x.globalAlpha = 0.85; x.fillRect(-len / 2 + 2, -2, len - 8, 4); x.globalAlpha = 1;
  x.fillStyle = '#122'; x.beginPath(); x.moveTo(-len * 0.08, -wid / 2 + 3); x.lineTo(len * 0.18, -wid / 2 + 4); x.lineTo(len * 0.26, 0); x.lineTo(len * 0.18, wid / 2 - 4); x.lineTo(-len * 0.08, wid / 2 - 3); x.quadraticCurveTo(-len * 0.16, 0, -len * 0.08, -wid / 2 + 3); x.fill();
  x.fillStyle = 'rgba(160,220,255,0.55)'; x.fillRect(len * 0.1, -wid / 2 + 5, 4, wid - 10);
  x.fillStyle = '#ffe9a0'; x.fillRect(len / 2 - 5, -wid / 2 + 3, 3, 3); x.fillRect(len / 2 - 5, wid / 2 - 6, 3, 3);
  x.fillStyle = '#f22'; x.fillRect(-len / 2, -wid / 2 + 3, 2, 3); x.fillRect(-len / 2, wid / 2 - 6, 2, 3);
  return (carCache[key] = c);
}

Arcade.register({
  id: 'racing', name: 'TURBO RACING', category: 'other', color: '#fa2',
  tagline: 'Drift, boost and outrun five rivals on five tracks.',
  modes: [
    { id: 'gp', name: 'GRAND PRIX', desc: '4 races, points for every finish - win the cup!' },
    { id: 'tt', name: 'TIME TRIAL', desc: 'Alone on the track. Chase your best lap.' },
    { id: 'quick', name: 'QUICK RACE', desc: 'Pick any track, race five rivals.' },
  ],
  instructions: [
    'Pick your car first (some must be unlocked through achievements), then race 4 laps against five AI drivers. Stay on the tarmac - grass and run-off slow you down, tyre walls bounce you back.',
    'Slide through corners with the HANDBRAKE (SPACE): hold a drift for about a second then straighten up to release a MINI-TURBO. Drive over yellow arrow pads for a boost and collect blue orbs to stock NITRO (press X to fire it, up to 3).',
    'Hit every checkpoint (shown on the HUD) for a valid lap time. Score comes from finishing position, lap time against par, overtakes, drift boosts and race wins. Grand Prix awards points for each race - most points after four races wins the cup.',
  ],
  controls: [['UP / W', 'Accelerate'], ['DOWN / S', 'Brake / reverse'], ['LEFT RIGHT / A D', 'Steer'], ['SPACE / Z', 'Handbrake drift'], ['X / SHIFT', 'Use nitro'], ['ENTER / SPACE', 'Confirm menus'], ['P / ESC', 'Pause']],
  achievements: [
    { id: 'finish', name: 'Rookie', desc: 'Finish a race' },
    { id: 'win', name: 'Winner', desc: 'Win a race' },
    { id: 'podium', name: 'On the Podium', desc: 'Finish in the top 3' },
    { id: 'drift', name: 'Drift King', desc: 'Land 5 mini-turbos in one race' },
    { id: 'nitro', name: 'Nitro Junkie', desc: 'Use 5 boosts in one race' },
    { id: 'gp', name: 'Cup Champion', desc: 'Win a Grand Prix' },
    { id: 'fastlap', name: 'Quick Lap', desc: 'Beat the par lap time' },
    { id: 'tt', name: 'Time Attacker', desc: 'Finish a time trial' },
    { id: 'clean', name: 'Clean Racer', desc: 'Finish a race with under 3 crashes' },
    { id: 'comeback', name: 'Comeback Kid', desc: 'Win after starting 4th or worse' },
  ],
  music: {
    bpm: 150, root: 57, wave: 'sawtooth', bassWave: 'square', stepsPerBeat: 2, vol: 0.85,
    lead: [0, null, 4, 7, null, 4, 7, 9, 12, null, 9, 7, null, 4, 2, null, 0, null, 5, 9, null, 5, 9, 12, 14, null, 12, 9, null, 7, 4, null],
    bass: [0, 0, null, 0, 0, null, 0, 0, -2, -2, null, -2, -2, null, -2, -2, -4, -4, null, -4, -4, null, -4, -4, -5, -5, null, -5, -5, null, -5, 7],
    perc: 'k.h.s.hkk.h.s.hh',
  },
  art(g, t) {
    const sky = g.createLinearGradient(0, 0, 0, 330); sky.addColorStop(0, '#2a0a55'); sky.addColorStop(0.6, '#e0457b'); sky.addColorStop(1, '#ffb347'); g.fillStyle = sky; g.fillRect(0, 0, 800, 600);
    g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(400, 250, 90, 0, TAU); g.fill();
    g.fillStyle = '#e0457b'; for (let i = 0; i < 6; i++) g.fillRect(300, 230 + i * 14, 200, 3 + i);
    g.fillStyle = '#3a1255'; g.beginPath(); g.moveTo(0, 300); for (let i = 0; i <= 8; i++) g.lineTo(i * 100, 250 + (i % 2) * 40 + Math.sin(i) * 20); g.lineTo(800, 300); g.fill();
    g.fillStyle = '#16072b'; g.fillRect(0, 300, 800, 300);
    // road perspective
    g.fillStyle = '#2b2a38'; g.beginPath(); g.moveTo(380, 300); g.lineTo(420, 300); g.lineTo(780, 600); g.lineTo(20, 600); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(380, 300); g.lineTo(20, 600); g.moveTo(420, 300); g.lineTo(780, 600); g.stroke();
    for (let i = 0; i < 9; i++) { const k = ((i / 9 + t * 0.5) % 1), y = 300 + k * k * 300, w = 2 + k * k * 14; g.fillStyle = '#fd3'; g.fillRect(400 - w / 2, y, w, 8 + k * k * 30); }
    for (let i = 0; i < 8; i++) { const k = ((i / 8 + t * 0.5) % 1), y = 300 + k * k * 300, sz = 6 + k * k * 36; g.fillStyle = i % 2 ? '#f33' : '#fff'; g.fillRect(400 - 40 - k * k * 340 - sz, y, sz, sz * 0.6); g.fillRect(400 + 40 + k * k * 340, y, sz, sz * 0.6); }
    // car rear
    g.save(); g.translate(400, 245 + Math.sin(t * 8) * 1.5); g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(0, 40, 100, 14, 0, 0, TAU); g.fill();
    g.fillStyle = '#d12'; g.beginPath(); g.moveTo(-90, 36); g.lineTo(-80, 0); g.lineTo(-50, -20); g.lineTo(50, -20); g.lineTo(80, 0); g.lineTo(90, 36); g.closePath(); g.fill();
    g.fillStyle = '#123'; g.beginPath(); g.moveTo(-42, -16); g.lineTo(42, -16); g.lineTo(60, 0); g.lineTo(-60, 0); g.fill();
    g.fillStyle = '#ff2a2a'; g.fillRect(-82, 8, 34, 10); g.fillRect(48, 8, 34, 10); g.fillStyle = '#111'; g.fillRect(-100, 26, 28, 20); g.fillRect(72, 26, 28, 20);
    g.fillStyle = '#fff'; g.fillRect(-20, 20, 40, 8); g.restore();
    g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,120,40,0.4)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(340 + Math.random() * 120, 290 + Math.random() * 10, 3 + Math.random() * 6, 0, TAU); g.fill(); } g.globalCompositeOperation = 'source-over';
  },

  create(api, modeId) {
    const S = { scene: 'select', t: 0, veh: 0, trackSel: 0, lastInput: 0 };
    const isGP = modeId === 'gp', isTT = modeId === 'tt';
    const unlockedV = i => !VEH[i].need || api.hasAch(VEH[i].need);
    const unlockedT = i => !TRACKS[i].need || api.hasAch(TRACKS[i].need);
    const gp = { race: 0, pts: {}, total: 0 };
    let tr = null, cars = [], player = null, cam = { x: 0, y: 0 }, skids = [], cd = 0, raceT = 0, msg = null, msgT = 0, finishT = 0, results = null, startSlot = 3;
    let statsRace = { turbos: 0, boosts: 0, crashes: 0, overtakes: 0 }, prevPlace = 0, engT = 0, wrongT = 0, resultT = 0, engineFx = 0;
    let steerS = 0;
    window.__race = null;
    api.hud.lives = null; api.hud.level = 1; api.hud.extra = '';
    const say = (t, c) => { msg = { t, c: c || '#fff' }; msgT = 1.8; };
    const rankOf = c => 1 + cars.filter(o => o !== c && (o.finished && !c.finished ? true : (o.finished && c.finished ? o.finishOrder < c.finishOrder : (!o.finished && !c.finished && o.prog > c.prog)))).length;

    function startRace() {
      const def = isGP ? TRACKS[gp.race] : TRACKS[S.trackSel];
      tr = buildTrack(def); cars = []; skids = []; results = null; raceT = 0; cd = 4.2; finishT = 0; steerS = 0; wrongT = 0;
      statsRace = { turbos: 0, boosts: 0, crashes: 0, overtakes: 0 };
      const nAI = isTT ? 0 : 5, total = nAI + 1; startSlot = isTT ? 0 : 3 + Math.floor(Math.random() * 3); // player grid slot
      const names = NAMES.slice().sort(() => Math.random() - 0.5), cols = ACOL.slice().sort(() => Math.random() - 0.5);
      for (let k = 0; k < total; k++) {
        const back = 50 + Math.floor(k / 2) * 60, side = k % 2 ? 30 : -30, i0 = (tr.N - Math.round(back / tr.sp) + tr.N) % tr.N;
        const x = tr.px[i0] + tr.nx[i0] * side, y = tr.py[i0] + tr.ny[i0] * side;
        const isP = k === startSlot || (isTT && k === 0);
        let c;
        if (isP) { const v = VEH[S.veh]; c = { isP: true, name: 'YOU', veh: v, col: v.col, acc: v.acc2 }; }
        else { const ai = cars.filter(o => !o.isP).length; const nm = names[ai % names.length]; c = { isP: false, name: nm, skill: [0.93, 0.98, 1.04][api.diff] * (0.95 + Math.random() * 0.07), col: cols[ai % cols.length], acc: '#fff', off: (Math.random() - 0.5) * tr.w * 0.5, veh: { len: 36, wid: 19, top: 440, acc: 330, turn: 2.5 }, lookBias: Math.random() }; }
        Object.assign(c, { x, y, a: tr.ang[i0], vx: 0, vy: 0, speed: 0, kx: 0, ky: 0, idx: i0, lap: -1, prog: -tr.N + i0, boostT: 0, nitro: 0, finished: false, finishOrder: 0, nextCp: 0, lapStart: 0, bestLap: null, lapTimes: [], valid: true, driftT: 0, slip: 0, lastPad: -1, grass: false });
        c.prog = -tr.N + i0 + 0; c.lap = -1; c.pi = i0;
        cars.push(c); if (isP) player = c;
      }
      window.__race = { get p() { return player; }, get tr() { return tr; }, cars, S };
      prevPlace = rankOf(player); S.scene = 'countdown'; S.t = 0; S.lastBeep = 99; api.hud.level = isGP ? gp.race + 1 : 1;
      cam.x = player.x - VW / 2; cam.y = player.y - VH / 2;
      tr.picks.forEach(p => p.t = 0);
    }

    function nearestIdx(c) {
      let best = 1e12, bi = c.idx; const N = tr.N;
      for (let d = -10; d <= 26; d++) { const i = (c.idx + d + N) % N, dx = c.x - tr.px[i], dy = c.y - tr.py[i], q = dx * dx + dy * dy; if (q < best) { best = q; bi = i; } }
      c.dist = Math.sqrt(best); return bi;
    }
    function trackStep(c, dt) {
      const old = c.idx, ni = nearestIdx(c), N = tr.N; let dlt = ni - old;
      c.idx = ni;
      if (dlt < -N / 2) { c.lap++; lapCross(c, true); } else if (dlt > N / 2) { c.lap--; }
      c.prog = c.lap * N + c.idx;
      // checkpoints
      if (c.isP && c.lap >= 0) { const cp = [0.25, 0.5, 0.75]; if (c.nextCp < 3 && c.idx >= cp[c.nextCp] * N && c.idx < (cp[c.nextCp] + 0.15) * N) { c.nextCp++; c.cpT = raceT; say('CHECKPOINT ' + c.nextCp + '/3  ' + fmt(raceT - c.lapStart), '#8f8'); api.sfx('blip'); } }
      // barrier
      const lim = tr.w / 2 + 44;
      if (c.dist > lim) {
        const nx = (c.x - tr.px[c.idx]) / c.dist, ny = (c.y - tr.py[c.idx]) / c.dist, over = c.dist - lim; c.x -= nx * over; c.y -= ny * over;
        if (c.isP) { const vn = c.vx * nx + c.vy * ny; if (vn > 0) { c.vx -= 1.4 * vn * nx; c.vy -= 1.4 * vn * ny; c.vx *= 0.8; c.vy *= 0.8; if (vn > 90) { api.sfx('thud'); api.fx.shake(Math.min(10, vn / 40)); api.fx.burst(c.x - cam.x, c.y - cam.y, '#fa4', 8, 150, 0.4, 3); if (!c.hitCd || raceT - c.hitCd > 1) { statsRace.crashes++; c.hitCd = raceT; } } } }
        else { c.speed *= 0.7; c.kx -= nx * 80; c.ky -= ny * 80; }
      }
      c.grass = c.dist > tr.w / 2 + 6;
    }
    function lapCross(c, fwd) {
      if (c.lap === 0) { c.lapStart = raceT; c.nextCp = 0; c.valid = true; if (c.isP) say('GO! LAP 1/' + tr.def.laps, '#fd3'); return; }
      const lt = raceT - c.lapStart, ok = c.isP ? c.nextCp >= 3 : true;
      if (c.isP) {
        if (ok) { c.lapTimes.push(lt); if (c.bestLap == null || lt < c.bestLap) c.bestLap = lt; const rec = api.save.get('best:' + tr.def.id, null); if (c.lap < tr.def.laps) say('LAP ' + (c.lap) + ' ' + fmt(lt) + (c.bestLap === lt ? '  BEST' : ''), c.bestLap === lt ? '#f8f' : '#fff'); if (lt < tr.par) api.unlock('fastlap'); if (rec == null || lt < rec) api.save.set('best:' + tr.def.id, lt); api.addScore(Math.max(0, Math.round((tr.par - lt) * 80)) + 200); api.sfx('bonus'); }
        else say('LAP INVALID - MISSED CHECKPOINT', '#f55');
        c.lapStart = raceT; c.nextCp = 0;
      }
      if (c.lap >= tr.def.laps && !c.finished) finish(c);
      else if (c.isP && c.lap === tr.def.laps - 1) say('FINAL LAP!', '#fd3');
    }
    let finCount = 0;
    function finish(c) {
      c.finished = true; c.finishOrder = ++finCount; c.finishT = raceT;
      if (c.isP) { S.scene = 'finish'; S.t = 0; say('FINISH!', '#fd3'); api.sfx('win'); api.fx.flash('#fff', 0.3); }
    }

    function aiDrive(c, dt, rb) {
      const N = tr.N, sp = tr.sp;
      let kmax = 0; for (let d = 2; d < 14; d++) kmax = Math.max(kmax, Math.abs(tr.kap[(c.idx + d) % N]));
      const top = 445 * c.skill * rb, vcorner = kmax > 1e-4 ? 0.8 * 2.4 / kmax : 9999;
      const vt = c.boostT > 0 ? Math.min(top * 1.2, vcorner * 1.15) : Math.min(top, vcorner);
      if (c.speed < vt) c.speed += (300 + (c.boostT > 0 ? 300 : 0)) * dt; else c.speed -= 520 * dt;
      if (c.grass) c.speed = Math.min(c.speed, 220);
      const look = Math.round(6 + c.speed / 70), li = (c.idx + look) % N, lo = c.off * (1 - Math.min(1, kmax * 120));
      const tx = tr.px[li] + tr.nx[li] * lo, ty = tr.py[li] + tr.ny[li] * lo, err = wrapA(Math.atan2(ty - c.y, tx - c.x) - c.a);
      c.a += clamp(err * 5, -2.6, 2.6) * dt * Math.min(1, c.speed / 120 + 0.3);
      c.vx = Math.cos(c.a) * c.speed + c.kx; c.vy = Math.sin(c.a) * c.speed + c.ky; c.kx *= Math.exp(-5 * dt); c.ky *= Math.exp(-5 * dt);
      c.x += c.vx * dt; c.y += c.vy * dt;
    }
    function playerDrive(c, dt) {
      const v = c.veh, boosting = c.boostT > 0, fx = Math.cos(c.a), fy = Math.sin(c.a), rx = -fy, ry = fx;
      let vf = c.vx * fx + c.vy * fy, vl = c.vx * rx + c.vy * ry;
      const racing = S.scene === 'race';
      const up = racing && api.up(), dn = (racing || S.scene === 'finish') && (api.down() || S.scene === 'finish'), hb = racing && api.fire();
      const st = racing ? api.axisX() : 0; steerS += (st - steerS) * Math.min(1, dt * 9);
      let top = v.top * (boosting ? 1.3 : 1) * (c.grass ? 0.5 : 1);
      if (up) { const k = Math.max(0, 1 - Math.max(0, vf) / top); vf += v.acc * (boosting ? 2.2 : 1) * dt * (0.25 + 0.75 * k) * (vf < top ? 1 : 0); }
      if (boosting && vf < top) vf += 600 * dt;
      if (dn) { if (vf > 20) vf -= 650 * dt; else vf = Math.max(-140, vf - 260 * dt); }
      if (vf > top) vf -= (vf - top) * Math.min(1, 2.5 * dt); // overspeed bleed (grass)
      vf -= vf * 0.35 * dt; if (c.grass) vf -= vf * 1.4 * dt;
      let grip = v.grip * (c.grass ? 0.6 : 1); if (hb) { grip *= 0.22; vf -= vf * 0.45 * dt; }
      vl *= Math.exp(-grip * dt);
      c.vx = fx * vf + rx * vl; c.vy = fy * vf + ry * vl;
      const sf = Math.min(1, Math.abs(vf) / 110) * Math.sign(vf || 1);
      c.a += steerS * v.turn * sf * (1 - 0.32 * Math.min(1, Math.abs(vf) / top)) * (hb ? 1.45 : 1) * dt;
      c.x += c.vx * dt; c.y += c.vy * dt; c.speed = vf; c.slip = vl;
      // drift
      const drifting = Math.abs(vl) > 80 && Math.abs(vf) > 160 && !c.grass;
      if (drifting) {
        c.driftT += dt;
        if (skids.length > 500) skids.shift();
        for (const sd of [-1, 1]) skids.push({ x: c.x - fx * 12 + rx * sd * 7, y: c.y - fy * 12 + ry * sd * 7, px: c.x - fx * 12 + rx * sd * 7 - c.vx * dt, py: c.y - fy * 12 + ry * sd * 7 - c.vy * dt, t: raceT });
        if (Math.random() < 0.5) api.fx.burst(c.x - cam.x - fx * 14, c.y - cam.y - fy * 14, c.driftT > 0.9 ? '#fa4' : '#ccc', 1, 50, 0.5, 4);
        if (Math.floor(c.driftT * 3) !== Math.floor((c.driftT - dt) * 3) && c.driftT < 3) api.tone(300 + c.driftT * 80, 0.04, 'sawtooth', 0.03);
      } else if (c.driftT > 0) {
        if (c.driftT > 0.9 && Math.abs(vl) < 60) { c.boostT = Math.max(c.boostT, 0.9); statsRace.turbos++; api.addScore(100); say('MINI-TURBO!', '#fa4'); api.sfx('powerup'); api.fx.flash('#fa4', 0.12); if (statsRace.turbos >= 5) api.unlock('drift'); c.driftT = 0; }
        else if (Math.abs(vl) < 60 || c.driftT < 0.9 && Math.abs(vl) < 70) c.driftT = 0;
        else c.driftT = Math.max(0, c.driftT - dt * 0.5);
      }
      if (api.fire2Pressed() && racing && c.nitro > 0) { c.nitro--; c.boostT = 1.6; statsRace.boosts++; api.sfx('launch'); api.fx.flash('#4cf', 0.2); api.fx.shake(4); if (statsRace.boosts >= 5) api.unlock('nitro'); }
      if (boosting && Math.random() < 0.8) api.fx.burst(c.x - cam.x - fx * 18, c.y - cam.y - fy * 18, Math.random() < 0.5 ? '#fb3' : '#4cf', 1, 120, 0.3, 4);
      if (c.grass && Math.abs(vf) > 100 && Math.random() < 0.6) api.fx.burst(c.x - cam.x - fx * 12, c.y - cam.y - fy * 12, THEMES[tr.def.theme].run, 1, 60, 0.5, 4);
    }
    function pickups(c, dt) {
      for (const p of tr.pads) { if (Math.abs(c.x - p.x) < 28 && Math.abs(c.y - p.y) < 28 && (c.lastPad !== p.i || raceT - (c.padT || -9) > 2)) { c.lastPad = p.i; c.padT = raceT; c.boostT = Math.max(c.boostT, 1.1); if (c.isP) { api.sfx('powerup'); api.fx.flash('#fd3', 0.12); api.addScore(50); } } }
      for (const p of tr.picks) { if (p.t > 0) continue; const dx = c.x - p.x, dy = c.y - p.y; if (dx * dx + dy * dy < 900) { p.t = 7; if (c.isP) { if (c.nitro < 3) c.nitro++; api.sfx('pickup'); say('NITRO +1', '#4cf'); api.fx.burst(p.x - cam.x, p.y - cam.y, '#4cf', 14, 150, 0.5, 3); } else c.boostT = 1.2; } }
    }
    function collide() {
      for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) {
        const a = cars[i], b = cars[j], dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy, R = 30;
        if (d2 > R * R || d2 < 0.01) continue;
        const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ov = R - d; a.x -= nx * ov / 2; a.y -= ny * ov / 2; b.x += nx * ov / 2; b.y += ny * ov / 2;
        const va = a.isP ? [a.vx, a.vy] : [a.vx, a.vy], vb = [b.vx, b.vy], rv = (vb[0] - va[0]) * nx + (vb[1] - va[1]) * ny;
        if (rv < 0) {
          const j2 = -(1.45) * rv / 2;
          for (const [o, s] of [[a, -1], [b, 1]]) { if (o.isP) { o.vx += nx * j2 * s; o.vy += ny * j2 * s; } else { o.kx += nx * j2 * s; o.ky += ny * j2 * s; o.speed *= 0.93; } }
          if ((a.isP || b.isP) && -rv > 60) { api.sfx('hit'); api.fx.shake(Math.min(7, -rv / 30)); api.fx.burst((a.x + b.x) / 2 - cam.x, (a.y + b.y) / 2 - cam.y, '#fd8', 8, 140, 0.35, 3); const p = a.isP ? a : b; if (!p.hitCd || raceT - p.hitCd > 1) { statsRace.crashes++; p.hitCd = raceT; } }
        }
      }
    }
    function endRace() {
      // final order
      const order = cars.slice().sort((a, b) => (a.finished && b.finished) ? a.finishOrder - b.finishOrder : a.finished ? -1 : b.finished ? 1 : b.prog - a.prog);
      const place = order.indexOf(player) + 1;
      const timeScore = Math.max(0, Math.round((tr.par * tr.def.laps * 1.15 - player.finishT) * 40));
      let bonus = isTT ? timeScore * 2 : POSBONUS[Math.min(5, place - 1)] + timeScore;
      api.addScore(bonus + statsRace.overtakes * 0);
      const rows = order.map((c, i) => ({ c, place: i + 1, pts: PTS[i] || 0 }));
      if (isGP) { rows.forEach(r => { gp.pts[r.c.name] = (gp.pts[r.c.name] || 0) + r.pts; }); }
      results = { rows, place, bonus, time: player.finishT, best: player.bestLap, rec: api.save.get('best:' + tr.def.id, null) };
      api.unlock('finish'); if (isTT) api.unlock('tt');
      if (!isTT) { if (place <= 3) api.unlock('podium'); if (place === 1) { api.unlock('win'); if (startSlot >= 3) api.unlock('comeback'); } if (statsRace.crashes < 3) api.unlock('clean'); }
      api.save.set('races', api.save.get('races', 0) + 1);
      S.scene = 'results'; resultT = 0; api.sfx(place <= 3 ? 'win' : 'lose');
    }
    function nextAfterResults() {
      if (isGP) {
        if (gp.race < 3) { gp.race++; startRace(); return; }
        const st = Object.keys(gp.pts).map(k => [k, gp.pts[k]]).sort((a, b) => b[1] - a[1]); const champ = st[0][0] === 'YOU';
        if (champ) { api.addScore(5000); api.unlock('gp'); }
        api.gameOver(champ); S.scene = 'over'; return;
      }
      api.gameOver(results.place <= 3); S.scene = 'over';
    }

    // ------------------ scenes
    function updateSelect(dt) {
      S.t += dt; S.lastInput += dt;
      const confirm = api.firePressed() || api.pressed('Enter');
      if (S.scene === 'select') {
        if (api.leftPressed()) { S.veh = (S.veh + VEH.length - 1) % VEH.length; api.sfx('blip'); S.lastInput = 0; }
        if (api.rightPressed()) { S.veh = (S.veh + 1) % VEH.length; api.sfx('blip'); S.lastInput = 0; }
        if (api.mouse.pressed && api.mouse.inside) { if (api.mouse.x < 250) S.veh = (S.veh + VEH.length - 1) % VEH.length; else if (api.mouse.x > 550) S.veh = (S.veh + 1) % VEH.length; else if (api.mouse.y > 100 && api.mouse.y < 400 && unlockedV(S.veh)) { S.lastInput = 99; } api.sfx('blip'); }
        if (confirm || S.lastInput > 14) {
          if (!unlockedV(S.veh)) { if (S.lastInput > 14) S.veh = 0; else { api.sfx('lose'); return; } }
          api.sfx('select'); S.lastInput = 0;
          if (isGP) startRace(); else { S.scene = 'track'; S.t = 0; }
        }
      } else if (S.scene === 'track') {
        const n = TRACKS.length;
        if (api.leftPressed()) { S.trackSel = (S.trackSel + n - 1) % n; api.sfx('blip'); S.lastInput = 0; }
        if (api.rightPressed()) { S.trackSel = (S.trackSel + 1) % n; api.sfx('blip'); S.lastInput = 0; }
        if (confirm || S.lastInput > 14) { if (!unlockedT(S.trackSel)) { if (S.lastInput > 14) S.trackSel = 0; else { api.sfx('lose'); return; } } api.sfx('start'); startRace(); }
      }
    }
    function simulate(dt, racing) {
      const sub = 2, h = dt / sub;
      for (let s = 0; s < sub; s++) {
        for (const c of cars) {
          if (c.isP) playerDrive(c, h);
          else if (racing) {
            let rb = 1; const gap = (player.prog - c.prog) / tr.N; // positive: AI behind player
            rb = 1 + clamp(gap * 0.9, -0.07, 0.09) * (isTT ? 0 : 1);
            if (player.finished) rb = 1;
            aiDrive(c, h, rb);
          }
          if (c.boostT > 0) c.boostT -= h;
          trackStep(c, h);
        }
        collide();
      }
      for (const c of cars) pickups(c, dt);
      for (const p of tr.picks) if (p.t > 0) p.t -= dt;
    }
    function updateRace(dt) {
      if (S.scene === 'countdown') {
        cd -= dt; S.t += dt;
        const n = Math.ceil(cd - 1); if (n !== S.lastBeep && n >= 1 && n <= 3) { S.lastBeep = n; api.sfx('beep'); }
        if (cd <= 1 && S.scene === 'countdown') { S.scene = 'race'; raceT = 0; api.sfx('start'); say('GO!', '#6f8'); api.fx.flash('#6f8', 0.25); }
        // frozen grid; player may only steer visuals
        for (const c of cars) { trackStep(c, 0); } camFollow(dt); return;
      }
      raceT += dt;
      simulate(dt, true);
      // place
      const pl = rankOf(player); if (!isTT && S.scene === 'race') { if (pl < prevPlace) { statsRace.overtakes++; api.addScore(60); api.fx.text(player.x - cam.x, player.y - cam.y - 30, 'OVERTAKE +60', '#8f8', 12); } prevPlace = pl; }
      // AI finish handling
      if (S.scene === 'finish') { finishT += dt; S.t += dt; if (S.t > 2.8) endRace(); }
      // wrong way
      const tx = Math.cos(tr.ang[player.idx]), ty = Math.sin(tr.ang[player.idx]); wrongT = (player.vx * tx + player.vy * ty < -70 && S.scene === 'race') ? wrongT + dt : 0;
      engT -= dt; if (engT <= 0) { engT = 0.09; api.tone(50 + Math.abs(player.speed) * 0.22, 0.1, 'sawtooth', 0.025); }
      api.setMusicSpeed(1 + Math.min(0.25, Math.abs(player.speed) / 2000));
      camFollow(dt);
      api.hud.extra = isTT ? 'BEST ' + fmt(player.bestLap) : 'POS ' + pl + '/' + cars.length;
      api.hud.level = isGP ? gp.race + 1 : Math.max(1, Math.min(tr.def.laps, player.lap + 1));
    }
    function camFollow(dt) {
      const tx = player.x + player.vx * 0.28 - VW / 2, ty = player.y + player.vy * 0.28 - VH / 2, k = Math.min(1, dt * 5);
      cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
      cam.x = clamp(cam.x, tr.ox, tr.ox + tr.cw - VW); cam.y = clamp(cam.y, tr.oy, tr.oy + tr.ch - VH);
    }

    return {
      update(dt) {
        S.t += 0; if (msgT > 0) msgT -= dt;
        if (S.scene === 'select' || S.scene === 'track') { updateSelect(dt); return; }
        if (S.scene === 'countdown' || S.scene === 'race' || S.scene === 'finish') { updateRace(dt); return; }
        if (S.scene === 'results') { resultT += dt; if (resultT > 1 && (api.firePressed() || api.pressed('Enter')) || resultT > 18) nextAfterResults(); }
      },
      draw(g) { draw(g); },
    };

    // ------------------ drawing
    function draw(g) {
      if (S.scene === 'select') return drawSelect(g);
      if (S.scene === 'track') return drawTrackSel(g);
      if (S.scene === 'over') { if (tr) drawWorld(g); return; }
      drawWorld(g); drawHud(g);
      if (S.scene === 'results' && results) drawResults(g);
    }
    function menuBg(g, title, sub) {
      const gr = g.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, '#12062b'); gr.addColorStop(1, '#3a0f4a'); g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
      g.save(); g.globalAlpha = 0.2; g.strokeStyle = '#fa2'; g.lineWidth = 2; for (let i = 0; i < 14; i++) { const x = ((i * 120 - S.t * 80) % 1000 + 1000) % 1000 - 100; g.beginPath(); g.moveTo(x, 0); g.lineTo(x - 140, VH); g.stroke(); } g.restore();
      api.text(title, 400, 40, 28, '#fa2', 'center', true); api.text(sub, 400, 72, 13, '#cbd', 'center');
    }
    function bar(g, x, y, w, v, col, label) { api.text(label, x, y, 12, '#9ab'); g.fillStyle = '#223'; g.fillRect(x + 110, y - 6, w, 12); g.fillStyle = col; g.fillRect(x + 110, y - 6, w * clamp(v, 0, 1), 12); g.strokeStyle = '#678'; g.lineWidth = 1; g.strokeRect(x + 110, y - 6, w, 12); }
    function drawSelect(g) {
      menuBg(g, 'CHOOSE YOUR CAR', (isGP ? 'GRAND PRIX' : isTT ? 'TIME TRIAL' : 'QUICK RACE') + '   -   LEFT / RIGHT, ENTER OR SPACE TO CONFIRM');
      const v = VEH[S.veh], ok = unlockedV(S.veh);
      g.fillStyle = 'rgba(255,255,255,0.06)'; g.beginPath(); g.ellipse(400, 250, 220, 80, 0, 0, TAU); g.fill();
      g.save(); g.translate(400, 230); g.rotate(S.t * 0.7); g.scale(4.2, 4.2); if (!ok) g.globalAlpha = 0.35;
      const sp = carSprite(v.col, v.acc2, v.len, v.wid); g.drawImage(sp, -sp.width / 2, -sp.height / 2); g.restore();
      api.text('<', 90, 230, 60, '#fa2', 'center'); api.text('>', 710, 230, 60, '#fa2', 'center');
      api.text(v.name, 400, 360, 30, ok ? '#fff' : '#789', 'center', ok);
      api.text(ok ? v.blurb : 'LOCKED: ' + v.needTxt, 400, 388, 14, ok ? '#cde' : '#f88', 'center');
      const mxT = 505, mxA = 500, mxTurn = 3, mxG = 8;
      bar(g, 230, 425, 200, v.top / mxT, '#f55', 'TOP SPEED'); bar(g, 230, 447, 200, v.acc / 430, '#fd3', 'ACCEL'); bar(g, 230, 469, 200, v.turn / mxTurn, '#4cf', 'HANDLING'); bar(g, 230, 491, 200, 1 - (v.grip - 4) / 5, '#c4f', 'DRIFT');
      for (let i = 0; i < VEH.length; i++) { const x = 400 + (i - 2) * 40; g.fillStyle = i === S.veh ? '#fa2' : unlockedV(i) ? '#678' : '#333'; g.beginPath(); g.arc(x, 535, i === S.veh ? 7 : 5, 0, TAU); g.fill(); }
      if (!ok) { api.text('LOCK', 400, 230, 40, '#f88', 'center', true); }
    }
    function drawTrackSel(g) {
      menuBg(g, 'CHOOSE TRACK', 'LEFT / RIGHT, ENTER OR SPACE TO RACE');
      const t = TRACKS[S.trackSel], ok = unlockedT(S.trackSel), b = buildMini(t);
      g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(200, 100, 400, 300); g.strokeStyle = '#fa2'; g.lineWidth = 2; g.strokeRect(200, 100, 400, 300);
      g.drawImage(b, 225, 120, 350, 262); if (!ok) { g.fillStyle = 'rgba(0,0,0,0.65)'; g.fillRect(200, 100, 400, 300); api.text('LOCKED', 400, 240, 36, '#f88', 'center', true); }
      api.text(t.name, 400, 430, 26, ok ? '#fff' : '#789', 'center', ok);
      const best = api.save.get('best:' + t.id, null);
      api.text(ok ? 'BEST LAP ' + fmt(best) + '    LAPS ' + t.laps : 'UNLOCK: ' + t.needTxt, 400, 462, 14, ok ? '#fd3' : '#f88', 'center');
      api.text('THEME: ' + t.theme.toUpperCase(), 400, 486, 12, '#9ab', 'center');
      api.text('<', 130, 250, 60, '#fa2', 'center'); api.text('>', 670, 250, 60, '#fa2', 'center');
      for (let i = 0; i < TRACKS.length; i++) { g.fillStyle = i === S.trackSel ? '#fa2' : unlockedT(i) ? '#678' : '#333'; g.beginPath(); g.arc(400 + (i - 2) * 30, 530, i === S.trackSel ? 7 : 5, 0, TAU); g.fill(); }
    }
    function buildMini(t) {
      if (miniCache[t.id]) return miniCache[t.id];
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const pts = []; const n = t.pts.length;
      for (let i = 0; i < n; i++) for (let k = 0; k < 16; k++) { const p0 = t.pts[(i + n - 1) % n], p1 = t.pts[i], p2 = t.pts[(i + 1) % n], p3 = t.pts[(i + 2) % n], u = k / 16, u2 = u * u, u3 = u2 * u; const q = [0, 1].map(d => 0.5 * ((2 * p1[d]) + (-p0[d] + p2[d]) * u + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * u2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * u3)); pts.push(q); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
      const c = document.createElement('canvas'); c.width = 350; c.height = 262; const x = c.getContext('2d'), sc = Math.min(320 / (x1 - x0), 232 / (y1 - y0)), ox = (350 - (x1 - x0) * sc) / 2 - x0 * sc, oy = (262 - (y1 - y0) * sc) / 2 - y0 * sc;
      x.fillStyle = THEMES[t.theme].grass; x.globalAlpha = 0.5; x.fillRect(0, 0, 350, 262); x.globalAlpha = 1; x.lineJoin = 'round'; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0] * sc + ox, p[1] * sc + oy) : x.moveTo(p[0] * sc + ox, p[1] * sc + oy)); x.closePath();
      x.strokeStyle = THEMES[t.theme].kerb; x.lineWidth = 13; x.stroke(); x.strokeStyle = THEMES[t.theme].road; x.lineWidth = 9; x.stroke(); x.strokeStyle = 'rgba(255,255,255,0.5)'; x.lineWidth = 1; x.setLineDash([6, 6]); x.stroke();
      return (miniCache[t.id] = c);
    }
    function drawWorld(g) {
      const sx = Math.round(cam.x - tr.ox), sy = Math.round(cam.y - tr.oy);
      g.drawImage(tr.canvas, sx, sy, VW, VH, 0, 0, VW, VH);
      const cx = Math.round(cam.x), cy = Math.round(cam.y);
      // skids
      g.lineWidth = 3; g.lineCap = 'round';
      for (const k of skids) { const age = raceT - k.t; if (age > 14) continue; g.strokeStyle = 'rgba(10,10,10,' + (0.45 * (1 - age / 14)).toFixed(2) + ')'; g.beginPath(); g.moveTo(k.px - cx, k.py - cy); g.lineTo(k.x - cx, k.y - cy); g.stroke(); }
      // pickups
      const tm = performance.now() / 1000;
      for (const p of tr.picks) { if (p.t > 0) continue; const x = p.x - cx, y = p.y - cy; if (x < -30 || x > VW + 30 || y < -30 || y > VH + 30) continue; const r = 10 + Math.sin(tm * 5 + p.i) * 2; g.fillStyle = 'rgba(70,200,255,0.25)'; g.beginPath(); g.arc(x, y, r + 8, 0, TAU); g.fill(); const gr = g.createRadialGradient(x - 3, y - 3, 1, x, y, r); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#27b'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); api.text('N', x, y + 1, 10, '#014', 'center'); }
      // cars sorted by y
      const order = cars.slice().sort((a, b) => a.y - b.y);
      for (const c of order) {
        const x = c.x - cx, y = c.y - cy; if (x < -60 || x > VW + 60 || y < -60 || y > VH + 60) continue;
        const sp = carSprite(c.col, c.acc, c.veh.len, c.veh.wid);
        if (c.boostT > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(c.a); const fl = 16 + Math.random() * 12; const gr = g.createLinearGradient(-c.veh.len / 2, 0, -c.veh.len / 2 - fl, 0); gr.addColorStop(0, 'rgba(255,200,60,0.9)'); gr.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(-c.veh.len / 2, -5); g.lineTo(-c.veh.len / 2 - fl, 0); g.lineTo(-c.veh.len / 2, 5); g.fill(); g.restore(); }
        g.save(); g.translate(x, y); g.rotate(c.a + (c.isP ? clamp(steerS, -1, 1) * 0.04 : 0)); g.drawImage(sp, -sp.width / 2, -sp.height / 2); g.restore();
        if (c.isP) { g.fillStyle = '#fd3'; g.beginPath(); g.moveTo(x, y - 34); g.lineTo(x - 6, y - 44); g.lineTo(x + 6, y - 44); g.fill(); }
        else if (S.scene !== 'countdown') api.text(c.name, x, y - 26, 9, 'rgba(255,255,255,0.7)', 'center');
      }
    }
    function drawHud(g) {
      const p = player;
      // top-left panel
      g.fillStyle = 'rgba(0,0,10,0.55)'; g.fillRect(8, 8, 220, 78);
      api.text('LAP ' + Math.max(1, Math.min(tr.def.laps, p.lap + 1)) + '/' + tr.def.laps, 18, 24, 18, '#fff');
      if (!isTT) api.text('POS ' + rankOf(p) + '/' + cars.length, 18, 46, 18, '#fd3');
      api.text('TIME ' + fmt(Math.max(0, raceT)), 18, 66, 13, '#cde'); api.text(tr.def.name, 220, 24, 10, '#9ab', 'right');
      api.text('CP ' + p.nextCp + '/3', 220, 46, 11, '#8f8', 'right'); api.text('BEST ' + fmt(p.bestLap || api.save.get('best:' + tr.def.id, null)), 220, 66, 10, '#f8f', 'right');
      // minimap
      g.fillStyle = 'rgba(0,0,10,0.55)'; g.fillRect(VW - 158, 8, 150, 112); g.drawImage(tr.mini, VW - 158, 8);
      for (const c of cars) { const X = VW - 158 + c.x * tr.mscale + tr.mox, Y = 8 + c.y * tr.mscale + tr.moy; g.fillStyle = c.isP ? '#fff' : c.col; g.beginPath(); g.arc(X, Y, c.isP ? 4.5 : 3, 0, TAU); g.fill(); if (c.isP) { g.strokeStyle = '#fa2'; g.lineWidth = 1.5; g.stroke(); } }
      // speedometer & nitro
      const spd = Math.abs(p.speed) / 505; g.fillStyle = 'rgba(0,0,10,0.55)'; g.fillRect(8, VH - 62, 230, 54);
      g.fillStyle = '#223'; g.fillRect(16, VH - 40, 140, 12); g.fillStyle = spd > 0.85 ? '#f55' : '#4cf'; g.fillRect(16, VH - 40, 140 * clamp(spd, 0, 1), 12);
      api.text(Math.round(Math.abs(p.speed) * 0.42) + ' KM/H', 18, VH - 50, 14, '#fff');
      api.text('NITRO', 170, VH - 50, 10, '#4cf'); for (let i = 0; i < 3; i++) { g.fillStyle = i < p.nitro ? '#4cf' : '#223'; g.fillRect(170 + i * 20, VH - 40, 16, 12); }
      g.fillStyle = '#223'; g.fillRect(16, VH - 22, 140, 6); g.fillStyle = p.driftT > 0.9 ? '#fa2' : '#a86'; g.fillRect(16, VH - 22, 140 * clamp(p.driftT / 0.9, 0, 1), 6);
      api.text(p.driftT > 0.9 ? 'TURBO READY' : 'DRIFT', 170, VH - 19, 9, p.driftT > 0.9 ? '#fa2' : '#987');
      if (wrongT > 0.8) api.text('WRONG WAY!', 400, 150, 30, '#f44', 'center', true);
      if (msg && msgT > 0 && S.scene !== 'countdown') { g.globalAlpha = Math.min(1, msgT * 2); api.text(msg.t, 400, 120, msg.t.length > 24 ? 18 : 26, msg.c, 'center', true); g.globalAlpha = 1; }
      if (S.scene === 'countdown') {
        const n = Math.ceil(cd - 1); const txt = n >= 1 ? String(n) : 'GO!'; const fr = (cd - 1) % 1; const sz = 80 + (n >= 1 ? (1 - fr) * 30 : 0);
        api.text(txt, 400, 230, sz, n >= 1 ? '#fd3' : '#6f8', 'center', true);
        api.text(tr.def.name + '  -  ' + tr.def.laps + ' LAPS', 400, 150, 18, '#fff', 'center'); api.text('START POSITION ' + (isTT ? 1 : rankOf(player)) + '/' + cars.length, 400, 175, 14, '#cde', 'center');
        for (let i = 0; i < 3; i++) { g.fillStyle = n >= 1 && n <= 3 - i ? (i === 2 ? '#3f3' : '#f33') : '#311'; g.beginPath(); g.arc(340 + i * 60, 320, 14, 0, TAU); g.fill(); }
      }
      if (S.scene === 'finish') { api.text('FINISH!', 400, 200, 60, '#fd3', 'center', true); }
    }
    function drawResults(g) {
      g.fillStyle = 'rgba(0,0,12,0.82)'; g.fillRect(100, 60, 600, 450); g.strokeStyle = '#fa2'; g.lineWidth = 2; g.strokeRect(100, 60, 600, 450);
      api.text(isTT ? 'TIME TRIAL COMPLETE' : 'RACE RESULTS' + (isGP ? '  -  ' + (gp.race + 1) + '/4' : ''), 400, 88, 22, '#fa2', 'center', true);
      let y = 124;
      if (isTT) {
        api.text('TOTAL ' + fmt(results.time), 400, y + 10, 26, '#fff', 'center'); api.text('BEST LAP ' + fmt(results.best), 400, y + 50, 18, '#fd3', 'center'); api.text('PAR LAP ' + fmt(tr.par) + '    RECORD ' + fmt(results.rec), 400, y + 80, 14, '#9ab', 'center');
        api.text('LAPS: ' + player.lapTimes.map(fmt).join('   '), 400, y + 115, 12, '#cde', 'center');
      } else {
        results.rows.forEach((r, i) => {
          const hl = r.c.isP; if (hl) { g.fillStyle = 'rgba(255,170,30,0.25)'; g.fillRect(120, y - 12 + i * 30, 560, 26); }
          api.text((i + 1) + '.', 135, y + i * 30, 15, '#fd3'); g.fillStyle = r.c.col; g.fillRect(170, y - 7 + i * 30, 18, 12); api.text(r.c.name, 200, y + i * 30, 15, hl ? '#fff' : '#cde');
          api.text(r.c.finished ? fmt(r.c.finishT) : 'LAP ' + Math.min(tr.def.laps, Math.max(1, r.c.lap + 1)), 400, y + i * 30, 14, '#9ab'); if (isGP) api.text('+' + r.pts + ' PTS   (' + (gp.pts[r.c.name] || 0) + ')', 670, y + i * 30, 13, '#8f8', 'right');
        });
        y += 190;
      }
      api.text('SCORE BONUS +' + results.bonus, 400, 410 + (isTT ? 0 : 0), 16, '#8f8', 'center');
      if (isGP && gp.race === 3) { const st = Object.keys(gp.pts).sort((a, b) => gp.pts[b] - gp.pts[a]); api.text('CUP WINNER: ' + st[0] + (st[0] === 'YOU' ? '  -  CHAMPION!' : ''), 400, 440, 18, st[0] === 'YOU' ? '#fd3' : '#f88', 'center', true); }
      api.text(Math.floor(resultT) % 2 ? '' : (isGP && gp.race < 3 ? 'PRESS SPACE FOR NEXT RACE' : 'PRESS SPACE TO CONTINUE'), 400, 485, 14, '#fff', 'center');
    }
  },
});
})();
