/* GALAXIAN - crystalline vector aliens, swooping curved dives, flagships and escorts */
(function () {
'use strict';

/* ----------------------------------------------------------- art builders */
const KPAL = [['#7df', '#136', '#cff'], ['#e8f', '#528', '#fcf'], ['#f77', '#a12', '#fcc'], ['#fe7', '#c60', '#fff']];
function poly(g, pts, c1, c2, edge) {
  let y0 = 1e9, y1 = -1e9; for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
  const gr = g.createLinearGradient(0, y0, 0, y1 + 0.1); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath();
  g.fillStyle = gr; g.fill(); g.strokeStyle = edge; g.lineWidth = 1.4; g.stroke();
}
function mirror(pts) { return pts.map(p => [-p[0], p[1]]); }
function mkAlien(kind, w) {
  const c = document.createElement('canvas'); c.width = c.height = 72; const g = c.getContext('2d');
  g.translate(36, 36); g.scale(1, -1); g.lineJoin = 'round';
  const [c1, c2, ed] = KPAL[kind], ty = 8 * w;
  g.shadowColor = c1; g.shadowBlur = 9;
  if (kind === 0) {
    const wing = [[-5, -4], [-27, -4 + ty], [-22, 8 + ty], [-6, 7]];
    poly(g, wing, c1, c2, ed); poly(g, mirror(wing), c1, c2, ed);
    poly(g, [[0, -15], [8, -2], [6, 12], [0, 8], [-6, 12], [-8, -2]], '#fff', c1, ed);
  } else if (kind === 1) {
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(s * 5, -5); g.quadraticCurveTo(s * 18, -12 + ty, s * 29, -3 + ty * 1.2); g.quadraticCurveTo(s * 22, 3 + ty, s * 24, 13 + ty); g.quadraticCurveTo(s * 12, 6, s * 5, 9); g.closePath();
      const gr = g.createLinearGradient(0, -12, 0, 12); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fill(); g.strokeStyle = ed; g.lineWidth = 1.4; g.stroke();
    }
    g.beginPath(); g.ellipse(0, 0, 8, 13, 0, 0, 6.3); const b = g.createRadialGradient(-2, -4, 1, 0, 0, 13); b.addColorStop(0, '#fff'); b.addColorStop(1, c2); g.fillStyle = b; g.fill(); g.stroke();
    g.strokeStyle = ed; g.beginPath(); g.moveTo(-3, -12); g.lineTo(-8, -20); g.moveTo(3, -12); g.lineTo(8, -20); g.stroke();
  } else if (kind === 2) {
    const wing = [[-4, -6], [-30, -10 + ty], [-16, -1 + ty * 0.6], [-28, 12 + ty], [-4, 6]];
    poly(g, wing, c1, c2, ed); poly(g, mirror(wing), c1, c2, ed);
    poly(g, [[0, -16], [7, -4], [6, 10], [0, 14], [-6, 10], [-7, -4]], '#fff', c1, ed);
    g.fillStyle = '#400'; g.fillRect(-4, -3, 8, 3);
  } else {
    const wing = [[-8, -6], [-33, -8 + ty], [-30, 6 + ty], [-12, 12], [-8, 8]];
    poly(g, wing, c1, c2, ed); poly(g, mirror(wing), c1, c2, ed);
    poly(g, [[0, -17], [11, -6], [10, 8], [0, 14], [-10, 8], [-11, -6]], '#ffd', c1, ed);
    poly(g, [[-8, 12], [-5, 20], [-1, 13], [0, 22], [1, 13], [5, 20], [8, 12]], '#fe8', '#e80', ed);
    g.shadowBlur = 0; g.fillStyle = '#e22'; g.beginPath(); g.arc(0, -2, 3.4, 0, 6.3); g.fill(); g.fillStyle = '#fff'; g.fillRect(-1, -4, 2, 2);
  }
  if (kind < 2) { g.shadowBlur = 0; g.fillStyle = '#fff'; g.beginPath(); g.arc(0, kind ? 0 : -3, 2.2, 0, 6.3); g.fill(); }
  return c;
}
const ALIEN = [0, 1, 2, 3].map(k => [-1, 0, 1].map(w => mkAlien(k, w)));
const SKINS = [
  { name: 'SILVER', c: ['#eef', '#789'], need: 0 }, { name: 'AMBER', c: ['#fe9', '#c70'], need: 3000 },
  { name: 'VIOLET', c: ['#ecf', '#74c'], need: 12000 }, { name: 'EMERALD', c: ['#9fa', '#2a5'], need: 30000 },
  { name: 'PLASMA', c: ['#fff', '#f4a'], need: 70000 },
];
const SHIPS = [];
function shipSprite(i) {
  if (SHIPS[i]) return SHIPS[i];
  const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'); g.translate(32, 34); g.lineJoin = 'round';
  g.shadowColor = SKINS[i].c[0]; g.shadowBlur = 8;
  poly(g, [[0, -24], [6, -6], [22, 12], [20, 16], [8, 11], [0, 15], [-8, 11], [-20, 16], [-22, 12], [-6, -6]], SKINS[i].c[0], SKINS[i].c[1], '#fff');
  g.shadowBlur = 0; poly(g, [[0, -14], [3.5, -2], [0, 6], [-3.5, -2]], '#bff', '#27c', '#fff');
  g.fillStyle = '#f33'; g.fillRect(-21, 9, 3, 6); g.fillRect(18, 9, 3, 6);
  return SHIPS[i] = c;
}
const BGC = {};
function bgFor(hue) {
  const k = hue | 0; if (BGC[k]) return BGC[k];
  const c = document.createElement('canvas'); c.width = 800; c.height = 570; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 570); gr.addColorStop(0, 'hsl(' + hue + ',60%,5%)'); gr.addColorStop(0.7, 'hsl(' + (hue + 30) + ',55%,10%)'); gr.addColorStop(1, 'hsl(' + (hue + 50) + ',60%,16%)');
  g.fillStyle = gr; g.fillRect(0, 0, 800, 570);
  for (let i = 0; i < 4; i++) { const x = (i * 263 + 90) % 800, y = (i * 151 + 80) % 380, r = 140 + i * 35; const n = g.createRadialGradient(x, y, 5, x, y, r); n.addColorStop(0, 'hsla(' + (hue + i * 40) + ',70%,45%,.16)'); n.addColorStop(1, 'hsla(' + hue + ',70%,45%,0)'); g.fillStyle = n; g.fillRect(0, 0, 800, 570); }
  const pg = g.createRadialGradient(400, 760, 150, 400, 760, 330); pg.addColorStop(0, 'hsl(' + (hue + 20) + ',50%,18%)'); pg.addColorStop(0.93, 'hsl(' + (hue + 20) + ',60%,25%)'); pg.addColorStop(1, 'hsla(' + (hue + 40) + ',90%,70%,.8)');
  g.fillStyle = pg; g.beginPath(); g.arc(400, 760, 330, 0, 6.3); g.fill();
  return BGC[k] = c;
}

