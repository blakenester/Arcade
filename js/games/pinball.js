/* PINBALL - two tables, substepped physics, missions, multiball. */
(function () {
'use strict';
const TL = 180, TR = 620, SEP = 588, R = 8, G = 900, SUB = 8, VMAX = 1500;
const FLX = 296, FRX = 472, FLY = 495, FLEN = 62, REST = 0.5, ACT = -0.5;
const PI = Math.PI;
const SKINS = [
  { id: 'chrome', name: 'CHROME', c: ['#ffffff', '#9fb0c8', '#2a3550'], need: null },
  { id: 'gold', name: 'GOLD', c: ['#fff6b0', '#f0b020', '#6a4000'], need: 'score100k' },
  { id: 'cyan', name: 'PLASMA', c: ['#e0ffff', '#20d8ff', '#004060'], need: 'multi' },
  { id: 'fire', name: 'INFERNO', c: ['#ffffc0', '#ff7020', '#600000'], need: 'mult5' },
  { id: 'violet', name: 'NEBULA', c: ['#ffe8ff', '#c050ff', '#301060'], need: 'missions3' },
];
const MISSIONS = [
  { name: 'BUMPER BASH', ev: 'bumper', need: 12, txt: 'HIT POP BUMPERS' },
  { name: 'RAMP RUNNER', ev: 'ramp', need: 3, txt: 'SHOOT THE RAMPS' },
  { name: 'DROP SQUAD', ev: 'bank', need: 2, txt: 'CLEAR TARGET BANKS' },
  { name: 'SPIN CITY', ev: 'spin', need: 25, txt: 'SPIN THE SPINNER' },
  { name: 'KICK START', ev: 'kicker', need: 3, txt: 'SINK THE KICKERS' },
  { name: 'LANE MASTER', ev: 'lanes', need: 2, txt: 'COMPLETE TOP LANES' },
];
const mx = x => 768 - x;
const TABLES = {
  neon: {
    name: 'NEON ARCADE', c1: '#2ff', c2: '#f3f', bg1: '#0a0532', bg2: '#1a0a50', bump: ['#f3a', '#3df', '#fd3'],
    bumpers: [[335, 165], [435, 165], [385, 215]],
    targets: [[339, 285, 367, 285], [375, 285, 403, 285], [411, 285, 439, 285]],
    slings: [[236, 360, 236, 430, 282, 448], [532, 360, 532, 430, 486, 448]],
    kickers: [{ x: 262, y: 235, ang: 0.45, pw: 520 }, { x: 506, y: 235, ang: PI - 0.45, pw: 520 }],
    spinner: { x: 385, y: 350, w: 20 },
    posts: [[236, 350, 5], [532, 350, 5]],
    walls: [],
    ramps: [{ p: [[210, 330], [195, 60], [300, 130]], sp: 430 }, { p: [[558, 330], [573, 60], [468, 130]], sp: 430 }],
  },
  jungle: {
    name: 'JUNGLE TEMPLE', c1: '#9f4', c2: '#fb3', bg1: '#06200e', bg2: '#0e3a18', bump: ['#fa3', '#f55', '#fd5'],
    bumpers: [[345, 150], [425, 150], [305, 230], [465, 230]],
    targets: [[562, 290, 562, 316], [562, 322, 562, 348], [562, 354, 562, 380]],
    slings: [[236, 360, 236, 430, 282, 448], [532, 360, 532, 430, 486, 448]],
    kickers: [{ x: 385, y: 200, ang: PI / 2, pw: 420 }, { x: 268, y: 285, ang: -0.9, pw: 600 }],
    spinner: { x: 385, y: 372, w: 20 },
    posts: [[385, 300, 9], [236, 350, 5], [532, 350, 5]],
    walls: [[182, 268, 232, 228], [586, 268, 536, 228]],
    ramps: [{ p: [[214, 320], [205, 70], [345, 105]], sp: 420 }],
  },
};
const LANEX = [340, 384, 428], LANEY = 64;

const glowCache = {};
function glow(color) {
  if (glowCache[color]) return glowCache[color];
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, color); gr.addColorStop(0.35, color); gr.addColorStop(1, 'rgba(0,0,0,0)');
  x.globalAlpha = 0.9; x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return (glowCache[color] = c);
}
const skinCache = {};
function skinSprite(i) {
  if (skinCache[i]) return skinCache[i];
  const s = SKINS[i], c = document.createElement('canvas'); c.width = c.height = 20; const x = c.getContext('2d');
  const gr = x.createRadialGradient(7, 7, 1, 10, 10, 10); gr.addColorStop(0, s.c[0]); gr.addColorStop(0.5, s.c[1]); gr.addColorStop(1, s.c[2]);
  x.fillStyle = gr; x.beginPath(); x.arc(10, 10, 9, 0, 7); x.fill();
  x.fillStyle = 'rgba(255,255,255,0.8)'; x.beginPath(); x.ellipse(7, 6, 3, 2, -0.6, 0, 7); x.fill();
  return (skinCache[i] = c);
}
function bez(p, t) {
  const u = 1 - t; return [u * u * p[0][0] + 2 * u * t * p[1][0] + t * t * p[2][0], u * u * p[0][1] + 2 * u * t * p[1][1] + t * t * p[2][1]];
}
function bezTan(p, t) {
  const dx = 2 * (1 - t) * (p[1][0] - p[0][0]) + 2 * t * (p[2][0] - p[1][0]), dy = 2 * (1 - t) * (p[1][1] - p[0][1]) + 2 * t * (p[2][1] - p[1][1]);
  const l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l];
}
function bezLen(p) { let l = 0, a = bez(p, 0); for (let i = 1; i <= 20; i++) { const b = bez(p, i / 20); l += Math.hypot(b[0] - a[0], b[1] - a[1]); a = b; } return l; }

function buildWalls(T) {
  const w = [];
  const add = (a, b, c, d, e) => w.push({ x1: a, y1: b, x2: c, y2: d, e: e == null ? 0.45 : e });
  // outer arc
  let px = TL, py = 230;
  for (let i = 1; i <= 40; i++) { const a = PI + PI * i / 40, x = 400 + 220 * Math.cos(a), y = 230 + 220 * Math.sin(a); add(px, py, x, y); px = x; py = y; }
  add(TL, 230, TL, 420); add(TR, 230, TR, 548); add(SEP, 250, SEP, 548); add(SEP, 548, TR, 548, 0.1);
  add(TL, 420, FLX, 493); add(SEP, 420, FRX + 6, 493);
  // lane dividers
  add(362, 40, 362, 84); add(406, 40, 406, 84);
  for (const q of T.walls) add(q[0], q[1], q[2], q[3]);
  return w;
}

