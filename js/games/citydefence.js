(function () {
const TAU = Math.PI * 2, W = 800, H = 570, GY = 490, WORLD = 2400;
const VEH = [
  { name: 'RANGER', col: '#fc4', spd: 230, rate: 0.17, shield: 100, dmg: 1 },
  { name: 'HAWK', col: '#4cf', spd: 300, rate: 0.11, shield: 80, dmg: 1 },
  { name: 'TITAN', col: '#f66', spd: 180, rate: 0.2, shield: 170, dmg: 2 }
];
const BT = {
  house: { w: 38, h: 30, hp: 2, val: 50 }, apt: { w: 46, h: 72, hp: 3, val: 100 },
  hospital: { w: 72, h: 60, hp: 5, val: 300 }, plant: { w: 86, h: 52, hp: 6, val: 400 }, gen: { w: 30, h: 48, hp: 3, val: 150 }
};
const BCOL = { house: [200, 150, 110], apt: [120, 135, 160], hospital: [235, 238, 250], plant: [130, 135, 150], gen: [90, 130, 190] };
const SEQ = ['house', 'apt', 'house', 'gen', 'hospital', 'apt', 'house', 'apt', 'gen', 'house', 'plant', 'apt', 'house', 'apt', 'gen', 'house', 'apt', 'house', 'apt', 'gen', 'house', 'apt', 'house', 'apt'];
const CRATE = { F: ['#f84', 'RAPID'], M: ['#fd4', 'MULTI'], B: ['#4cf', 'BATTERY'], R: ['#6f8', 'REPAIR'] };
const lerp = (a, b, t) => a + (b - a) * t;
function mix(c1, c2, t) { return 'rgb(' + (lerp(c1[0], c2[0], t) | 0) + ',' + (lerp(c1[1], c2[1], t) | 0) + ',' + (lerp(c1[2], c2[2], t) | 0) + ')'; }
const DAY_T = [70, 150, 255], DAY_H = [200, 225, 255], NIT_T = [4, 6, 24], NIT_H = [20, 24, 60];
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

Arcade.register({
  id: 'citydefence', name: 'CITY DEFENCE', category: 'missile', color: '#fc4',
  tagline: 'Drive the shield tank and guard the skyline',
  modes: [
    { id: 'campaign', name: 'DEFEND', desc: '10 waves of meteors, missiles, bombers and UFOs, then a mothership.' },
    { id: 'endless', name: 'ENDLESS', desc: 'The attacks never stop. Keep the city standing.' },
    { id: 'night', name: 'NIGHT RAID', desc: 'Permanent night. Harder waves, 1.5x score.' }
  ],
  instructions: [
    'A long skyline stretches far beyond the screen. You drive a mobile turret and shield vehicle along it. Watch the minimap at the top: red dots are attackers, and sirens warn you before each wave and tell you which side it comes from.',
    'Aim with the mouse and fire with click or SPACE (keyboard: up/down to aim). Hold SHIFT or X to raise your shield dome. It drains the battery, absorbing hits for yourself and for any building beneath it. You cannot fire while shielding.',
    'Buildings have different value: houses, apartments, the HOSPITAL (doubles repair crews) and the POWER PLANT (powers the shield generators). Generators protect nearby buildings with a dome while the plant lives. Repair crews rebuild everything between waves.',
    'Attackers: meteors (they split), missiles, bombers that carpet-bomb and UFOs that hover and strafe. Wrecks drop crates: F rapid, M multi-shot, B battery, R repair. If city integrity falls below 20 percent, it is lost. Press 1-3 to pick a vehicle once unlocked: HAWK (score 6000), TITAN (wave 6).'
  ],
  controls: [['A D / LEFT RIGHT', 'Drive'], ['MOUSE / UP DOWN', 'Aim'], ['CLICK / SPACE', 'Fire'], ['SHIFT / X', 'Shield dome'], ['1 2 3', 'Vehicle']],
  achievements: [
    { id: 'first', name: 'Rock On', desc: 'Destroy a meteor' },
    { id: 'wave5', name: 'Hold The Line', desc: 'Survive 5 waves' },
    { id: 'ufo', name: 'Close Encounter', desc: 'Shoot down a UFO' },
    { id: 'bomber', name: 'Air Superiority', desc: 'Shoot down a bomber' },
    { id: 'shield20', name: 'Umbrella', desc: 'Absorb 20 hits with your shield' },
    { id: 'perfect', name: 'Not a Scratch', desc: 'Clear wave 2 or later with no building damaged' },
    { id: 'crates', name: 'Scavenger', desc: 'Collect 5 crates' },
    { id: 'big', name: 'Meteor Master', desc: 'Destroy 10 large meteors' },
    { id: 'night', name: 'Night Watch', desc: 'Clear a wave at night' },
    { id: 'score6k', name: 'Hero of the City', desc: 'Score 6000 points' },
    { id: 'boss', name: 'Mothership Down', desc: 'Defeat the mothership' }
  ],
  music: {
    bpm: 118, root: 52, wave: 'square', bassWave: 'sawtooth', stepsPerBeat: 2, vol: 0.75,
    lead: [0, null, 4, null, 7, null, 4, null, 9, null, 7, null, 4, null, 2, null, 0, null, 4, null, 7, null, 12, null, 9, null, 7, 4, 2, null, 4, null],
    bass: [0, null, 0, null, 7, null, 7, null, 5, null, 5, null, 7, null, 2, null],
    perc: 'k.h.s.h.k.hks.h.'
  },
  art(g, t) {
    const gr = g.createLinearGradient(0, 0, 0, 330); gr.addColorStop(0, '#1b1450'); gr.addColorStop(0.55, '#e0507a'); gr.addColorStop(1, '#ffb060');
    g.fillStyle = gr; g.fillRect(0, 0, 800, 600);
    g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(560, 255, 46, 0, TAU); g.fill();
    g.fillStyle = '#2a1650'; for (let i = 0; i < 12; i++) { const x = i * 70 - 10, h = 40 + (i * 53 % 70); g.fillRect(x, 300 - h, 60, h + 300); }
    g.fillStyle = '#120a28'; for (let i = 0; i < 14; i++) { const x = i * 62 - 20, h = 50 + (i * 37 % 110); g.fillRect(x, 330 - h, 52, h + 300); g.fillStyle = '#ffd060'; for (let k = 0; k < 4; k++) if ((i + k) % 3) g.fillRect(x + 8 + (k % 2) * 20, 330 - h + 10 + (k >> 1) * 16, 6, 8); g.fillStyle = '#120a28'; }
    g.fillStyle = 'rgba(120,220,255,0.25)'; g.strokeStyle = 'rgba(160,240,255,0.9)'; g.lineWidth = 3; g.beginPath(); g.arc(400, 330, 130, Math.PI, TAU); g.fill(); g.stroke();
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) { const p = (t * 0.3 + i * 0.2) % 1, x = 60 + i * 170 - p * 120, y = 30 + p * 300; const f = g.createLinearGradient(x + 60, y - 70, x, y); f.addColorStop(0, 'rgba(255,150,60,0)'); f.addColorStop(1, 'rgba(255,230,150,1)'); g.strokeStyle = f; g.lineWidth = 8; g.beginPath(); g.moveTo(x + 80, y - 100); g.lineTo(x, y); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); }
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#fc4'; g.fillRect(350, 296, 100, 20); g.fillStyle = '#c80'; g.fillRect(350, 308, 100, 8); g.fillStyle = '#000'; g.beginPath(); g.arc(370, 322, 11, 0, TAU); g.arc(430, 322, 11, 0, TAU); g.fill();
    const aa = -1.2 + Math.sin(t * 1.2) * .5; g.strokeStyle = '#fc4'; g.lineWidth = 9; g.beginPath(); g.moveTo(400, 296); g.lineTo(400 + Math.cos(aa) * 60, 296 + Math.sin(aa) * 60); g.stroke();
  },
  create(api, modeId) {
    const mode = modeId || 'campaign', dm = api.diffMul, rnd = Math.random, night = mode === 'night';
    const owned = () => api.save.get('veh', [0]); let vi = api.save.get('vsel', 0); if (owned().indexOf(vi) < 0) vi = 0;
    const blds = []; SEQ.forEach((tp, i) => { const d = BT[tp]; blds.push({ tp, x: 130 + i * 92 + (rnd() - .5) * 10, w: d.w, h: d.h, hp: d.hp, max: d.hp, val: d.val, seed: rnd() * 100 | 0, flash: 0, dome: tp === 'gen' ? { hp: 6, max: 6, t: 0 } : null }); });
    const totalVal = blds.reduce((a, b) => a + b.val, 0), plant = blds.find(b => b.tp === 'plant'), hospital = blds.find(b => b.tp === 'hospital');
    const veh = { x: WORLD / 2 - 300, vx: 0, stun: 0, shielding: false, shEn: VEH[vi].shield, shCool: 0, cool: 0, aim: -Math.PI / 2, rapid: 0, multi: 0, face: 1 };
    let cam = Math.max(0, Math.min(WORLD - W, veh.x - 400));
    let enemies = [], shots = [], crates = [], trucks = [], blasts = [], queue = [], crateCount = 0, shieldHits = 0, bigKills = 0;
    let wave = 0, state = 'siren', stT = 3, time = 0, phase = night ? 0.5 : 0.05, waveT = 0, dmgThisWave = false, ended = false, sirenDir = '', lastMx = -1, lastMy = -1, bossAlive = false;
    const clouds = []; for (let i = 0; i < 9; i++) clouds.push({ x: rnd() * 1600, y: 40 + rnd() * 150, s: 0.7 + rnd() });
    const stars = []; for (let i = 0; i < 70; i++) stars.push({ x: rnd() * W, y: rnd() * 300, s: rnd() });
    const hills = []; const hills2 = [];
    for (let i = 0; i <= 40; i++) { hills.push(GY - 90 - Math.abs(Math.sin(i * 0.7) * 60) - Math.sin(i * 1.9) * 24); hills2.push(GY - 40 - Math.abs(Math.sin(i * 0.45 + 2) * 40) - Math.sin(i * 1.3) * 14); }
    const light = () => 0.5 + 0.5 * Math.cos(phase * TAU);
    const vspec = () => VEH[vi];
    function integrity() { let a = 0; for (const b of blds) a += b.val * (b.hp / b.max); return a / totalVal; }
    function bAt(x) { for (const b of blds) if (b.hp > 0 && Math.abs(x - b.x) < b.w / 2) return b; return null; }
    function domeOn(b) { return b.dome && b.hp > 0 && b.dome.hp > 0 && plant.hp > 0; }
    function scoreAdd(n) { api.addScore(Math.round(n * (night ? 1.5 : 1))); if (api.score >= 6000) { api.unlock('score6k'); unlockVeh(1); } }
    function unlockVeh(i) { const o = owned(); if (o.indexOf(i) < 0) { o.push(i); api.save.set('veh', o); api.fx.text(W / 2, 140, 'VEHICLE UNLOCKED: ' + VEH[i].name, VEH[i].col, 18); api.sfx('powerup'); } }
    function pickB() { const a = blds.filter(b => b.hp > 0); return a.length ? a[rnd() * a.length | 0] : null; }

    function spawn(type, o) {
      o = o || {}; const e = { type, x: o.x != null ? o.x : rnd() * WORLD, y: o.y != null ? o.y : -30, vx: 0, vy: 0, hp: 1, r: 8, t: 0, flash: 0, size: 1, tb: null, fire: 1.5, sx: 0, sy: 0 };
      const w = wave, spd = (1 + w * 0.05) * dm;
      if (type === 'meteor') { e.size = o.size || (rnd() < 0.25 + w * .03 ? 3 : rnd() < .55 ? 2 : 1); e.r = [0, 9, 15, 25][e.size]; e.hp = [0, 1, 3, 6][e.size]; e.vx = o.vx != null ? o.vx : (rnd() - .5) * 140; e.vy = o.vy != null ? o.vy : (110 + rnd() * 50) * spd; }
      else if (type === 'missile') { e.tb = pickB(); const tx = e.tb ? e.tb.x : e.x, ty = e.tb ? GY - e.tb.h : GY, d = Math.hypot(tx - e.x, ty - e.y), s = (120 + w * 7) * dm; e.vx = (tx - e.x) / d * s; e.vy = (ty - e.y) / d * s; e.r = 6; e.sx = e.x; e.sy = e.y; }
      else if (type === 'bomber') { const left = !!o.left; e.x = left ? -60 : WORLD + 60; e.y = 70 + rnd() * 80; e.vx = (left ? 1 : -1) * (115 + w * 5); e.hp = 5; e.r = 26; e.bt = 0; }
      else if (type === 'ufo') { e.hp = 4 + (w > 6 ? 1 : 0); e.r = 18; e.tb = pickB(); e.ty = 120 + rnd() * 70; e.volleys = 0; }
      else if (type === 'boss') { e.x = WORLD / 2; e.y = -80; e.hp = 70; e.max = 70; e.r = 64; e.ty = 130; e.fire = 3; e.spawn = 8; bossAlive = true; }
      else if (type === 'bomb') { e.vy = 70; e.r = 5; }
      else if (type === 'bolt') { e.r = 5; e.vx = o.vx; e.vy = o.vy; }
      enemies.push(e); return e;
    }
    function buildWave() {
      wave++; api.hud.level = wave; dmgThisWave = false; waveT = 0; queue = [];
      if (!night && wave > 1) phase = (phase + 0.17) % 1;
      const w = wave, n = Math.round((5 + 2.6 * w + (night ? 3 : 0)) * (0.85 + 0.15 * dm)), dur = 20 + n * 1.2;
      const sectors = [rnd() * WORLD, rnd() * WORLD]; if (w > 3) sectors.push(rnd() * WORLD);
      const add = (t, type, o) => queue.push({ t, type, o });
      for (let i = 0; i < n; i++) {
        const t0 = rnd() * dur, sx = sectors[rnd() * sectors.length | 0], r = rnd(), x = Math.max(40, Math.min(WORLD - 40, sx + (rnd() - .5) * 500));
        if (w >= 4 && r < 0.12) add(t0, 'ufo', { x }); else if (w >= 3 && r < 0.22) add(t0, 'bomber', { left: rnd() < .5 });
        else if (w >= 2 && r < 0.5) { const k = 1 + (rnd() * 3 | 0); for (let j = 0; j < k; j++) add(t0 + j * .4, 'missile', { x: x + j * 50 }); i += k - 1; }
        else add(t0, 'meteor', { x });
      }
      if (mode === 'campaign' && w === 10) add(6, 'boss', {});
      queue.sort((a, b) => a.t - b.t);
      const c0 = sectors[0]; sirenDir = c0 < WORLD * 0.33 ? 'WEST' : c0 > WORLD * 0.66 ? 'EAST' : 'CENTRAL';
      state = 'siren'; stT = 3.2; api.sfx('siren'); api.fx.text(W / 2, 140, 'WAVE ' + wave + (mode === 'campaign' ? ' / 10' : ''), '#fff', 26);
      veh.shEn = vspec().shield;
    }
    function startRepair() {
      state = 'repair'; trucks = []; const need = blds.filter(b => b.hp < b.max), crews = hospital.hp > 0 ? 6 : 3; stT = 3;
      need.sort((a, b) => b.val - a.val); need.forEach((b, i) => trucks.push({ b, x: b.x + (i % 2 ? -260 : 260), wait: Math.floor(i / crews) * 2.2, prog: 0 }));
    }
    function damageB(b, d, x, y) {
      if (b.hp <= 0) return; b.hp = Math.max(0, b.hp - d); b.flash = 0.2; dmgThisWave = true;
      if (b.hp <= 0) { api.fx.burst(b.x - cam, GY - b.h / 2, '#fa5', 40, 200, 1.1, 4); api.fx.burst(b.x - cam, GY - b.h / 2, '#777', 20, 80, 1.5, 6); api.fx.shake(10); api.sfx('bigexplode'); api.fx.text(b.x - cam, GY - b.h - 10, b.tp === 'hospital' ? 'HOSPITAL LOST' : b.tp === 'plant' ? 'POWER PLANT DOWN' : 'DESTROYED', '#f66', 13); }
      else { api.fx.burst(x - cam, y, '#fb6', 8, 120, .6, 3); api.sfx('hit'); }
    }
    function impact(e, R, dmg, x, y) {
      blasts.push({ x, y, r: R, t: 0, col: e.type === 'bolt' ? '#8f8' : '#fa5' });
      for (const b of blds) if (b.hp > 0 && Math.abs(b.x - x) < R + b.w / 2) damageB(b, dmg, x, y);
      api.sfx(R > 30 ? 'explode' : 'hit'); api.fx.burst(x - cam, y, '#fa5', R / 3 | 0, 130, .7, 3); if (R > 30) api.fx.shake(R / 8);
    }
    function addScoreE(e, n) { scoreAdd(n); api.fx.text(e.x - cam, e.y - 12, '+' + n, '#ffd', 12); }
    function dropCrate(x, y) { crates.push({ x, y, k: 'FMBR'[rnd() * 4 | 0], vy: 40 }); }
    function killE(e) {
      const i = enemies.indexOf(e); if (i < 0) return; enemies.splice(i, 1);
      api.fx.burst(e.x - cam, e.y, '#fb6', 14 + e.r / 2 | 0, 140, .8, 3);
      if (e.type === 'meteor') {
        api.unlock('first'); addScoreE(e, [0, 20, 40, 80][e.size]); api.sfx('explode'); if (e.size === 3) { bigKills++; if (bigKills >= 10) api.unlock('big'); }
        if (e.size > 1) for (let k = 0; k < 2; k++) spawn('meteor', { x: e.x, y: e.y, size: e.size - 1, vx: (k ? 1 : -1) * (40 + rnd() * 60), vy: e.vy * 0.8 });
      } else if (e.type === 'missile') { addScoreE(e, 50); api.sfx('explode'); if (rnd() < 0.08) dropCrate(e.x, e.y); }
      else if (e.type === 'bomb' || e.type === 'bolt') { scoreAdd(10); api.sfx('hit'); }
      else if (e.type === 'bomber') { addScoreE(e, 300); api.unlock('bomber'); api.sfx('bigexplode'); api.fx.shake(6); dropCrate(e.x, e.y); }
      else if (e.type === 'ufo') { addScoreE(e, 250); api.unlock('ufo'); api.sfx('bigexplode'); api.fx.shake(5); if (rnd() < 0.7) dropCrate(e.x, e.y); }
      else if (e.type === 'boss') {
        bossAlive = false; scoreAdd(3000); api.unlock('boss'); api.fx.flash('#fff', .6); api.fx.shake(16); api.sfx('bigexplode'); api.fx.text(W / 2, 200, 'MOTHERSHIP DESTROYED', '#fd4', 20);
        for (let k = 0; k < 6; k++) api.fx.burst(e.x - cam + (rnd() - .5) * 120, e.y + (rnd() - .5) * 50, '#f94', 30, 240, 1.4, 5);
        enemies = enemies.filter(q => q.type !== 'bolt' && q.type !== 'bomb');
      }
    }
    function hurtE(e, d) { e.hp -= d; e.flash = 0.08; if (e.hp <= 0) killE(e); else api.sfx('hit'); }

    function update(dt) {
      time += dt; if (!night) phase = (phase + dt * 0.002) % 1;
      for (let i = 1; i <= 3; i++) if (api.pressed('Digit' + i) && owned().indexOf(i - 1) >= 0) { vi = i - 1; api.save.set('vsel', vi); veh.shEn = Math.min(veh.shEn, vspec().shield); api.sfx('select'); }
      const V = vspec(), m = api.mouse;
      veh.stun -= dt; veh.cool -= dt; veh.rapid -= dt; veh.multi -= dt; veh.shCool -= dt;
      let dir = (api.right() ? 1 : 0) - (api.left() ? 1 : 0); if (veh.stun > 0) dir = 0;
      veh.vx += (dir * V.spd - veh.vx) * Math.min(1, dt * 5); veh.x = Math.max(30, Math.min(WORLD - 30, veh.x + veh.vx * dt)); if (dir) veh.face = dir;
      cam += (Math.max(0, Math.min(WORLD - W, veh.x - 400 + veh.vx * 0.3)) - cam) * Math.min(1, dt * 4);
      if (m.x !== lastMx || m.y !== lastMy) { if (m.inside) veh.aim = Math.atan2(m.y - (GY - 34), m.x + cam - veh.x); lastMx = m.x; lastMy = m.y; }
      const ka = (api.up() ? 1 : 0) - (api.down() ? 1 : 0);
      if (ka) veh.aim += ka * (Math.cos(veh.aim) >= 0 ? -1 : 1) * 2.2 * dt;
      veh.aim = Math.max(-Math.PI + 0.12, Math.min(-0.12, veh.aim));
      const wantSh = api.fire2() && veh.stun <= 0 && veh.shCool <= 0 && veh.shEn > 0;
      veh.shielding = wantSh; if (wantSh) { veh.shEn = Math.max(0, veh.shEn - 22 * dt); if (veh.shEn <= 0) { veh.shCool = 2; api.sfx('alarm'); } } else veh.shEn = Math.min(V.shield, veh.shEn + 14 * dt);
      if ((api.fire() || m.down) && veh.cool <= 0 && veh.stun <= 0 && !veh.shielding) {
        veh.cool = veh.rapid > 0 ? V.rate * 0.5 : V.rate; const bx = veh.x + Math.cos(veh.aim) * 30, by = GY - 34 + Math.sin(veh.aim) * 30;
        for (const d of (veh.multi > 0 ? [-0.14, 0, 0.14] : [0])) { const a = veh.aim + d; shots.push({ x: bx, y: by, vx: Math.cos(a) * 760, vy: Math.sin(a) * 760, life: 1.1, dmg: V.dmg }); }
        api.sfx('shoot');
      }
      for (let i = shots.length - 1; i >= 0; i--) {
        const s = shots[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; let dead = s.life <= 0 || s.y < -40 || s.y > GY;
        if (!dead) for (const e of enemies) if (Math.hypot(e.x - s.x, e.y - s.y) < e.r + 4) { hurtE(e, s.dmg); dead = true; break; }
        if (dead) shots.splice(i, 1);
      }
      for (let i = blasts.length - 1; i >= 0; i--) { blasts[i].t += dt; if (blasts[i].t > 0.5) blasts.splice(i, 1); }
      const domes = blds.filter(domeOn);
      for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i]; if (!e) continue; e.t += dt; e.flash -= dt;
        if (e.type === 'bomber') {
          e.x += e.vx * dt; e.bt -= dt;
          if (e.bt <= 0 && bAt(e.x)) { e.bt = 0.35; spawn('bomb', { x: e.x, y: e.y + 12 }); api.sfx('drop'); }
          if (e.x < -80 || e.x > WORLD + 80) enemies.splice(enemies.indexOf(e), 1);
          continue;
        }
        if (e.type === 'ufo') {
          e.y += (e.ty - e.y) * Math.min(1, dt * 1.5); const tb = e.tb && e.tb.hp > 0 ? e.tb : (e.tb = pickB()); e.fire -= dt;
          if (tb) { const dx = tb.x - e.x; e.x += Math.max(-1, Math.min(1, dx / 60)) * 95 * dm * dt; if (Math.abs(dx) < 70 && e.fire <= 0) { e.fire = 0.4; e.volleys++; spawn('bolt', { x: e.x, y: e.y + 14, vx: (rnd() - .5) * 30 + dx * 0.2, vy: 260 }); api.sfx('zap'); if (e.volleys % 4 === 0) { e.fire = 1.8; if (rnd() < .5) { e.tb = pickB(); e.ty = 110 + rnd() * 90; } } } }
          continue;
        }
        if (e.type === 'boss') {
          e.y += (e.ty - e.y) * Math.min(1, dt); e.x = WORLD / 2 + Math.sin(e.t * 0.25) * 800; e.fire -= dt; e.spawn -= dt;
          if (e.fire <= 0) { e.fire = Math.max(1.4, 2.6 - e.t * 0.01) / dm; for (let k = -2; k <= 2; k++) spawn('bolt', { x: e.x + k * 24, y: e.y + 40, vx: k * 55, vy: 230 }); api.sfx('laser'); }
          if (e.spawn <= 0) { e.spawn = 9; spawn('ufo', { x: e.x, y: e.y }); spawn('missile', { x: e.x - 60, y: e.y }); spawn('missile', { x: e.x + 60, y: e.y }); }
          continue;
        }
        if (e.type === 'bomb') e.vy += 220 * dt;
        e.x += e.vx * dt; e.y += e.vy * dt;
        if (e.type === 'meteor' && (e.x < -60 || e.x > WORLD + 60)) { enemies.splice(i, 1); continue; }
        const dx = e.x - veh.x, dy = e.y - (GY - 28);
        if (veh.shielding && Math.hypot(dx, dy) < 68 + e.r * 0.5) {
          enemies.splice(i, 1); veh.shEn = Math.max(0, veh.shEn - (e.type === 'meteor' ? 8 + e.size * 4 : 12)); shieldHits++; if (shieldHits >= 20) api.unlock('shield20');
          api.fx.ring(e.x - cam, e.y, '#6cf', 24, .3); api.fx.burst(e.x - cam, e.y, '#8df', 8, 110, .4, 2); api.sfx('bounce'); continue;
        }
        if (!veh.shielding && veh.stun <= 0 && Math.hypot(dx, dy) < 24 + e.r) {
          enemies.splice(i, 1); veh.stun = 1.6; veh.vx = 0; api.fx.burst(e.x - cam, e.y, '#fa5', 18, 160, .8, 3); api.fx.shake(8); api.sfx('death'); api.fx.text(veh.x - cam, GY - 80, 'STUNNED', '#f66', 14); continue;
        }
        let done = false;
        for (const b of domes) {
          if (b.dome.hp > 0 && Math.hypot(e.x - b.x, e.y - GY) < 155 && e.y < GY - 10) {
            b.dome.hp -= (e.type === 'meteor' ? Math.max(1, e.size - 1) : 1); b.dome.t = 0; b.flash = .15; api.fx.burst(e.x - cam, e.y, '#8df', 10, 100, .4, 2); api.fx.ring(e.x - cam, e.y, '#8df', 24, .3); api.sfx('bounce');
            if (b.dome.hp <= 0) api.fx.text(b.x - cam, GY - 120, 'DOME DOWN', '#f88', 12);
            enemies.splice(i, 1); done = true; break;
          }
        }
        if (done) continue;
        const hb = bAt(e.x), top = hb ? GY - hb.h : GY;
        if (e.y >= top - 2) {
          enemies.splice(i, 1);
          if (e.type === 'meteor') impact(e, [0, 22, 38, 60][e.size], [0, 1, 2, 3][e.size], e.x, Math.min(e.y, GY));
          else if (e.type === 'missile') impact(e, 38, 2, e.x, e.y); else if (e.type === 'bomb') impact(e, 44, 2, e.x, e.y); else impact(e, 22, 1, e.x, e.y);
        }
      }
      for (let i = crates.length - 1; i >= 0; i--) {
        const c = crates[i]; c.y = Math.min(GY - 14, c.y + c.vy * dt);
        if (Math.abs(c.x - veh.x) < 34 && c.y > GY - 70) {
          crates.splice(i, 1); crateCount++; if (crateCount >= 5) api.unlock('crates'); api.sfx('powerup'); api.fx.text(veh.x - cam, GY - 90, CRATE[c.k][1], CRATE[c.k][0], 14);
          if (c.k === 'F') veh.rapid = 9; else if (c.k === 'M') veh.multi = 9; else if (c.k === 'B') veh.shEn = V.shield;
          else { const t = blds.filter(b => b.hp < b.max).sort((a, b) => b.val - a.val)[0]; if (t) { t.hp = t.max; t.flash = .5; api.fx.burst(t.x - cam, GY - 20, '#6f8', 20, 100, .8, 3); } }
        }
      }
      for (const b of blds) {
        b.flash -= dt;
        if (b.dome && b.hp > 0 && plant.hp > 0 && b.dome.hp < b.dome.max) { b.dome.t += dt; if (b.dome.t > (b.dome.hp <= 0 ? 8 : 5)) { b.dome.hp = b.dome.hp <= 0 ? b.dome.max : b.dome.hp + 1; b.dome.t = 0; if (b.dome.hp === b.dome.max) api.fx.ring(b.x - cam, GY - 30, '#8df', 60, .5); } }
      }
      if (state === 'siren') { stT -= dt; if (Math.floor(stT * 2) !== Math.floor((stT + dt) * 2) && stT > 0.5) api.sfx('alarm'); if (stT <= 0) state = 'play'; }
      else if (state === 'play') {
        waveT += dt; while (queue.length && queue[0].t <= waveT) { const q = queue.shift(); spawn(q.type, q.o); }
        if (!queue.length && !enemies.length && !bossAlive) {
          state = 'clear'; stT = 1.6; const bonus = Math.round(blds.reduce((a, b) => a + b.val * b.hp / b.max, 0) / 2 * (1 + wave * 0.1));
          scoreAdd(bonus); api.fx.text(W / 2, 170, 'WAVE CLEAR  +' + bonus, '#8f8', 22); api.sfx('win');
          if (wave >= 5) api.unlock('wave5'); if (wave >= 6) unlockVeh(2); if (wave >= 2 && !dmgThisWave) api.unlock('perfect'); if (light() < 0.4) api.unlock('night');
        }
      } else if (state === 'clear') {
        stT -= dt; if (stT <= 0) { if (mode === 'campaign' && wave >= 10) { ended = true; api.gameOver(true); } else startRepair(); }
      } else if (state === 'repair') {
        let busy = false; stT -= dt;
        for (const t of trucks) {
          if (t.prog >= 1) continue; busy = true; if (t.wait > 0) { t.wait -= dt; continue; }
          const dx = t.b.x - t.x;
          if (Math.abs(dx) > 6) t.x += Math.sign(dx) * 260 * dt;
          else { t.prog += dt / (t.b.hp <= 0 ? 2.4 : 0.8 * (t.b.max - t.b.hp)); if (t.prog >= 1) { t.b.hp = t.b.max; t.b.flash = .4; api.sfx('coin'); api.fx.burst(t.b.x - cam, GY - 20, '#6f8', 14, 90, .7, 3); } }
        }
        if (!busy && stT <= 0) buildWave();
      }
      if (!ended && integrity() < 0.2) { ended = true; api.fx.text(W / 2, 200, 'CITY LOST', '#f55', 28); api.gameOver(false); }
      api.setMusicSpeed(state === 'play' ? 1.15 : 1);
      const L = light(); api.hud.extra = 'CITY ' + Math.round(integrity() * 100) + '%  ' + (L < 0.35 ? 'NIGHT' : L < 0.65 ? 'DUSK' : 'DAY');
    }
    function drawBuilding(g, b, L) {
      const x = b.x, w = b.w, h = b.h, y = GY;
      if (b.hp <= 0) {
        g.fillStyle = '#2b2b33'; for (let k = 0; k < 5; k++) g.fillRect(x - w / 2 + k * w / 5, y - 6 - (k * 5 + b.seed) % 9, w / 5 + 1, 10);
        g.fillStyle = 'rgba(255,100,30,' + (0.4 + 0.3 * Math.sin(time * 6 + b.seed)) + ')'; g.fillRect(x - 3, y - 10, 5, 4);
        g.fillStyle = 'rgba(80,80,80,.4)'; g.beginPath(); g.arc(x + Math.sin(time + b.seed) * 6, y - 20 - (time * 12 + b.seed) % 40, 8, 0, TAU); g.fill(); return;
      }
      const dmg = 1 - b.hp / b.max, f = b.flash > 0, c = BCOL[b.tp], sh = (1 - dmg * .3) * (0.4 + 0.6 * L);
      const col = f ? '#fff' : mix([c[0] * sh, c[1] * sh, c[2] * sh], [0, 0, 0], 0);
      g.fillStyle = col;
      if (b.tp === 'house') { g.fillRect(x - w / 2, y - h + 10, w, h - 10); g.fillStyle = f ? '#fff' : mix([170 * sh, 50 * sh, 50 * sh], [0, 0, 0], 0); g.beginPath(); g.moveTo(x - w / 2 - 4, y - h + 10); g.lineTo(x, y - h - 4); g.lineTo(x + w / 2 + 4, y - h + 10); g.fill(); }
      else if (b.tp === 'plant') {
        g.fillRect(x - w / 2, y - 30, w, 30);
        for (let k = 0; k < 2; k++) {
          const tx = x - 20 + k * 40; g.fillStyle = col; g.beginPath(); g.moveTo(tx - 14, y - 28); g.lineTo(tx - 8, y - h - 6); g.lineTo(tx + 8, y - h - 6); g.lineTo(tx + 14, y - 28); g.fill();
          g.fillStyle = 'rgba(200,200,210,' + (0.25 + 0.1 * L) + ')'; g.beginPath(); g.arc(tx + Math.sin(time + k) * 5, y - h - 14 - (time * 14 + k * 9) % 26, 9, 0, TAU); g.fill();
        }
        g.fillStyle = '#fd4'; g.fillRect(x - 8, y - 22, 5, 14); g.fillRect(x + 2, y - 22, 5, 14);
      } else g.fillRect(x - w / 2, y - h, w, h);
      if (b.tp !== 'plant' && b.tp !== 'gen') {
        const on = L < 0.55; g.fillStyle = on ? '#ffd870' : 'rgba(30,50,80,.8)';
        const cols = Math.max(2, Math.floor(w / 12)), rows = Math.max(1, Math.floor((h - 12) / 14));
        for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) if (!on || ((r * 5 + q * 3 + b.seed) % 4)) g.fillRect(x - w / 2 + 5 + q * ((w - 10) / cols), y - h + 12 + r * 14, 5, 7);
      }
      if (b.tp === 'hospital') { g.fillStyle = '#e33'; g.fillRect(x - 3, y - h + 2, 6, 18); g.fillRect(x - 9, y - h + 8, 18, 6); }
      if (b.tp === 'gen') { g.strokeStyle = '#cdf'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.stroke(); g.fillStyle = plant.hp > 0 ? '#9cf' : '#556'; g.beginPath(); g.arc(x, y - h - 4, 9 + Math.sin(time * 4) * 1.5, 0, TAU); g.fill(); }
      if (dmg > 0.3) { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x - w / 2 + 4, y - h * 0.7, 3, h * 0.4); g.fillStyle = 'rgba(255,120,40,' + (0.5 + 0.3 * Math.sin(time * 8 + b.seed)) + ')'; g.fillRect(x + 3, y - h * 0.5, 4, 5); }
      if (b.hp < b.max) { const py = y - h - 14 - (b.tp === 'plant' || b.tp === 'gen' ? 14 : 0); g.fillStyle = '#300'; g.fillRect(x - 12, py, 24, 3); g.fillStyle = '#6f6'; g.fillRect(x - 12, py, 24 * b.hp / b.max, 3); }
    }
    function draw(g) {
      const L = light(), gr = g.createLinearGradient(0, 0, 0, GY); gr.addColorStop(0, mix(NIT_T, DAY_T, L)); gr.addColorStop(1, mix(NIT_H, DAY_H, L)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      const tint = Math.max(0, 1 - Math.abs(L - 0.45) / 0.2) * 0.55;
      if (tint > 0) { const g2 = g.createLinearGradient(0, GY - 260, 0, GY); g2.addColorStop(0, 'rgba(255,110,50,0)'); g2.addColorStop(1, 'rgba(255,130,60,' + tint + ')'); g.fillStyle = g2; g.fillRect(0, GY - 260, W, 260); }
      if (L < 0.6) for (const s of stars) { g.fillStyle = 'rgba(255,255,255,' + (0.8 - L * 1.3) * (0.5 + 0.5 * Math.sin(time * 2 + s.s * 20)) + ')'; g.fillRect(s.x, s.y, 1.5, 1.5); }
      const sa = phase * TAU, sx = W / 2 + Math.sin(sa) * 330, sy = GY - 40 - Math.cos(sa) * 330 * 0.9;
      if (sy < GY) { g.fillStyle = L > 0.45 ? 'rgba(255,240,170,.95)' : 'rgba(230,235,255,.9)'; g.beginPath(); g.arc(sx, sy, 28, 0, TAU); g.fill(); g.globalAlpha = .2; g.beginPath(); g.arc(sx, sy, 50, 0, TAU); g.fill(); g.globalAlpha = 1; }
      const sx2 = W / 2 - Math.sin(sa) * 330, sy2 = GY - 40 + Math.cos(sa) * 330 * 0.9; if (sy2 < GY - 20 && L < 0.5) { g.fillStyle = 'rgba(225,230,255,.85)'; g.beginPath(); g.arc(sx2, sy2, 22, 0, TAU); g.fill(); }
      g.fillStyle = 'rgba(' + (lerp(40, 255, L) | 0) + ',' + (lerp(50, 255, L) | 0) + ',' + (lerp(80, 255, L) | 0) + ',.35)';
      for (const c of clouds) { const x = ((c.x - cam * 0.15 - time * 5 * c.s) % 1600 + 1600) % 1600 - 400; g.beginPath(); g.ellipse(x, c.y, 60 * c.s, 14 * c.s, 0, 0, TAU); g.ellipse(x + 30 * c.s, c.y - 8, 40 * c.s, 14 * c.s, 0, 0, TAU); g.fill(); }
      for (const [arr, par, a] of [[hills, 0.25, 0.85], [hills2, 0.5, 0.6]]) {
        g.fillStyle = mix([lerp(10, 90, L) * a, lerp(14, 100, L) * a, lerp(36, 130, L) * a], [0, 0, 0], 0); g.beginPath(); g.moveTo(0, H);
        const base = cam * par / 80 | 0, off = -(cam * par) % 80; for (let i = 0; i <= 11; i++) g.lineTo(i * 80 + off, arr[(i + base) % 40]); g.lineTo(W + 80, H); g.fill();
      }
      g.save(); g.translate(-cam, 0);
      g.fillStyle = mix([12, 14, 22], [96, 120, 80], L); g.fillRect(cam, GY, W, H - GY); g.fillStyle = mix([30, 32, 44], [70, 70, 80], L); g.fillRect(cam, GY + 10, W, 26);
      g.fillStyle = mix([60, 60, 40], [220, 220, 200], L); for (let x = Math.floor(cam / 60) * 60; x < cam + W + 60; x += 60) g.fillRect(x, GY + 22, 28, 3);
      for (const b of blds) {
        if (b.x < cam - 200 || b.x > cam + W + 200 || !domeOn(b)) continue;
        const a = b.dome.hp / b.dome.max; g.fillStyle = 'rgba(110,190,255,' + (0.08 + 0.1 * a + (b.flash > 0 ? 0.2 : 0)) + ')'; g.strokeStyle = 'rgba(150,220,255,' + (0.3 + 0.5 * a) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(b.x, GY, 150, Math.PI, TAU); g.fill(); g.stroke();
      }
      for (const b of blds) if (b.x > cam - 100 && b.x < cam + W + 100) drawBuilding(g, b, L);
      for (const t of trucks) if (t.prog < 1 && t.wait <= 0) {
        g.fillStyle = '#f90'; g.fillRect(t.x - 14, GY + 4, 28, 12); g.fillStyle = '#fff'; g.fillRect(t.x + (t.b.x > t.x ? 6 : -12), GY, 8, 6); g.fillStyle = '#000'; g.beginPath(); g.arc(t.x - 8, GY + 17, 4, 0, TAU); g.arc(t.x + 8, GY + 17, 4, 0, TAU); g.fill();
        if (Math.abs(t.b.x - t.x) <= 6) { g.fillStyle = '#240'; g.fillRect(t.b.x - 20, GY + 24, 40, 4); g.fillStyle = '#6f6'; g.fillRect(t.b.x - 20, GY + 24, 40 * t.prog, 4); if (Math.random() < 0.3) api.fx.burst(t.b.x - cam, GY - 10, '#ffa', 1, 60, .3, 2); }
      }
      for (const c of crates) {
        g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1;
        if (c.y < GY - 16) { g.beginPath(); g.arc(c.x, c.y - 18, 14, Math.PI, TAU); g.stroke(); g.beginPath(); g.moveTo(c.x - 14, c.y - 18); g.lineTo(c.x - 6, c.y - 4); g.moveTo(c.x + 14, c.y - 18); g.lineTo(c.x + 6, c.y - 4); g.stroke(); }
        g.fillStyle = CRATE[c.k][0]; g.fillRect(c.x - 9, c.y - 9, 18, 18); g.strokeStyle = '#000'; g.strokeRect(c.x - 9, c.y - 9, 18, 18); api.text(c.k, c.x, c.y + 1, 12, '#000', 'center', false);
      }
      drawVehicle(g, L);
      g.globalCompositeOperation = L < 0.55 ? 'lighter' : 'source-over';
      for (const s of shots) { g.fillStyle = '#ffc'; g.beginPath(); g.arc(s.x, s.y, 3, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,230,120,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * 0.03, s.y - s.vy * 0.03); g.stroke(); }
      for (const e of enemies) if (e.x > cam - 150 && e.x < cam + W + 150) drawEnemy(g, e);
      for (const b of blasts) { const a = 1 - b.t * 2, r = b.r * (0.5 + b.t * 1.5), rg = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, r); rg.addColorStop(0, 'rgba(255,255,220,' + a + ')'); rg.addColorStop(0.5, (b.col === '#8f8' ? 'rgba(120,255,140,' : 'rgba(255,140,50,') + a * .6 + ')'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.beginPath(); g.arc(b.x, b.y, r, 0, TAU); g.fill(); }
      g.globalCompositeOperation = 'source-over';
      g.restore();
      if (state === 'siren') { g.fillStyle = 'rgba(255,0,0,' + (0.15 + 0.12 * Math.sin(time * 10)) + ')'; g.fillRect(0, 0, W, H); api.text('! SIREN !  ATTACK INBOUND: ' + sirenDir, W / 2, 100, 20, '#fff', 'center', true); }
      if (state === 'repair') api.text('REPAIR CREWS WORKING...' + (hospital.hp > 0 ? '' : ' (HOSPITAL DOWN: SLOWER)'), W / 2, 100, 14, '#8f8', 'center', false);
      drawHud(g);
    }
    function drawVehicle(g, L) {
      const V = vspec(), x = veh.x, y = GY, st = veh.stun > 0 && (time * 20 | 0) % 2;
      if (L < 0.5) { const bg = g.createLinearGradient(x, y - 14, x + veh.face * 160, y - 14); bg.addColorStop(0, 'rgba(255,255,200,.35)'); bg.addColorStop(1, 'rgba(255,255,200,0)'); g.fillStyle = bg; g.beginPath(); g.moveTo(x + veh.face * 28, y - 14); g.lineTo(x + veh.face * 170, y - 40); g.lineTo(x + veh.face * 170, y + 6); g.fill(); }
      g.fillStyle = st ? '#fff' : V.col; rr(g, x - 32, y - 22, 64, 16, 5); g.fill(); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x - 32, y - 12, 64, 6);
      for (const dx of [-20, 0, 20]) { g.fillStyle = '#222'; g.beginPath(); g.arc(x + dx, y - 5, 7, 0, TAU); g.fill(); g.fillStyle = '#777'; g.beginPath(); g.arc(x + dx, y - 5, 3, 0, TAU); g.fill(); }
      g.fillStyle = st ? '#fff' : V.col; g.beginPath(); g.arc(x, y - 24, 14, Math.PI, TAU); g.fill();
      g.save(); g.translate(x, y - 34); g.rotate(veh.aim); g.fillStyle = '#ddd'; g.fillRect(0, -4, 30, 8); g.fillStyle = V.col; g.fillRect(24, -5, 8, 10); g.restore();
      if (veh.shielding) { const a = 0.5 + Math.sin(time * 14) * .1; g.fillStyle = 'rgba(120,200,255,' + a * .3 + ')'; g.strokeStyle = 'rgba(170,230,255,' + a + ')'; g.lineWidth = 3; g.beginPath(); g.arc(x, y - 28, 68, Math.PI, TAU); g.fill(); g.stroke(); }
    }
    function drawEnemy(g, e) {
      const f = e.flash > 0;
      if (e.type === 'meteor') {
        const sp = Math.hypot(e.vx, e.vy) || 1, nx = e.vx / sp, ny = e.vy / sp, L = e.r * 5;
        const tg = g.createLinearGradient(e.x, e.y, e.x - nx * L, e.y - ny * L); tg.addColorStop(0, 'rgba(255,200,90,.9)'); tg.addColorStop(1, 'rgba(255,60,0,0)'); g.strokeStyle = tg; g.lineWidth = e.r * 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(e.x - nx * L, e.y - ny * L); g.stroke(); g.lineCap = 'butt';
        g.fillStyle = f ? '#fff' : '#e96'; g.beginPath(); g.arc(e.x, e.y, e.r, 0, TAU); g.fill(); g.fillStyle = 'rgba(80,30,10,.7)'; g.beginPath(); g.arc(e.x - e.r * .3, e.y - e.r * .2, e.r * .35, 0, TAU); g.fill();
      } else if (e.type === 'missile') {
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(e.sx, e.sy); g.lineTo(e.x, e.y); g.stroke(); g.fillStyle = f ? '#fff' : '#f55'; g.beginPath(); g.arc(e.x, e.y, 6, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,200,80,.5)'; g.beginPath(); g.arc(e.x, e.y, 12, 0, TAU); g.fill();
      } else if (e.type === 'bomb') { g.fillStyle = '#fa6'; g.beginPath(); g.arc(e.x, e.y, 5, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,100,50,.4)'; g.beginPath(); g.arc(e.x, e.y, 10, 0, TAU); g.fill(); }
      else if (e.type === 'bolt') { g.fillStyle = '#8f8'; g.beginPath(); g.arc(e.x, e.y, 5, 0, TAU); g.fill(); g.fillStyle = 'rgba(120,255,140,.35)'; g.beginPath(); g.arc(e.x, e.y, 11, 0, TAU); g.fill(); }
      else if (e.type === 'bomber') {
        const d = e.vx > 0 ? 1 : -1; g.fillStyle = f ? '#fff' : '#99a'; g.beginPath(); g.moveTo(e.x + 30 * d, e.y); g.lineTo(e.x + 10 * d, e.y - 8); g.lineTo(e.x - 28 * d, e.y - 8); g.lineTo(e.x - 34 * d, e.y - 20); g.lineTo(e.x - 24 * d, e.y - 20); g.lineTo(e.x - 28 * d, e.y + 8); g.lineTo(e.x + 12 * d, e.y + 8); g.closePath(); g.fill();
        g.fillStyle = '#c44'; g.fillRect(e.x - 8 * d - 12, e.y - 3, 24, 5); g.fillStyle = 'rgba(255,220,100,' + (0.5 + 0.5 * Math.sin(e.t * 10)) + ')'; g.beginPath(); g.arc(e.x - 30 * d, e.y, 3, 0, TAU); g.fill();
      } else if (e.type === 'ufo') {
        g.fillStyle = f ? '#fff' : '#8d9'; g.beginPath(); g.ellipse(e.x, e.y, 24, 8, 0, 0, TAU); g.fill(); g.fillStyle = '#cfe'; g.beginPath(); g.ellipse(e.x, e.y - 6, 11, 9, 0, Math.PI, TAU); g.fill();
        for (let k = -1; k <= 1; k++) { g.fillStyle = (time * 6 + k | 0) % 2 ? '#ff6' : '#f6f'; g.beginPath(); g.arc(e.x + k * 13, e.y + 3, 2.2, 0, TAU); g.fill(); }
      } else if (e.type === 'boss') {
        g.fillStyle = f ? '#fff' : '#7a6aa8'; g.beginPath(); g.ellipse(e.x, e.y, 100, 26, 0, 0, TAU); g.fill(); g.fillStyle = '#b9a8ee'; g.beginPath(); g.ellipse(e.x, e.y - 14, 42, 30, 0, Math.PI, TAU); g.fill();
        for (let k = -4; k <= 4; k++) { g.fillStyle = (time * 5 + k | 0) % 2 ? '#ff6' : '#f6f'; g.beginPath(); g.arc(e.x + k * 20, e.y + 8, 4, 0, TAU); g.fill(); }
      }
    }
    function drawHud(g) {
      const mx = 250, my = 8, mw = 300, mh = 16, k = mw / WORLD; g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(mx - 3, my - 3, mw + 6, mh + 6); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1; g.strokeRect(mx - 3, my - 3, mw + 6, mh + 6);
      for (const b of blds) { g.fillStyle = b.hp <= 0 ? '#633' : b.tp === 'hospital' ? '#fff' : b.tp === 'plant' ? '#fd4' : b.tp === 'gen' ? '#6cf' : '#8a8'; const hh = b.hp <= 0 ? 2 : 3 + b.hp / b.max * 8; g.fillRect(mx + b.x * k - 2, my + mh - hh, 4, hh); }
      for (const e of enemies) { g.fillStyle = e.type === 'bomber' || e.type === 'boss' ? '#f4f' : '#f44'; g.fillRect(mx + e.x * k - 1, my + Math.max(0, Math.min(mh - 2, e.y / GY * mh)), 3, 3); }
      g.fillStyle = '#fc4'; g.fillRect(mx + veh.x * k - 2, my + mh - 3, 5, 3); g.strokeStyle = '#fff'; g.strokeRect(mx + cam * k, my, W * k, mh);
      for (const e of enemies) {
        if (e.y > GY - 60 || e.type === 'bolt' || e.type === 'bomb') continue; const sx = e.x - cam, ay = 60 + e.y * .2;
        if (sx < -10) { g.fillStyle = 'rgba(255,60,60,.8)'; g.beginPath(); g.moveTo(4, ay); g.lineTo(16, ay - 6); g.lineTo(16, ay + 6); g.fill(); }
        else if (sx > W + 10) { g.fillStyle = 'rgba(255,60,60,.8)'; g.beginPath(); g.moveTo(W - 4, ay); g.lineTo(W - 16, ay - 6); g.lineTo(W - 16, ay + 6); g.fill(); }
      }
      const V = vspec(); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(10, H - 22, 150, 12); g.fillStyle = veh.shCool > 0 ? '#f64' : '#6cf'; g.fillRect(12, H - 20, 146 * veh.shEn / V.shield, 8); api.text('SHIELD', 166, H - 15, 10, '#cde', 'left', false);
      api.text(V.name, W - 10, H - 12, 11, V.col, 'right', false); if (veh.rapid > 0) api.text('RAPID', W - 90, H - 12, 10, '#f84', 'right', false); if (veh.multi > 0) api.text('MULTI', W - 140, H - 12, 10, '#fd4', 'right', false);
      if (owned().length > 1) api.text('1-' + (Math.max.apply(null, owned()) + 1) + ' VEHICLE', 250, H - 12, 10, '#abc', 'left', false);
      if (integrity() < 0.4) api.text('CITY CRITICAL', W / 2, 44, 13, '#f55', 'center', false);
      if (bossAlive) { const b = enemies.find(q => q.type === 'boss'); if (b) { g.fillStyle = '#300'; g.fillRect(W / 2 - 150, 54, 300, 8); g.fillStyle = '#c6f'; g.fillRect(W / 2 - 150, 54, 300 * Math.max(0, b.hp / b.max), 8); } }
    }
    api.hud.lives = null; api.hud.level = 1;
    buildWave();
    return { update, draw };
  }
});
})();