function drawArt(g, t) {
  const bg = bgFor(260); g.drawImage(bg, 0, 0, 800, 570); g.fillStyle = bgFor(260) ? '#000' : '#000'; g.fillRect(0, 570, 800, 30);
  g.strokeStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 40; i++) { const x = (i * 197) % 800, y = (i * 73 + t * (120 + i % 4 * 60)) % 600; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 8 + i % 3 * 6); g.stroke(); }
  const fr = ((t * 4) | 0) % 4, fi = [0, 1, 2, 1][fr];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) {
    if (r === 0 && (c < 3 || c > 4)) continue; const k = [3, 2, 1, 0][r], s = ALIEN[k][fi];
    g.drawImage(s, 400 + (c - 3.5) * 66 + Math.sin(t * 0.8) * 30 - 36, 135 + r * 44 - 36);
  }
  const dv = [0, 1, 2];
  dv.forEach(i => {
    const u = ((t * 0.35 + i / 3) % 1), d = i % 2 ? 1 : -1;
    const x0 = 400 + d * 150, y0 = 190, x = x0 + Math.sin(u * 8) * 90 * d - u * d * 60, y = y0 + u * 300;
    g.strokeStyle = 'rgba(255,200,100,.35)'; g.lineWidth = 2; g.beginPath(); for (let k = 0; k <= 12; k++) { const uu = Math.max(0, u - k * 0.02); const xx = x0 + Math.sin(uu * 8) * 90 * d - uu * d * 60, yy = y0 + uu * 300; k ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke();
    g.save(); g.translate(x, y); g.rotate(Math.atan2(-(Math.cos(u * 8) * 720 * d - d * 60), 300) * 0.9); g.scale(1.3, 1.3); g.drawImage(ALIEN[i === 0 ? 2 : 0][fi], -36, -36); g.restore();
  });
  const sh = shipSprite(0), sx = 400 + Math.sin(t) * 140; g.drawImage(sh, sx - 44, 340, 88, 88);
  g.fillStyle = 'rgba(160,240,255,.8)'; g.fillRect(sx - 2, 250 + ((t * 400) % 80), 4, 22);
}