Arcade.register({
  id: 'pinball', name: 'PINBALL', category: 'other', color: '#f4f',
  tagline: 'Two tables, missions and multiball. Keep the silver ball alive!',
  modes: [{ id: 'neon', name: 'NEON ARCADE TABLE', desc: 'Synthwave table: ramps, bumpers, target bank' }, { id: 'jungle', name: 'JUNGLE TEMPLE TABLE', desc: 'Ancient ruins: 4 bumpers, totems, temple ramp' }],
  instructions: [
    'Hold SPACE to pull back the plunger and release to launch the ball (stronger pull = harder launch). Use the flippers to keep the ball in play. You get 3 balls (plus extra balls from missions).',
    'Hit the pop bumpers and slingshots, drop all the targets for a MULTIBALL light then shoot a kicker to start it, roll the top lanes to raise the bonus multiplier (up to x5), ride the ramps, spin the spinner.',
    'Complete missions (shown on the left panel) for big rewards; every 3rd mission gives an extra ball. The end-of-ball bonus is multiplied by your multiplier. A BALL SAVE protects the first seconds of each ball. Nudging (UP) helps, but too much TILTS the table!',
    'Unlock ball skins by earning achievements, then press X on the plunger to switch.',
  ],
  controls: [['LEFT / A', 'Left flipper'], ['RIGHT / D', 'Right flipper'], ['SPACE (hold)', 'Plunger: release to launch'], ['UP / W', 'Nudge table'], ['X / SHIFT', 'Change ball skin (at plunger)'], ['P / ESC', 'Pause']],
  achievements: [
    { id: 'launch', name: 'Plunger Pro', desc: 'Launch a ball' },
    { id: 'bumper50', name: 'Bumper Car', desc: 'Hit 50 pop bumpers in one game' },
    { id: 'multi', name: 'Multiball!', desc: 'Start a multiball' },
    { id: 'ramp5', name: 'Ramp Rat', desc: 'Shoot 5 ramps in one game' },
    { id: 'missions3', name: 'Mission Control', desc: 'Complete 3 missions in one game' },
    { id: 'score100k', name: 'Hundred Grand', desc: 'Score 100,000 points' },
    { id: 'score500k', name: 'Pinball Wizard', desc: 'Score 500,000 points' },
    { id: 'saved', name: 'Close Call', desc: 'Get your ball saved' },
    { id: 'mult5', name: 'Maxed Out', desc: 'Reach the x5 bonus multiplier' },
    { id: 'bank', name: 'Target Practice', desc: 'Clear a drop-target bank' },
  ],
  music: {
    bpm: 138, root: 52, wave: 'square', bassWave: 'sawtooth', stepsPerBeat: 2, vol: 0.9,
    lead: [0, null, 7, null, 12, 7, null, 3, 0, null, 7, null, 15, 12, null, 7, 5, null, 12, null, 17, 12, null, 8, 7, 10, 14, null, 19, 14, 10, null],
    bass: [0, null, 0, 12, 0, null, 0, 12, -4, null, -4, 8, -4, null, -4, 8, -2, null, -2, 10, -2, null, -2, 10, -5, null, -5, 7, -5, null, -5, 7],
    perc: 'k.hhs.hhk.hhs.kh',
  },
  art(g, t) {
    const gr = g.createLinearGradient(0, 0, 0, 600); gr.addColorStop(0, '#12053a'); gr.addColorStop(1, '#3a0a5a'); g.fillStyle = gr; g.fillRect(0, 0, 800, 600);
    g.save(); g.translate(400, 330); g.globalAlpha = 0.18;
    for (let i = 0; i < 18; i++) { const a = i * PI / 9 + t * 0.15; g.fillStyle = i % 2 ? '#f4f' : '#4ff'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 700, Math.sin(a) * 700); g.lineTo(Math.cos(a + 0.18) * 700, Math.sin(a + 0.18) * 700); g.fill(); }
    g.restore();
    const bumps = [[300, 190, '#f3a'], [500, 190, '#3df'], [400, 250, '#fd3'], [400, 140, '#8f4']];
    bumps.forEach((b, i) => {
      const p = 1 + Math.sin(t * 3 + i * 1.7) * 0.08;
      g.drawImage(glow(b[2]), b[0] - 70 * p, b[1] - 70 * p, 140 * p, 140 * p);
      g.fillStyle = '#111'; g.beginPath(); g.arc(b[0], b[1], 38 * p, 0, 7); g.fill();
      g.strokeStyle = b[2]; g.lineWidth = 6; g.stroke(); g.fillStyle = b[2]; g.beginPath(); g.arc(b[0], b[1], 18 * p, 0, 7); g.fill();
    });
    g.strokeStyle = '#4ff'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(130, 330); g.quadraticCurveTo(110, 120, 250, 160); g.stroke();
    g.strokeStyle = '#f4f'; g.beginPath(); g.moveTo(670, 330); g.quadraticCurveTo(690, 120, 550, 160); g.stroke();
    const fl = (px, py, dir, a) => { g.save(); g.translate(px, py); g.rotate(a * dir); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -14); g.lineTo(dir * 120, -5); g.lineTo(dir * 120, 5); g.lineTo(0, 14); g.fill(); g.strokeStyle = '#f4f'; g.lineWidth = 3; g.stroke(); g.restore(); };
    const fa = Math.sin(t * 2.5) * 0.35;
    fl(280, 330, 1, 0.3 - fa); fl(520, 330, -1, 0.3 - fa);
    const bx = 400 + Math.sin(t * 1.3) * 160, by = 305 - Math.abs(Math.sin(t * 2.6)) * 120;
    g.drawImage(glow('#fff'), bx - 40, by - 40, 80, 80);
    const bg = g.createRadialGradient(bx - 6, by - 6, 2, bx, by, 18); bg.addColorStop(0, '#fff'); bg.addColorStop(0.5, '#9ab'); bg.addColorStop(1, '#234');
    g.fillStyle = bg; g.beginPath(); g.arc(bx, by, 18, 0, 7); g.fill();
  },

  create(api, modeId) {
    const T = TABLES[modeId] || TABLES.neon, W = api.W, H = api.H;
    const walls = buildWalls(T);
    let time = 0, phase = 'play', phaseT = 0;
    let balls = [], reserve = Math.max(2, Math.round(3 - (api.diff === 0 ? -1 : 0))); // balls after the current one
    if (api.diff === 0) reserve = 3;
    let ballNo = 1, saveT = 0, mult = 1, bonus = 0, tilt = false, nudges = [], nudgeCd = 0;
    let missionsDone = 0, mProg = 0, mDone = false, msg = null, msgT = 0;
    let bumperHits = 0, rampShots = 0, bankClears = 0, mbReady = false, mbActive = false, lanesDone = 0, rampLevel = 0, jackpot = 0;
    let skin = api.save.get('skin', 0); if (!(skin >= 0 && skin < SKINS.length)) skin = 0;
    const skinOK = i => !SKINS[i].need || api.hasAch(SKINS[i].need);
    if (!skinOK(skin)) skin = 0;
    const plunger = { pull: 0, armed: true, held: 0 };
    const fl = { l: { a: REST, ang: 0 }, r: { a: REST, ang: 0 } };
    const lane = [false, false, false];
    const bumpers = T.bumpers.map(b => ({ x: b[0], y: b[1], r: 19, f: 0 }));
    const targets = T.targets.map(s => ({ x1: s[0], y1: s[1], x2: s[2], y2: s[3], up: true, f: 0 }));
    const slings = T.slings.map(s => ({ a: [s[0], s[1]], b: [s[2], s[3]], c: [s[4], s[5]], f: 0 }));
    const kickers = T.kickers.map(k => ({ x: k.x, y: k.y, ang: k.ang, pw: k.pw, cd: 0, ball: null, t: 0 }));
    const spin = { x: T.spinner.x, y: T.spinner.y, w: 0, ang: 0, last: 0 };
    const ramps = T.ramps.map(r => {
      const path = new Path2D(); path.moveTo(r.p[0][0], r.p[0][1]); path.quadraticCurveTo(r.p[1][0], r.p[1][1], r.p[2][0], r.p[2][1]);
      return { p: r.p, sp: r.sp, len: bezLen(r.p), path, f: 0 };
    });
    let staticLayer = null;

    function say(t, c) { msg = { t, c: c || T.c1 }; msgT = 2; }
    function lampBurst(x, y, c, n) { api.fx.burst(x, y, c, n || 10, 160, 0.5, 3); }
    function mission() { const m = MISSIONS[missionsDone % MISSIONS.length]; const k = 1 + Math.floor(missionsDone / MISSIONS.length) * 0.5; return { m, need: Math.ceil(m.need * k) }; }
    function ev(name, n) {
      const cm = mission(); if (cm.m.ev !== name) return; mProg += n == null ? 1 : n;
      if (mProg >= cm.need) {
        const reward = 10000 * (missionsDone + 1); missionsDone++; mProg = 0; api.hud.level = missionsDone + 1;
        api.addScore(reward); say('MISSION COMPLETE! +' + reward, '#fd3'); api.sfx('win'); api.fx.flash('#fd3', 0.3); api.fx.shake(6);
        api.fx.text(400, 300, '+' + reward, '#fd3', 26);
        if (missionsDone === 3) api.unlock('missions3');
        if (missionsDone % 3 === 0 && reserve < 5) { reserve++; setTimeout && 0; api.fx.text(400, 260, 'EXTRA BALL!', '#6f8', 22); }
        syncHud();
      }
    }
    function syncHud() { api.hud.lives = reserve + (balls.length || phase === 'bonus' ? 1 : 0); api.hud.extra = 'BALL ' + Math.min(ballNo, 99) + '  x' + mult; }
    function addPts(n, x, y, c) { api.addScore(n); bonus += Math.round(n * 0.2); if (x != null) api.fx.text(x, y, n, c || '#fff', 12); }
    function newBall(x, y) { return { x: x == null ? 604 : x, y: y == null ? 530 : y, vx: 0, vy: 0, ramp: null, hold: null, still: 0, stuck: 0 }; }
    function spawnLane() { balls.push(newBall()); }
    function startBall() {
      balls = []; spawnLane(); phase = 'play'; mult = 1; bonus = 0; tilt = false; nudges.length = 0; saveT = 0; mbActive = false; mbReady = mbReady && false;
      lane.fill(false); targets.forEach(t => t.up = true); plunger.pull = 0; plunger.armed = false; syncHud();
      say('BALL ' + ballNo + ' - HOLD SPACE TO LAUNCH', T.c1);
    }
    function launch(power, b) {
      b.vy = -(600 + 700 * power); b.vx = 0; api.sfx('launch'); api.fx.burst(604, 540, '#fff', 14, 200, 0.4, 3);
      if (!b.launched) { b.launched = true; if (saveT <= 0 && !mbActive) saveT = 12 - 2 * api.diff; api.unlock('launch'); }
    }
    function inLane(b) { return b.x > SEP + 4 && b.y > 480 && !b.ramp && !b.hold; }
    function scoreEv(kind, x, y) { }

    startBall();

    // ---- collisions
    function seg(b, x1, y1, x2, y2, rad, e) {
      const dx = x2 - x1, dy = y2 - y1; let t = ((b.x - x1) * dx + (b.y - y1) * dy) / (dx * dx + dy * dy); t = t < 0 ? 0 : t > 1 ? 1 : t;
      const cx = x1 + dx * t, cy = y1 + dy * t; let nx = b.x - cx, ny = b.y - cy; const d2 = nx * nx + ny * ny, rr = R + rad;
      if (d2 >= rr * rr) return 0;
      let d = Math.sqrt(d2);
      if (d < 1e-6) { const l = Math.hypot(dx, dy) || 1; nx = -dy / l; ny = dx / l; } else { nx /= d; ny /= d; }
      b.x = cx + nx * rr; b.y = cy + ny * rr;
      const vn = b.vx * nx + b.vy * ny;
      if (vn < 0) { b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; seg.nx = nx; seg.ny = ny; return -vn; }
      return 0;
    }
    function flipperHit(b, pv, dir, f, h) {
      const tx = pv + dir * FLEN * Math.cos(f.a), ty = FLY + FLEN * Math.sin(f.a);
      const dx = tx - pv, dy = ty - FLY; let t = ((b.x - pv) * dx + (b.y - FLY) * dy) / (dx * dx + dy * dy); t = t < 0 ? 0 : t > 1 ? 1 : t;
      const cx = pv + dx * t, cy = FLY + dy * t, rad = 7 - 3 * t; let nx = b.x - cx, ny = b.y - cy; const d2 = nx * nx + ny * ny, rr = R + rad;
      if (d2 >= rr * rr) return;
      const d = Math.sqrt(d2) || 0.001; nx /= d; ny /= d; b.x = cx + nx * rr; b.y = cy + ny * rr;
      const rx = cx - pv, ry = cy - FLY, w = f.ang;
      const sx = dir > 0 ? -ry * w : ry * w, sy = dir > 0 ? rx * w : -rx * w;
      const rvx = b.vx - sx, rvy = b.vy - sy, vn = rvx * nx + rvy * ny;
      if (vn < 0) { const e = 0.3; b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; if (-vn > 200) api.sfx('click'); }
    }
    function step(h) {
      // flippers
      const lf = !tilt && api.left(), rf = !tilt && api.right();
      for (const k of ['l', 'r']) {
        const f = fl[k], tgt = (k === 'l' ? lf : rf) ? ACT : REST, old = f.a, sp = tgt === ACT ? 24 : 14;
        f.a += Math.max(-sp * h, Math.min(sp * h, tgt - f.a)); f.ang = (f.a - old) / h;
      }
      for (const b of balls) {
        if (b.hold) continue;
        if (b.ramp) {
          const rm = b.ramp; rm.t += rm.r.sp * h / rm.r.len; const q = bez(rm.r.p, Math.min(1, rm.t)); b.x = q[0]; b.y = q[1];
          if (rm.t >= 1) { const tg = bezTan(rm.r.p, 1); b.vx = tg[0] * rm.r.sp; b.vy = tg[1] * rm.r.sp; b.ramp = null; api.sfx('thud'); }
          continue;
        }
        b.vy += G * h; b.x += b.vx * h; b.y += b.vy * h;
        const sp = Math.hypot(b.vx, b.vy); if (sp > VMAX) { b.vx *= VMAX / sp; b.vy *= VMAX / sp; }
        for (let i = 0; i < walls.length; i++) { const w = walls[i]; seg(b, w.x1, w.y1, w.x2, w.y2, 1.5, w.e); }
        for (const p of T.posts) postHit(b, p[0], p[1], p[2]);
        for (const t of targets) if (t.up) { const v = seg(b, t.x1, t.y1, t.x2, t.y2, 2.5, 0.3); if (v > 60) hitTarget(t); }
        for (const s of slings) {
          seg(b, s.a[0], s.a[1], s.b[0], s.b[1], 2, 0.3); seg(b, s.b[0], s.b[1], s.c[0], s.c[1], 2, 0.3);
          const v = seg(b, s.a[0], s.a[1], s.c[0], s.c[1], 2, 0.2);
          if (v > 40) { b.vx += seg.nx * 380; b.vy += seg.ny * 380; s.f = 1; addPts(10 * 1, null); api.sfx('zap'); lampBurst(b.x, b.y, T.c2, 6); }
        }
        for (const bu of bumpers) {
          const dx = b.x - bu.x, dy = b.y - bu.y, rr = R + bu.r, d2 = dx * dx + dy * dy;
          if (d2 < rr * rr) {
            const d = Math.sqrt(d2) || 0.01, nx = dx / d, ny = dy / d; b.x = bu.x + nx * rr; b.y = bu.y + ny * rr;
            const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 2 * vn * nx; b.vy -= 2 * vn * ny; }
            b.vx += nx * 330; b.vy += ny * 330; bu.f = 1; bumperHit(bu);
          }
        }
        flipperHit(b, FLX, 1, fl.l, h); flipperHit(b, FRX, -1, fl.r, h);
        // plunger head
        const hy = 541 + plunger.pull * 20; seg(b, 592, hy, 616, hy, 1, 0.1);
        // kickers
        for (const k of kickers) {
          if (k.ball || k.cd > 0) continue; const dx = b.x - k.x, dy = b.y - k.y;
          if (dx * dx + dy * dy < 100 && sp < 1100) { k.ball = b; b.hold = k; k.t = 0.9; b.x = k.x; b.y = k.y; b.vx = b.vy = 0; kickerCaught(k); break; }
        }
        // ramps
        for (const r of ramps) { const dx = b.x - r.p[0][0], dy = b.y - r.p[0][1]; if (dx * dx + dy * dy < 256 && b.vy < -120) { b.ramp = { r, t: 0 }; rampEnter(r, b); break; } }
        // spinner
        const sx = spin.x, sy = spin.y; if (Math.abs(b.x - sx) < T.spinner.w && ((b.y - sy) * (b.y - b.vy * h - sy) <= 0) && Math.abs(b.vy) > 30) {
          spin.w = Math.min(45, spin.w + Math.abs(b.vy) * 0.05);
        }
        // lanes
        if (b.y < LANEY + 12 && b.y > LANEY - 14) for (let i = 0; i < 3; i++) if (!lane[i] && Math.abs(b.x - LANEX[i]) < 12) { lane[i] = true; addPts(250, LANEX[i], LANEY + 20, '#ff8'); api.sfx('bonus'); laneCheck(); }
      }
      // ball-ball
      for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i], c = balls[j]; if (a.hold || c.hold || a.ramp || c.ramp) continue;
        const dx = c.x - a.x, dy = c.y - a.y, d2 = dx * dx + dy * dy; if (d2 < 4 * R * R && d2 > 0.0001) {
          const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ov = 2 * R - d; a.x -= nx * ov / 2; a.y -= ny * ov / 2; c.x += nx * ov / 2; c.y += ny * ov / 2;
          const rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny; if (rv < 0) { a.vx += rv * nx * 0.95; a.vy += rv * ny * 0.95; c.vx -= rv * nx * 0.95; c.vy -= rv * ny * 0.95; }
        }
      }
    }
    function postHit(b, x, y, r) {
      const dx = b.x - x, dy = b.y - y, rr = R + r, d2 = dx * dx + dy * dy; if (d2 >= rr * rr) return;
      const d = Math.sqrt(d2) || 0.01, nx = dx / d, ny = dy / d; b.x = x + nx * rr; b.y = y + ny * rr; const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 1.5 * vn * nx; b.vy -= 1.5 * vn * ny; }
    }
    function bumperHit(bu) {
      bumperHits++; addPts(100 * (mbActive ? 2 : 1), bu.x, bu.y - 24, '#ff8'); api.sfx('hit'); api.tone(500 + Math.random() * 300, 0.08, 'triangle', 0.1, 1.5);
      lampBurst(bu.x, bu.y, '#fff', 8); api.fx.ring(bu.x, bu.y, T.c1, 36, 0.3); ev('bumper'); if (bumperHits >= 50) api.unlock('bumper50');
    }
    function hitTarget(t) {
      t.up = false; t.f = 1; addPts(500, (t.x1 + t.x2) / 2, (t.y1 + t.y2) / 2 - 12, '#8ff'); api.sfx('thud'); lampBurst((t.x1 + t.x2) / 2, (t.y1 + t.y2) / 2, T.c1, 10);
      if (targets.every(q => !q.up)) {
        bankClears++; ev('bank'); api.unlock('bank'); const pts = 2000 * mult; api.addScore(pts); say('TARGETS CLEARED +' + pts, T.c1); api.sfx('powerup'); api.fx.flash(T.c1, 0.2);
        if (!mbActive) { mbReady = true; say('MULTIBALL LIT - SHOOT A KICKER', '#fd3'); }
        setTimeout && 0; targets.forEach(q => { q.resetT = 1.2; });
      }
    }
    function kickerCaught(k) {
      api.sfx('drop'); addPts(1000, k.x, k.y - 20, '#fd3'); ev('kicker'); api.fx.ring(k.x, k.y, '#fd3', 40, 0.5);
      if (mbReady && !mbActive) { k.mb = true; k.t = 1.3; }
    }
    function kickerRelease(k) {
      const b = k.ball; if (!b) return; k.ball = null; b.hold = null; k.cd = 0.7;
      const a = k.ang + (Math.random() - 0.5) * 0.25; b.vx = Math.cos(a) * k.pw; b.vy = Math.sin(a) * k.pw; b.x = k.x + Math.cos(a) * 12; b.y = k.y + Math.sin(a) * 12;
      api.sfx('launch'); api.fx.burst(k.x, k.y, '#fd3', 12, 220, 0.4, 3);
      if (k.mb) {
        k.mb = false; mbReady = false; mbActive = true; saveT = Math.max(saveT, 12); say('MULTIBALL!', '#fd3'); api.sfx('siren'); api.fx.flash('#fd3', 0.4); api.fx.shake(8); api.unlock('multi');
        for (let i = 0; i < 2; i++) { const n = newBall(k.x, k.y); n.launched = true; const aa = k.ang + (i ? 0.7 : -0.7); n.vx = Math.cos(aa) * 480; n.vy = Math.sin(aa) * 480; balls.push(n); }
        jackpot = 15000;
      }
    }
    function rampEnter(r, b) {
      rampShots++; rampLevel++; api.sfx('whoosh'); const pts = (mbActive ? 15000 : 2500) * (mbActive ? 1 : 1);
      api.addScore(pts); bonus += 500; api.fx.text(r.p[0][0] + 30, r.p[0][1] - 20, pts, '#8ff', 16); ev('ramp'); if (rampShots >= 5) api.unlock('ramp5');
      r.f = 1; if (mbActive) say('JACKPOT! +' + pts, '#fd3');
      if (rampLevel % 3 === 0) { api.addScore(5000 * mult); say('RAMP COMBO +' + 5000 * mult, T.c2); api.sfx('powerup'); }
    }
    function laneCheck() {
      if (lane.every(x => x)) {
        lane.fill(false); lanesDone++; ev('lanes'); if (mult < 5) { mult++; say('BONUS MULTIPLIER x' + mult, '#ff8'); } else { api.addScore(5000); say('LANES! +5000', '#ff8'); }
        api.sfx('powerup'); api.fx.flash('#ff8', 0.2); if (mult >= 5) api.unlock('mult5'); syncHud();
      }
    }
    function drainCheck() {
      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        if (b.hold || b.ramp) continue;
        if (b.y > H + 12 || b.x < TL - 30 || b.x > TR + 30 || b.y < -30) {
          balls.splice(i, 1);
          if (saveT > 0 && !(b.y < -30)) {
            api.unlock('saved'); say('BALL SAVED!', '#6f8'); api.sfx('powerup'); const n = newBall(); n.launched = true; n.autoT = 1.0; n.fresh = true; balls.push(n);
          } else if (b.y < -30 || b.x < TL - 30 || b.x > TR + 30) { balls.push(newBall()); }
          else { api.sfx('death'); api.fx.shake(5); }
        }
      }
      if (balls.length === 0) endBall();
      else if (mbActive && balls.filter(b => !b.autoT).length <= 1 && balls.length === 1) { mbActive = false; say('MULTIBALL OVER', '#999'); }
    }
    function endBall() {
      mbActive = false; phase = 'bonus'; phaseT = 2.6; const pts = bonus * mult; api.addScore(pts);
      say('BONUS ' + bonus + ' x' + mult + ' = ' + pts, '#ff8'); api.sfx('bonus');
      msgT = 2.6; syncHud();
    }
    function nextBall() {
      if (reserve <= 0) { api.gameOver(false); return; }
      reserve--; ballNo++; startBall();
    }

    return {
      update(dt) {
        time += dt;
        for (const k of ['l', 'r']) { /* flipper audio */ }
        if (msgT > 0) msgT -= dt;
        const sc = api.score; if (sc >= 100000) api.unlock('score100k'); if (sc >= 500000) api.unlock('score500k');
        for (const o of bumpers) o.f = Math.max(0, o.f - dt * 5);
        for (const o of slings) o.f = Math.max(0, o.f - dt * 5);
        for (const o of ramps) o.f = Math.max(0, o.f - dt * 2);
        for (const o of targets) { o.f = Math.max(0, o.f - dt * 3); if (o.resetT > 0) { o.resetT -= dt; if (o.resetT <= 0) { o.up = true; o.resetT = 0; api.sfx('blip'); } } }
        spin.ang += spin.w * dt; spin.w *= Math.max(0, 1 - 1.4 * dt); if (spin.w < 0.3) spin.w = 0;
        const turns = Math.floor(spin.ang / PI); if (turns !== spin.last) { const n = Math.abs(turns - spin.last); spin.last = turns; addPts(50 * n, null); api.tone(900 + (turns % 4) * 80, 0.03, 'square', 0.05); ev('spin', n); }
        if (phase === 'bonus') {
          phaseT -= dt; if (phaseT <= 0) nextBall(); return;
        }
        if (saveT > 0) saveT -= dt;
        // flipper clicks
        if (!tilt && (api.leftPressed() || api.rightPressed())) {
          api.sfx('click');
          if (api.leftPressed()) lane.unshift(lane.pop()); if (api.rightPressed()) lane.push(lane.shift());
        }
        // plunger
        const pb = balls.find(inLane);
        if (api.fire()) { if (plunger.armed && pb) { plunger.pull = Math.min(1, plunger.pull + dt / 1.1); if (plunger.pull >= 1) plunger.held += dt; if (plunger.held > 1.2) { launch(1, pb); plunger.pull = 0; plunger.armed = false; plunger.held = 0; } } }
        else { if (plunger.pull > 0.05 && pb && plunger.armed) launch(plunger.pull, pb); plunger.pull = 0; plunger.held = 0; plunger.armed = true; }
        if (!pb) plunger.pull = 0;
        if (pb && pb.autoT != null) { pb.autoT -= dt; if (pb.autoT <= 0) { launch(0.85, pb); pb.autoT = null; } }
        if (pb && api.fire2Pressed()) { do { skin = (skin + 1) % SKINS.length; } while (!skinOK(skin)); api.save.set('skin', skin); api.sfx('select'); say('BALL: ' + SKINS[skin].name, '#fff'); }
        // nudge
        nudgeCd -= dt;
        if (api.upPressed() && nudgeCd <= 0 && balls.some(b => !inLane(b))) {
          nudgeCd = 0.35; nudges.push(time); balls.forEach(b => { if (!inLane(b) && !b.hold) { b.vx += (Math.random() - 0.5) * 140; b.vy -= 90; } }); api.fx.shake(5); api.sfx('thud');
          nudges = nudges.filter(t => time - t < 9);
          if (nudges.length >= 5 && !tilt) { tilt = true; say('TILT!', '#f44'); api.sfx('alarm'); api.fx.flash('#f00', 0.35); }
        }
        // kickers
        for (const k of kickers) { if (k.cd > 0) k.cd -= dt; if (k.ball) { k.t -= dt; if (k.t <= 0) kickerRelease(k); } }
        // physics
        const h = dt / SUB; for (let s = 0; s < SUB; s++) step(h);
        // stuck ball help
        for (const b of balls) {
          if (b.hold || b.ramp || inLane(b)) { b.still = 0; continue; }
          if (Math.hypot(b.vx, b.vy) < 25 && b.y < 470) { b.still += dt; if (b.still > 2.5) { b.vy = -250; b.vx = (Math.random() - 0.5) * 300; b.still = 0; } } else b.still = 0;
        }
        drainCheck();
        api.setMusicSpeed(mbActive ? 1.25 : 1);
        syncHud();
      },
      draw(g) { draw(g); },
    };

    // ---------- rendering
    function buildStatic() {
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
      const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#05030f'); bg.addColorStop(1, '#0a0618'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
      // side decor
      x.globalAlpha = 0.5; x.strokeStyle = T.c2;
      for (let i = 0; i < 12; i++) { x.lineWidth = 1; x.beginPath(); x.moveTo(0, 40 + i * 48); x.lineTo(TL - 8, 70 + i * 48 - 40); x.stroke(); x.beginPath(); x.moveTo(W, 40 + i * 48); x.lineTo(TR + 8, 70 + i * 48 - 40); x.stroke(); }
      x.globalAlpha = 1;
      // table body
      x.save(); x.beginPath(); x.moveTo(TL, H); x.lineTo(TL, 230); x.arc(400, 230, 220, PI, 2 * PI); x.lineTo(TR, H); x.closePath();
      const tg = x.createLinearGradient(0, 0, 0, H); tg.addColorStop(0, T.bg2); tg.addColorStop(1, T.bg1); x.fillStyle = tg; x.fill(); x.clip();
      if (modeId === 'neon') {
        x.strokeStyle = 'rgba(80,200,255,0.15)'; x.lineWidth = 1;
        for (let i = 0; i < 30; i++) { x.beginPath(); x.moveTo(TL, 20 * i); x.lineTo(TR, 20 * i); x.stroke(); }
        for (let i = -10; i < 24; i++) { x.beginPath(); x.moveTo(400 + (i - 7) * 8, 0); x.lineTo(400 + (i - 7) * 60, H); x.stroke(); }
        x.fillStyle = 'rgba(255,60,200,0.12)'; x.beginPath(); x.arc(385, 330, 80, 0, 7); x.fill();
        x.strokeStyle = 'rgba(255,60,200,0.35)'; x.lineWidth = 3; x.beginPath(); x.arc(385, 330, 80, 0, 7); x.stroke(); x.beginPath(); x.arc(385, 330, 55, 0, 7); x.stroke();
      } else {
        let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(' + (30 + rnd() * 40 | 0) + ',' + (90 + rnd() * 70 | 0) + ',40,0.18)'; x.save(); x.translate(TL + rnd() * 440, rnd() * H); x.rotate(rnd() * 6); x.beginPath(); x.ellipse(0, 0, 40 + rnd() * 30, 10 + rnd() * 8, 0, 0, 7); x.fill(); x.restore(); }
        x.strokeStyle = 'rgba(250,190,60,0.3)'; x.lineWidth = 3;
        for (let i = 0; i < 5; i++) { x.strokeRect(300 + i * 12, 380 + i * 12, 170 - i * 24, 70 - i * 24); }
        x.fillStyle = 'rgba(250,190,60,0.12)'; x.beginPath(); x.moveTo(385, 395); x.lineTo(440, 450); x.lineTo(330, 450); x.fill();
      }
      x.restore();
      // walls glow
      x.lineCap = 'round'; x.shadowColor = T.c1; x.shadowBlur = 10; x.strokeStyle = T.c1; x.lineWidth = 4;
      x.beginPath(); for (const w of walls) { x.moveTo(w.x1, w.y1); x.lineTo(w.x2, w.y2); } x.stroke(); x.shadowBlur = 0;
      x.strokeStyle = 'rgba(255,255,255,0.5)'; x.lineWidth = 1.2; x.beginPath(); for (const w of walls) { x.moveTo(w.x1, w.y1); x.lineTo(w.x2, w.y2); } x.stroke();
      // lane bottom / plunger bay
      x.fillStyle = 'rgba(0,0,0,0.45)'; x.fillRect(SEP + 2, 230, TR - SEP - 4, 318);
      // flipper housings
      x.fillStyle = 'rgba(0,0,0,0.5)'; x.beginPath(); x.moveTo(TL, 420); x.lineTo(FLX, 493); x.lineTo(FLX, H); x.lineTo(TL, H); x.fill(); x.beginPath(); x.moveTo(SEP, 420); x.lineTo(FRX, 493); x.lineTo(FRX, H); x.lineTo(SEP, H); x.fill();
      // posts
      for (const p of T.posts) { x.fillStyle = '#ddd'; x.beginPath(); x.arc(p[0], p[1], p[2], 0, 7); x.fill(); x.strokeStyle = T.c2; x.lineWidth = 2; x.stroke(); }
      // title on playfield
      x.globalAlpha = 0.5; x.fillStyle = T.c1; x.font = 'bold 20px "Courier New",monospace'; x.textAlign = 'center'; x.fillText(T.name, 385, 440 - (modeId === 'neon' ? 0 : 0)); x.globalAlpha = 1;
      return c;
    }
    function lamp(g, x, y, c, on, r) {
      r = r || 7; g.fillStyle = on ? c : 'rgba(255,255,255,0.08)'; g.beginPath(); g.arc(x, y, r * 0.55, 0, 7); g.fill();
      if (on) { g.globalAlpha = 0.5 + 0.2 * Math.sin(time * 8 + x); g.drawImage(glow(c), x - r * 2, y - r * 2, r * 4, r * 4); g.globalAlpha = 1; }
    }
    function panelText(g, s, x, y, sz, c, al) { api.text(s, x, y, sz, c, al || 'left'); }
    function draw(g) {
      if (!staticLayer) staticLayer = buildStatic();
      g.drawImage(staticLayer, 0, 0);
      // animated background scanning glow on sides
      g.globalAlpha = 0.25 + 0.1 * Math.sin(time * 2); g.drawImage(glow(T.c2), 10, 150 + Math.sin(time) * 20, 160, 160); g.drawImage(glow(T.c1), 630, 200 + Math.cos(time * 1.2) * 20, 160, 160); g.globalAlpha = 1;
      // lamps
      for (let i = 0; i < 3; i++) lamp(g, LANEX[i], LANEY - 22 + 0, '#ff6', lane[i], 9);
      lamp(g, 251, 478, '#f84', (time * 2 | 0) % 2 === 0, 7); lamp(g, 521, 478, '#f84', (time * 2 | 0) % 2 === 1, 7);
      ramps.forEach(r => { for (let i = 0; i < 3; i++) lamp(g, r.p[0][0] + (r.p[0][0] < 400 ? 20 : -20), r.p[0][1] + 18 + i * 16, T.c1, rampLevel % 3 > i || r.f > 0.3, 6); });
      lamp(g, spin.x + 40, spin.y, '#8f8', spin.w > 1, 7);
      // targets
      for (const t of targets) {
        if (t.up) { g.strokeStyle = t.f > 0 ? '#fff' : T.c1; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(t.x1, t.y1); g.lineTo(t.x2, t.y2); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); }
        else { g.strokeStyle = 'rgba(255,255,255,0.15)'; g.lineWidth = 2; g.beginPath(); g.moveTo(t.x1, t.y1); g.lineTo(t.x2, t.y2); g.stroke(); }
      }
      // slings
      for (const s of slings) {
        g.fillStyle = s.f > 0 ? '#fff' : 'rgba(255,60,160,0.35)'; g.strokeStyle = T.c2; g.lineWidth = 3; g.beginPath(); g.moveTo(s.a[0], s.a[1]); g.lineTo(s.b[0], s.b[1]); g.lineTo(s.c[0], s.c[1]); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = s.f > 0 ? '#fff' : '#fd3'; g.lineWidth = 4; g.beginPath(); g.moveTo(s.a[0], s.a[1]); g.lineTo(s.c[0], s.c[1]); g.stroke();
      }
      // bumpers
      bumpers.forEach((b, i) => {
        const col = T.bump[i % 3], sc = 1 + b.f * 0.18;
        g.drawImage(glow(col), b.x - 40, b.y - 40, 80, 80);
        g.fillStyle = '#100818'; g.beginPath(); g.arc(b.x, b.y, b.r * sc + 2, 0, 7); g.fill();
        g.strokeStyle = b.f > 0.2 ? '#fff' : col; g.lineWidth = 4; g.stroke();
        g.fillStyle = b.f > 0.2 ? '#fff' : col; g.beginPath(); g.arc(b.x, b.y, 9 * sc, 0, 7); g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1.5; g.beginPath(); g.arc(b.x, b.y, 14 * sc, 0, 7); g.stroke();
      });
      // spinner
      { const sw = T.spinner.w, sy = Math.sin(spin.ang) * 6; g.strokeStyle = '#8f8'; g.lineWidth = 3; g.beginPath(); g.moveTo(spin.x - sw, spin.y - sy); g.lineTo(spin.x + sw, spin.y + sy); g.stroke(); g.fillStyle = '#ddd'; g.fillRect(spin.x - sw - 3, spin.y - 3, 4, 6); g.fillRect(spin.x + sw - 1, spin.y - 3, 4, 6); }
      // kickers
      kickers.forEach((k, i) => {
        const lit = mbReady && i === 0 || k.ball; g.fillStyle = '#000'; g.beginPath(); g.arc(k.x, k.y, 14, 0, 7); g.fill();
        g.strokeStyle = lit ? (time * 6 % 2 > 1 ? '#fff' : '#fd3') : '#fd3'; g.lineWidth = 4; g.stroke();
        const grd = g.createRadialGradient(k.x, k.y, 1, k.x, k.y, 11); grd.addColorStop(0, '#000'); grd.addColorStop(1, lit ? '#a60' : '#310'); g.fillStyle = grd; g.beginPath(); g.arc(k.x, k.y, 11, 0, 7); g.fill();
        if (lit) { g.globalAlpha = 0.6; g.drawImage(glow('#fd3'), k.x - 30, k.y - 30, 60, 60); g.globalAlpha = 1; }
      });
      // ramps (translucent bands)
      for (const r of ramps) {
        g.lineCap = 'round'; g.strokeStyle = 'rgba(10,10,30,0.6)'; g.lineWidth = 26; g.stroke(r.path);
        g.strokeStyle = r.f > 0.1 ? 'rgba(255,255,255,0.5)' : 'rgba(120,220,255,0.25)'; g.lineWidth = 20; g.stroke(r.path);
        g.strokeStyle = T.c2; g.lineWidth = 2.5; g.save(); g.translate(-9, 0); g.stroke(r.path); g.translate(18, 0); g.stroke(r.path); g.restore();
        for (let i = 0; i < 6; i++) { const q = bez(r.p, ((time * 0.7 + i / 6) % 1)); g.globalAlpha = 0.8; g.drawImage(glow(T.c1), q[0] - 8, q[1] - 8, 16, 16); } g.globalAlpha = 1;
        const e = r.p[0]; g.fillStyle = T.c1; g.beginPath(); g.moveTo(e[0] - 10, e[1] + 10); g.lineTo(e[0], e[1] - 8); g.lineTo(e[0] + 10, e[1] + 10); g.fill();
      }
      // flippers
      drawFlipper(g, FLX, 1, fl.l); drawFlipper(g, FRX, -1, fl.r);
      // plunger
      { const hy = 541 + plunger.pull * 20; g.strokeStyle = '#aaa'; g.lineWidth = 3; g.beginPath(); g.moveTo(604, hy + 2); for (let i = 0; i < 6; i++) { g.lineTo(604 + (i % 2 ? 6 : -6), hy + 2 + (548 - hy) * (i + 1) / 7); } g.stroke(); g.fillStyle = '#e44'; g.fillRect(592, hy - 2, 24, 5); }
      // balls
      for (const b of balls) {
        if (b.hold) continue;
        const sp = Math.hypot(b.vx, b.vy);
        if (sp > 300 && !b.ramp) { g.strokeStyle = 'rgba(200,230,255,0.25)'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - b.vx * 0.025, b.y - b.vy * 0.025); g.stroke(); }
        if (b.ramp) { g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.arc(b.x + 4, b.y + 6, R, 0, 7); g.fill(); g.drawImage(skinSprite(skin), b.x - 11, b.y - 13, 22, 22); }
        else g.drawImage(skinSprite(skin), b.x - 10, b.y - 10, 20, 20);
        if (mbActive) { g.globalAlpha = 0.4; g.drawImage(glow('#fd3'), b.x - 18, b.y - 18, 36, 36); g.globalAlpha = 1; }
      }
      // ball save indicator
      if (saveT > 0 && phase === 'play') { g.globalAlpha = 0.5 + 0.4 * Math.sin(time * 10); api.text('BALL SAVE', 385, 540, 12, '#6f8', 'center'); g.globalAlpha = 1; }
      if (tilt) api.text('TILT', 385, 330, 40, '#f44', 'center', true);
      // plunger hint
      const pb = balls.find(inLane);
      if (pb && phase === 'play' && !balls.some(b => b.launched && !inLane(b))) {
        g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(594, 500, 20, 36);
        api.text('SPACE', 604, 565, 9, '#fff', 'center');
      }
      if (pb && plunger.pull > 0) { g.fillStyle = '#222'; g.fillRect(626, 300, 8, 240); const pc = plunger.pull; g.fillStyle = pc > 0.8 ? '#f44' : pc > 0.5 ? '#fd3' : '#4f8'; g.fillRect(626, 540 - 240 * pc, 8, 240 * pc); }
      // banner
      if (msg && msgT > 0) { g.globalAlpha = Math.min(1, msgT * 2); const w = Math.min(430, msg.t.length * 13 + 20); g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(385 - w / 2, 382, w, 30); api.text(msg.t, 385, 397, msg.t.length > 28 ? 14 : 17, msg.c, 'center', true); g.globalAlpha = 1; }
      // panels
      drawPanels(g);
    }
    function drawFlipper(g, pv, dir, f) {
      const tx = pv + dir * FLEN * Math.cos(f.a), ty = FLY + FLEN * Math.sin(f.a), a = Math.atan2(ty - FLY, tx - pv), n = a + PI / 2;
      g.fillStyle = '#e8f0ff'; g.strokeStyle = T.c2; g.lineWidth = 3;
      g.beginPath(); g.moveTo(pv + Math.cos(n) * 7, FLY + Math.sin(n) * 7); g.lineTo(tx + Math.cos(n) * 4, ty + Math.sin(n) * 4); g.arc(tx, ty, 4, n, n + PI, true); g.lineTo(pv - Math.cos(n) * 7, FLY - Math.sin(n) * 7); g.arc(pv, FLY, 7, n + PI, n + 2 * PI, true); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = T.c2; g.beginPath(); g.arc(pv, FLY, 3, 0, 7); g.fill();
    }
    function drawPanels(g) {
      const cm = mission();
      panelText(g, T.name, 90, 24, 12, T.c1, 'center');
      panelText(g, 'MISSION ' + (missionsDone + 1), 90, 60, 13, '#fd3', 'center');
      panelText(g, cm.m.name, 90, 82, 13, '#fff', 'center'); panelText(g, cm.m.txt, 90, 100, 9, '#9ab', 'center');
      g.fillStyle = '#123'; g.fillRect(20, 112, 140, 10); g.fillStyle = '#fd3'; g.fillRect(20, 112, 140 * Math.min(1, mProg / cm.need), 10); g.strokeStyle = '#fff'; g.lineWidth = 1; g.strokeRect(20, 112, 140, 10);
      panelText(g, mProg + ' / ' + cm.need, 90, 134, 11, '#cde', 'center');
      panelText(g, 'COMPLETED ' + missionsDone, 90, 160, 11, '#8f8', 'center');
      panelText(g, 'RAMPS ' + rampShots, 90, 190, 11, T.c1, 'center'); panelText(g, 'BUMPERS ' + bumperHits, 90, 208, 11, T.c2, 'center');
      panelText(g, 'BANKS ' + bankClears, 90, 226, 11, '#fff', 'center');
      lamp(g, 40, 270, '#fd3', mbReady || mbActive, 12); panelText(g, mbActive ? 'MULTIBALL' : mbReady ? 'LOCK LIT!' : 'MULTIBALL', 100, 270, 11, mbReady || mbActive ? '#fd3' : '#567', 'center');
      lamp(g, 40, 300, '#6f8', saveT > 0, 12); panelText(g, 'BALL SAVE', 100, 300, 11, saveT > 0 ? '#6f8' : '#567', 'center');
      panelText(g, 'BALL SKIN', 90, 350, 11, '#9ab', 'center'); g.drawImage(skinSprite(skin), 80, 362, 20, 20); panelText(g, SKINS[skin].name, 90, 396, 11, '#fff', 'center');
      let unl = 0; SKINS.forEach((s, i) => { if (skinOK(i)) unl++; }); panelText(g, unl + '/' + SKINS.length + ' UNLOCKED', 90, 412, 9, '#789', 'center');
      // right
      panelText(g, 'BONUS', 710, 40, 13, '#fd3', 'center'); panelText(g, String(bonus), 710, 62, 18, '#fff', 'center');
      for (let i = 5; i >= 1; i--) { const y = 100 + (5 - i) * 36; lamp(g, 670, y, '#ff6', mult >= i, 12); panelText(g, 'x' + i, 710, y, 16, mult >= i ? '#ff6' : '#567', 'center'); }
      panelText(g, 'BALLS LEFT', 710, 310, 11, '#9ab', 'center');
      for (let i = 0; i < reserve; i++) { g.drawImage(skinSprite(skin), 660 + i * 22, 322, 18, 18); }
      panelText(g, 'BALL ' + ballNo, 710, 360, 13, '#fff', 'center');
      panelText(g, 'LANES ' + lanesDone, 710, 386, 11, '#ff6', 'center');
      if (jackpot && mbActive) panelText(g, 'JACKPOT 15000', 710, 410, 10, '#fd3', 'center');
      panelText(g, 'UP = NUDGE', 710, 520, 10, '#789', 'center');
    }
  },
});
})();
