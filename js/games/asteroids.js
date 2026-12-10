(function () {
const TAU = Math.PI * 2, W = 800, H = 570;
const SHIPS = [
  { name: 'DART', col: '#4ff', pts: [[14, 0], [-10, 9], [-5, 0], [-10, -9]], need: null },
  { name: 'MANTA', col: '#fa4', pts: [[15, 0], [2, 4], [-12, 13], [-6, 0], [-12, -13], [2, -4]], need: 'Score 5000 in one run' },
  { name: 'COMET', col: '#f6f', pts: [[16, 0], [4, 7], [-4, 12], [-9, 5], [-6, 0], [-9, -5], [-4, -12], [4, -7]], need: 'Reach wave 5' }
];
const PUPS = {
  S: { col: '#4af', name: 'SHIELD' }, T: { col: '#fd4', name: 'TRIPLE' }, R: { col: '#f64', name: 'RAPID' },
  B: { col: '#f4f', name: 'BOMB' }, H: { col: '#6f8', name: 'HYPER' }
};
const PK = Object.keys(PUPS);

function glowPath(g, pts, close, col, w, ox, oy, rot, sc) {
  const c = Math.cos(rot || 0), s = Math.sin(rot || 0); sc = sc || 1;
  g.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const px = pts[i][0] * sc, py = pts[i][1] * sc;
    const x = ox + px * c - py * s, y = oy + px * s + py * c;
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  if (close) g.closePath();
  g.strokeStyle = col; g.lineJoin = 'round';
  g.globalAlpha = 0.22; g.lineWidth = w * 4; g.stroke();
  g.globalAlpha = 1; g.lineWidth = w; g.stroke();
}
function mkRockShape(n, rnd) {
  const pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * TAU, r = 0.74 + rnd() * 0.42; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
  return pts;
}

Arcade.register({
  id: 'asteroids', name: 'ASTEROIDS', category: 'space', color: '#4ff',
  tagline: 'Glowing vector survival among the rocks',
  modes: [
    { id: 'classic', name: 'CLASSIC', desc: 'Clear every wave. A warlord boss arrives every 5th wave.' },
    { id: 'survival', name: 'SURVIVAL', desc: 'One life. Endless rocks, ever faster. How long can you last?' },
    { id: 'armada', name: 'ARMADA', desc: 'Hunter fighters and saucers swarm you. Rocks are scenery.' }
  ],
  instructions: [
    'Pilot a drifting ship through an asteroid field. Your ship keeps its momentum, so thrust, turn and shoot while sliding. Everything wraps around the screen edges.',
    'Shoot rocks to split them: large to medium to small. Smaller rocks score more. Big saucers fire randomly; small saucers aim at you and are worth 1000.',
    'Destroy saucers to drop power-ups. S = shield, T = triple shot, R = rapid fire, B = smart bomb (press B or DOWN), H = hyperspace charge (safe jump with X).',
    'Hyperspace without a charge is risky. Chain kills quickly for bonus points. In CLASSIC a boss warlord arrives every fifth wave. In ARMADA, hunters chase you down.',
    'Press 1-3 to change ship skin once unlocked: MANTA (score 5000 in a run), COMET (reach wave 5).'
  ],
  controls: [['LEFT / RIGHT', 'Rotate'], ['UP / W', 'Thrust'], ['SPACE / Z', 'Fire'], ['X / SHIFT', 'Hyperspace'], ['B / DOWN', 'Smart bomb'], ['1 2 3', 'Ship skin']],
  achievements: [
    { id: 'first', name: 'Rock Breaker', desc: 'Destroy an asteroid' },
    { id: 'ace', name: 'Saucer Sniper', desc: 'Destroy a small saucer' },
    { id: 'wave5', name: 'Veteran', desc: 'Reach wave 5' },
    { id: 'boss', name: 'Warlord Down', desc: 'Defeat a boss' },
    { id: 'score10k', name: 'Ten Thousand', desc: 'Score 10,000 points' },
    { id: 'bomb', name: 'Big Bang', desc: 'Use a smart bomb' },
    { id: 'hyper', name: 'Quantum Leap', desc: 'Use a hyperspace charge' },
    { id: 'combo', name: 'Chain Reaction', desc: 'Destroy 6 things within 2 seconds' },
    { id: 'clean', name: 'Untouchable', desc: 'Clear a wave 3+ without losing a life' },
    { id: 'survivor', name: 'Survivor', desc: 'Last 150 seconds in SURVIVAL' },
    { id: 'hunter', name: 'Armada Ace', desc: 'Reach wave 4 in ARMADA' }
  ],
  music: {
    bpm: 132, root: 45, wave: 'sawtooth', bassWave: 'square', stepsPerBeat: 2, vol: 0.8,
    lead: [0, null, 3, null, 7, null, 3, null, 0, null, 5, null, 7, 10, 7, null, 12, null, 10, null, 7, null, 3, null, 5, null, 3, 0, null, -2, 0, null],
    bass: [0, null, 0, 0, null, 0, -2, null, -4, null, -4, -4, null, -4, -5, null],
    perc: 'k.h.s.hhk.h.s.h.'
  },
  art(g, t) {
    const gr = g.createRadialGradient(400, 220, 20, 400, 220, 500); gr.addColorStop(0, '#102244'); gr.addColorStop(1, '#030610');
    g.fillStyle = gr; g.fillRect(0, 0, 800, 600);
    for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(180,220,255,' + (0.2 + 0.5 * ((i * 7) % 5) / 5) + ')'; g.fillRect((i * 137) % 800, (i * 59) % 600, 2, 2); }
    g.globalCompositeOperation = 'lighter';
    const rr = (x, y, r, sd, col) => { const rnd = (() => { let s = sd; return () => (s = (s * 9301 + 49297) % 233280) / 233280; })(); glowPath(g, mkRockShape(11, rnd), true, col, 3, x, y, t * 0.3 * (sd % 2 ? 1 : -1) + sd, r); };
    rr(190 + Math.sin(t * .5) * 10, 230, 80, 3, '#6cf'); rr(610, 200 + Math.cos(t * .6) * 10, 95, 5, '#8af'); rr(470, 300, 38, 7, '#7df'); rr(95, 130, 30, 9, '#9cf'); rr(720, 320, 28, 2, '#6ef');
    const sx = 400 + Math.sin(t * .8) * 20, sy = 210 + Math.cos(t * 1.1) * 12;
    glowPath(g, SHIPS[1].pts, true, '#fa4', 4, sx, sy, -0.3 + Math.sin(t) * .1, 3.2);
    const fl = 14 + Math.sin(t * 30) * 4; glowPath(g, [[-8, -4], [-fl, 0], [-8, 4]], false, '#f84', 3, sx, sy, -0.3 + Math.sin(t) * .1, 3.2);
    for (let i = 0; i < 3; i++) { const d = ((t * 200 + i * 90) % 280); g.fillStyle = '#ff8'; g.beginPath(); g.arc(sx + 50 + d * 0.95, sy - 15 - d * 0.3, 3, 0, TAU); g.fill(); }
    glowPath(g, [[-18, 0], [-10, -8], [10, -8], [18, 0], [10, 8], [-10, 8], [-18, 0], [18, 0]], false, '#f66', 2.5, 650 + Math.sin(t) * 30, 100, 0, 1.6);
    g.globalCompositeOperation = 'source-over';
  },
  create(api, modeId) {
    const mode = modeId || 'classic', dm = api.diffMul;
    const rnd = Math.random;
    const ownedShips = () => api.save.get('ships', [0]);
    let skin = api.save.get('skin', 0); if (ownedShips().indexOf(skin) < 0) skin = 0;
    const ship = { x: W / 2, y: H / 2, vx: 0, vy: 0, a: -Math.PI / 2, alive: true, inv: 2.5, resp: 0, shield: 0, triple: 0, rapid: 0, cool: 0, hcool: 0 };
    let bullets = [], rocks = [], foes = [], pups = [], ebul = [], novas = [], boss = null;
    let clearing = false, wave = 0, lives = mode === 'survival' ? 1 : Math.round(4 - dm * 1) + (api.diff === 0 ? 1 : 0), bombs = 1, hyper = 0;
    let waveDelay = 1.2, time = 0, saucerT = 14, nextLife = 10000, hitThisWave = false, comboT = 0, combo = 0, spawnT = 2, gTime = 0, sTier = 0;
    const stars = []; for (let i = 0; i < 90; i++) stars.push({ x: rnd() * W, y: rnd() * H, z: 0.2 + rnd() * 0.8 });
    const thrustFx = { t: 0 };

    function unlockShip(i) { const o = ownedShips(); if (o.indexOf(i) < 0) { o.push(i); api.save.set('ships', o); api.fx.text(W / 2, 140, 'SHIP UNLOCKED: ' + SHIPS[i].name, SHIPS[i].col, 20); api.sfx('powerup'); } }
    function addRock(size, x, y, vx, vy) {
      const n = 9 + (rnd() * 4 | 0), sh = mkRockShape(n, rnd);
      const r = size === 3 ? 42 : size === 2 ? 24 : 12;
      rocks.push({ size, r, x, y, vx, vy, a: rnd() * TAU, va: (rnd() - 0.5) * 1.6, sh });
    }
    function spawnRockEdge(size, speedMul) {
      let x, y; if (rnd() < 0.5) { x = rnd() < 0.5 ? -30 : W + 30; y = rnd() * H; } else { y = rnd() < 0.5 ? -30 : H + 30; x = rnd() * W; }
      const a = Math.atan2(H / 2 - y + (rnd() - 0.5) * 300, W / 2 - x + (rnd() - 0.5) * 300), sp = (35 + wave * 4 + rnd() * 25) * dm * (speedMul || 1) * (size === 3 ? 1 : size === 2 ? 1.35 : 1.7);
      addRock(size, x, y, Math.cos(a) * sp, Math.sin(a) * sp);
    }
    function startWave() {
      wave++; hitThisWave = false; api.hud.level = wave;
      if (wave >= 5) { api.unlock('wave5'); unlockShip(2); }
      if (mode === 'armada' && wave >= 4) api.unlock('hunter');
      const msg = 'WAVE ' + wave; api.fx.text(W / 2, H / 2 - 60, msg, '#fff', 26);
      if (mode === 'classic') {
        if (wave % 5 === 0) { spawnBoss(); for (let i = 0; i < 3; i++) spawnRockEdge(2); }
        else for (let i = 0; i < Math.min(3 + wave, 11); i++) spawnRockEdge(3);
      } else if (mode === 'armada') {
        for (let i = 0; i < 2; i++) spawnRockEdge(3, 0.7);
        const n = Math.min(2 + wave, 9);
        for (let i = 0; i < n; i++) spawnFoe(i % 4 === 3 && wave > 1 ? 'small' : (i % 3 === 2 ? 'big' : 'fighter'));
        if (wave % 4 === 0) spawnBoss();
      }
      api.sfx('start');
    }
    function spawnBoss() {
      const lvl = Math.max(1, mode === 'armada' ? wave / 4 : wave / 5);
      boss = { x: W / 2, y: -60, hp: 34 + lvl * 14, max: 34 + lvl * 14, t: 0, fire: 2, spawn: 6, r: 40, lvl, flash: 0 };
      api.fx.text(W / 2, 180, 'WARLORD INCOMING', '#f55', 22); api.sfx('alarm');
    }
    function spawnFoe(kind) {
      const left = rnd() < 0.5, y = 40 + rnd() * (H - 80);
      const f = { kind, x: kind === 'fighter' ? (rnd() < .5 ? -20 : W + 20) : (left ? -25 : W + 25), y: kind === 'fighter' ? y : y, vx: 0, vy: 0, dir: left ? 1 : -1, t: rnd() * 6, fire: 1 + rnd() * 1.5, a: 0, hp: 1, r: kind === 'small' ? 11 : kind === 'big' ? 20 : 13 };
      if (kind !== 'fighter') f.vx = f.dir * (kind === 'small' ? 120 : 85) * dm;
      if (kind === 'fighter') { f.hp = wave > 4 ? 2 : 1; f.a = rnd() * TAU; }
      foes.push(f);
    }
    function dropPup(x, y) { const k = PK[rnd() * PK.length | 0]; pups.push({ x, y, k, life: 11, vx: (rnd() - .5) * 30, vy: (rnd() - .5) * 30 }); }
    function giveScore(n, x, y) {
      const before = api.score; api.addScore(n);
      if (api.score >= 10000) api.unlock('score10k');
      if (api.score >= 5000) unlockShip(1);
      if (api.score >= nextLife && mode !== 'survival') { nextLife += 10000; lives++; api.fx.text(W / 2, 200, 'EXTRA LIFE', '#8f8', 20); api.sfx('powerup'); }
    }
    function comboHit() { combo = comboT > 0 ? combo + 1 : 1; comboT = 2; if (combo >= 6) api.unlock('combo'); }
    function breakRock(i, bonus) {
      const r = rocks[i]; rocks.splice(i, 1);
      api.unlock('first'); comboHit();
      giveScore(r.size === 3 ? 20 : r.size === 2 ? 50 : 100, r.x, r.y);
      api.fx.burst(r.x, r.y, '#8cf', 8 + r.size * 4, 110 + r.size * 30, 0.7, 2.5);
      api.sfx(r.size === 3 ? 'bigexplode' : 'explode'); if (r.size === 3) api.fx.shake(3);
      if (r.size > 1) for (let k = 0; k < 2; k++) { const a = rnd() * TAU, sp = 45 + rnd() * 55 + wave * 3; addRock(r.size - 1, r.x, r.y, r.vx * .5 + Math.cos(a) * sp * dm, r.vy * .5 + Math.sin(a) * sp * dm); }
      else if (rnd() < 0.04) dropPup(r.x, r.y);
      if (r.size === 3 && rnd() < 0.06) dropPup(r.x, r.y);
    }
    function killFoe(i) {
      const f = foes[i]; foes.splice(i, 1); comboHit();
      const pts = f.kind === 'small' ? 1000 : f.kind === 'big' ? 200 : 300;
      giveScore(pts, f.x, f.y); api.fx.burst(f.x, f.y, '#f77', 22, 170, 0.8, 3); api.fx.ring(f.x, f.y, '#f99', 40, 0.4); api.fx.text(f.x, f.y - 14, '+' + pts, '#fc6', 14);
      api.sfx('bigexplode'); if (f.kind === 'small') api.unlock('ace');
      if (f.kind !== 'fighter' || rnd() < 0.35) dropPup(f.x, f.y);
    }
    function killShip() {
      if (!ship.alive) return;
      ship.alive = false; hitThisWave = true; lives--; api.hud.lives = lives;
      api.fx.burst(ship.x, ship.y, SHIPS[skin].col, 36, 220, 1.1, 3); api.fx.ring(ship.x, ship.y, '#fff', 70, 0.5); api.fx.shake(10); api.fx.flash('#fff', 0.35); api.sfx('death');
      ship.shield = ship.triple = ship.rapid = 0;
      if (lives <= 0) { api.gameOver(false); } else ship.resp = 1.8;
    }
    function fireFoe(f, aimErr, spd) {
      const a = Math.atan2(ship.y - f.y, ship.x - f.x) + (rnd() - .5) * aimErr;
      ebul.push({ x: f.x, y: f.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 2.4 });
      api.sfx('zap');
    }
    function useBomb() {
      if (bombs <= 0 || !ship.alive) return; bombs--; novas.push({ x: ship.x, y: ship.y, r: 0 });
      api.unlock('bomb'); api.fx.flash('#f8f', 0.4); api.fx.shake(8); api.sfx('bigexplode');
    }
    function hyperJump() {
      if (!ship.alive || ship.hcool > 0) return; ship.hcool = 1.2;
      api.fx.burst(ship.x, ship.y, '#6f8', 16, 120, 0.5, 2);
      ship.x = 40 + rnd() * (W - 80); ship.y = 40 + rnd() * (H - 80); ship.vx *= 0.3; ship.vy *= 0.3;
      api.fx.burst(ship.x, ship.y, '#6f8', 16, 120, 0.5, 2); api.sfx('warp');
      if (hyper > 0) { hyper--; ship.inv = 1.5; api.unlock('hyper'); }
      else if (rnd() < 0.15) killShip(); else ship.inv = 0.5;
    }
    function wrap(o, m) { m = m || 0; if (o.x < -m) o.x += W + m * 2; else if (o.x > W + m) o.x -= W + m * 2; if (o.y < -m) o.y += H + m * 2; else if (o.y > H + m) o.y -= H + m * 2; }
    api.hud.lives = lives; api.hud.level = 1;

    function update(dt) {
      time += dt; gTime += dt; comboT -= dt; if (comboT <= 0) combo = 0;
      api.setMusicSpeed(1 + Math.min(0.5, (wave - 1) * 0.04 + (boss ? 0.2 : 0)));
      for (let i = 1; i <= 3; i++) if (api.pressed('Digit' + i) && ownedShips().indexOf(i - 1) >= 0) { skin = i - 1; api.save.set('skin', skin); api.sfx('select'); }
      // ship
      if (ship.alive) {
        if (api.left()) ship.a -= 4.4 * dt; if (api.right()) ship.a += 4.4 * dt;
        if (api.up()) {
          ship.vx += Math.cos(ship.a) * 290 * dt; ship.vy += Math.sin(ship.a) * 290 * dt; thrustFx.t += dt;
          if (thrustFx.t > 0.03) { thrustFx.t = 0; api.fx.burst(ship.x - Math.cos(ship.a) * 11, ship.y - Math.sin(ship.a) * 11, '#fa5', 1, 60, 0.3, 2); }
        }
        const fr = Math.pow(0.8, dt); ship.vx *= fr; ship.vy *= fr;
        const sp = Math.hypot(ship.vx, ship.vy); if (sp > 380) { ship.vx *= 380 / sp; ship.vy *= 380 / sp; }
        ship.x += ship.vx * dt; ship.y += ship.vy * dt; wrap(ship, 10);
        ship.cool -= dt; ship.hcool -= dt; ship.inv -= dt; ship.shield -= dt; ship.triple -= dt; ship.rapid -= dt;
        if (api.fire() && ship.cool <= 0) {
          ship.cool = ship.rapid > 0 ? 0.09 : 0.22;
          const angs = ship.triple > 0 ? [-0.2, 0, 0.2] : [0];
          for (const d of angs) { const a = ship.a + d; bullets.push({ x: ship.x + Math.cos(a) * 14, y: ship.y + Math.sin(a) * 14, vx: Math.cos(a) * 560 + ship.vx * .4, vy: Math.sin(a) * 560 + ship.vy * .4, life: 0.85 }); }
          api.sfx('shoot');
        }
        if (api.fire2Pressed()) hyperJump();
        if (api.pressed('KeyB') || api.downPressed()) useBomb();
      } else if (!api.over) {
        ship.resp -= dt;
        if (ship.resp <= 0) {
          let clear = true; for (const r of rocks) if (Math.hypot(r.x - W / 2, r.y - H / 2) < r.r + 90) clear = false;
          for (const e of ebul) if (Math.hypot(e.x - W / 2, e.y - H / 2) < 80) clear = false;
          if (clear || ship.resp < -3) { ship.alive = true; ship.x = W / 2; ship.y = H / 2; ship.vx = ship.vy = 0; ship.a = -Math.PI / 2; ship.inv = 3; }
        }
      }
      // bullets
      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; wrap(b);
        let dead = b.life <= 0;
        if (!dead) for (let j = rocks.length - 1; j >= 0; j--) { const r = rocks[j]; if (Math.hypot(r.x - b.x, r.y - b.y) < r.r * 0.85 + 2) { breakRock(j); dead = true; break; } }
        if (!dead) for (let j = foes.length - 1; j >= 0; j--) { const f = foes[j]; if (Math.hypot(f.x - b.x, f.y - b.y) < f.r + 3) { f.hp--; dead = true; if (f.hp <= 0) killFoe(j); else { api.fx.burst(b.x, b.y, '#fff', 5, 80, .3, 2); api.sfx('hit'); } break; } }
        if (!dead && boss && Math.hypot(boss.x - b.x, boss.y - b.y) < boss.r + 4) { hitBoss(1, b.x, b.y); dead = true; }
        if (dead) bullets.splice(i, 1);
      }
      // rocks
      for (const r of rocks) { r.x += r.vx * dt; r.y += r.vy * dt; r.a += r.va * dt; wrap(r, r.r); }
      // novas
      for (let i = novas.length - 1; i >= 0; i--) {
        const n = novas[i]; n.r += 640 * dt;
        for (let j = rocks.length - 1; j >= 0; j--) if (Math.hypot(rocks[j].x - n.x, rocks[j].y - n.y) < n.r) breakRock(j);
        for (let j = foes.length - 1; j >= 0; j--) if (Math.hypot(foes[j].x - n.x, foes[j].y - n.y) < n.r) killFoe(j);
        for (let j = ebul.length - 1; j >= 0; j--) if (Math.hypot(ebul[j].x - n.x, ebul[j].y - n.y) < n.r) ebul.splice(j, 1);
        if (boss && !n.hitBoss && Math.hypot(boss.x - n.x, boss.y - n.y) < n.r) { n.hitBoss = 1; hitBoss(12, boss.x, boss.y); }
        if (n.r > 520) novas.splice(i, 1);
      }
      // foes
      for (let i = foes.length - 1; i >= 0; i--) {
        const f = foes[i]; f.t += dt; f.fire -= dt;
        if (f.kind === 'fighter') {
          const want = Math.atan2(ship.y - f.y, ship.x - f.x); let d = want - f.a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
          f.a += Math.max(-1, Math.min(1, d)) * (1.6 + wave * .08) * dt * dm;
          const sp = (115 + wave * 6) * dm; f.vx += (Math.cos(f.a) * sp - f.vx) * dt * 1.5; f.vy += (Math.sin(f.a) * sp - f.vy) * dt * 1.5;
          f.x += f.vx * dt; f.y += f.vy * dt; wrap(f, 20);
          if (f.fire <= 0 && ship.alive && Math.abs(d) < 0.4) { f.fire = (1.8 - Math.min(.8, wave * .06)) / dm + rnd(); fireFoe(f, 0.25, 230); }
        } else {
          f.x += f.vx * dt; f.y += Math.sin(f.t * 1.6) * 55 * dt;
          if (f.y < 20) f.y = 20; if (f.y > H - 20) f.y = H - 20;
          if (f.fire <= 0 && ship.alive) { f.fire = (f.kind === 'small' ? 1.0 : 1.5) / dm; fireFoe(f, f.kind === 'small' ? Math.max(0.05, 0.7 - api.score / 20000) : 3, f.kind === 'small' ? 260 : 200); }
          if ((f.dir > 0 && f.x > W + 40) || (f.dir < 0 && f.x < -40)) foes.splice(i, 1);
          continue;
        }
      }
      for (let i = foes.length - 1; i >= 0; i--) {
        const f = foes[i]; if (!ship.alive) continue;
        if (Math.hypot(f.x - ship.x, f.y - ship.y) < f.r + 9) { if (ship.inv > 0 || ship.shield > 0) { if (ship.inv <= 0) killFoe(i); } else { killFoe(i); killShip(); } }
      }
      for (let i = rocks.length - 1; i >= 0; i--) {
        const r = rocks[i]; if (ship.alive && Math.hypot(r.x - ship.x, r.y - ship.y) < r.r * 0.8 + 8) {
          if (ship.inv > 0) continue; if (ship.shield > 0) { breakRock(i); ship.shield = Math.max(0.01, ship.shield - 2); api.fx.ring(ship.x, ship.y, '#4af', 30, .3); } else { killShip(); }
        }
      }
      // enemy bullets
      for (let i = ebul.length - 1; i >= 0; i--) {
        const e = ebul[i]; e.x += e.vx * dt; e.y += e.vy * dt; e.life -= dt; wrap(e);
        let dead = e.life <= 0;
        if (!dead && ship.alive && Math.hypot(e.x - ship.x, e.y - ship.y) < 10) { dead = true; if (ship.inv <= 0) { if (ship.shield > 0) { ship.shield = Math.max(0.01, ship.shield - 2); api.fx.ring(ship.x, ship.y, '#4af', 30, .3); api.sfx('hit'); } else killShip(); } }
        if (!dead) for (let j = rocks.length - 1; j >= 0; j--) if (Math.hypot(rocks[j].x - e.x, rocks[j].y - e.y) < rocks[j].r * .8) { dead = true; if (rocks[j].size === 1) breakRock(j); break; }
        if (dead) ebul.splice(i, 1);
      }
      // boss
      if (boss) {
        const b = boss; b.t += dt; b.flash -= dt;
        const ty = b.t < 2 ? 110 : 110 + Math.sin(b.t * .7) * 50; b.y += (ty - b.y) * Math.min(1, dt * 2);
        if (b.t > 1) b.x = W / 2 + Math.sin(b.t * .45) * 280;
        b.fire -= dt; b.spawn -= dt;
        if (b.t > 2 && b.fire <= 0 && ship.alive) {
          b.fire = Math.max(1.0, 2.3 - b.lvl * .15) / dm; const base = Math.atan2(ship.y - b.y, ship.x - b.x), n = 3 + Math.min(4, b.lvl | 0);
          for (let k = 0; k < n; k++) { const a = base + (k - (n - 1) / 2) * 0.22; ebul.push({ x: b.x, y: b.y, vx: Math.cos(a) * 210, vy: Math.sin(a) * 210, life: 3 }); }
          api.sfx('laser');
        }
        if (b.spawn <= 0) { b.spawn = 8; if (rocks.length < 10) addRock(2, b.x, b.y, rnd() * 100 - 50, 60 + rnd() * 40); }
        if (ship.alive && ship.inv <= 0 && Math.hypot(b.x - ship.x, b.y - ship.y) < b.r + 8) { if (ship.shield > 0) { ship.shield = 0.01; ship.vx = -ship.vx + 100; } else killShip(); }
      }
      // pups
      for (let i = pups.length - 1; i >= 0; i--) {
        const p = pups[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; wrap(p, 10);
        if (ship.alive && Math.hypot(p.x - ship.x, p.y - ship.y) < 20) {
          if (p.k === 'S') ship.shield = 9; else if (p.k === 'T') ship.triple = 13; else if (p.k === 'R') ship.rapid = 11; else if (p.k === 'B') bombs = Math.min(5, bombs + 1); else hyper = Math.min(5, hyper + 1);
          api.fx.text(p.x, p.y - 14, PUPS[p.k].name, PUPS[p.k].col, 13); api.fx.ring(p.x, p.y, PUPS[p.k].col, 30, .3); api.sfx('powerup'); pups.splice(i, 1);
        } else if (p.life <= 0) pups.splice(i, 1);
      }
      // wave logic
      if (mode === 'survival') {
        spawnT -= dt; const lvl = 1 + gTime / 30 | 0;
        if (lvl > wave) { wave = lvl; api.hud.level = wave; api.fx.text(W / 2, 140, 'LEVEL ' + wave, '#fff', 22); }
        if (spawnT <= 0 && rocks.length < 9 + wave) { spawnT = Math.max(0.9, 3.2 - wave * 0.25); spawnRockEdge(rnd() < 0.5 ? 3 : 2); }
        saucerT -= dt; if (saucerT <= 0) { saucerT = Math.max(5, 14 - wave); spawnFoe(wave > 3 && rnd() < .5 ? 'small' : 'big'); }
        if (gTime > 150) api.unlock('survivor');
        if (ship.alive) { const sec = Math.floor(gTime); if (sec > (this_sec || 0)) { this_sec = sec; api.addScore(5); } }
        api.hud.extra = 'TIME ' + (gTime | 0) + 's  BOMB ' + bombs + ' HYP ' + hyper;
      } else {
        if (mode === 'classic') { saucerT -= dt; if (wave >= 2 && saucerT <= 0 && !boss) { saucerT = 16 + rnd() * 10; spawnFoe(wave > 3 && rnd() < Math.min(.6, wave * .1) ? 'small' : 'big'); } }
        if (rocks.length === 0 && foes.length === 0 && !boss) {
          if (!clearing) {
            clearing = true; waveDelay = wave === 0 ? 1 : 2.2;
            if (wave > 0) { if (wave >= 3 && !hitThisWave) api.unlock('clean'); giveScore(wave * 100, W / 2, H / 2); api.fx.text(W / 2, H / 2, 'WAVE CLEAR +' + wave * 100, '#8f8', 20); api.sfx('win'); }
          }
          waveDelay -= dt; if (waveDelay <= 0) { clearing = false; startWave(); }
        } else clearing = false;
        api.hud.extra = 'BOMB ' + bombs + ' HYP ' + hyper;
      }
      for (const s of stars) { s.x -= ship.vx * s.z * 0.04 * dt * 10; s.y -= ship.vy * s.z * 0.04 * dt * 10; if (s.x < 0) s.x += W; if (s.x > W) s.x -= W; if (s.y < 0) s.y += H; if (s.y > H) s.y -= H; }
    }
    let this_sec = 0;
    function hitBoss(d, x, y) {
      const b = boss; b.hp -= d; b.flash = 0.08; api.fx.burst(x, y, '#fa5', 4, 100, .3, 2); api.sfx('hit');
      if (b.hp <= 0) {
        api.fx.burst(b.x, b.y, '#f84', 60, 260, 1.4, 4); api.fx.ring(b.x, b.y, '#fff', 160, 0.8); api.fx.shake(14); api.fx.flash('#fff', .5); api.sfx('bigexplode');
        giveScore(3000 + wave * 200, b.x, b.y); api.fx.text(b.x, b.y, 'WARLORD DESTROYED', '#fd4', 20);
        dropPup(b.x - 20, b.y); dropPup(b.x + 20, b.y); api.unlock('boss'); boss = null; ebul.length = 0;
      }
    }

    function wrapDraw(x, y, r, fn) {
      for (let dx = -W; dx <= W; dx += W) { const X = x + dx; if (X < -r || X > W + r) continue; for (let dy = -H; dy <= H; dy += H) { const Y = y + dy; if (Y < -r || Y > H + r) continue; fn(X, Y); } }
    }
    function draw(g) {
      const bg = g.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 480); bg.addColorStop(0, '#0a1630'); bg.addColorStop(1, '#02040a');
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      for (const s of stars) { g.fillStyle = 'rgba(170,210,255,' + (0.25 + s.z * 0.5) + ')'; g.fillRect(s.x, s.y, s.z * 2, s.z * 2); }
      g.globalCompositeOperation = 'lighter';
      for (const r of rocks) wrapDraw(r.x, r.y, r.r, (X, Y) => glowPath(g, r.sh, true, r.size === 3 ? '#7bf' : r.size === 2 ? '#8df' : '#aef', 2, X, Y, r.a, r.r));
      for (const f of foes) wrapDraw(f.x, f.y, 24, (X, Y) => {
        if (f.kind === 'fighter') { glowPath(g, [[14, 0], [-10, 10], [-4, 0], [-10, -10]], true, f.hp > 1 ? '#f9f' : '#f66', 2.5, X, Y, f.a, 1); glowPath(g, [[-4, 6], [-14, 0], [-4, -6]], false, '#fa4', 1.5, X, Y, f.a, 1); }
        else { const s = f.kind === 'small' ? 0.6 : 1, c = f.kind === 'small' ? '#f55' : '#f94'; glowPath(g, [[-20, 4], [-10, 10], [10, 10], [20, 4], [-20, 4], [-10, -3], [-5, -10], [5, -10], [10, -3], [20, 4]], false, c, 2, X, Y, 0, s); }
      });
      if (boss) {
        const b = boss, c = b.flash > 0 ? '#fff' : '#f44', p = 1 + Math.sin(b.t * 6) * .04;
        glowPath(g, [[-44, 0], [-26, -18], [-10, -30], [10, -30], [26, -18], [44, 0], [26, 20], [10, 12], [-10, 12], [-26, 20]], true, c, 3, b.x, b.y, 0, p);
        glowPath(g, [[-18, -8], [0, -22], [18, -8], [0, 0]], true, '#fa4', 2, b.x, b.y, 0, 1);
        glowPath(g, [[-50, 6], [-70, 22], [-44, 22]], true, c, 2, b.x, b.y, 0, 1); glowPath(g, [[50, 6], [70, 22], [44, 22]], true, c, 2, b.x, b.y, 0, 1);
      }
      for (const p of pups) { const c = PUPS[p.k].col, a = p.life < 3 && (time * 8 | 0) % 2 ? 0.3 : 1; g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.arc(p.x, p.y, 11 + Math.sin(time * 5) * 1.5, 0, TAU); g.stroke(); g.globalAlpha = a * 0.25; g.fillStyle = c; g.fill(); g.globalAlpha = 1; api.text(p.k, p.x, p.y + 1, 13, c, 'center', false); }
      g.fillStyle = '#ffb';
      for (const b of bullets) { g.beginPath(); g.arc(b.x, b.y, 2.6, 0, TAU); g.fill(); g.globalAlpha = .3; g.beginPath(); g.arc(b.x, b.y, 6, 0, TAU); g.fill(); g.globalAlpha = 1; }
      g.fillStyle = '#f66';
      for (const e of ebul) { g.beginPath(); g.arc(e.x, e.y, 3, 0, TAU); g.fill(); g.globalAlpha = .3; g.beginPath(); g.arc(e.x, e.y, 7, 0, TAU); g.fill(); g.globalAlpha = 1; }
      for (const n of novas) { g.strokeStyle = '#f8f'; g.globalAlpha = Math.max(0, 1 - n.r / 520); g.lineWidth = 6; g.beginPath(); g.arc(n.x, n.y, n.r, 0, TAU); g.stroke(); g.lineWidth = 16; g.globalAlpha *= .3; g.stroke(); g.globalAlpha = 1; }
      if (ship.alive && (ship.inv <= 0 || (time * 14 | 0) % 2)) {
        const S = SHIPS[skin];
        wrapDraw(ship.x, ship.y, 20, (X, Y) => {
          glowPath(g, S.pts, true, S.col, 2.2, X, Y, ship.a, 1);
          if (api.up()) glowPath(g, [[-7, -4], [-14 - Math.random() * 9, 0], [-7, 4]], false, '#fa4', 2, X, Y, ship.a, 1);
          if (ship.shield > 0) { g.globalAlpha = ship.shield < 2 && (time * 10 | 0) % 2 ? 0.2 : 0.7; g.strokeStyle = '#6cf'; g.lineWidth = 2; g.beginPath(); g.arc(X, Y, 19 + Math.sin(time * 8), 0, TAU); g.stroke(); g.globalAlpha = 1; }
        });
      }
      g.globalCompositeOperation = 'source-over';
      // boss bar
      if (boss) { g.fillStyle = '#300'; g.fillRect(W / 2 - 150, H - 24, 300, 8); g.fillStyle = '#f44'; g.fillRect(W / 2 - 150, H - 24, 300 * Math.max(0, boss.hp / boss.max), 8); api.text('WARLORD', W / 2, H - 32, 11, '#f88', 'center', false); }
      // timers
      let ty = 10; const tm = [['SHIELD', ship.shield, 9, '#4af'], ['TRIPLE', ship.triple, 13, '#fd4'], ['RAPID', ship.rapid, 11, '#f64']];
      for (const [n, v, m, c] of tm) if (v > 0 && ship.alive) { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(10, ty + 4, 80, 5); g.fillStyle = c; g.fillRect(10, ty + 4, 80 * Math.min(1, v / m), 5); api.text(n, 96, ty + 7, 10, c, 'left', false); ty += 14; }
      if (combo >= 3) api.text('CHAIN x' + combo, W - 12, 18, 14, '#fd4', 'right', false);
      const o = ownedShips(); if (o.length > 1) api.text('1-' + (Math.max.apply(null, o) + 1) + ' SKIN', W - 10, H - 10, 10, '#789', 'right', false);
    }
    return { update, draw };
  }
});
})();