const ACH = [
  { id: 'first', name: 'Lift Off', desc: 'Destroy your first alien' },
  { id: 'diver', name: 'Dogfighter', desc: 'Shoot an alien in mid-dive' },
  { id: 'flag', name: 'Flagship Hunter', desc: 'Destroy a flagship' },
  { id: 'royal', name: 'Royal Flush', desc: 'Kill a flagship while both red escorts fly with it (800 pts)' },
  { id: 'wave3', name: 'Squadron Leader', desc: 'Reach wave 3' },
  { id: 'wave6', name: 'Ace Pilot', desc: 'Reach wave 6' },
  { id: 'sharp', name: 'Sharpshooter', desc: 'Clear a wave with 75%+ accuracy (min 25 shots)' },
  { id: 'perfect', name: 'Untouchable', desc: 'Clear a wave without losing a life' },
  { id: 'chain', name: 'Dive Bomber Down', desc: 'Shoot down 8 divers in one wave' },
  { id: 'score10k', name: 'Ten Thousand', desc: 'Score 10,000 points' },
  { id: 'blitz', name: 'Time Attack', desc: 'Score 6,000 in BLITZ mode' },
  { id: 'lastbullet', name: 'Last Alien', desc: 'Clear a wave by shooting a diver as the last alien' },
];

/* ------------------------------------------------------------ path builder */
function catmull(pts, seg) {
  const xs = [], ys = [], n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, n - 1)];
    for (let k = 0; k < seg; k++) {
      const t = k / seg, t2 = t * t, t3 = t2 * t;
      xs.push(0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3));
      ys.push(0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3));
    }
  }
  xs.push(pts[n - 1][0]); ys.push(pts[n - 1][1]);
  const ls = [0]; for (let i = 1; i < xs.length; i++) ls.push(ls[i - 1] + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]));
  return { xs, ys, ls, total: ls[ls.length - 1] };
}
const PATTERNS = ['sweep', 'loop', 'pincer', 'spiral', 'dart'];
function patternPoints(name, d, dx) { // d = outward direction, dx = player offset
  const clampDx = Math.max(-300, Math.min(300, dx));
  switch (name) {
    case 'loop': return [[0, 0], [d * 20, -28], [d * 58, -48], [d * 100, -30], [d * 106, 10], [d * 72, 40], [d * 36, 14], [d * 42, -26], [d * 66, -30], [d * 48, 60], [d * 20, 170], [-d * 20, 290], [-d * 10, 420], [d * 30, 560], [d * 40, 680]];
    case 'pincer': return [[0, 0], [d * 70, -10], [d * 150, 40], [d * 175, 150], [clampDx * 0.6 + d * 40, 290], [clampDx, 440], [clampDx - d * 20, 560], [clampDx - d * 30, 690]];
    case 'spiral': { const p = []; for (let k = 0; k < 14; k++) { const a = -1.57 + k * 0.62, r = 105 - k * 4; p.push([d * r * Math.cos(a), 110 + r * Math.sin(a) + k * 11]); } p.push([0, 420], [clampDx * 0.5, 560], [clampDx * 0.5, 700]); return p; }
    case 'dart': return [[0, 0], [-d * 6, -22], [clampDx * 0.4, 180], [clampDx, 410], [clampDx * 1.1, 600], [clampDx * 1.2, 700]];
    default: return [[0, 0], [d * 40, -20], [d * 90, 30], [d * 60, 110], [-d * 60, 170], [-d * 190, 230], [-d * 240, 330], [-d * 160, 430], [-d * 20, 500], [d * 60, 590], [d * 80, 690]];
  }
}

