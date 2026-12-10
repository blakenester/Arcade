/* ZOMBIE SURVIVAL - top-down night survival shooter. */
(function () {
'use strict';
const W = 800, H = 570, TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const R = (a, b) => a + Math.random() * (b - a);
const dist = (a, b, c, d) => Math.hypot(a - c, b - d);

const WEAP = [
  { id: 'pistol', name: 'PISTOL', dmg: 22, rate: 0.28, spread: 0.03, speed: 760, life: 0.8, pellets: 1, pierce: 1, start: -1, max: -1, price: 0, pack: 0, ammoCost: 0, col: '#fd8', len: 8 },
  { id: 'smg', name: 'SMG', dmg: 11, rate: 0.07, spread: 0.11, speed: 800, life: 0.75, pellets: 1, pierce: 1, start: 140, max: 360, price: 300, pack: 100, ammoCost: 70, col: '#fb6', len: 12 },
  { id: 'shotgun', name: 'SHOTGUN', dmg: 14, rate: 0.8, spread: 0.3, speed: 720, life: 0.36, pellets: 7, pierce: 1, start: 24, max: 60, price: 450, pack: 24, ammoCost: 80, col: '#f96', len: 15 },
  { id: 'rifle', name: 'RIFLE', dmg: 65, rate: 0.5, spread: 0.01, speed: 1300, life: 1, pellets: 1, pierce: 4, start: 30, max: 90, price: 650, pack: 30, ammoCost: 90, col: '#9cf', len: 18 },
  { id: 'flame', name: 'FLAMER', dmg: 7, rate: 0.045, spread: 0.2, speed: 320, life: 0.45, pellets: 1, pierce: 99, start: 150, max: 400, price: 900, pack: 150, ammoCost: 100, col: '#f60', len: 13 },
];
const ZT = {
  walker:  { hp: 42, sp: 52, r: 11, dmg: 10, cash: 12, score: 10, col: '#6a8a4a', skin: '#8fb070' },
  runner:  { hp: 26, sp: 118, r: 10, dmg: 8, cash: 18, score: 20, col: '#9a5a3a', skin: '#c08060' },
  brute:   { hp: 230, sp: 44, r: 18, dmg: 26, cash: 45, score: 60, col: '#5a4a3a', skin: '#8a7a60' },
  spitter: { hp: 38, sp: 48, r: 11, dmg: 8, cash: 30, score: 40, col: '#4a7a5a', skin: '#a0d070' },
  boss:    { hp: 1000, sp: 62, r: 30, dmg: 32, cash: 250, score: 500, col: '#7a2a3a', skin: '#c05060' },
};
const SKINS = [{ n: 'SOLDIER', c: '#4a7a3a', req: 0 }, { n: 'OFFICER', c: '#3a5a9a', req: 5 }, { n: 'RANGER', c: '#c87a2a', req: 10 }, { n: 'SHADOW', c: '#444', req: 15 }];

function art(g, t) {
  const gr = g.createLinearGradient(0, 0, 0, 600); gr.addColorStop(0, '#12040a'); gr.addColorStop(0.5, '#2a0a10'); gr.addColorStop(1, '#0a0608'); g.fillStyle = gr; g.fillRect(0, 0, 800, 600);
  g.fillStyle = '#c33'; g.beginPath(); g.arc(560, 160, 70, 0, TAU); g.fill(); g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.arc(540, 140, 18, 0, TAU); g.arc(585, 185, 12, 0, TAU); g.fill();
  g.save(); g.globalCompositeOperation = 'lighter'; const mg = g.createRadialGradient(560, 160, 60, 560, 160, 200); mg.addColorStop(0, 'rgba(255,60,60,0.35)'); mg.addColorStop(1, 'rgba(255,0,0,0)'); g.fillStyle = mg; g.fillRect(300, 0, 500, 400); g.restore();
  g.fillStyle = '#0c0608'; g.beginPath(); g.moveTo(0, 330); for (let x = 0; x <= 800; x += 40) g.lineTo(x, 300 + ((x * 7) % 5) * 12 - (x % 160 < 80 ? 30 : 0)); g.lineTo(800, 600); g.lineTo(0, 600); g.fill();
  // flashlight cone
  g.save(); g.globalCompositeOperation = 'lighter'; const ang = -0.25 + Math.sin(t * 0.7) * 0.2; g.translate(400, 560); g.rotate(ang - Math.PI / 2);
  const cg = g.createLinearGradient(0, 0, 0, -480); cg.addColorStop(0, 'rgba(255,240,170,0.5)'); cg.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = cg; g.beginPath(); g.moveTo(0, 0); g.lineTo(-170, -480); g.lineTo(170, -480); g.closePath(); g.fill(); g.restore();
  // zombies
  for (let i = 0; i < 9; i++) {
    const x = 90 + i * 80 + Math.sin(t * 0.6 + i) * 14, y = 300 + (i % 3) * 22 + Math.sin(t * 1.2 + i * 2) * 3, s = 1 + (i % 3) * 0.18;
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = '#1a2a16'; g.beginPath(); g.ellipse(0, 0, 16, 10, 0, 0, TAU); g.fill();
    g.fillStyle = '#2a3c22'; g.beginPath(); g.arc(0, -12, 9, 0, TAU); g.fill();
    g.strokeStyle = '#243620'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-12, -2); g.lineTo(-20, -22 - Math.sin(t * 3 + i) * 4); g.moveTo(12, -2); g.lineTo(20, -22 + Math.sin(t * 3 + i) * 4); g.stroke();
    g.globalCompositeOperation = 'lighter'; g.fillStyle = '#f33'; g.fillRect(-5, -14, 3, 3); g.fillRect(3, -14, 3, 3);
    g.restore();
  }
  g.fillStyle = 'rgba(160,0,0,0.5)'; for (let i = 0; i < 10; i++) { const x = 40 + i * 78; g.fillRect(x, 0, 6, 30 + (i * 37) % 60 + Math.sin(t * 2 + i) * 4); }
}

Arcade.register({
  id: 'zombies', name: 'ZOMBIE SURVIVAL', category: 'other', color: '#e33',
  tagline: 'Hold out against the night. Aim. Shoot. Survive.',
  modes: [
    { id: 'survival', name: 'SURVIVAL', desc: 'Night streets with cover, lamps and explosive barrels.' },
    { id: 'arena', name: 'ARENA', desc: 'Lit arena, faster waves, start with an SMG.' },
    { id: 'nightmare', name: 'NIGHTMARE', desc: 'Near-total darkness, tougher zombies, double score.' },
  ],
  instructions: [
    'Survive wave after wave of the undead. WASD / arrows move. Aim with the MOUSE and hold the button to fire. No mouse? Hold SPACE or Z to fire in the direction you last moved.',
    'Zombies: walkers (slow), runners (fast), brutes (tanky), spitters (acid from range), and a boss every 5th wave. Kills earn cash and score.',
    'Between waves visit the shop: buy SMG, shotgun, rifle and flamethrower, refill ammo, heal, and upgrade damage, fire rate, health, speed and flashlight.',
    'Pick up dropped health, ammo and weapon crates. Shoot red barrels near zombies to blow them up. Use crates as cover. Keys 1-5 or Q/E switch weapons.',
    'Reach wave 5, 10 and 15 to permanently unlock survivor outfits and starting perks.',
  ],
  controls: [['WASD / ARROWS', 'Move'], ['MOUSE + CLICK', 'Aim and fire'], ['SPACE / Z', 'Fire (facing direction)'], ['1-5, Q / E, X', 'Switch weapon'], ['ENTER / CLICK', 'Shop: buy / start wave'], ['P / ESC', 'Pause']],
  achievements: [
    { id: 'first', name: 'First Blood', desc: 'Kill a zombie' },
    { id: 'k50', name: 'Exterminator', desc: 'Kill 50 zombies in one run' },
    { id: 'k200', name: 'Zombie Apocalypse', desc: 'Kill 200 zombies in one run' },
    { id: 'wave5', name: 'Five Nights', desc: 'Survive 5 waves (unlocks OFFICER outfit)' },
    { id: 'wave10', name: 'Dawn Breaker', desc: 'Survive 10 waves (unlocks RANGER + SMG start)' },
    { id: 'boss', name: 'Boss Slayer', desc: 'Kill a boss' },
    { id: 'barrel', name: 'Boom!', desc: 'Kill 3+ zombies with one barrel' },
    { id: 'flame', name: 'Pyromaniac', desc: 'Burn 20 zombies to death' },
    { id: 'arsenal', name: 'Arsenal', desc: 'Own all five weapons' },
    { id: 'clean', name: 'Untouchable', desc: 'Clear wave 3 or later without taking damage' },
    { id: 'nm3', name: 'Night Terror', desc: 'Reach wave 3 in NIGHTMARE' },
  ],
  music: { bpm: 92, root: 40, wave: 'triangle', bassWave: 'sawtooth', stepsPerBeat: 2, vol: 0.9,
    lead: [12, null, null, null, 15, null, 12, null, null, null, 10, null, null, null, null, null, 12, null, null, null, 17, null, 15, null, null, null, 14, null, 12, null, null, null],
    bass: [0, null, 0, null, 0, 0, null, 0, -2, null, -2, null, -2, -2, null, -2, -4, null, -4, null, -4, -4, null, -4, -5, null, -5, null, -5, -5, null, -7],
    perc: 'k...s...k.k.s...' },
  art,
  create(api, modeId) {
    const nm = modeId === 'nightmare', arena = modeId === 'arena';
    const darkA = arena ? 0 : nm ? 0.95 : 0.8;
    const dm = api.diffMul;
    const savedBest = api.save.get('bestWave', 0);
    let skinIdx = 0; for (let i = 0; i < SKINS.length; i++) if (savedBest >= SKINS[i].req) skinIdx = i;
    const totalKills0 = api.save.get('totalKills', 0);
    const lightMul = totalKills0 >= 300 ? 1.15 : 1;
    const p = { x: 400, y: 300, a: 0, face: 0, hp: 100, max: 100, fireT: 0, hurtT: 0, inv: 0, bob: 0, flash: 0, moving: false };
    const up = { dmg: 0, rate: 0, hp: 0, spd: 0, light: 0 };
    const owned = [true, false, false, false, false], ammo = [-1, 0, 0, 0, 0];
    let cur = 0, cash = savedBest >= 5 ? 150 : 0;
    if (arena || savedBest >= 10) { owned[1] = true; ammo[1] = WEAP[1].start; if (arena) cur = 1; }
    const zs = [], bul = [], zb = [], pk = [], barrels = [], rects = [], lamps = [];
    let wave = 0, phase = 'intro', queue = [], spawnT = 0, bannerT = 0, banner = '', sub = '', time = 0, kills = 0, burnKills = 0, tookDmg = false, shopSel = 0, shopMsg = '', shopMsgT = 0, sfxT = 0, groanT = 3, weaponNote = 0;
    let mouseAim = false, lm = { x: -1, y: -1 }, boom = [];

    /* ----- ground + static layers */
    const gc0 = document.createElement('canvas'); gc0.width = W; gc0.height = H; const gc = gc0.getContext('2d');
    const oc0 = document.createElement('canvas'); oc0.width = W; oc0.height = H; const oc = oc0.getContext('2d');
    const dk0 = document.createElement('canvas'); dk0.width = W; dk0.height = H; const dk = dk0.getContext('2d');
    function buildGround() {
      if (arena) {
        gc.fillStyle = '#1a1e26'; gc.fillRect(0, 0, W, H); gc.strokeStyle = '#262c38'; gc.lineWidth = 1;
        for (let x = 0; x <= W; x += 40) { gc.beginPath(); gc.moveTo(x, 0); gc.lineTo(x, H); gc.stroke(); } for (let y = 0; y <= H; y += 40) { gc.beginPath(); gc.moveTo(0, y); gc.lineTo(W, y); gc.stroke(); }
        gc.strokeStyle = '#3a4150'; gc.lineWidth = 3; gc.beginPath(); gc.arc(400, 285, 110, 0, TAU); gc.stroke(); gc.beginPath(); gc.arc(400, 285, 40, 0, TAU); gc.stroke();
        for (let i = 0; i < 2200; i++) { gc.fillStyle = 'rgba(255,255,255,' + R(0.01, 0.04) + ')'; gc.fillRect(R(0, W), R(0, H), 2, 2); }
        gc.save(); gc.beginPath(); gc.rect(0, 0, W, H); gc.rect(14, 14, W - 28, H - 28); gc.clip('evenodd');
        for (let i = -H; i < W + H; i += 30) { gc.fillStyle = (i / 30) % 2 ? '#c8a020' : '#111'; gc.beginPath(); gc.moveTo(i, 0); gc.lineTo(i + 15, 0); gc.lineTo(i + 15 - H, H); gc.lineTo(i - H, H); gc.fill(); }
        gc.restore();
      } else if (nm) {
        gc.fillStyle = '#17110d'; gc.fillRect(0, 0, W, H);
        for (let i = 0; i < 2600; i++) { gc.fillStyle = 'rgba(' + (60 + R(0, 40) | 0) + ',' + (40 + R(0, 30) | 0) + ',30,' + R(0.08, 0.3) + ')'; gc.fillRect(R(0, W), R(0, H), R(1, 4), R(1, 4)); }
        gc.strokeStyle = 'rgba(70,90,40,0.5)'; for (let i = 0; i < 260; i++) { const x = R(0, W), y = R(0, H); gc.beginPath(); gc.moveTo(x, y); gc.lineTo(x + R(-4, 4), y - R(4, 10)); gc.stroke(); }
        gc.fillStyle = 'rgba(200,190,170,0.5)'; for (let i = 0; i < 14; i++) { const x = R(30, W - 30), y = R(30, H - 30); gc.fillRect(x, y, R(5, 10), 2); gc.beginPath(); gc.arc(x, y + 1, 2, 0, TAU); gc.fill(); }
      } else {
        gc.fillStyle = '#24262b'; gc.fillRect(0, 0, W, H);
        for (let i = 0; i < 3500; i++) { gc.fillStyle = 'rgba(255,255,255,' + R(0.01, 0.05) + ')'; gc.fillRect(R(0, W), R(0, H), R(1, 3), R(1, 3)); gc.fillStyle = 'rgba(0,0,0,' + R(0.05, 0.15) + ')'; gc.fillRect(R(0, W), R(0, H), R(1, 3), R(1, 3)); }
        gc.fillStyle = '#34363e'; gc.fillRect(0, 0, W, 46); gc.fillRect(0, H - 46, W, 46); gc.fillStyle = '#4a4d58'; gc.fillRect(0, 44, W, 3); gc.fillRect(0, H - 47, W, 3);
        gc.fillStyle = '#b8a030'; for (let x = 10; x < W; x += 70) gc.fillRect(x, H / 2 - 3, 36, 5);
        gc.fillStyle = '#ddd'; for (let x = 60; x < W; x += 110) { gc.fillRect(x, 70, 4, 40); gc.fillRect(x + 12, 70, 4, 40); }
        gc.strokeStyle = 'rgba(0,0,0,0.5)'; gc.lineWidth = 1.5; for (let i = 0; i < 18; i++) { let x = R(0, W), y = R(0, H); gc.beginPath(); gc.moveTo(x, y); for (let k = 0; k < 6; k++) { x += R(-14, 14); y += R(-14, 14); gc.lineTo(x, y); } gc.stroke(); }
        gc.fillStyle = '#1a1b1f'; gc.beginPath(); gc.arc(150, 400, 16, 0, TAU); gc.arc(640, 180, 16, 0, TAU); gc.fill();
      }
    }
    function addRect(x, y, w, h, kind) { rects.push({ x, y, w, h, kind }); }
    function freeSpot(w, h) { for (let i = 0; i < 80; i++) { const x = R(50, W - 50 - w), y = R(70, H - 70 - h); if (dist(x + w / 2, y + h / 2, 400, 285) < 130) continue; let ok = true; for (const r of rects) if (x < r.x + r.w + 40 && x + w + 40 > r.x && y < r.y + r.h + 40 && y + h + 40 > r.y) ok = false; if (ok) return [x, y]; } return null; }
    function buildObstacles() {
      if (arena) { for (const [x, y] of [[200, 150], [560, 150], [200, 380], [560, 380]]) addRect(x, y, 44, 44, 'pillar'); barrels.push({ x: 400, y: 120, r: 13, hp: 30 }, { x: 400, y: 450, r: 13, hp: 30 }); }
      else {
        const nc = nm ? 10 : 9; for (let i = 0; i < nc; i++) { const horiz = Math.random() < 0.5, w = horiz ? R(60, 100) : R(34, 50), h = horiz ? R(30, 44) : R(60, 100), s = freeSpot(w, h); if (s) addRect(s[0], s[1], w, h, Math.random() < 0.5 ? 'crate' : 'wall'); }
        for (let i = 0; i < (nm ? 3 : 4); i++) { const s = freeSpot(26, 26); if (s) barrels.push({ x: s[0] + 13, y: s[1] + 13, r: 13, hp: 30 }); }
        if (!nm) lamps.push({ x: 150, y: 150, r: 150 }, { x: 650, y: 420, r: 150 }, { x: 400, y: 300, r: 110 });
      }
      for (const r of rects) {
        oc.fillStyle = 'rgba(0,0,0,0.45)'; oc.fillRect(r.x + 5, r.y + 6, r.w, r.h);
        if (r.kind === 'crate') {
          oc.fillStyle = '#7a5a30'; oc.fillRect(r.x, r.y, r.w, r.h); oc.strokeStyle = '#3d2a12'; oc.lineWidth = 3; oc.strokeRect(r.x + 1.5, r.y + 1.5, r.w - 3, r.h - 3);
          oc.lineWidth = 2; oc.beginPath(); oc.moveTo(r.x, r.y); oc.lineTo(r.x + r.w, r.y + r.h); oc.moveTo(r.x + r.w, r.y); oc.lineTo(r.x, r.y + r.h); oc.stroke();
          oc.fillStyle = 'rgba(255,220,150,0.18)'; oc.fillRect(r.x + 3, r.y + 3, r.w - 6, 4);
        } else {
          oc.fillStyle = '#6a6e76'; oc.fillRect(r.x, r.y, r.w, r.h); oc.fillStyle = '#8a8f98'; oc.fillRect(r.x, r.y, r.w, 5);
          oc.save(); oc.beginPath(); oc.rect(r.x + 3, r.y + 7, r.w - 6, r.h - 10); oc.clip(); for (let i = -r.h; i < r.w + r.h; i += 14) { oc.fillStyle = '#c8a020'; oc.beginPath(); oc.moveTo(r.x + i, r.y + r.h); oc.lineTo(r.x + i + 7, r.y + r.h); oc.lineTo(r.x + i + 7 + r.h, r.y); oc.lineTo(r.x + i + r.h, r.y); oc.fill(); } oc.restore();
          oc.strokeStyle = '#2a2c30'; oc.lineWidth = 2; oc.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
        }
      }
    }
    buildGround(); buildObstacles();
    function splat(x, y, size, col) {
      gc.fillStyle = col || 'rgba(110,10,12,0.55)';
      for (let i = 0; i < 4; i++) { gc.beginPath(); gc.ellipse(x + R(-size, size), y + R(-size, size), R(2, size * 0.7), R(2, size * 0.7), R(0, 3), 0, TAU); gc.fill(); }
    }
    function corpse(x, y, z) { gc.fillStyle = 'rgba(20,6,6,0.65)'; gc.beginPath(); gc.ellipse(x, y, z.r * 1.2, z.r * 0.8, R(0, 3), 0, TAU); gc.fill(); gc.fillStyle = 'rgba(110,10,12,0.5)'; gc.beginPath(); gc.ellipse(x + 2, y + 1, z.r * 1.6, z.r * 1.1, R(0, 3), 0, TAU); gc.fill(); }

    /* ----- helpers */
    function pushOut(o, r) {
      for (const q of rects) {
        const cx = clamp(o.x, q.x, q.x + q.w), cy = clamp(o.y, q.y, q.y + q.h); let dx = o.x - cx, dy = o.y - cy, d = Math.hypot(dx, dy);
        if (d < r) {
          if (d < 0.001) { const l = o.x - q.x, rr = q.x + q.w - o.x, t = o.y - q.y, b = q.y + q.h - o.y, m = Math.min(l, rr, t, b); if (m === l) o.x = q.x - r; else if (m === rr) o.x = q.x + q.w + r; else if (m === t) o.y = q.y - r; else o.y = q.y + q.h + r; }
          else { o.x = cx + dx / d * r; o.y = cy + dy / d * r; }
        }
      }
      for (const b of barrels) { const d = dist(o.x, o.y, b.x, b.y), m = r + b.r; if (d < m && d > 0.001) { o.x = b.x + (o.x - b.x) / d * m; o.y = b.y + (o.y - b.y) / d * m; } }
    }
    function inRects(x, y) { for (const q of rects) if (x > q.x && x < q.x + q.w && y > q.y && y < q.y + q.h) return true; return false; }
    function snd(name) { if (sfxT <= 0) { api.sfx(name); sfxT = 0.05; } }
    function stats() { return { dmg: 1 + 0.12 * up.dmg, rate: 1 + 0.1 * up.rate, spd: 1 + 0.05 * up.spd, max: 100 + 25 * up.hp, light: (1 + 0.15 * up.light) * lightMul }; }

    /* ----- waves */
    function startWave() {
      wave++; phase = 'wave'; queue = []; const w = wave;
      const nW = 4 + w * 2, nR = w >= 2 ? Math.floor(w * 1.3) : 0, nB = w >= 4 ? Math.floor((w - 2) / 2) : 0, nS = w >= 3 || (nm && w >= 2) ? Math.floor(w / 2) + (nm ? 1 : 0) : 0;
      for (let i = 0; i < nW; i++) queue.push('walker'); for (let i = 0; i < nR; i++) queue.push('runner'); for (let i = 0; i < nB; i++) queue.push('brute'); for (let i = 0; i < nS; i++) queue.push('spitter');
      queue.sort(() => Math.random() - 0.5);
      if (w % 5 === 0) queue.splice(Math.floor(queue.length / 3), 0, 'boss');
      if (arena) { const n = Math.floor(queue.length * 0.3); for (let i = 0; i < n; i++) queue.push('walker'); }
      spawnT = 1.2; tookDmg = false; bannerT = 2.6; banner = 'WAVE ' + w; sub = w % 5 === 0 ? 'BOSS INCOMING' : nm ? 'THE DARKNESS HUNGERS' : '';
      api.hud.level = w; api.setMusicSpeed(Math.min(1.4, 1 + w * 0.025)); api.sfx('alarm');
      if (w - 1 > savedBest && w - 1 >= 1) api.save.set('bestWave', w - 1);
      if (nm && w >= 3) api.unlock('nm3');
    }
    function spawnZ(kind) {
      const t = ZT[kind]; let x, y; const s = (Math.random() * 4) | 0;
      if (s === 0) { x = R(0, W); y = -24; } else if (s === 1) { x = R(0, W); y = H + 24; } else if (s === 2) { x = -24; y = R(0, H); } else { x = W + 24; y = R(0, H); }
      const hpm = (1 + wave * 0.07) * (nm ? 1.3 : 1) * (0.9 + dm * 0.1), spm = Math.min(1.7, (1 + wave * 0.018) * (nm ? 1.18 : 1) * (0.85 + dm * 0.15));
      const bossHp = kind === 'boss' ? 1 + wave * 0.12 : 1;
      const z = { k: kind, x, y, a: 0, hp: t.hp * hpm * bossHp, max: 0, sp: t.sp * spm * R(0.9, 1.1), r: t.r, dmg: t.dmg * (0.8 + dm * 0.2), cd: 0, t: Math.random() * 9, burn: 0, hit: 0, kx: 0, ky: 0, entering: true, stuck: 0, side: 0, sideT: 0, px: x, py: y, st: 'chase', stT: 3, dx: 0, dy: 0, shot: R(1.5, 3) };
      z.max = z.hp; zs.push(z);
    }
    function dropFor(z) {
      const mult = nm ? 0.6 : arena ? 1.3 : 1, r = Math.random() / mult; let k = null;
      if (z.k === 'boss') { pk.push({ k: 'weapon', x: z.x - 20, y: z.y, life: 25, t: 0 }, { k: 'hp', x: z.x + 20, y: z.y, life: 25, t: 0 }); return; }
      if (r < 0.045) k = 'hp'; else if (r < 0.105) k = 'ammo'; else if (r < 0.12) k = 'weapon';
      if (k) pk.push({ k, x: clamp(z.x, 20, W - 20), y: clamp(z.y, 20, H - 20), life: 14, t: 0 });
    }
    function killZ(z, how, bar) {
      if (z.dead) return; z.dead = true; const t = ZT[z.k];
      kills++; api.addScore(t.score * (nm ? 2 : 1)); cash += Math.round(t.cash * (nm ? 1.25 : 1));
      api.fx.text(z.x, z.y - 14, '+' + t.score * (nm ? 2 : 1), '#fc6', 12);
      api.fx.burst(z.x, z.y, '#b01', z.k === 'boss' ? 50 : 14, z.k === 'boss' ? 260 : 160, 0.7, 3.5); api.fx.burst(z.x, z.y, '#5a1', 5, 90, 0.5, 3);
      corpse(z.x, z.y, z); splat(z.x, z.y, z.r * 1.2);
      if (z.k === 'boss') { api.fx.shake(14); api.fx.flash('#f44', 0.35); api.unlock('boss'); api.sfx('bigexplode'); for (let i = 0; i < 6; i++) splat(z.x + R(-40, 40), z.y + R(-40, 40), 14); }
      else api.tone(110 + R(0, 40), 0.15, 'sawtooth', 0.05, 0.4);
      api.unlock('first'); if (kills >= 50) api.unlock('k50'); if (kills >= 200) api.unlock('k200');
      if (how === 'burn') { burnKills++; if (burnKills >= 20) api.unlock('flame'); }
      if (bar) bar.n++;
      dropFor(z);
    }
    function damageZ(z, d, kx, ky, how, bar) {
      if (z.dead) return; z.hp -= d; z.hit = 0.1;
      if (z.k !== 'brute' && z.k !== 'boss') { z.kx += kx * 40; z.ky += ky * 40; }
      if (z.hp <= 0) { killZ(z, how, bar); return; }
      if (Math.random() < 0.5) api.fx.burst(z.x, z.y, '#b01', 3, 90, 0.4, 2.5);
      if (Math.random() < 0.15) splat(z.x, z.y, 4);
    }
    function hurt(d, from) {
      if (p.inv > 0 || p.hp <= 0) return; p.hp -= d; p.inv = 0.25; p.hurtT = 0.4; tookDmg = true;
      api.fx.shake(6); api.fx.burst(p.x, p.y, '#c11', 10, 140, 0.5, 3); api.sfx('hit'); splat(p.x, p.y, 8);
      if (p.hp <= 0) { p.hp = 0; api.fx.burst(p.x, p.y, '#e22', 60, 300, 1.2, 4); api.fx.flash('#a00', 0.5); api.fx.shake(16); for (let i = 0; i < 5; i++) splat(p.x, p.y, 20); api.gameOver(false); }
    }
    function explodeBarrel(b) {
      if (b.dead) return; b.dead = true; boom.push({ x: b.x, y: b.y, t: 0.5 });
      api.fx.shake(12); api.fx.flash('#fa4', 0.4); api.sfx('bigexplode'); api.fx.burst(b.x, b.y, '#fa2', 40, 280, 0.8, 5); api.fx.burst(b.x, b.y, '#fff', 12, 200, 0.4, 3); api.fx.ring(b.x, b.y, '#fa4', 100, 0.5);
      gc.fillStyle = 'rgba(0,0,0,0.6)'; gc.beginPath(); gc.arc(b.x, b.y, 34, 0, TAU); gc.fill();
      const bar = { n: 0 };
      for (const z of zs) { const d = dist(z.x, z.y, b.x, b.y); if (!z.dead && d < 110) { damageZ(z, 170 * (1 - d / 150), (z.x - b.x) / (d || 1), (z.y - b.y) / (d || 1), 'boom', bar); z.burn = 2; } }
      if (bar.n >= 3) api.unlock('barrel');
      const dp = dist(p.x, p.y, b.x, b.y); if (dp < 100) { p.inv = 0; hurt(35 * (1 - dp / 140)); }
      for (const o of barrels) if (!o.dead && dist(o.x, o.y, b.x, b.y) < 110) o.hp = 0;
    }

    /* ----- player actions */
    function fire() {
      const w = WEAP[cur], st = stats();
      if (ammo[cur] === 0) { cur = 0; api.sfx('click'); return; }
      p.fireT = w.rate / st.rate; if (ammo[cur] > 0) ammo[cur]--;
      let mx = p.x + Math.cos(p.a) * (18 + w.len), my = p.y + Math.sin(p.a) * (18 + w.len); if (inRects(mx, my)) { mx = p.x; my = p.y; }
      for (let i = 0; i < w.pellets; i++) {
        const a = p.a + R(-w.spread, w.spread), sp = w.speed * R(0.92, 1.08);
        bul.push({ x: mx, y: my, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, dmg: w.dmg * st.dmg, life: w.life * R(0.9, 1.1), pierce: w.pierce, fire: w.id === 'flame', hits: [], a: 0 });
      }
      p.flash = w.id === 'flame' ? 0.05 : 0.07;
      if (w.id === 'flame') { if (sfxT <= 0) { api.tone(70 + R(0, 20), 0.1, 'sawtooth', 0.04, 1.4); sfxT = 0.07; } }
      else if (w.id === 'pistol') api.tone(520, 0.09, 'square', 0.08, 0.3);
      else if (w.id === 'smg') api.tone(420 + R(0, 60), 0.05, 'square', 0.05, 0.4);
      else if (w.id === 'shotgun') { api.sfx('thud'); api.tone(160, 0.2, 'sawtooth', 0.1, 0.35); api.fx.shake(3); p.x -= Math.cos(p.a) * 3; p.y -= Math.sin(p.a) * 3; }
      else { api.tone(260, 0.16, 'sawtooth', 0.1, 0.25); api.fx.shake(2.5); }
      if (w.id !== 'flame') api.fx.burst(mx, my, '#fd8', 3, 110, 0.12, 2.5);
    }
    function giveWeapon(i) { if (!owned[i]) { owned[i] = true; ammo[i] = WEAP[i].start; } else ammo[i] = Math.min(WEAP[i].max, ammo[i] + WEAP[i].pack); if (owned.every(Boolean)) api.unlock('arsenal'); }

    /* ----- shop */
    function shopItems() {
      const it = [{ name: 'START WAVE ' + (wave + 1), desc: 'Ready? The dead are waiting.', cost: 0, act: () => startWave(), go: true }];
      for (let i = 1; i < 5; i++) { const w = WEAP[i]; if (!owned[i]) it.push({ name: 'BUY ' + w.name, desc: w.start + ' rounds', cost: w.price, act: () => giveWeapon(i) }); else if (ammo[i] < w.max) it.push({ name: 'AMMO ' + w.name, desc: '+' + w.pack + ' rounds (' + ammo[i] + '/' + w.max + ')', cost: w.ammoCost, act: () => giveWeapon(i) }); }
      it.push({ name: 'FIRST AID', desc: 'Restore 60 health', cost: 60, act: () => { p.hp = Math.min(stats().max, p.hp + 60); }, skip: p.hp >= stats().max });
      const U = [['dmg', 'DAMAGE', '+12% weapon damage', 220], ['rate', 'FIRE RATE', '+10% fire rate', 200], ['hp', 'MAX HEALTH', '+25 max health, heal 25', 180], ['spd', 'SPEED', '+5% move speed', 160], ['light', 'FLASHLIGHT', '+15% light range', 120]];
      for (const [k, n, d, c] of U) if (up[k] < 5) it.push({ name: n + ' ' + (up[k] + 1) + '/5', desc: d, cost: c * (up[k] + 1), act: () => { up[k]++; if (k === 'hp') { p.max = stats().max; p.hp = Math.min(p.max, p.hp + 25); } } });
      return it.filter(x => !x.skip);
    }
    function shopBuy(i) {
      const it = shopItems(); const x = it[i]; if (!x) return;
      if (x.go) { x.act(); api.sfx('start'); return; }
      if (cash < x.cost) { shopMsg = 'NOT ENOUGH CASH'; shopMsgT = 1.2; api.sfx('hit'); return; }
      cash -= x.cost; x.act(); api.sfx('coin'); shopMsg = 'PURCHASED: ' + x.name; shopMsgT = 1.2;
    }

    /* ----- update */
    function updatePlayer(dt) {
      const st = stats(); p.max = st.max; p.inv -= dt; p.hurtT -= dt; p.fireT -= dt; p.flash -= dt;
      let ax = api.axisX(), ay = api.axisY(); const l = Math.hypot(ax, ay); p.moving = l > 0;
      if (l > 0) { ax /= l; ay /= l; p.face = Math.atan2(ay, ax); p.bob += dt * 10; }
      const sp = 180 * st.spd; p.x += ax * sp * dt; p.y += ay * sp * dt;
      p.x = clamp(p.x, 14, W - 14); p.y = clamp(p.y, 14, H - 14); pushOut(p, 11); p.x = clamp(p.x, 14, W - 14); p.y = clamp(p.y, 14, H - 14);
      const m = api.mouse; if (m.x !== lm.x || m.y !== lm.y) { if (m.inside) mouseAim = true; lm.x = m.x; lm.y = m.y; }
      const keyFire = api.fire();
      if (keyFire) p.a = p.face; else if (mouseAim) p.a = Math.atan2(m.y - p.y, m.x - p.x); else p.a = p.face;
      for (let i = 0; i < 5; i++) if (api.pressed('Digit' + (i + 1)) && owned[i]) cur = i;
      const dirn = (api.pressed('KeyE') || api.fire2Pressed() ? 1 : 0) - (api.pressed('KeyQ') ? 1 : 0);
      if (dirn) { for (let k = 1; k <= 5; k++) { const i = (cur + dirn * k + 50) % 5; if (owned[i] && (ammo[i] !== 0)) { cur = i; weaponNote = 1; api.sfx('blip'); break; } } }
      if ((m.down && m.inside || keyFire) && p.fireT <= 0) fire();
      // pickups
      for (let i = pk.length - 1; i >= 0; i--) {
        const q = pk[i]; q.t += dt; q.life -= dt; if (q.life <= 0) { pk.splice(i, 1); continue; }
        if (dist(q.x, q.y, p.x, p.y) < 22) {
          if (q.k === 'hp') { if (p.hp >= p.max) continue; p.hp = Math.min(p.max, p.hp + 35); api.fx.text(p.x, p.y - 20, '+HEALTH', '#f66', 13); api.sfx('powerup'); }
          else if (q.k === 'ammo') { let n = 0; for (let w = 1; w < 5; w++) if (owned[w]) { ammo[w] = Math.min(WEAP[w].max, ammo[w] + Math.ceil(WEAP[w].pack * 0.5)); n++; } if (!n) { continue; } api.fx.text(p.x, p.y - 20, '+AMMO', '#fd6', 13); api.sfx('pickup'); }
          else { const opts = [1, 2, 3, 4].filter(w => !owned[w]); const w = opts.length ? opts[(Math.random() * opts.length) | 0] : 1 + ((Math.random() * 4) | 0); giveWeapon(w); api.fx.text(p.x, p.y - 20, WEAP[w].name + '!', '#9cf', 15); api.sfx('bonus'); }
          api.fx.burst(q.x, q.y, '#fff', 8, 100, 0.4, 3); pk.splice(i, 1);
        }
      }
      if (p.hp < 30 && p.hp > 0 && Math.sin(time * 6) > 0.95) api.tone(70, 0.12, 'sine', 0.12, 0.8);
    }

    function updateZ(dt) {
      const sp0 = 1;
      for (let i = zs.length - 1; i >= 0; i--) {
        const z = zs[i]; if (z.dead) { zs.splice(i, 1); continue; }
        z.t += dt; z.hit -= dt; z.cd -= dt;
        if (z.burn > 0) { z.burn -= dt; z.hp -= 9 * dt * (0.8 + stats().dmg * 0.2); if (Math.random() < dt * 14) api.fx.burst(z.x, z.y, '#f80', 1, 50, 0.3, 3); if (z.hp <= 0) { killZ(z, 'burn'); continue; } }
        let dx = p.x - z.x, dy = p.y - z.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d; z.a = Math.atan2(dy, dx);
        let vx = 0, vy = 0, spd = z.sp;
        if (z.k === 'spitter') {
          if (d < 190) { vx = -ux * spd; vy = -uy * spd; } else if (d > 270) { vx = ux * spd; vy = uy * spd; } else { vx = -uy * spd * 0.6; vy = ux * spd * 0.6; }
          z.shot -= dt; if (z.shot <= 0 && d < 420 && !z.entering) { z.shot = R(1.8, 2.8); zb.push({ x: z.x, y: z.y, vx: ux * 190, vy: uy * 190, life: 3, r: 6 }); api.tone(300, 0.15, 'sine', 0.06, 1.8); }
        } else if (z.k === 'boss') {
          z.stT -= dt;
          if (z.st === 'chase') { vx = ux * spd; vy = uy * spd; if (z.stT <= 0) { z.st = 'tele'; z.stT = 0.8; z.dx = ux; z.dy = uy; api.sfx('alarm'); } }
          else if (z.st === 'tele') { z.dx = ux; z.dy = uy; if (z.stT <= 0) { z.st = 'dash'; z.stT = 0.7; api.sfx('whoosh'); } }
          else if (z.st === 'dash') { vx = z.dx * 400; vy = z.dy * 400; if (z.stT <= 0) { z.st = 'slam'; z.stT = 0.6; } }
          else if (z.st === 'slam') { if (z.stT <= 0) { for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; zb.push({ x: z.x, y: z.y, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, life: 3, r: 7 }); } api.fx.shake(8); api.fx.ring(z.x, z.y, '#7f4', 120, 0.5); api.sfx('thud'); for (let k = 0; k < 2; k++) { spawnZ('walker'); const q = zs[zs.length - 1]; q.x = z.x + R(-30, 30); q.y = z.y + R(-30, 30); q.entering = false; } z.st = 'chase'; z.stT = 3.5; } }
        } else {
          const wob = z.k === 'walker' ? Math.sin(z.t * 2 + z.px) * 0.5 : Math.sin(z.t * 4) * 0.25;
          const c = Math.cos(wob), s = Math.sin(wob); let tx = ux * c - uy * s, ty = ux * s + uy * c;
          if (z.sideT > 0) { z.sideT -= dt; const sx = -ty * z.side, sy = tx * z.side; tx = sx; ty = sy; }
          vx = tx * spd; vy = ty * spd;
        }
        z.kx *= Math.max(0, 1 - 8 * dt); z.ky *= Math.max(0, 1 - 8 * dt);
        const ox = z.x, oy = z.y;
        z.x += (vx + z.kx) * dt; z.y += (vy + z.ky) * dt;
        if (z.entering) { if (z.x > 20 && z.x < W - 20 && z.y > 20 && z.y < H - 20) z.entering = false; }
        else { z.x = clamp(z.x, z.r, W - z.r); z.y = clamp(z.y, z.r, H - z.r); pushOut(z, z.r); }
        if (!z.entering && z.k !== 'boss') { z.stuck += (Math.hypot(z.x - ox, z.y - oy) < spd * dt * 0.3) ? dt : -dt * 2; if (z.stuck < 0) z.stuck = 0; if (z.stuck > 0.5) { z.stuck = 0; z.side = Math.random() < 0.5 ? 1 : -1; z.sideT = 0.9; } }
        // melee
        const reach = z.r + 12;
        if (d < reach + 3 && z.cd <= 0 && p.hp > 0 && !inRects((z.x + p.x) / 2, (z.y + p.y) / 2) && !(z.k === 'boss' && z.st === 'tele')) { z.cd = z.k === 'brute' ? 1.1 : z.k === 'boss' ? 0.9 : 0.8; hurt(z.dmg); p.x += ux * 5; p.y += uy * 5; }
      }
      // separation
      for (let i = 0; i < zs.length; i++) for (let j = i + 1; j < zs.length; j++) {
        const a = zs[i], b = zs[j]; if (a.entering || b.entering) continue; const dx = b.x - a.x, dy = b.y - a.y, m = a.r + b.r - 2, d2 = dx * dx + dy * dy;
        if (d2 < m * m && d2 > 0.01) { const d = Math.sqrt(d2), o = (m - d) * 0.5; const nx = dx / d, ny = dy / d; const wa = a.k === 'boss' ? 0 : 1, wb = b.k === 'boss' ? 0 : 1; a.x -= nx * o * wa; a.y -= ny * o * wa; b.x += nx * o * wb; b.y += ny * o * wb; }
      }
      // spit
      for (let i = zb.length - 1; i >= 0; i--) {
        const b = zb[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
        if (b.life <= 0 || b.x < -10 || b.x > W + 10 || b.y < -10 || b.y > H + 10 || inRects(b.x, b.y)) { if (b.life > 0 && inRects(b.x, b.y)) api.fx.burst(b.x, b.y, '#7f4', 3, 60, 0.3, 2); zb.splice(i, 1); continue; }
        if (dist(b.x, b.y, p.x, p.y) < b.r + 10) { hurt(12); api.fx.burst(b.x, b.y, '#7f4', 8, 100, 0.4, 3); zb.splice(i, 1); }
      }
    }

    function updateBullets(dt) {
      for (let i = bul.length - 1; i >= 0; i--) {
        const b = bul[i]; b.life -= dt; b.a += dt; let dead = b.life <= 0;
        for (let s = 0; s < 2 && !dead; s++) {
          b.x += b.vx * dt / 2; b.y += b.vy * dt / 2;
          if (b.x < 0 || b.x > W || b.y < 0 || b.y > H) { dead = true; break; }
          if (inRects(b.x, b.y)) { dead = true; api.fx.burst(b.x, b.y, '#ccc', 3, 80, 0.2, 2); break; }
          for (const o of barrels) if (!o.dead && dist(b.x, b.y, o.x, o.y) < o.r) { o.hp -= b.dmg * (b.fire ? 3 : 1); api.fx.burst(b.x, b.y, '#fb4', 2, 80, 0.2, 2); if (!b.fire || o.hp <= 0) dead = true; if (o.hp <= 0) explodeBarrel(o); }
          if (dead) break;
          for (const z of zs) {
            if (z.dead || b.hits.indexOf(z) >= 0) continue; const rr = z.r + (b.fire ? 6 + b.a * 14 : 2);
            if (Math.abs(z.x - b.x) < rr && Math.abs(z.y - b.y) < rr && dist(z.x, z.y, b.x, b.y) < rr) {
              b.hits.push(z); const l = Math.hypot(b.vx, b.vy) || 1;
              damageZ(z, b.dmg, b.vx / l, b.vy / l, b.fire ? 'burn' : 'bullet'); if (b.fire) z.burn = 2.5;
              b.pierce--; if (b.pierce <= 0) { dead = true; break; }
            }
          }
        }
        if (dead) bul.splice(i, 1);
        else if (b.fire && Math.random() < 0.5) api.fx.burst(b.x, b.y, Math.random() < 0.5 ? '#f60' : '#fc3', 1, 40, 0.25, 4 + b.a * 8);
      }
      for (let i = barrels.length - 1; i >= 0; i--) if (barrels[i].dead) barrels.splice(i, 1);
    }

    function update(dt) {
      time += dt; sfxT -= dt; bannerT -= dt; weaponNote -= dt; shopMsgT -= dt; groanT -= dt;
      for (let i = boom.length - 1; i >= 0; i--) { boom[i].t -= dt; if (boom[i].t <= 0) boom.splice(i, 1); }
      if (phase === 'intro') { startWave(); }
      if (phase === 'shop') {
        const n = shopItems().length;
        if (api.upPressed()) { shopSel = (shopSel + n - 1) % n; api.sfx('blip'); } if (api.downPressed()) { shopSel = (shopSel + 1) % n; api.sfx('blip'); }
        const m = api.mouse; if (m.pressed) { for (let i = 0; i < n; i++) if (m.x > 120 && m.x < 680 && m.y > 128 + i * 28 && m.y < 154 + i * 28) { shopSel = i; shopBuy(i); break; } }
        if (api.pressed('Enter') || api.firePressed()) shopBuy(Math.min(shopSel, n - 1));
        shopSel = Math.min(shopSel, shopItems().length - 1);
        if (phase !== 'shop') { /* started */ }
        for (const q of pk) q.t += dt;
        return;
      }
      updatePlayer(dt);
      // spawning
      if (queue.length) {
        spawnT -= dt; const maxAlive = Math.min(34, 10 + wave * 2 + (arena ? 6 : 0));
        if (spawnT <= 0 && zs.length < maxAlive) { spawnZ(queue.shift()); spawnT = Math.max(0.28, (0.95 - wave * 0.03) / (arena ? 1.4 : 1)); }
      }
      updateZ(dt); updateBullets(dt);
      if (groanT <= 0 && zs.length) { groanT = R(2, 5); api.tone(70 + R(0, 30), 0.6, 'sawtooth', 0.04, 0.6); }
      if (queue.length === 0 && zs.length === 0 && phase === 'wave' && p.hp > 0) {
        phase = 'shop'; shopSel = 0; const bonus = 100 * wave; api.addScore(bonus); cash += 30 * wave; api.sfx('win');
        banner = 'WAVE ' + wave + ' CLEARED'; sub = '+' + bonus + ' BONUS  +$' + 30 * wave; bannerT = 3;
        if (wave >= 5) api.unlock('wave5'); if (wave >= 10) api.unlock('wave10'); if (wave >= 3 && !tookDmg) api.unlock('clean');
        if (wave > savedBest) api.save.set('bestWave', wave);
        api.save.set('totalKills', totalKills0 + kills);
        for (let i = 1; i < SKINS.length; i++) if (wave === SKINS[i].req && savedBest < wave) { sub = 'UNLOCKED OUTFIT: ' + SKINS[i].n; api.sfx('powerup'); }
        bul.length = 0; zb.length = 0; p.hp = Math.min(p.max, p.hp + 15);
      }
      api.hud.extra = '$' + cash + '  KILLS ' + kills; api.hud.level = wave;
    }

    /* ----- drawing */
    function drawPlayer(g) {
      const sk = SKINS[skinIdx];
      g.save(); g.translate(p.x, p.y); g.rotate(p.a);
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(2, 3, 14, 10, 0, 0, TAU); g.fill();
      const w = WEAP[cur];
      g.fillStyle = '#222'; g.fillRect(8, -3, w.len + 8, 5); g.fillStyle = '#555'; g.fillRect(8, -2, w.len + 8, 2); if (cur === 4) { g.fillStyle = '#c40'; g.fillRect(8, 0, 8, 6); } if (cur === 2) { g.fillStyle = '#6a4a2a'; g.fillRect(4, -3, 8, 6); }
      g.fillStyle = (p.inv > 0 && Math.floor(time * 20) % 2) ? '#fff' : sk.c; g.beginPath(); g.ellipse(0, 0, 9, 14, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(-2, 0, 5, 11, 0, 0, TAU); g.fill();
      g.strokeStyle = sk.c; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(2, -10); g.lineTo(14, -4); g.moveTo(2, 10); g.lineTo(14, 2); g.stroke();
      g.fillStyle = '#e8b890'; g.beginPath(); g.arc(14, -4, 2.5, 0, TAU); g.arc(14, 2, 2.5, 0, TAU); g.fill();
      g.fillStyle = '#e8b890'; g.beginPath(); g.arc(0, 0, 7, 0, TAU); g.fill(); g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(-1.5, 0, 6, 1.2, TAU - 1.2); g.fill();
      g.restore();
    }
    function drawZombie(g, z) {
      const t = ZT[z.k]; g.save(); g.translate(z.x, z.y); g.rotate(z.a);
      const sc = z.r / 11; g.scale(sc, sc);
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(2, 3, 13, 10, 0, 0, TAU); g.fill();
      const sw = Math.sin(z.t * (z.k === 'runner' ? 12 : 5)) * 3, hit = z.hit > 0;
      g.strokeStyle = hit ? '#fff' : t.skin; g.lineWidth = z.k === 'brute' ? 6 : 4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(3, -8); g.lineTo(15 + sw, -6); g.moveTo(3, 8); g.lineTo(15 - sw, 6); g.stroke();
      g.fillStyle = hit ? '#fff' : t.col; g.beginPath(); g.ellipse(0, 0, 8.5, 13, 0, 0, TAU); g.fill();
      if (z.k === 'boss') { g.fillStyle = '#400'; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(-6, i * 7 - 3); g.lineTo(-14, i * 7); g.lineTo(-6, i * 7 + 3); g.fill(); } }
      g.fillStyle = hit ? '#fff' : t.skin; g.beginPath(); g.arc(1, 0, 6.5, 0, TAU); g.fill();
      if (z.k === 'spitter') { g.fillStyle = '#9f4'; g.beginPath(); g.arc(7, 0, 3 + Math.sin(z.t * 6), 0, TAU); g.fill(); }
      if (z.burn > 0) { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,120,20,0.45)'; g.beginPath(); g.arc(0, 0, 16 + Math.sin(z.t * 30) * 2, 0, TAU); g.fill(); }
      g.restore();
      if (z.k === 'boss' && z.st === 'tele') { g.save(); g.strokeStyle = 'rgba(255,60,60,' + (0.4 + 0.4 * Math.sin(time * 30)) + ')'; g.lineWidth = 12; g.beginPath(); g.moveTo(z.x, z.y); g.lineTo(z.x + z.dx * 300, z.y + z.dy * 300); g.stroke(); g.restore(); }
      if ((z.k === 'brute' || z.k === 'boss') && z.hp < z.max) { const w = z.r * 2; g.fillStyle = '#300'; g.fillRect(z.x - w / 2, z.y - z.r - 9, w, 4); g.fillStyle = '#e33'; g.fillRect(z.x - w / 2, z.y - z.r - 9, w * clamp(z.hp / z.max, 0, 1), 4); }
    }
    function drawDark(g) {
      if (darkA <= 0) return;
      const st = stats(), L = (nm ? 300 : 390) * st.light, half = nm ? 0.3 : 0.4, amb = (nm ? 52 : 78) * st.light;
      dk.globalCompositeOperation = 'source-over'; dk.clearRect(0, 0, W, H); dk.fillStyle = 'rgba(2,4,10,' + darkA + ')'; dk.fillRect(0, 0, W, H);
      dk.globalCompositeOperation = 'destination-out';
      const px = p.x, py = p.y, fl = 0.95 + Math.sin(time * 23) * 0.03;
      let gr = dk.createRadialGradient(px, py, 4, px, py, amb); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); dk.fillStyle = gr; dk.fillRect(px - amb, py - amb, amb * 2, amb * 2);
      for (let pass = 0; pass < 2; pass++) {
        dk.save(); const hh = pass ? half : half * 1.35; dk.beginPath(); dk.moveTo(px, py); dk.arc(px, py, L, p.a - hh, p.a + hh); dk.closePath(); dk.clip();
        gr = dk.createRadialGradient(px, py, 10, px, py, L); gr.addColorStop(0, 'rgba(0,0,0,' + (pass ? 0.85 * fl : 0.4) + ')'); gr.addColorStop(0.6, 'rgba(0,0,0,' + (pass ? 0.55 : 0.25) + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        dk.fillStyle = gr; dk.fillRect(px - L, py - L, L * 2, L * 2); dk.restore();
      }
      if (p.flash > 0) { gr = dk.createRadialGradient(px, py, 5, px, py, 170); gr.addColorStop(0, 'rgba(0,0,0,0.9)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); dk.fillStyle = gr; dk.fillRect(px - 170, py - 170, 340, 340); }
      for (const l of lamps) { gr = dk.createRadialGradient(l.x, l.y, 5, l.x, l.y, l.r); gr.addColorStop(0, 'rgba(0,0,0,0.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); dk.fillStyle = gr; dk.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2); }
      for (const b of bul) if (b.fire) { dk.fillStyle = 'rgba(0,0,0,0.25)'; dk.beginPath(); dk.arc(b.x, b.y, 40, 0, TAU); dk.fill(); }
      for (const z of zs) if (z.burn > 0) { dk.fillStyle = 'rgba(0,0,0,0.2)'; dk.beginPath(); dk.arc(z.x, z.y, 45, 0, TAU); dk.fill(); }
      for (const e of boom) { const r = 220 * (e.t / 0.5); gr = dk.createRadialGradient(e.x, e.y, 5, e.x, e.y, r + 20); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); dk.fillStyle = gr; dk.fillRect(e.x - r - 20, e.y - r - 20, r * 2 + 40, r * 2 + 40); }
      for (const q of pk) { dk.fillStyle = 'rgba(0,0,0,0.5)'; dk.beginPath(); dk.arc(q.x, q.y, 24, 0, TAU); dk.fill(); }
      g.drawImage(dk0, 0, 0);
      // warm light tint
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const l of lamps) { g.globalAlpha = 0.1; g.drawImage(glowSprite(), l.x - l.r, l.y - l.r, l.r * 2, l.r * 2); }
      g.globalAlpha = 0.07; g.fillStyle = '#ffe9a0'; g.beginPath(); g.moveTo(px, py); g.arc(px, py, L * 0.9, p.a - half, p.a + half); g.fill();
      g.restore();
    }
    let _glow = null; function glowSprite() { if (_glow) return _glow; _glow = document.createElement('canvas'); _glow.width = _glow.height = 64; const c = _glow.getContext('2d'); const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#ffd890'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); return _glow; }

    function drawHud(g) {
      // health
      g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(14, H - 34, 214, 22); g.fillStyle = '#300'; g.fillRect(18, H - 30, 206, 14);
      const hpf = clamp(p.hp / p.max, 0, 1); g.fillStyle = hpf > 0.5 ? '#3c4' : hpf > 0.25 ? '#ec3' : '#e33'; g.fillRect(18, H - 30, 206 * hpf, 14);
      api.text('HP ' + Math.ceil(p.hp) + '/' + p.max, 121, H - 23, 11, '#fff', 'center');
      // weapons
      for (let i = 0; i < 5; i++) {
        const x = 250 + i * 66, y = H - 40, sel = i === cur;
        g.fillStyle = sel ? 'rgba(255,255,255,0.28)' : 'rgba(0,0,0,0.55)'; g.fillRect(x, y, 62, 30); g.strokeStyle = sel ? '#fff' : owned[i] ? '#789' : '#333'; g.lineWidth = sel ? 2 : 1; g.strokeRect(x + 0.5, y + 0.5, 61, 29);
        api.text((i + 1) + ' ' + WEAP[i].name.slice(0, 6), x + 31, y + 10, 10, owned[i] ? WEAP[i].col : '#555', 'center');
        api.text(owned[i] ? (ammo[i] < 0 ? 'INF' : String(ammo[i])) : '--', x + 31, y + 23, 11, owned[i] ? (ammo[i] === 0 ? '#f55' : '#fff') : '#444', 'center');
      }
      api.text('ZOMBIES ' + (zs.length + queue.length), W - 14, H - 24, 14, '#f88', 'right');
      api.text('$' + cash, W - 14, H - 44, 15, '#fd5', 'right');
    }
    function drawShop(g) {
      g.fillStyle = 'rgba(4,2,6,0.9)'; g.fillRect(0, 0, W, H);
      api.text('SUPPLY SHOP', 400, 50, 34, '#e33', 'center', true);
      api.text('CASH $' + cash + '     HEALTH ' + Math.ceil(p.hp) + '/' + p.max, 400, 90, 16, '#fd5', 'center');
      const it = shopItems();
      it.forEach((x, i) => {
        const y = 128 + i * 28, sel = i === shopSel, aff = cash >= x.cost;
        g.fillStyle = sel ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.04)'; g.fillRect(120, y, 560, 26); if (sel) { g.strokeStyle = '#e33'; g.lineWidth = 2; g.strokeRect(120, y, 560, 26); }
        api.text(x.name, 134, y + 13, 14, x.go ? '#8f8' : sel ? '#fff' : '#bbb', 'left'); api.text(x.desc, 330, y + 13, 12, '#99a', 'left');
        if (!x.go) api.text('$' + x.cost, 668, y + 13, 14, aff ? '#fd5' : '#a55', 'right');
      });
      if (shopMsgT > 0) api.text(shopMsg, 400, 500, 15, '#fff', 'center');
      api.text('UP/DOWN: SELECT   ENTER / CLICK: BUY   (first row starts the next wave)', 400, 535, 12, '#789', 'center');
      if (sub) api.text(wave > 0 ? banner + ' - ' + sub : '', 400, 112, 12, '#fc8', 'center');
    }
    function draw(g) {
      g.drawImage(gc0, 0, 0); g.drawImage(oc0, 0, 0);
      for (const q of pk) {
        const bob = Math.sin(q.t * 5) * 2; if (q.life < 3 && Math.floor(q.t * 8) % 2) continue;
        g.save(); g.translate(q.x, q.y + bob); g.globalCompositeOperation = 'lighter'; g.fillStyle = q.k === 'hp' ? 'rgba(255,60,60,0.4)' : q.k === 'ammo' ? 'rgba(255,220,60,0.4)' : 'rgba(80,160,255,0.45)'; g.beginPath(); g.arc(0, 0, 16, 0, TAU); g.fill(); g.restore();
        g.save(); g.translate(q.x, q.y + bob);
        if (q.k === 'hp') { g.fillStyle = '#fff'; g.fillRect(-8, -8, 16, 16); g.fillStyle = '#d22'; g.fillRect(-2, -6, 4, 12); g.fillRect(-6, -2, 12, 4); }
        else if (q.k === 'ammo') { g.fillStyle = '#4a4a2a'; g.fillRect(-9, -7, 18, 14); g.fillStyle = '#fc4'; for (let i = 0; i < 3; i++) g.fillRect(-6 + i * 5, -5, 3, 10); }
        else { g.fillStyle = '#245'; g.fillRect(-10, -8, 20, 16); g.strokeStyle = '#6af'; g.lineWidth = 2; g.strokeRect(-10, -8, 20, 16); g.fillStyle = '#9cf'; g.fillRect(-6, -2, 12, 4); g.fillRect(-6, -2, 4, 8); }
        g.restore();
      }
      for (const b of barrels) {
        g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(b.x + 3, b.y + 4, b.r, b.r * 0.9, 0, 0, TAU); g.fill();
        g.fillStyle = '#a22'; g.beginPath(); g.arc(b.x, b.y, b.r, 0, TAU); g.fill(); g.fillStyle = '#d44'; g.beginPath(); g.arc(b.x, b.y, b.r - 3, 0, TAU); g.fill(); g.strokeStyle = '#611'; g.lineWidth = 2; g.beginPath(); g.arc(b.x, b.y, b.r - 6, 0, TAU); g.stroke();
        g.fillStyle = '#fd3'; g.beginPath(); g.moveTo(b.x - 3, b.y - 4); g.lineTo(b.x + 3, b.y - 4); g.lineTo(b.x, b.y + 4); g.fill();
      }
      for (const z of zs) drawZombie(g, z);
      if (p.hp > 0) drawPlayer(g);
      // bullets
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const b of bul) {
        if (b.fire) { const r = 6 + b.a * 16; g.fillStyle = 'rgba(255,' + (140 - b.a * 200 | 0) + ',20,' + (0.6 - b.a) + ')'; g.beginPath(); g.arc(b.x, b.y, Math.max(1, r), 0, TAU); g.fill(); }
        else { const l = Math.hypot(b.vx, b.vy) || 1, tl = 0.035; g.strokeStyle = 'rgba(255,230,140,0.9)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - b.vx * tl, b.y - b.vy * tl); g.stroke(); }
      }
      for (const b of zb) { g.fillStyle = 'rgba(120,255,60,0.35)'; g.beginPath(); g.arc(b.x, b.y, b.r + 5, 0, TAU); g.fill(); g.fillStyle = '#9f4'; g.beginPath(); g.arc(b.x, b.y, b.r, 0, TAU); g.fill(); }
      if (p.flash > 0 && p.hp > 0) { const mx = p.x + Math.cos(p.a) * (24 + WEAP[cur].len), my = p.y + Math.sin(p.a) * (24 + WEAP[cur].len); g.fillStyle = 'rgba(255,230,150,0.8)'; g.beginPath(); g.arc(mx, my, 9, 0, TAU); g.fill(); }
      g.restore();
      drawDark(g);
      // glowing eyes
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const z of zs) { const ex = Math.cos(z.a) * 5 * (z.r / 11), ey = Math.sin(z.a) * 5 * (z.r / 11), px = -Math.sin(z.a) * 3 * (z.r / 11), py = Math.cos(z.a) * 3 * (z.r / 11); g.fillStyle = z.k === 'spitter' ? '#7f4' : '#f22'; g.fillRect(z.x + ex + px - 1, z.y + ey + py - 1, 2.5, 2.5); g.fillRect(z.x + ex - px - 1, z.y + ey - py - 1, 2.5, 2.5); if (darkA > 0) { g.globalAlpha = 0.3; g.fillRect(z.x + ex + px - 3, z.y + ey + py - 3, 6, 6); g.fillRect(z.x + ex - px - 3, z.y + ey - py - 3, 6, 6); g.globalAlpha = 1; } }
      g.restore();
      // crosshair
      if (mouseAim && api.mouse.inside && phase === 'wave' && p.hp > 0) { const m = api.mouse; g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 1.5; g.beginPath(); g.arc(m.x, m.y, 8, 0, TAU); g.moveTo(m.x - 13, m.y); g.lineTo(m.x - 4, m.y); g.moveTo(m.x + 13, m.y); g.lineTo(m.x + 4, m.y); g.moveTo(m.x, m.y - 13); g.lineTo(m.x, m.y - 4); g.moveTo(m.x, m.y + 13); g.lineTo(m.x, m.y + 4); g.stroke(); }
      // hurt vignette
      const low = p.hp < 30 ? (0.2 + 0.1 * Math.sin(time * 6)) : 0, ha = Math.max(p.hurtT, 0) * 0.8 + low;
      if (ha > 0.02) { const vg = g.createRadialGradient(400, 285, 200, 400, 285, 520); vg.addColorStop(0, 'rgba(160,0,0,0)'); vg.addColorStop(1, 'rgba(160,0,0,' + clamp(ha, 0, 0.8) + ')'); g.fillStyle = vg; g.fillRect(0, 0, W, H); }
      if (phase === 'shop') drawShop(g); else drawHud(g);
      if (phase === 'shop') { /* shop drawn */ }
      else if (bannerT > 0) { g.save(); g.globalAlpha = Math.min(1, bannerT * 2); api.text(banner, 400, 200, 44, '#fff', 'center', '#e33'); if (sub) api.text(sub, 400, 238, 16, '#fc8', 'center'); g.restore(); }
      if (weaponNote > 0) api.text(WEAP[cur].name, p.x, p.y - 28, 12, '#fff', 'center');
    }
    return { update, draw };
  },
});
})();
