(function () {
const TAU = Math.PI * 2, W = 800, H = 570, GY = 500, PY = 518;
const THEMES = [
  { name: 'PHOSPHOR', c: '#4f8', d: '#0a3a1c', bg: '#02120a', hot: '#f64', warn: '#fd4' },
  { name: 'AMBER', c: '#fb3', d: '#4a2c05', bg: '#140a02', hot: '#f55', warn: '#fff' },
  { name: 'ICE', c: '#6cf', d: '#0d3350', bg: '#020c18', hot: '#f6a', warn: '#ff8' }
];
const WEAPONS = [
  { n: 'INTERCEPT', k: '1' }, { n: 'FLAK', k: '2' }, { n: 'LASER', k: '3' }, { n: 'EMP', k: '4' }
];
const UPG = [
  { id: 'ic', n: 'INTERCEPTORS', d: '+2 ammo/silo, bigger blast' },
  { id: 'fl', n: 'FLAK CANNON', d: 'fire rate & flak damage' },
  { id: 'ls', n: 'PULSE LASER', d: 'more damage, faster cooling' },
  { id: 'em', n: 'EMP', d: 'bigger wave, shorter recharge' },
  { id: 'en', n: 'REACTOR', d: 'energy capacity & regen' }
];
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

Arcade.register({
  id: 'nucleardefence', name: 'NUCLEAR DEFENCE', category: 'missile', color: '#4f8',
  tagline: 'Command four defence systems against nuclear attack',
  modes: [
    { id: 'campaign', name: 'CAMPAIGN', desc: '12 waves of escalating attack. Repair and upgrade between waves.' },
    { id: 'endless', name: 'ENDLESS', desc: 'No end. Hold the line as long as you can.' },
    { id: 'ironman', name: 'IRONMAN', desc: 'Fallen cities never come back. Credits are doubled.' }
  ],
  instructions: [
    'Six cities and three silos stand between the enemy and oblivion. Switch between four defence systems with keys 1-4 (or click the panel) and aim with the mouse. Arrow keys move a crosshair and SPACE fires if you prefer the keyboard.',
    '1 INTERCEPTORS: click to launch a missile that detonates where you click. Limited ammo per silo, each silo is refilled every wave. Best against ICBM salvos. 2 FLAK: hold to spray a stream of proximity shells (uses energy). 3 LASER: hold to burn the first target on the beam; it heats up, so let it cool. 4 EMP: a huge shockwave that kills cruise missiles, bombers, stealth and decoys and slows ballistic warheads.',
    'Enemies: ICBMs (fast salvos), MIRV buses that split into many warheads, low cruise missiles that skim under interceptors, bombers that carpet-bomb, decoys (dashed trails, harmless) and stealth missiles only visible when the radar sweep passes.',
    'The centre silo is your command bunker: if it falls, flak, laser and EMP go offline. Energy is shared by flak, laser and EMP and recharges slowly. Earn credits for every kill and spend them between waves on upgrades and repairs. Press T to change radar colour once unlocked.'
  ],
  controls: [['MOUSE', 'Aim'], ['CLICK / SPACE', 'Fire system'], ['1 2 3 4 / Q E', 'Select system'], ['ARROWS', 'Move crosshair'], ['T', 'Radar theme'], ['ENTER', 'Next wave (shop)']],
  achievements: [
    { id: 'first', name: 'Splash One', desc: 'Intercept an enemy missile' },
    { id: 'multi', name: 'Chain Burst', desc: 'Destroy 4 enemies with one interceptor' },
    { id: 'cruise', name: 'Low Flyer', desc: 'Shoot down a cruise missile' },
    { id: 'mirv', name: 'Bus Stop', desc: 'Destroy a MIRV bus before it splits' },
    { id: 'laser', name: 'Burn It Down', desc: 'Destroy 30 enemies with the laser' },
    { id: 'flak', name: 'Flak Jacket', desc: 'Destroy 30 enemies with flak' },
    { id: 'emp', name: 'Lights Out', desc: 'Take out 4 enemies with one EMP' },
    { id: 'stealth', name: 'Ghost Hunter', desc: 'Destroy a stealth missile' },
    { id: 'wave5', name: 'Hardened', desc: 'Survive 5 waves' },
    { id: 'perfect', name: 'Flawless', desc: 'Clear wave 3 or later without losing a structure' },
    { id: 'rich', name: 'War Chest', desc: 'Hold 1000 credits' },
    { id: 'win', name: 'Peace Through Strength', desc: 'Win the campaign' }
  ],
  music: {
    bpm: 96, root: 38, wave: 'triangle', bassWave: 'sawtooth', stepsPerBeat: 2, vol: 0.8,
    lead: [12, null, null, null, 15, null, 14, null, null, null, 10, null, null, null, null, null, 12, null, null, null, 17, null, 15, null, 14, null, null, null, 10, null, 9, null],
    bass: [0, null, null, 0, null, null, 0, null, -2, null, null, -2, null, null, -5, null],
    perc: 'k...s...k.k.s...'
  },
  art(g, t) {
    g.fillStyle = '#02120a'; g.fillRect(0, 0, 800, 600);
    g.strokeStyle = '#0d4a24'; g.lineWidth = 1.5;
    for (let r = 80; r < 700; r += 90) { g.beginPath(); g.arc(400, 330, r, Math.PI, 0); g.stroke(); }
    for (let a = 0; a < 7; a++) { g.beginPath(); g.moveTo(400, 330); g.lineTo(400 + Math.cos(Math.PI + a * Math.PI / 6) * 700, 330 + Math.sin(Math.PI + a * Math.PI / 6) * 700); g.stroke(); }
    const sa = (t * 1.2) % (Math.PI) + Math.PI;
    for (let i = 0; i < 14; i++) { g.strokeStyle = 'rgba(80,255,140,' + (0.28 - i * 0.02) + ')'; g.lineWidth = 6; g.beginPath(); g.moveTo(400, 330); g.lineTo(400 + Math.cos(sa - i * 0.04) * 620, 330 + Math.sin(sa - i * 0.04) * 620); g.stroke(); }
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const p = (t * 0.25 + i * 0.17) % 1, sx = 100 + i * 120, ex = 400 + (i - 2.5) * 55, x = sx + (ex - sx) * p, y = 120 + p * 190;
      const gr = g.createLinearGradient(sx, 100, x, y); gr.addColorStop(0, 'rgba(255,90,60,0)'); gr.addColorStop(1, 'rgba(255,120,70,0.9)');
      g.strokeStyle = gr; g.lineWidth = 3; g.beginPath(); g.moveTo(sx, 100); g.lineTo(x, y); g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill();
    }
    for (let i = 0; i < 3; i++) { const p = (t * 0.6 + i / 3) % 1; g.strokeStyle = 'rgba(100,255,160,' + (1 - p) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(150 + i * 250, 225, 12 + p * 50, 0, TAU); g.stroke(); }
    g.strokeStyle = '#8fb'; g.lineWidth = 2; g.beginPath(); g.moveTo(400, 330); g.lineTo(400 + Math.cos(-1.1 + Math.sin(t) * .4) * 90, 330 + Math.sin(-1.1 + Math.sin(t) * .4) * 90); g.stroke();
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#4f8'; for (let i = 0; i < 9; i++) { const x = 80 + i * 80, h = 14 + (i * 37 % 30); g.fillRect(x, 330 - h + 0, 36, h); }
    g.fillStyle = '#02120a'; for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) g.fillRect(86 + i * 80 + j * 10, 322 - (i * 37 % 30) + 8 + (j % 2) * 6, 4, 4);
  },
  create(api, modeId) {
    const mode = modeId || 'campaign', dm = api.diffMul, rnd = Math.random;
    let themeIx = api.save.get('theme', 0); const unlockedThemes = () => api.save.get('themes', [0]);
    if (unlockedThemes().indexOf(themeIx) < 0) themeIx = 0;
    let TH = THEMES[themeIx], bgCanvas = null, bgTheme = -1;
    const lv = { ic: 0, fl: 0, ls: 0, em: 0, en: 0 };
    const cities = [], silos = [];
    [140, 230, 320, 480, 570, 660].forEach((x, i) => {
      const b = []; let bx = -26; while (bx < 22) { const w = 9 + rnd() * 9 | 0, h = 12 + rnd() * 26 | 0; b.push([bx, w, h]); bx += w + 2; }
      cities.push({ x, alive: true, b, rub: rnd() * 9 });
    });
    [60, 400, 740].forEach((x, i) => silos.push({ x, alive: true, ammo: 0, cmd: i === 1 }));
    let enemies = [], inter = [], flak = [], blasts = [], bombsDropped = 0, embers = [];
    let queue = [], wave = 0, state = 'intro', stT = 2.2, waveT = 0, credits = 0, lostThisWave = 0;
    let weapon = 0, energy = 100, heat = 0, overheat = false, empCd = 0, empRing = null, icCd = 0, flCd = 0;
    let laserOn = false, laserEnd = null, killsLaser = 0, killsFlak = 0, sweep = 0, time = 0, blastId = 0, shopSel = -1, ended = false;
    let cx = 400, cy = 250, lastMx = -1, lastMy = -1, hover = 0, over0 = false;
    let shopRects = [], noAmmoT = -9;
    const maxEnergy = () => 100 + lv.en * 25, regen = () => 6 + lv.en * 2.2;
    const siloCap = () => 6 + lv.ic * 2, blastR = () => 40 + lv.ic * 6;
    const cmdAlive = () => silos[1].alive;
    function setTheme(i) { themeIx = i; TH = THEMES[i]; api.save.set('theme', i); bgTheme = -1; }
    function unlockTheme(i) { const u = unlockedThemes(); if (u.indexOf(i) < 0) { u.push(i); api.save.set('themes', u); api.fx.text(W / 2, 150, 'RADAR THEME UNLOCKED: ' + THEMES[i].name, THEMES[i].c, 18); } }

    function targets() { const a = []; cities.forEach(c => { if (c.alive) a.push({ x: c.x, o: c, city: true }); }); silos.forEach(s => { if (s.alive) a.push({ x: s.x, o: s, city: false }); }); return a; }
    function pickTarget() { const t = targets(); if (!t.length) return { x: 400, o: null }; const cs = t.filter(q => q.city); return rnd() < 0.75 && cs.length ? cs[rnd() * cs.length | 0] : t[rnd() * t.length | 0]; }
    function spawn(type, o) {
      o = o || {}; const T = o.target || pickTarget(), w = wave;
      const e = { type, x: 0, y: 0, vx: 0, vy: 0, hp: 1, r: 6, T, t: 0, slow: 0, flash: 0, seen: -9, real: true, hit: -1, emp: false, drop: 1 };
      const spd = (34 + 4.5 * w) * dm;
      if (type === 'icbm' || type === 'decoy' || type === 'stealth') {
        e.x = o.x != null ? o.x : 40 + rnd() * 720; e.y = -10; e.sx = e.x; e.sy = e.y; e.sp = spd * (0.9 + rnd() * 0.3) * (type === 'stealth' ? 1.15 : 1);
        if (type === 'stealth') { e.hp = 2; e.r = 7; } if (type === 'decoy') e.real = false;
      } else if (type === 'mirv') {
        e.x = 120 + rnd() * 560; e.y = -14; e.sx = e.x; e.sy = e.y; e.sp = spd * 0.8; e.hp = 3; e.r = 10; e.splitY = 150 + rnd() * 80; e.n = 3 + Math.min(3, w / 4 | 0);
        e.T = { x: 100 + rnd() * 600 };
      } else if (type === 'warhead') { e.x = o.x; e.y = o.y; e.sx = e.x; e.sy = e.y; e.sp = spd * 1.15; e.r = 5; }
      else if (type === 'cruise') {
        const left = o.left != null ? o.left : rnd() < 0.5; e.x = left ? -14 : W + 14; e.y = 290 + rnd() * 100; e.sx = e.x; e.sy = e.y; e.sp = (110 + 4 * w) * dm; e.r = 8;
      } else if (type === 'bomber') {
        const left = rnd() < 0.5; e.x = left ? -40 : W + 40; e.y = 70 + rnd() * 90; e.vx = (left ? 1 : -1) * (46 + w * 2) * dm; e.hp = 4; e.r = 16; e.bt = 1;
      } else if (type === 'bomb') { e.x = o.x; e.y = o.y; e.vy = 130; e.r = 4; }
      if (e.sp) { const dx = e.T.x - e.x, dy = (e.T.o ? GY - 6 : GY) - e.y, d = Math.hypot(dx, dy); e.vx = dx / d * e.sp; e.vy = dy / d * e.sp; }
      enemies.push(e); return e;
    }
    function buildWave() {
      wave++; api.hud.level = wave; lostThisWave = 0; waveT = 0; queue = [];
      const n = Math.round((4 + 2 * wave) * (0.8 + 0.2 * dm)), dur = 16 + n * 1.5, add = (t, type, o) => queue.push({ t, type, o });
      let made = 0;
      while (made < n) {
        const t0 = rnd() * dur; const roll = rnd(); let pool = ['icbm'];
        if (wave >= 2) pool.push('cruise'); if (wave >= 3) pool.push('decoy'); if (wave >= 4) pool.push('bomber'); if (wave >= 5) pool.push('mirv'); if (wave >= 6) pool.push('stealth');
        if (roll < 0.5) pool = ['icbm'];
        const type = pool[rnd() * pool.length | 0];
        if (type === 'icbm') { const k = 1 + (rnd() * Math.min(4, 1 + wave / 2) | 0), x0 = 40 + rnd() * 720; for (let i = 0; i < k; i++) add(t0 + i * 0.35, 'icbm', { x: Math.max(20, Math.min(780, x0 + (i - k / 2) * 40)) }); made += k; }
        else if (type === 'decoy') { add(t0, 'decoy'); add(t0 + .2, 'decoy'); add(t0 + .5, 'icbm'); made += 3; }
        else if (type === 'cruise') { const k = 1 + (wave >= 6 ? 1 : 0); for (let i = 0; i < k; i++) add(t0 + i * 0.8, 'cruise'); made += k * 1.5; }
        else if (type === 'bomber') { add(t0, 'bomber'); made += 3; } else if (type === 'mirv') { add(t0, 'mirv'); made += 3; } else { add(t0, 'stealth'); add(t0 + 1, 'stealth'); made += 2; }
      }
      queue.sort((a, b) => a.t - b.t);
      silos.forEach(s => { if (s.alive) s.ammo = siloCap(); }); energy = maxEnergy(); heat = 0; overheat = false; empCd = 0;
      state = 'intro'; stT = 2.4;
      api.fx.text(W / 2, 200, 'WAVE ' + wave + (mode === 'campaign' ? ' / 12' : ''), TH.c, 26); api.sfx('alarm');
    }
    function addCredits(n) { credits += Math.round(n * (mode === 'ironman' ? 2 : 1)); if (credits >= 1000) api.unlock('rich'); }
    function killEnemy(e, src, blast) {
      const i = enemies.indexOf(e); if (i < 0) return; enemies.splice(i, 1);
      const val = { icbm: 10, warhead: 10, decoy: 0, cruise: 25, bomber: 60, mirv: 50, stealth: 40, bomb: 4 }[e.type] || 5;
      if (val) { api.addScore(val * (1 + (wave - 1) * 0.1) | 0); addCredits(val); api.fx.text(e.x, e.y - 10, '+' + val, TH.warn, 12); }
      api.fx.burst(e.x, e.y, e.type === 'decoy' ? TH.c : '#fb6', 12, 100, 0.6, 2.5); api.sfx(e.type === 'bomber' ? 'bigexplode' : 'explode');
      if (e.type === 'bomber') { api.fx.shake(4); api.fx.burst(e.x, e.y, '#f84', 20, 150, .8, 3); }
      if (e.real || e.type === 'bomber') api.unlock('first');
      if (e.type === 'cruise') api.unlock('cruise'); if (e.type === 'stealth') api.unlock('stealth'); if (e.type === 'mirv') api.unlock('mirv');
      if (src === 'laser') { killsLaser++; if (killsLaser >= 30) api.unlock('laser'); }
      if (src === 'flak') { killsFlak++; if (killsFlak >= 30) api.unlock('flak'); }
      if (blast) { blast.kills++; if (blast.kind === 'ic' && blast.kills >= 4) api.unlock('multi'); }
      if (src === 'emp') { empKills++; if (empKills >= 4) api.unlock('emp'); }
    }
    let empKills = 0;
    function hurt(e, d, src, blast) { e.hp -= d; e.flash = 0.08; if (e.hp <= 0) killEnemy(e, src, blast); }
    function boom(x, y, R, kind, dmg, col) { blasts.push({ x, y, r: 2, max: R, t: 0, kind, dmg: dmg || 2, id: ++blastId, kills: 0, col: col || '#fff' }); }
    function structHit(T, e) {
      const o = T.o; if (!o || !o.alive) { api.fx.burst(e.x, e.y, '#f84', 10, 90, .5, 2); return; }
      o.alive = false; lostThisWave++; o.ammo = 0;
      boom(o.x, GY - 6, 60, 'nuke', 0, '#fda'); api.fx.burst(o.x, GY - 10, '#f94', 40, 220, 1.2, 4); api.fx.flash('#fff', .5); api.fx.shake(12); api.sfx('bigexplode');
      for (let i = 0; i < 8; i++) embers.push({ x: o.x + (rnd() - .5) * 40, t: rnd() * 6 });
      if (!cities.some(c => c.alive) && !ended) { ended = true; api.gameOver(false); }
    }
    function fireInterceptor(x, y) {
      let best = null, bd = 1e9; silos.forEach(s => { if (s.alive && s.ammo > 0) { const d = Math.abs(s.x - x); if (d < bd) { bd = d; best = s; } } });
      if (!best) { api.sfx('blip'); if (time - noAmmoT > 0.8) { noAmmoT = time; api.fx.text(x, y, 'NO AMMO', TH.hot, 12); } return; }
      best.ammo--; icCd = 0.12; const sx = best.x, sy = GY - 14, dx = x - sx, dy = y - sy, d = Math.hypot(dx, dy) || 1;
      inter.push({ x: sx, y: sy, tx: x, ty: y, vx: dx / d * 480, vy: dy / d * 480, sx, sy }); api.sfx('launch');
    }
    function doEMP() {
      if (empCd > 0 || energy < 45 || !cmdAlive()) { api.sfx('blip'); return; }
      energy -= 45; empCd = Math.max(5, 12 - lv.em * 1.5); empRing = { r: 0, max: 280 + lv.em * 50 }; empKills = 0;
      enemies.forEach(e => e.emp = false); api.fx.flash(TH.c, 0.3); api.sfx('warp'); api.fx.shake(6);
    }
    function aimDir() { return Math.atan2(cy - (GY - 22), cx - 400); }

    function update(dt) {
      time += dt; sweep += dt * 1.4; icCd -= dt; flCd -= dt;
      for (let i = 1; i <= 3; i++) if (api.pressed('Digit' + i) && unlockedThemes().indexOf(i - 1) >= 0 && false) { }
      if (api.pressed('KeyT')) { const u = unlockedThemes(); setTheme(u[(u.indexOf(themeIx) + 1) % u.length]); api.sfx('select'); }
      // cursor
      const m = api.mouse; if (m.x !== lastMx || m.y !== lastMy) { if (m.inside) { cx = m.x; cy = m.y; } lastMx = m.x; lastMy = m.y; }
      cx += api.axisX() * 380 * dt; cy += api.axisY() * 380 * dt; cx = Math.max(0, Math.min(W, cx)); cy = Math.max(0, Math.min(H, cy));
      const clickP = m.pressed || api.firePressed(), held = m.down || api.fire();
      for (let i = 0; i < 4; i++) if (api.pressed('Digit' + (i + 1))) { weapon = i; api.sfx('click'); }
      if (api.pressed('KeyE')) { weapon = (weapon + 1) % 4; api.sfx('click'); } if (api.pressed('KeyQ')) { weapon = (weapon + 3) % 4; api.sfx('click'); }
      const inPanel = m.inside && m.y >= PY && m.down;
      if (m.pressed && m.y >= PY && m.inside) { const i = ((m.x - 10) / 125) | 0; if (i >= 0 && i < 4 && m.x < 510) { weapon = i; api.sfx('click'); } }
      const fireOK = held && !(m.down && m.y >= PY) && state !== 'shop';
      const firePressedOK = clickP && !(m.pressed && m.y >= PY) && state !== 'shop';

      if (state === 'shop') return shopUpdate(dt, m);

      // weapons
      laserOn = false; laserEnd = null; api.setMusicSpeed(1 + Math.min(.5, enemies.length * 0.03));
      if (state !== 'clear' || true) {
        if (weapon === 0 && firePressedOK && icCd <= 0) fireInterceptor(cx, Math.min(cy, GY - 30));
        if (weapon === 3 && firePressedOK) doEMP();
        if (weapon === 1 && fireOK && cmdAlive() && flCd <= 0) {
          if (energy >= 0.8) {
            energy -= 0.8; flCd = Math.max(0.04, 0.1 - lv.fl * 0.012); const a = aimDir() + (rnd() - .5) * 0.07;
            flak.push({ x: 400 + Math.cos(a) * 20, y: GY - 22 + Math.sin(a) * 20, vx: Math.cos(a) * 640, vy: Math.sin(a) * 640, life: 0.8 }); api.sfx('shoot');
          }
        }
        if (weapon === 2 && fireOK && cmdAlive() && !overheat && energy > 0) {
          laserOn = true; energy -= 5 * dt; heat += (32 - lv.ls * 2) * dt; if (heat >= 100) { overheat = true; api.sfx('alarm'); api.fx.text(400, GY - 60, 'OVERHEAT', TH.hot, 16); }
        }
      }
      if (!laserOn) { heat = Math.max(0, heat - (20 + lv.ls * 5) * dt * (overheat ? 0.8 : 1)); if (overheat && heat <= 35) overheat = false; }
      empCd -= dt; energy = Math.min(maxEnergy(), energy + regen() * dt); if (energy < 0) energy = 0;
      if (laserOn) {
        const a = aimDir(), ca = Math.cos(a), sa = Math.sin(a); let bestT = 540, hitE = null;
        for (const e of enemies) { const rx = e.x - 400, ry = e.y - (GY - 22), p = rx * ca + ry * sa; if (p < 12 || p > 540) continue; const perp = Math.abs(-rx * sa + ry * ca); if (perp < e.r + 5 && p < bestT) { bestT = p; hitE = e; } }
        laserEnd = { x: 400 + ca * bestT, y: GY - 22 + sa * bestT, hit: !!hitE };
        if (hitE) { hurt(hitE, (2.2 + lv.ls * 0.6) * dt, 'laser'); if (rnd() < 0.5) api.fx.burst(laserEnd.x, laserEnd.y, '#fff', 1, 60, .25, 2); }
        if ((time * 12 | 0) % 3 === 0 && !api.over) { }
      }
      // interceptors
      for (let i = inter.length - 1; i >= 0; i--) {
        const p = inter[i], d = Math.hypot(p.tx - p.x, p.ty - p.y), s = 480 * dt;
        if (d <= s) { boom(p.tx, p.ty, blastR(), 'ic', 2, '#bfe'); inter.splice(i, 1); api.sfx('explode'); }
        else { p.x += p.vx * dt; p.y += p.vy * dt; if (rnd() < 0.5) api.fx.burst(p.x, p.y, '#cfd', 1, 20, .3, 1.5); }
      }
      // flak
      for (let i = flak.length - 1; i >= 0; i--) {
        const f = flak[i]; f.x += f.vx * dt; f.y += f.vy * dt; f.life -= dt; let det = f.life <= 0 || f.y < -10 || f.x < -10 || f.x > W + 10;
        if (!det) for (const e of enemies) if (Math.hypot(e.x - f.x, e.y - f.y) < e.r + 12) { det = true; break; }
        if (det) { boom(f.x, f.y, 24 + lv.fl * 3, 'fl', 1 + (lv.fl > 2 ? 1 : 0) * 0.5, '#fd8'); flak.splice(i, 1); }
      }
      // blasts
      for (let i = blasts.length - 1; i >= 0; i--) {
        const b = blasts[i]; b.t += dt; const grow = b.kind === 'nuke' ? 0.5 : 0.22; b.r = b.max * Math.min(1, b.t / grow);
        const life = b.kind === 'fl' ? 0.28 : b.kind === 'nuke' ? 1.4 : 0.85;
        if (b.dmg > 0 && b.t < life * 0.8) for (let j = enemies.length - 1; j >= 0; j--) { const e = enemies[j]; if (e.hit !== b.id && Math.hypot(e.x - b.x, e.y - b.y) < b.r + e.r) { e.hit = b.id; hurt(e, b.dmg, b.kind === 'fl' ? 'flak' : 'ic', b); } }
        if (b.t > life) blasts.splice(i, 1);
      }
      // emp
      if (empRing) {
        empRing.r += 420 * dt;
        for (let j = enemies.length - 1; j >= 0; j--) {
          const e = enemies[j]; if (e.emp) continue; if (Math.hypot(e.x - 400, e.y - GY) < empRing.r) {
            e.emp = true;
            if (e.type === 'icbm' || e.type === 'warhead' || e.type === 'mirv') { e.slow = 4; api.fx.burst(e.x, e.y, TH.c, 6, 60, .5, 2); }
            else { api.fx.burst(e.x, e.y, TH.c, 10, 100, .6, 2); killEnemy(e, 'emp'); }
          }
        }
        if (empRing.r > empRing.max) empRing = null;
      }
      // enemies
      for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i]; e.t += dt; e.flash -= dt; if (e.slow > 0) e.slow -= dt; const k = e.slow > 0 ? 0.45 : 1;
        if (e.type === 'bomber') {
          e.x += e.vx * k * dt; e.bt -= dt;
          if (e.bt <= 0) { for (const T of targets()) if (Math.abs(T.x - e.x) < 14 + (e.slow > 0 ? 0 : 0)) { e.bt = 0.55; spawn('bomb', { x: e.x, y: e.y + 10, target: T }); api.sfx('drop'); break; } }
          if ((e.vx > 0 && e.x > W + 60) || (e.vx < 0 && e.x < -60)) { enemies.splice(i, 1); }
          continue;
        }
        e.x += e.vx * k * dt; e.y += e.vy * k * dt;
        if (e.type === 'bomb') { if (e.y >= GY - 4) { enemies.splice(i, 1); const T = targets().find(q => Math.abs(q.x - e.x) < 20); if (T) structHit(T, e); else boom(e.x, GY, 22, 'nuke', 0); api.fx.burst(e.x, GY, '#f94', 10, 100, .5, 3); } continue; }
        if (e.type === 'mirv' && e.y >= e.splitY) {
          enemies.splice(i, 1); api.sfx('zap'); api.fx.ring(e.x, e.y, '#fff', 30, .4);
          for (let k2 = 0; k2 < e.n; k2++) spawn('warhead', { x: e.x, y: e.y });
          continue;
        }
        if (e.type === 'stealth') { const a = Math.atan2(e.y - GY, e.x - 400); let d = (sweep - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; if (Math.abs(d) < 0.14) e.seen = time; }
        if (e.type === 'cruise' || e.y >= GY - 6 || (e.type === 'cruise' && Math.abs(e.x - e.T.x) < 6)) {
          const hitGround = e.y >= GY - 8, hitX = e.type === 'cruise' && Math.abs(e.x - e.T.x) < 8 && e.y > GY - 40;
          if (hitGround || hitX) { enemies.splice(i, 1); if (e.real) structHit(e.T, e); else { api.fx.burst(e.x, e.y, TH.c, 8, 70, .5, 2); api.sfx('hit'); } }
        }
      }
      // spawning / flow
      if (state === 'intro') { stT -= dt; if (stT <= 0) state = 'play'; }
      else if (state === 'play') {
        waveT += dt; while (queue.length && queue[0].t <= waveT) { const q = queue.shift(); spawn(q.type, q.o); }
        if (!queue.length && !enemies.length && !ended) {
          state = 'clear'; stT = 2.8;
          const alive = cities.filter(c => c.alive).length, bonus = 40 * wave + alive * 30;
          api.addScore(bonus * 2); addCredits(bonus); api.fx.text(W / 2, 200, 'WAVE CLEARED', TH.c, 26); api.fx.text(W / 2, 232, '+' + bonus + ' CREDITS', TH.warn, 16); api.sfx('win');
          if (wave >= 5) { api.unlock('wave5'); unlockTheme(1); } if (wave >= 10) unlockTheme(2);
          if (wave >= 3 && lostThisWave === 0) api.unlock('perfect');
        }
      } else if (state === 'clear') {
        stT -= dt;
        if (stT <= 0) {
          if (mode === 'campaign' && wave >= 12) { api.unlock('win'); unlockTheme(1); unlockTheme(2); ended = true; api.gameOver(true); }
          else { state = 'shop'; api.sfx('powerup'); }
        }
      }
      api.hud.extra = 'CREDITS ' + credits;
    }
    // ---- shop ----
    function upCost(id) { return 70 + 60 * lv[id]; }
    function repairList() { const a = []; if (mode === 'ironman') { silos.forEach((s, i) => { if (!s.alive) a.push({ o: s, cost: 90, n: i === 1 ? 'COMMAND BUNKER' : 'SILO' }); }); return a; } cities.forEach((c, i) => { if (!c.alive) a.push({ o: c, cost: 120, n: 'CITY ' + (i + 1) }); }); silos.forEach((s, i) => { if (!s.alive) a.push({ o: s, cost: 90, n: i === 1 ? 'COMMAND BUNKER' : 'SILO' }); }); return a; }
    function buyUp(id) { if (lv[id] >= 5) return; const c = upCost(id); if (credits < c) { api.sfx('blip'); return; } credits -= c; lv[id]++; api.sfx('powerup'); api.fx.text(W / 2, 100, UPG.find(u => u.id === id).n + ' LV ' + lv[id], TH.c, 16); }
    function buyRepair(r) { if (credits < r.cost) { api.sfx('blip'); return; } credits -= r.cost; r.o.alive = true; if (r.o.ammo !== undefined) r.o.ammo = 0; api.sfx('coin'); api.fx.burst(r.o.x, GY - 20, TH.c, 16, 80, .8, 2); }
    function shopUpdate(dt, m) {
      api.hud.extra = 'CREDITS ' + credits; hover = -1;
      for (let i = 0; i < shopRects.length; i++) { const r = shopRects[i]; if (m.x >= r.x && m.x < r.x + r.w && m.y >= r.y && m.y < r.y + r.h) hover = i; }
      const act = (r) => { if (r.kind === 'up') buyUp(r.id); else if (r.kind === 'rep') buyRepair(r.r); else if (r.kind === 'go') { buildWave(); } };
      if (m.pressed && hover >= 0) act(shopRects[hover]);
      for (let i = 0; i < 5; i++) if (api.pressed('Digit' + (i + 1))) buyUp(UPG[i].id);
      if (api.pressed('KeyR')) repairList().forEach(buyRepair);
      if (api.pressed('Enter') || api.pressed('Space')) buildWave();
    }
    function drawShop(g) {
      g.fillStyle = 'rgba(0,10,5,0.9)'; g.fillRect(0, 0, W, H); shopRects = [];
      api.text('FIELD HQ  -  WAVE ' + wave + ' COMPLETE', W / 2, 36, 22, TH.c, 'center', true);
      api.text('CREDITS ' + credits, W / 2, 64, 16, TH.warn, 'center', false);
      UPG.forEach((u, i) => {
        const x = 40, y = 90 + i * 56, w = 440, h = 48, r = { x, y, w, h, kind: 'up', id: u.id }; shopRects.push(r);
        const mx = lv[u.id] >= 5, can = credits >= upCost(u.id) && !mx, hv = hover === shopRects.length - 1;
        g.fillStyle = hv ? TH.d : 'rgba(0,0,0,.4)'; rr(g, x, y, w, h, 6); g.fill(); g.strokeStyle = can ? TH.c : TH.d; g.lineWidth = 2; g.stroke();
        api.text((i + 1) + '  ' + u.n, x + 12, y + 17, 14, can ? TH.c : '#789', 'left', false); api.text(u.d, x + 12, y + 36, 10, '#8a9', 'left', false);
        for (let k = 0; k < 5; k++) { g.fillStyle = k < lv[u.id] ? TH.c : TH.d; g.fillRect(x + 250 + k * 16, y + 12, 12, 10); }
        api.text(mx ? 'MAX' : upCost(u.id) + ' CR', x + w - 12, y + 34, 13, mx ? TH.c : can ? TH.warn : '#765', 'right', false);
      });
      const rl = repairList(); api.text('REPAIRS (R = all)', 650, 100, 13, TH.c, 'center', false);
      if (!rl.length) api.text(mode === 'ironman' ? 'IRONMAN: cities are lost for good' : 'ALL SYSTEMS INTACT', 650, 140, 11, '#8a9', 'center', false);
      rl.slice(0, 8).forEach((rp, i) => {
        const x = 510, y = 114 + i * 36, w = 270, h = 30; shopRects.push({ x, y, w, h, kind: 'rep', r: rp }); const can = credits >= rp.cost, hv = hover === shopRects.length - 1;
        g.fillStyle = hv ? TH.d : 'rgba(0,0,0,.4)'; rr(g, x, y, w, h, 5); g.fill(); g.strokeStyle = can ? TH.c : TH.d; g.stroke();
        api.text('REBUILD ' + rp.n, x + 10, y + 19, 11, can ? TH.c : '#789', 'left', false); api.text(rp.cost + ' CR', x + w - 10, y + 19, 11, can ? TH.warn : '#765', 'right', false);
      });
      const bx = 280, by = 400 + 30, bw = 240, bh = 46; shopRects.push({ x: bx, y: by, w: bw, h: bh, kind: 'go' }); const hv = hover === shopRects.length - 1;
      g.fillStyle = hv ? TH.c : TH.d; rr(g, bx, by, bw, bh, 8); g.fill(); g.strokeStyle = TH.c; g.stroke();
      api.text('LAUNCH WAVE ' + (wave + 1) + '  [ENTER]', bx + bw / 2, by + 29, 14, hv ? TH.bg : TH.c, 'center', false);
      api.text('Interceptor ammo and energy refill automatically. T: radar theme (' + TH.name + ')', W / 2, 520, 11, '#789', 'center', false);
    }
    // ---- drawing ----
    function makeBg() {
      bgCanvas = bgCanvas || document.createElement('canvas'); bgCanvas.width = W; bgCanvas.height = H; const g = bgCanvas.getContext('2d'); bgTheme = themeIx;
      g.fillStyle = TH.bg; g.fillRect(0, 0, W, H);
      const gr = g.createRadialGradient(400, GY, 50, 400, GY, 600); gr.addColorStop(0, TH.d); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = 0.5; g.fillStyle = gr; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
      g.strokeStyle = TH.d; g.lineWidth = 1;
      for (let x = 0; x <= W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, GY); g.stroke(); } for (let y = 0; y <= GY; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      g.lineWidth = 1.5; for (let r = 100; r < 800; r += 100) { g.beginPath(); g.arc(400, GY, r, Math.PI, TAU); g.stroke(); g.fillStyle = TH.d; g.font = '10px monospace'; g.fillText(r + 'km', 400 + r - 20, GY - 4); }
      g.fillStyle = '#000'; g.fillRect(0, GY, W, H - GY); g.strokeStyle = TH.c; g.lineWidth = 2; g.beginPath(); g.moveTo(0, GY); g.lineTo(W, GY); g.stroke();
      g.globalAlpha = 0.25; g.strokeStyle = TH.c; g.beginPath(); g.moveTo(0, GY + 3); g.lineTo(W, GY + 3); g.stroke(); g.globalAlpha = 1;
    }
    function draw(g) {
      if (bgTheme !== themeIx || !bgCanvas) makeBg(); g.drawImage(bgCanvas, 0, 0);
      // radar sweep
      for (let i = 0; i < 10; i++) { g.strokeStyle = TH.c; g.globalAlpha = 0.16 - i * 0.015; g.lineWidth = 5; g.beginPath(); g.moveTo(400, GY); g.lineTo(400 + Math.cos(sweep - i * 0.05) * 900, GY + Math.sin(sweep - i * 0.05) * 900); g.stroke(); } g.globalAlpha = 1;
      // structures
      cities.forEach(c => {
        if (c.alive) { g.fillStyle = '#000'; g.strokeStyle = TH.c; g.lineWidth = 1.5; for (const [bx, w, h] of c.b) { g.fillRect(c.x + bx, GY - h, w, h); g.strokeRect(c.x + bx, GY - h, w, h); g.fillStyle = TH.c; for (let wy = GY - h + 3; wy < GY - 3; wy += 6) if (((wy * 7 + bx * 3) | 0) % 3) g.fillRect(c.x + bx + 2, wy, 2, 2); g.fillStyle = '#000'; } }
        else { g.fillStyle = TH.d; for (let k = 0; k < 6; k++) g.fillRect(c.x - 24 + k * 8, GY - 3 - (k * 5 + c.rub | 0) % 6, 7, 4 + k % 3); }
      });
      embers.forEach(e => { const a = 0.4 + 0.4 * Math.sin(time * 6 + e.t); g.fillStyle = 'rgba(255,120,40,' + a + ')'; g.fillRect(e.x, GY - 2 - (time * 8 + e.t * 5) % 22, 2, 2); });
      silos.forEach(s => {
        if (s.alive) {
          g.fillStyle = '#000'; g.strokeStyle = TH.c; g.lineWidth = 2; g.beginPath(); g.arc(s.x, GY, s.cmd ? 28 : 20, Math.PI, TAU); g.closePath(); g.fill(); g.stroke();
          if (s.cmd) { g.save(); g.translate(400, GY - 22); g.rotate(aimDir()); g.fillStyle = TH.c; g.fillRect(0, -3, 24, 6); g.fillStyle = '#000'; g.fillRect(6, -1.5, 14, 3); g.restore(); g.fillStyle = TH.c; g.beginPath(); g.arc(400, GY - 22, 6, 0, TAU); g.fill(); }
          else { g.fillStyle = TH.c; for (let k = 0; k < Math.min(s.ammo, 12); k++) g.fillRect(s.x - 15 + (k % 6) * 5, GY - 8 - ((k / 6) | 0) * 5, 3, 3); }
        } else { g.fillStyle = TH.d; g.fillRect(s.x - 22, GY - 5, 44, 5); g.fillStyle = 'rgba(255,100,30,.5)'; g.fillRect(s.x - 6 + Math.sin(time * 5) * 3, GY - 9, 4, 4); }
      });
      g.globalCompositeOperation = 'lighter';
      // enemy trails & heads
      for (const e of enemies) {
        if (e.type === 'bomber') {
          const a = e.slow > 0 ? .5 : 1; g.fillStyle = e.flash > 0 ? '#fff' : '#f95'; g.globalAlpha = a; const d = e.vx > 0 ? 1 : -1;
          g.beginPath(); g.moveTo(e.x + 18 * d, e.y); g.lineTo(e.x - 14 * d, e.y - 5); g.lineTo(e.x - 18 * d, e.y - 9); g.lineTo(e.x - 18 * d, e.y + 9); g.lineTo(e.x - 14 * d, e.y + 5); g.closePath(); g.fill();
          g.fillRect(e.x - 4, e.y - 14, 8, 28); g.globalAlpha = 1; continue;
        }
        if (e.type === 'bomb') { g.fillStyle = '#fa6'; g.beginPath(); g.arc(e.x, e.y, 4, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,160,90,.5)'; g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(e.x, e.y - 14); g.stroke(); continue; }
        let al = 1; if (e.type === 'stealth') al = Math.max(e.y > 400 ? 0.5 : 0, 1 - (time - e.seen) / 1.4) * 0.9 + (e.slow > 0 ? .15 : 0);
        if (al <= 0.02) continue;
        const col = e.type === 'cruise' ? '#fd5' : e.type === 'decoy' ? TH.c : e.type === 'stealth' ? '#c8f' : e.type === 'mirv' ? '#f8f' : '#f75';
        g.globalAlpha = al * (e.type === 'decoy' ? 0.55 : 0.6); g.strokeStyle = col; g.lineWidth = e.type === 'mirv' ? 4 : 2.5;
        if (e.type === 'decoy') g.setLineDash([6, 6]); g.beginPath(); g.moveTo(e.sx, e.sy); g.lineTo(e.x, e.y); g.stroke(); if (e.type === 'decoy') g.setLineDash([]);
        g.globalAlpha = al; g.fillStyle = e.flash > 0 ? '#fff' : col; g.beginPath(); g.arc(e.x, e.y, e.r * (e.type === 'cruise' ? .75 : 0.75), 0, TAU); g.fill();
        g.globalAlpha = al * 0.35; g.beginPath(); g.arc(e.x, e.y, e.r * 1.9, 0, TAU); g.fill(); g.globalAlpha = 1;
        if (e.slow > 0) { g.strokeStyle = TH.c; g.lineWidth = 1; g.beginPath(); g.arc(e.x, e.y, e.r + 5 + Math.sin(time * 20) * 1.5, 0, TAU); g.stroke(); }
      }
      // interceptors
      g.strokeStyle = TH.c; g.lineWidth = 2; for (const p of inter) { g.globalAlpha = .5; g.beginPath(); g.moveTo(p.sx, p.sy); g.lineTo(p.x, p.y); g.stroke(); g.globalAlpha = 1; g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x, p.y, 3, 0, TAU); g.fill(); g.strokeStyle = TH.c; g.beginPath(); g.moveTo(p.tx - 5, p.ty - 5); g.lineTo(p.tx + 5, p.ty + 5); g.moveTo(p.tx + 5, p.ty - 5); g.lineTo(p.tx - 5, p.ty + 5); g.stroke(); }
      g.fillStyle = '#fe9'; for (const f of flak) { g.beginPath(); g.arc(f.x, f.y, 2.2, 0, TAU); g.fill(); g.globalAlpha = .3; g.beginPath(); g.arc(f.x, f.y, 5, 0, TAU); g.fill(); g.globalAlpha = 1; }
      // blasts
      for (const b of blasts) {
        const life = b.kind === 'fl' ? 0.28 : b.kind === 'nuke' ? 1.4 : 0.85, a = Math.max(0, 1 - b.t / life);
        const gr = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r); gr.addColorStop(0, 'rgba(255,255,255,' + a + ')'); gr.addColorStop(0.6, (b.kind === 'nuke' ? 'rgba(255,140,50,' : b.kind === 'fl' ? 'rgba(255,220,120,' : 'rgba(120,255,190,') + a * 0.6 + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(b.x, b.y, b.r, 0, TAU); g.fill();
        if (b.kind === 'ic') { g.strokeStyle = 'rgba(200,255,230,' + a + ')'; g.lineWidth = 2; g.beginPath(); g.arc(b.x, b.y, b.r, 0, TAU); g.stroke(); }
      }
      if (empRing) { g.strokeStyle = TH.c; g.globalAlpha = 1 - empRing.r / empRing.max; g.lineWidth = 8; g.beginPath(); g.arc(400, GY, empRing.r, Math.PI, TAU); g.stroke(); g.lineWidth = 22; g.globalAlpha *= .25; g.stroke(); g.globalAlpha = 1; }
      if (laserOn && laserEnd) { g.strokeStyle = '#f66'; g.lineWidth = 8; g.globalAlpha = .3; g.beginPath(); g.moveTo(400, GY - 22); g.lineTo(laserEnd.x, laserEnd.y); g.stroke(); g.globalAlpha = 1; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke(); if (laserEnd.hit) { g.fillStyle = '#fff'; g.beginPath(); g.arc(laserEnd.x, laserEnd.y, 6 + Math.random() * 3, 0, TAU); g.fill(); } }
      g.globalCompositeOperation = 'source-over';
      // crosshair
      if (state !== 'shop') {
        g.strokeStyle = weapon === 2 ? '#f77' : TH.c; g.lineWidth = 1.5; g.globalAlpha = 0.9;
        if (weapon === 0) { g.beginPath(); g.arc(cx, cy, blastR(), 0, TAU); g.globalAlpha = .35; g.stroke(); g.globalAlpha = 1; }
        g.beginPath(); g.moveTo(cx - 12, cy); g.lineTo(cx - 4, cy); g.moveTo(cx + 4, cy); g.lineTo(cx + 12, cy); g.moveTo(cx, cy - 12); g.lineTo(cx, cy - 4); g.moveTo(cx, cy + 4); g.lineTo(cx, cy + 12); g.stroke(); g.globalAlpha = 1;
      }
      // banners
      if (state === 'intro') api.text('INCOMING', W / 2, 150 + Math.sin(time * 10) * 2, 18, TH.hot, 'center', true);
      if (!cmdAlive()) api.text('COMMAND BUNKER DOWN - FLAK / LASER / EMP OFFLINE', W / 2, 60, 12, TH.hot, 'center', false);
      drawPanel(g);
      if (state === 'shop') drawShop(g);
    }
    function drawPanel(g) {
      g.fillStyle = '#010806'; g.fillRect(0, PY, W, H - PY); g.strokeStyle = TH.d; g.lineWidth = 2; g.beginPath(); g.moveTo(0, PY); g.lineTo(W, PY); g.stroke();
      for (let i = 0; i < 4; i++) {
        const x = 10 + i * 125, y = PY + 6, w = 118, h = 42, sel = weapon === i, off = i > 0 && !cmdAlive();
        g.fillStyle = sel ? TH.d : '#000'; rr(g, x, y, w, h, 5); g.fill(); g.strokeStyle = off ? '#522' : sel ? TH.c : TH.d; g.lineWidth = sel ? 2.5 : 1.5; g.stroke();
        api.text(WEAPONS[i].k + ' ' + WEAPONS[i].n, x + 8, y + 15, 12, off ? '#744' : sel ? TH.c : '#789', 'left', false);
        let frac = 0, txt = '';
        if (i === 0) { const tot = silos.reduce((a, s) => a + (s.alive ? s.ammo : 0), 0); frac = tot / Math.max(1, silos.filter(s => s.alive).length * siloCap()); txt = tot + ' RDS'; }
        else if (i === 1) { frac = energy / maxEnergy(); txt = 'ENERGY'; }
        else if (i === 2) { frac = 1 - heat / 100; txt = overheat ? 'OVERHEAT' : 'HEAT ' + (heat | 0) + '%'; }
        else { frac = empCd > 0 ? 1 - empCd / 12 : 1; txt = empCd > 0 ? 'CHARGING' : 'READY'; }
        g.fillStyle = '#123'; g.fillRect(x + 8, y + 24, w - 16, 5); g.fillStyle = (i === 2 && overheat) ? TH.hot : off ? '#522' : TH.c; g.fillRect(x + 8, y + 24, (w - 16) * Math.max(0, Math.min(1, frac)), 5);
        api.text(txt, x + 8, y + 38, 9, '#789', 'left', false);
      }
      const ex = 530; api.text('ENERGY', ex, PY + 18, 10, TH.c, 'left', false); g.fillStyle = '#123'; g.fillRect(ex + 55, PY + 10, 200, 9); g.fillStyle = TH.c; g.fillRect(ex + 55, PY + 10, 200 * energy / maxEnergy(), 9);
      api.text('HEAT', ex, PY + 36, 10, overheat ? TH.hot : TH.c, 'left', false); g.fillStyle = '#123'; g.fillRect(ex + 55, PY + 28, 200, 9); g.fillStyle = heat > 70 ? TH.hot : TH.warn; g.fillRect(ex + 55, PY + 28, 2 * heat, 9);
      api.text('CITIES ' + cities.filter(c => c.alive).length + '/6', ex, PY + 49, 9, '#8a9', 'left', false);
    }
    api.hud.lives = null; api.hud.level = 0; api.hud.extra = 'CREDITS 0';
    buildWave(); state = 'intro';
    return { update, draw };
  }
});
})();