/* -------------------------------------------------------------------- game */
Arcade.register({
  id: 'galaxian', name: 'GALAXIAN', category: 'space', color: '#c8f',
  tagline: 'Crystal swarms swoop down in graceful curves',
  modes: [
    { id: 'classic', name: 'CLASSIC', desc: 'One bullet at a time - make every shot count' },
    { id: 'rapid', name: 'RAPID FIRE', desc: 'Up to four bullets in flight, bigger swarms' },
    { id: 'blitz', name: 'BLITZ', desc: '120 seconds, rapid fire, score as much as you can' },
  ],
  instructions: [
    'An alien swarm hangs in formation and sways above you. Individual aliens peel off and swoop down in curving dives - loops, wide sweeps, spirals, pincers and straight kamikaze darts - firing as they come. Shoot them before they reach you or ram you.',
    'Scoring: blue drone 30, purple 40, red escort 50, yellow flagship 60 in formation. Divers are worth double. A flagship that dives with red escorts is worth 150, 300 with one escort and 800 with both - shoot it while they are still flying together!',
    'In CLASSIC you only get one bullet on screen - wait for it to hit or leave. RAPID FIRE allows several shots. BLITZ gives you 120 seconds. Waves speed up with more simultaneous dives. Lifetime score unlocks new ship colors (press C to switch).',
  ],
  controls: [['LEFT / RIGHT or A D', 'Move'], ['SPACE / Z', 'Fire'], ['C', 'Cycle unlocked ship color'], ['P / ESC', 'Pause']],
  achievements: ACH,
  music: {
    bpm: 150, root: 52, wave: 'sawtooth', bassWave: 'square', stepsPerBeat: 2, vol: 0.85,
    lead: [0, 4, 7, 12, 7, 4, 7, 12, 0, 5, 9, 12, 9, 5, 9, 12, -2, 2, 5, 10, 5, 2, 5, 10, 0, 4, 7, 12, 16, 12, 7, 4],
    bass: [0, null, 0, 0, null, 0, 7, null, 5, null, 5, 5, null, 5, 7, null, -2, null, -2, -2, null, -2, 5, null, 0, null, 7, null, 0, null, 7, null],
    perc: 'k.h.s.h.k.hks.h.',
  },
  art: drawArt,

  create(api, modeId) {
    const W = api.W, H = api.H, R = api.rand;
    const classic = modeId === 'classic', blitz = modeId === 'blitz';
    const PY = H - 40, SPX = 58, SPY = 36;
    let total = api.save.get('total', 0), skin = api.save.get('skin', 0);
    const nSkins = () => SKINS.filter(s => total >= s.need).length;
    if (skin >= nSkins()) skin = 0;
    let lives = api.diff === 0 ? 4 : 3, wave = 0, time = 0, nextLife = 7000, timeLeft = 120, savedT = 0;
    const P = { x: W / 2, alive: true, respT: 0, inv: 1.2, cd: 0 };
    let en = [], pb = [], eb = [], state = 'intro', stT = 2, diveT = 2.5, shots = 0, hits = 0, hitHurt = false, diverKills = 0, swayT = 0;
    let bgHue = 260, started = false;
    const stars = []; for (let i = 0; i < 60; i++) stars.push({ x: R(0, W), y: R(0, H), z: R(0.5, 2) });

    const SLOT_ROWS = [[3, 6], [2, 3, 4, 5, 6, 7], [1, 2, 3, 4, 5, 6, 7, 8], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]];
    const slotX = e => W / 2 + (e.col - 4.5) * SPX + Math.sin(swayT * 0.55) * 42;
    const slotY = e => 78 + e.row * SPY + Math.sin(swayT * 1.1 + e.col * 0.3) * 2;
    const unlocked = () => nSkins();
    const add = n => { api.addScore(n); total += n; if (api.score >= 10000) api.unlock('score10k'); if (blitz && api.score >= 6000) api.unlock('blitz'); if (api.score >= nextLife) { nextLife += 10000; lives++; api.hud.lives = lives; api.fx.text(P.x, PY - 30, '1UP!', '#8f8', 18); api.sfx('powerup'); } };
    const saveNow = () => { api.save.set('total', total); const have = nSkins(), seen = api.save.get('seen', 1); if (have > seen) { api.save.set('seen', have); api.fx.text(W / 2, 250, 'SHIP COLOR UNLOCKED: ' + SKINS[have - 1].name, '#ff6', 18); } };

    function startWave() {
      wave++; api.hud.level = wave; en = []; pb.length = 0; eb.length = 0; shots = hits = 0; hitHurt = false; diverKills = 0; diveT = 3;
      if (wave >= 3) api.unlock('wave3'); if (wave >= 6) api.unlock('wave6');
      bgHue = (260 + (wave - 1) * 37) % 360;
      let rows = SLOT_ROWS.slice(0, classic ? 6 : 6); let order = 0;
      rows.forEach((cols, r) => cols.forEach(c => {
        const kind = r === 0 ? 3 : r === 1 ? 2 : r === 2 ? 1 : 0;
        en.push({ kind, col: c, row: r, x: 0, y: -50, ang: 0, state: 'enter', delay: r * 0.28 + c * 0.04, t: 0, from: (r + c) % 2 ? -1 : 1, flap: R(0, 6), path: null, s: 0, pi: 0, shots: 0, leader: null, escorts: 0, lag: 0 });
      }));
      if (!classic && wave >= 2) { /* rapid / blitz: extra blue row replaces nothing; swarms stay the same size but dive harder */ }
      stateSet('intro', 2);
      api.sfx('start');
    }
    function stateSet(s, t) { state = s; stT = t; }
    const aliveCount = () => en.length;
    const diverCount = () => { let n = 0; for (const e of en) if (e.state === 'dive' || e.state === 'return' || e.state === 'wait') n++; return n; };

    function launch(e, pname, delay, leader) {
      const d = slotX(e) < W / 2 ? -1 : 1;
      const dx = P.x - e.x;
      const pts = patternPoints(pname, d, dx).map(p => [e.x + p[0], e.y + p[1]]);
      for (const p of pts) p[0] = Math.max(26, Math.min(W - 26, p[0]));
      e.path = catmull(pts, 7); e.s = 0; e.pi = 0; e.state = delay > 0 ? 'wait' : 'dive'; e.lag = delay; e.shots = 0; e.pat = pname; e.leader = leader || null;
    }
    function startDive() {
      const forms = en.filter(e => e.state === 'form'); if (!forms.length) return;
      const pats = PATTERNS.slice(0, Math.min(PATTERNS.length, 1 + Math.floor(wave / 1.5) + (classic ? 0 : 1)));
      const pname = pats[api.rint(0, pats.length - 1)];
      let e;
      const flags = forms.filter(f => f.kind === 3);
      if (flags.length && Math.random() < 0.35 + wave * 0.02) {
        e = flags[api.rint(0, flags.length - 1)];
        const esc = forms.filter(f => f.kind === 2).sort((a, b) => Math.abs(a.col - e.col) - Math.abs(b.col - e.col)).slice(0, 2);
        launch(e, pname, 0); e.escorts = esc.length;
        esc.forEach((s, i) => { launch(s, pname, 0.18 + i * 0.18, e); });
      } else {
        const lowFirst = forms.filter(f => f.kind <= 1), pool = lowFirst.length && Math.random() < 0.75 ? lowFirst : forms;
        e = pool[api.rint(0, pool.length - 1)];
        launch(e, pname, 0);
        if (wave >= 3 && Math.random() < 0.35) { const buddy = forms.find(f => f !== e && f.kind === e.kind && Math.abs(f.col - e.col) <= 2); if (buddy) launch(buddy, pname, 0.25); }
      }
      api.sfx('whoosh');
    }
    function enemyShoot(e) {
      const aim = Math.min(0.55, 0.15 + wave * 0.04); const dx = P.x - e.x, dy = Math.max(60, PY - e.y);
      const vy = 250 + Math.min(wave, 10) * 14, vx = Math.max(-1, Math.min(1, dx / dy)) * vy * aim * (0.8 + R(0, 0.4));
      eb.push({ x: e.x, y: e.y + 12, vx, vy, t: 0 }); api.sfx('blip'); e.shots++;
    }
    function hurtPlayer() {
      if (!P.alive || P.inv > 0) return;
      hitHurt = true; P.alive = false; lives--; api.hud.lives = lives; api.sfx('death');
      api.fx.burst(P.x, PY, '#fff', 20, 240, 0.8, 4); api.fx.burst(P.x, PY, '#7df', 24, 200, 0.9, 3); api.fx.ring(P.x, PY, '#fa4', 70, 0.6); api.fx.shake(10); api.fx.flash('#f44', 0.3);
      eb.length = 0; saveNow();
      if (lives <= 0) api.gameOver(false); else P.respT = 1.5;
    }
    function killEnemy(e, byRam) {
      const idx = en.indexOf(e); if (idx < 0) return; en.splice(idx, 1);
      const diving = e.state === 'dive' || e.state === 'wait' || e.state === 'return';
      const base = [30, 40, 50, 60][e.kind]; let pts = diving ? base * 2 : base;
      if (e.kind === 3 && diving) {
        const esc = en.filter(s => s.leader === e && (s.state === 'dive' || s.state === 'wait')).length;
        pts = esc >= 2 ? 800 : esc === 1 ? 300 : 150; if (esc >= 2) api.unlock('royal');
      }
      add(pts); const col = KPAL[e.kind][0];
      api.fx.burst(e.x, e.y, col, 18, 200, 0.7, 3); api.fx.burst(e.x, e.y, '#fff', 6, 120, 0.4, 2); api.fx.ring(e.x, e.y, col, 28, 0.35);
      api.fx.text(e.x, e.y - 10, '+' + pts, pts >= 300 ? '#ff6' : '#fff', pts >= 300 ? 20 : 13);
      api.sfx(e.kind === 3 ? 'bigexplode' : 'explode'); api.unlock('first');
      if (diving) { api.unlock('diver'); diverKills++; if (diverKills >= 8) api.unlock('chain'); }
      if (e.kind === 3) api.unlock('flag');
      for (const s of en) if (s.leader === e) s.leader = null;
      if (!en.length && diving) api.unlock('lastbullet');
    }
    function waveClear() {
      stateSet('clear', 2.6); api.sfx('win'); const bonus = 200 + 100 * wave; add(bonus); api.fx.text(W / 2, 260, 'WAVE CLEARED  +' + bonus, '#8f8', 20);
      if (!hitHurt) api.unlock('perfect'); if (shots >= 25 && hits / shots >= 0.75) { api.unlock('sharp'); api.fx.text(W / 2, 290, 'SHARPSHOOTER! ' + Math.round(hits / shots * 100) + '%', '#ff6', 15); }
      saveNow();
    }

    function update(dt) {
      if (!started) { started = true; api.hud.lives = lives; startWave(); }
      time += dt; swayT += dt; savedT += dt; if (savedT > 12) { savedT = 0; api.save.set('total', total); }
      for (const s of stars) { s.y += s.z * 110 * dt; if (s.y > H) { s.y = -10; s.x = R(0, W); } }
      if (api.pressed('KeyC')) { skin = (skin + 1) % unlocked(); api.save.set('skin', skin); api.sfx('select'); api.fx.text(P.x, PY - 40, SKINS[skin].name, '#fff', 14); }
      if (P.inv > 0) P.inv -= dt;
      if (blitz && state !== 'intro') { timeLeft -= dt; api.hud.extra = 'TIME ' + Math.max(0, Math.ceil(timeLeft)); if (timeLeft <= 0 && !api.over) { saveNow(); api.gameOver(true); return; } }
      else api.hud.extra = '';

      if (P.alive) {
        P.x = Math.max(26, Math.min(W - 26, P.x + api.axisX() * 320 * dt)); P.cd -= dt;
        if (api.fire() && state !== 'intro') {
          if (classic) { if (pb.length === 0) { pb.push({ x: P.x, y: PY - 24 }); shots++; api.sfx('shoot'); } }
          else if (P.cd <= 0 && pb.length < 4) { pb.push({ x: P.x, y: PY - 24 }); shots++; P.cd = 0.16; api.sfx('shoot'); }
        }
      } else if (!api.over) { P.respT -= dt; if (P.respT <= 0) { P.alive = true; P.x = W / 2; P.inv = 2; } }

      if (state === 'intro') { stT -= dt; if (stT <= 0) stateSet('play', 0); }
      else if (state === 'clear') { stT -= dt; if (stT <= 0 && !api.over) startWave(); }

      const speedMul = (1 + Math.min(wave, 12) * 0.06) * (0.92 + api.diffMul * 0.1) * (blitz ? 1.1 : 1);
      let formN = 0, maxEnter = 0;
      for (let i = en.length - 1; i >= 0; i--) {
        const e = en[i]; e.flap += dt * (e.state === 'dive' ? 11 : 4);
        if (e.state === 'enter') {
          e.t += dt; const u = Math.max(0, e.t - e.delay) / 1.3; if (e.t < e.delay) { e.x = e.from * (W + 60); e.y = -60; maxEnter = 1; continue; }
          const k = Math.min(1, u), ez = 1 - Math.pow(1 - k, 3), tx = slotX(e), ty = slotY(e);
          e.x = e.from * (W / 2 + 40) + W / 2 + (tx - (e.from * (W / 2 + 40) + W / 2)) * ez; e.y = -40 + (ty + 40) * ez - Math.sin(k * Math.PI) * 60;
          e.ang = (1 - ez) * e.from * 0.9; if (k >= 1) { e.state = 'form'; e.ang = 0; } else maxEnter = 1;
        } else if (e.state === 'form') { formN++; e.x = slotX(e); e.y = slotY(e); e.ang = 0; }
        else if (e.state === 'wait') { e.lag -= dt; formN += 0; if (e.leader && e.leader.state === 'form') { e.state = 'form'; continue; } if (e.lag <= 0) e.state = 'dive'; else { e.x = slotX(e); e.y = slotY(e); } }
        else if (e.state === 'dive') {
          const spd = (e.pat === 'dart' ? 330 : 235) * speedMul; e.s += spd * dt; const p = e.path; const px = e.x, py = e.y;
          while (e.pi < p.ls.length - 2 && p.ls[e.pi + 1] < e.s) e.pi++;
          if (e.s >= p.total) { e.state = 'return'; e.t = 0; e.x = slotX(e); e.y = -40; e.ang = 0; continue; }
          const seg = p.ls[e.pi + 1] - p.ls[e.pi] || 1, f = (e.s - p.ls[e.pi]) / seg;
          e.x = p.xs[e.pi] + (p.xs[e.pi + 1] - p.xs[e.pi]) * f; e.y = p.ys[e.pi] + (p.ys[e.pi + 1] - p.ys[e.pi]) * f;
          const vx = e.x - px, vy = e.y - py; if (vx * vx + vy * vy > 0.01) { const a = Math.atan2(-vx, vy); let da = a - e.ang; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; e.ang += da * Math.min(1, dt * 14); }
          if (e.y > 90 && e.y < H - 160 && e.shots < 1 + Math.floor(wave / 4) + (e.kind === 3 ? 1 : 0) && e.pat !== 'dart' && Math.random() < dt * (0.9 + wave * 0.15) * api.diffMul && eb.length < 3 + Math.floor(wave / 2) && P.alive) enemyShoot(e);
          if (P.alive && P.inv <= 0 && Math.abs(e.x - P.x) < 24 && Math.abs(e.y - PY) < 22) { killEnemy(e, true); hurtPlayer(); }
        } else if (e.state === 'return') {
          e.t += dt; const u = Math.min(1, e.t / 1.1), ez = 1 - Math.pow(1 - u, 2), ty = slotY(e); e.x = slotX(e); e.y = -40 + (ty + 40) * ez; e.ang = 0;
          if (u >= 1) { e.state = 'form'; }
        }
      }

      if (state === 'play') {
        const nDiv = diverCount(), left = en.length;
        const maxDiv = Math.min(1 + Math.floor(wave / 2) + (left < 8 ? 2 : 0) + (left < 4 ? 2 : 0) + (blitz ? 1 : 0), 7);
        diveT -= dt;
        if (diveT <= 0 && nDiv < maxDiv && formN > 0 && !maxEnter) { startDive(); diveT = Math.max(0.35, (2.6 - wave * 0.16) / api.diffMul) * (left < 6 ? 0.5 : 1) * (0.7 + Math.random() * 0.6); }
        else if (diveT <= 0) diveT = 0.4;
        if (!en.length) waveClear();
        api.setMusicSpeed(1 + Math.min(0.5, wave * 0.04) + (left < 8 ? 0.2 : 0));
      }

      for (let i = pb.length - 1; i >= 0; i--) {
        const b = pb[i]; b.y -= 720 * dt; let gone = b.y < -20;
        if (!gone) for (const e of en) {
          if (e.state === 'wait') continue;
          if (Math.abs(b.x - e.x) < 18 && Math.abs(b.y - e.y) < 18) { hits++; killEnemy(e); gone = true; break; }
        }
        if (gone) pb.splice(i, 1);
      }
      for (let i = eb.length - 1; i >= 0; i--) {
        if (i >= eb.length) continue; const b = eb[i]; b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt;
        if (P.alive && P.inv <= 0 && Math.abs(b.x - P.x) < 13 && Math.abs(b.y - PY) < 15) { eb.splice(i, 1); hurtPlayer(); continue; }
        if (b.y > H || b.x < -20 || b.x > W + 20) eb.splice(i, 1);
      }
    }

    function draw(g) {
      g.drawImage(bgFor(bgHue), 0, 0);
      g.strokeStyle = 'rgba(200,220,255,.45)'; g.lineWidth = 1; g.beginPath();
      for (const s of stars) { g.moveTo(s.x, s.y); g.lineTo(s.x, s.y + s.z * 4); } g.stroke();
      for (const e of en) {
        if (e.state === 'wait' && false) continue;
        const fi = [0, 1, 2, 1][Math.floor(e.flap) & 3], s = ALIEN[e.kind][fi];
        if (e.state === 'dive') { g.fillStyle = 'rgba(255,220,140,.12)'; const p = e.path; for (let k = 1; k <= 5; k++) { const idx = Math.max(0, e.pi - k * 3); g.beginPath(); g.arc(p.xs[idx], p.ys[idx], 8 - k, 0, 6.3); g.fill(); } }
        g.save(); g.translate(e.x, e.y); if (e.ang) g.rotate(e.ang); g.drawImage(s, -36, -36); g.restore();
      }
      if (P.alive && (P.inv <= 0 || Math.floor(time * 14) % 2 === 0)) {
        const sp = shipSprite(skin); g.drawImage(sp, P.x - 32, PY - 34);
        g.fillStyle = 'rgba(255,170,60,' + (0.6 + 0.3 * Math.sin(time * 45)) + ')'; g.beginPath(); g.moveTo(P.x - 4, PY + 14); g.lineTo(P.x + 4, PY + 14); g.lineTo(P.x, PY + 24 + Math.sin(time * 50) * 3); g.fill();
      }
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const b of pb) { const gr = g.createLinearGradient(0, b.y - 14, 0, b.y + 12); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(80,200,255,0)'); g.fillStyle = gr; g.fillRect(b.x - 2, b.y - 14, 4, 26); g.fillStyle = 'rgba(120,220,255,.25)'; g.fillRect(b.x - 5, b.y - 12, 10, 22); }
      for (const b of eb) { g.fillStyle = 'rgba(255,100,40,.35)'; g.beginPath(); g.arc(b.x, b.y, 10, 0, 6.3); g.fill(); g.fillStyle = '#ffd'; g.beginPath(); g.ellipse(b.x, b.y, 3.5, 7, Math.atan2(-b.vx, b.vy), 0, 6.3); g.fill(); g.fillStyle = '#fa4'; g.beginPath(); g.arc(b.x - b.vx * 0.02, b.y - b.vy * 0.02, 3, 0, 6.3); g.fill(); }
      g.restore();
      for (let i = 0; i < Math.min(wave, 12); i++) { const fx = W - 16 - i * 14; g.fillStyle = '#e44'; g.fillRect(fx, H - 24, 2, 14); g.fillStyle = i % 5 === 4 ? '#fd4' : '#f66'; g.beginPath(); g.moveTo(fx + 2, H - 24); g.lineTo(fx + 11, H - 20); g.lineTo(fx + 2, H - 16); g.fill(); }
      if (state === 'intro') { g.globalAlpha = Math.min(1, stT * 1.5); api.text('WAVE ' + wave, W / 2, 300, 40, '#e9f', 'center', true); api.text(classic ? 'ONE SHOT AT A TIME' : blitz ? 'GO FOR THE HIGH SCORE' : 'RAPID FIRE', W / 2, 340, 16, '#fff', 'center'); g.globalAlpha = 1; }
    }
    return { update, draw };
  },
});
})();
