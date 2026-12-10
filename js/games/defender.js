/* DEFENDER - scrolling wrapped-world shooter with abducting landers. */
(function () {
'use strict';
const WW = 4800, W = 800, H = 570, TOP = 48, TAU = Math.PI * 2;
const wd = d => { d %= WW; if (d > WW / 2) d -= WW; else if (d < -WW / 2) d += WW; return d; };
const wrapX = x => { x %= WW; return x < 0 ? x + WW : x; };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const R = (a, b) => a + Math.random() * (b - a);

/* terrain */
const TS = 4, TN = WW / TS, tarr = new Float32Array(TN + 1);
for (let i = 0; i <= TN; i++) {
  const x = i * TS, a = x * TAU / WW;
  tarr[i] = 505 + 24 * Math.sin(a * 3 + 1) + 15 * Math.sin(a * 7 + 2) + 8 * Math.sin(a * 19 + 0.5) + 4 * Math.sin(a * 43 + 1.3);
}
function ground(x) {
  const f = wrapX(x) / TS, i = Math.floor(f), t = f - i;
  return tarr[i] * (1 - t) + tarr[i + 1] * t;
}

/* glow sprites */
const glowC = {};
function glow(col) {
  if (glowC[col]) return glowC[col];
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return glowC[col] = c;
}
function drawGlow(g, x, y, r, col, a) { g.globalAlpha = a; g.drawImage(glow(col), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; }

const SKINS = [
  { name: 'STANDARD', c1: '#6df', c2: '#fff', req: 0 },
  { name: 'GOLD', c1: '#fc3', c2: '#fff6c0', req: 4 },
  { name: 'PLASMA', c1: '#d6f', c2: '#fcf', req: 8 },
  { name: 'CRIMSON', c1: '#f45', c2: '#fcc', req: 12 },
];
const KINDS = { lander: 150, mutant: 150, bomber: 250, pod: 1000, swarmer: 150, baiter: 200, mine: 25 };
const COLS = { lander: '#4f4', mutant: '#f4f', bomber: '#48f', pod: '#f44', swarmer: '#ff4', baiter: '#4ff', mine: '#f84' };

/* title art */
function art(g, t) {
  const gr = g.createLinearGradient(0, 0, 0, 600); gr.addColorStop(0, '#02020c'); gr.addColorStop(0.5, '#2a0a3a'); gr.addColorStop(1, '#a03a20');
  g.fillStyle = gr; g.fillRect(0, 0, 800, 600);
  for (let i = 0; i < 70; i++) { const x = (i * 97.3 + t * (4 + i % 5)) % 800, y = (i * 53.7) % 330; g.fillStyle = 'rgba(255,255,255,' + (0.3 + (i % 4) * 0.15) + ')'; g.fillRect(x, y, 1 + (i % 3 === 0), 1 + (i % 3 === 0)); }
  g.fillStyle = '#ffb070'; g.beginPath(); g.arc(620, 200, 60, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.15)'; g.beginPath(); g.arc(600, 185, 25, 0, TAU); g.fill();
  g.fillStyle = '#3a1442'; g.beginPath(); g.moveTo(0, 600); for (let x = 0; x <= 800; x += 20) g.lineTo(x, 380 + 40 * Math.sin(x * 0.011 + 1) + 20 * Math.sin(x * 0.03)); g.lineTo(800, 600); g.fill();
  g.fillStyle = '#1b0820'; g.beginPath(); g.moveTo(0, 600); for (let x = 0; x <= 800; x += 20) g.lineTo(x, 430 + 30 * Math.sin(x * 0.017 + 3) + 14 * Math.sin(x * 0.05)); g.lineTo(800, 600); g.fill();
  g.strokeStyle = '#f84'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= 800; x += 20) { const y = 430 + 30 * Math.sin(x * 0.017 + 3) + 14 * Math.sin(x * 0.05); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  g.save(); g.globalCompositeOperation = 'lighter';
  // tractor beam + lander
  const lx = 190, ly = 190 + Math.sin(t * 2) * 8;
  const bg = g.createLinearGradient(0, ly, 0, 420); bg.addColorStop(0, 'rgba(120,255,120,0.55)'); bg.addColorStop(1, 'rgba(120,255,120,0)');
  g.fillStyle = bg; g.beginPath(); g.moveTo(lx - 10, ly + 10); g.lineTo(lx + 10, ly + 10); g.lineTo(lx + 45, 425); g.lineTo(lx - 45, 425); g.fill();
  g.restore();
  g.fillStyle = '#4d4'; g.beginPath(); g.ellipse(lx, ly, 34, 16, 0, 0, TAU); g.fill();
  g.fillStyle = '#aff5aa'; g.beginPath(); g.arc(lx, ly - 3, 18, Math.PI, 0); g.fill();
  g.fillStyle = '#fdd'; g.fillRect(lx - 4, 380 - (Math.sin(t * 2) + 1) * 40, 8, 18);
  // ship
  const sx = 420 + Math.sin(t * 0.8) * 60, sy = 250 + Math.sin(t * 1.3) * 12;
  g.save(); g.translate(sx, sy); g.scale(3.4, 3.4);
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,160,40,' + (0.6 + 0.3 * Math.sin(t * 40)) + ')'; g.beginPath(); g.moveTo(-10, -3); g.lineTo(-24 - Math.random() * 6, 0); g.lineTo(-10, 3); g.fill(); g.restore();
  g.fillStyle = '#6df'; g.beginPath(); g.moveTo(16, 0); g.lineTo(-12, -8); g.lineTo(-7, 0); g.lineTo(-12, 8); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(12, 0); g.lineTo(-2, -3); g.lineTo(-2, 3); g.fill(); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter';
  g.fillStyle = 'rgba(120,220,255,0.9)'; g.fillRect(sx + 60, sy - 1.5, 260, 3); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(sx + 60, sy - 0.5, 260, 1);
  const ex = 640 + (t * 30) % 60; drawGlow(g, ex, sy, 40, '#f4f', 0.8); g.restore();
  g.fillStyle = '#f4f'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * 3, r = i % 2 ? 9 : 18; g.lineTo(ex + Math.cos(a) * r, sy + Math.sin(a) * r); } g.fill();
}

Arcade.register({
  id: 'defender', name: 'DEFENDER', category: 'space', color: '#fa4',
  tagline: 'Guard the humans. Save the planet.',
  modes: [
    { id: 'classic', name: 'CLASSIC', desc: '3 ships, 3 smart bombs, planet restored every 5 waves' },
    { id: 'hardcore', name: 'HARDCORE', desc: '2 ships, faster aliens, fewer bombs' },
  ],
  instructions: [
    'Fly your ship over a wrapping planet six screens wide. Landers swoop down to abduct the humanoids; if a lander reaches the top with a human it mutates into a deadly mutant.',
    'Shoot the lander to free its captive, then CATCH the falling human (+500) and set it down on the ground (+500). Humans falling from a great height die on impact.',
    'If every human is lost the planet explodes and all landers turn into mutants. The planet is restored every 5 waves.',
    'Also beware: bombers lay mines, pods burst into swarmers, and baiters hunt you if you dawdle. Smart bombs wipe everything on screen. Watch the radar at the top.',
    'Reach waves 4, 8 and 12 to permanently unlock new ship paint (V cycles skins).',
  ],
  controls: [['LEFT / RIGHT', 'Thrust + reverse direction'], ['UP / DOWN', 'Move vertically'], ['SPACE / Z', 'Fire laser'], ['X / SHIFT / K', 'Smart bomb'], ['H', 'Hyperspace (risky!)'], ['V', 'Change ship paint']],
  achievements: [
    { id: 'first', name: 'Contact', desc: 'Destroy an alien' },
    { id: 'catch', name: 'Safe Hands', desc: 'Catch a falling human' },
    { id: 'deliver', name: 'Home Safe', desc: 'Set a rescued human down on the ground' },
    { id: 'bomb5', name: 'Big Bang', desc: 'Kill 5+ enemies with one smart bomb' },
    { id: 'wave3', name: 'Veteran', desc: 'Reach wave 3' },
    { id: 'wave6', name: 'Ace Pilot', desc: 'Reach wave 6' },
    { id: 'pod', name: 'Swarm Breaker', desc: 'Destroy a pod' },
    { id: 'baiter', name: 'Baiter Baiter', desc: 'Destroy a baiter' },
    { id: 'restore', name: 'Planet Restored', desc: 'Survive until a destroyed planet is restored' },
    { id: 'score20k', name: 'Hot Shot', desc: 'Score 20,000 points' },
  ],
  music: { bpm: 152, root: 45, wave: 'sawtooth', bassWave: 'square', stepsPerBeat: 2, vol: 0.9,
    lead: [0, null, 3, null, 7, null, 3, null, 0, null, 3, null, 10, null, 7, null, 12, null, 10, null, 7, null, 3, null, 5, null, 7, null, 3, null, null, null,
           0, null, 3, null, 7, null, 3, null, 0, null, 3, null, 10, null, 7, null, 14, null, 12, null, 10, null, 7, null, 8, null, 7, null, 5, null, 3, null],
    bass: [0, 0, null, 0, 0, null, 0, 0, -2, -2, null, -2, -2, null, -2, -2, -4, -4, null, -4, -4, null, -4, -4, -5, -5, null, -5, -5, null, -7, -7],
    perc: 'k.h.s.hkk.h.s.h.' },
  art,
  create(api, modeId) {
    const hard = modeId === 'hardcore', dm = api.diffMul * (hard ? 1.2 : 1);
    const ship = { x: 600, y: 250, vx: 0, vy: 0, f: 1, alive: true, inv: 2.5, respawn: 0, carry: null, thrust: 0, fireT: 0, hyperT: 0 };
    let camC = ship.x + 230, camOff = 230;
    const en = [], hum = [], pb = [], eb = [], parts = [];
    let wave = 0, waveT = 0, lives = hard ? 2 : 3, bombs = hard ? 2 : 3, planet = true, phase = 'play', phaseT = 0, bannerT = 0, banner = '', sub = '';
    let nextLife = 10000, rescues = 0, skin = clamp(api.save.get('skin', 0), 0, SKINS.length - 1), time = 0, alarmT = 0, baiterT = 0, quiet = 0, lavaT = 0, planetLost = false, flashShip = 0;
    const best = api.save.get('bestWave', 0);
    if (SKINS[skin].req > best) skin = 0;
    const stars = []; for (let i = 0; i < 90; i++) stars.push({ x: Math.random() * W, y: R(TOP, 420), z: R(0.05, 0.25), b: R(0.3, 1) });

    function part(x, y, vx, vy, life, col, size) { if (parts.length < 600) parts.push({ x, y, vx, vy, life, max: life, col, size }); }
    function boom(x, y, col, n, sp, life, size) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = sp * (0.2 + Math.random()); part(x, y, Math.cos(a) * s, Math.sin(a) * s, life * R(0.5, 1.2), col, size * R(0.6, 1.4)); } }
    const scr = x => 400 + wd(x - camC);

    function spawnHumans() {
      hum.length = 0;
      for (let i = 0; i < 10; i++) { const x = (i + Math.random()) * WW / 10; hum.push({ x, y: ground(x), vx: R(-12, 12), st: 'walk', vy: 0, fy: 0, claim: null, t: Math.random() * 9 }); }
    }
    function mk(k, x, y, extra) { const e = Object.assign({ k, x: wrapX(x), y, vx: 0, vy: 0, t: Math.random() * 9, cool: R(2, 5), dead: false, st: 'seek', tgt: null }, extra || {}); en.push(e); return e; }
    function farX() { return wrapX(ship.x + (Math.random() < 0.5 ? -1 : 1) * R(480, 1500)); }
    function spawnWave() {
      wave++; waveT = 0; baiterT = 0; en.length = 0; eb.length = 0; phase = 'play';
      const sp = 1 + wave * 0.05;
      const nL = Math.min(4 + wave * 2, 20), nB = wave >= 2 ? Math.min(wave - 1, 5) : 0, nP = wave >= 3 ? Math.min(Math.floor((wave - 1) / 2), 4) : 0;
      if (wave === 1 || (wave % 5 === 1 && wave > 1)) { if (!planet || wave === 1) { spawnHumans(); planet = true; } }
      for (let i = 0; i < nL; i++) { const e = mk('lander', farX(), R(TOP + 30, 180)); if (!planet) e.k = 'mutant'; }
      for (let i = 0; i < nB; i++) mk('bomber', farX(), R(100, 300), { vx: (Math.random() < 0.5 ? -1 : 1) * R(60, 100), base: R(100, 300), cool: R(1.5, 3) });
      for (let i = 0; i < nP; i++) mk('pod', farX(), R(100, 300), { vx: R(-45, 45), base: R(100, 320) });
      quiet = 2.5; bannerT = 2.6; banner = 'WAVE ' + wave; sub = planet ? '' : 'PLANET DESTROYED - SURVIVE!';
      api.hud.level = wave; api.setMusicSpeed(Math.min(1.35, 1 + wave * 0.03));
      if (wave > best) api.save.set('bestWave', wave);
      for (let i = 1; i < SKINS.length; i++) if (wave === SKINS[i].req && best < wave) { sub = 'NEW SHIP PAINT UNLOCKED: ' + SKINS[i].name; api.sfx('powerup'); }
      if (wave === 3) api.unlock('wave3'); if (wave === 6) api.unlock('wave6');
      if (wave > 1) bombs = Math.min(bombs + 1, 6);
    }
    function pickHuman(e) {
      let b = null, bd = 1e9;
      for (const h of hum) { if (h.st !== 'walk') continue; if (h.claim && !h.claim.dead && h.claim.tgt === h && h.claim !== e) continue; const d = Math.abs(wd(h.x - e.x)); if (d < bd) { bd = d; b = h; } }
      return b;
    }
    function mutate(e) { e.k = 'mutant'; e.tgt = null; e.cool = R(1, 2); boom(scr(e.x), e.y, '#f4f', 16, 140, 0.6, 3); api.sfx('zap'); api.fx.ring(scr(e.x), e.y + TOP * 0, '#f4f', 50, 0.4); }
    function ebullet(e, sp, spread) {
      const dx = wd(ship.x - e.x), dy = ship.y - e.y, d = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx) + R(-spread, spread);
      eb.push({ x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 5 });
    }
    function killShip() {
      if (!ship.alive || ship.inv > 0) return;
      ship.alive = false; lives--; ship.respawn = 2.2;
      boom(ship.x, ship.y, '#fff', 40, 320, 1.2, 4); boom(ship.x, ship.y, '#fa4', 40, 200, 1.4, 5);
      api.fx.shake(14); api.fx.flash('#fff', 0.6); api.sfx('death');
      if (ship.carry) { ship.carry.st = 'fall'; ship.carry.fy = ship.carry.y; ship.carry.vy = 0; ship.carry = null; }
      api.hud.lives = Math.max(0, lives);
      if (lives <= 0) api.gameOver(false);
    }
    function addKillScore(e, n) { api.addScore(n); api.fx.text(scr(e.x), e.y + 0, '+' + n, COLS[e.k] || '#fff', 13); }
    function killEn(e, byPlayer) {
      if (e.dead) return; e.dead = true;
      const sx = scr(e.x), col = COLS[e.k] || '#fff';
      boom(e.x, e.y, col, e.k === 'pod' ? 40 : 22, e.k === 'pod' ? 260 : 180, 0.7, 3.5); boom(e.x, e.y, '#fff', 8, 120, 0.4, 2.5);
      api.fx.ring(sx, e.y, col, e.k === 'pod' ? 80 : 40, 0.4);
      api.sfx(e.k === 'pod' ? 'bigexplode' : 'explode'); api.fx.shake(e.k === 'pod' ? 7 : 2.5);
      if (byPlayer) { addKillScore(e, KINDS[e.k]); if (e.k !== 'mine') api.unlock('first'); }
      if (e.k === 'lander') { const h = e.tgt; if (h && h.st === 'grabbed' && h.by === e) { h.st = 'fall'; h.fy = h.y; h.vy = 0; h.by = null; } }
      if (e.k === 'pod') { api.unlock('pod'); const n = 4 + Math.min(3, wave >> 2); for (let i = 0; i < n; i++) mk('swarmer', e.x + R(-20, 20), e.y + R(-20, 20), { vx: R(-150, 150), vy: R(-100, 100), cool: R(1, 3) }); }
      if (e.k === 'baiter') api.unlock('baiter');
    }
    function smartBomb() {
      if (!ship.alive || bombs <= 0) return; bombs--; let n = 0;
      api.sfx('bigexplode'); api.fx.flash('#fff', 0.8); api.fx.shake(16); api.fx.ring(400, 300, '#fff', 500, 0.6);
      for (const e of en) if (!e.dead && Math.abs(wd(e.x - camC)) < 440 && e.k !== 'mine') { killEn(e, true); n++; } else if (!e.dead && e.k === 'mine' && Math.abs(wd(e.x - camC)) < 440) killEn(e, false);
      for (const b of eb) if (Math.abs(wd(b.x - camC)) < 440) b.life = 0;
      if (n >= 5) api.unlock('bomb5');
    }
    function hyper() {
      if (!ship.alive || ship.hyperT > 0) return; ship.hyperT = 1.2;
      boom(ship.x, ship.y, '#8ff', 24, 200, 0.5, 3); api.sfx('warp');
      ship.x = Math.random() * WW; ship.y = R(TOP + 40, 400); ship.vx = 0; ship.inv = 0.6;
      boom(ship.x, ship.y, '#8ff', 24, 200, 0.5, 3); api.fx.ring(400, ship.y, '#8ff', 80, 0.4);
      if (Math.random() < 0.12) { ship.inv = 0; killShip(); }
    }
    function destroyPlanet() {
      planet = false; planetLost = true; lavaT = 3;
      for (const e of en) if (e.k === 'lander') mutate(e);
      for (let i = 0; i < 26; i++) { const x = camC + R(-420, 420); boom(x, ground(x), i % 2 ? '#f80' : '#ff6', 12, 260, 1.4, 5); }
      api.sfx('bigexplode'); api.fx.shake(22); api.fx.flash('#f84', 0.8);
      bannerT = 3; banner = 'PLANET DESTROYED'; sub = 'ALL LANDERS MUTATE - RESTORED EVERY 5 WAVES';
    }
    function fireLaser() {
      pb.push({ x: ship.x + ship.f * 18, y: ship.y + 1, vx: ship.f * 1150 + ship.vx * 0.3, life: 0.5 });
      api.sfx('shoot');
    }

    spawnWave(); api.hud.lives = lives; api.hud.extra = 'BOMB ' + bombs;

    function updateShip(dt) {
      if (!ship.alive) {
        ship.respawn -= dt;
        if (ship.respawn <= 0 && lives > 0) { ship.alive = true; ship.inv = 3; ship.vx = 0; ship.vy = 0; ship.y = 260; for (const e of en) if (Math.abs(wd(e.x - ship.x)) < 150 && e.k !== 'baiter') { e.x = wrapX(e.x + 420); } eb.length = 0; }
        return;
      }
      ship.inv -= dt; ship.hyperT -= dt; ship.fireT -= dt;
      const ax = api.axisX(), ay = api.axisY();
      if (ax !== 0) { ship.f = ax; ship.vx += ax * 1000 * dt; ship.thrust = Math.min(1, ship.thrust + dt * 8); }
      else { ship.vx -= ship.vx * 0.9 * dt; ship.thrust = Math.max(0, ship.thrust - dt * 6); }
      ship.vx = clamp(ship.vx, -420, 420);
      ship.vy += (ay * 300 - ship.vy) * Math.min(1, dt * 9);
      ship.x = wrapX(ship.x + ship.vx * dt); ship.y += ship.vy * dt;
      ship.y = clamp(ship.y, TOP + 10, Math.max(TOP + 20, ground(ship.x) - 10));
      if (api.fire() && ship.fireT <= 0) { ship.fireT = 0.13; fireLaser(); }
      if (api.fire2Pressed() || api.pressed('KeyB')) smartBomb();
      if (api.pressed('KeyH') || api.pressed('KeyC')) hyper();
      if (api.pressed('KeyV')) { for (let i = 1; i <= SKINS.length; i++) { const s = (skin + i) % SKINS.length; if (SKINS[s].req <= Math.max(best, wave)) { skin = s; break; } } api.save.set('skin', skin); bannerT = 1.2; banner = 'SHIP: ' + SKINS[skin].name; sub = ''; api.sfx('blip'); }
      if (ship.thrust > 0.3 && Math.random() < 0.8) part(ship.x - ship.f * 14, ship.y + R(-2, 2), -ship.f * R(100, 220) + ship.vx * 0.3, R(-20, 20), R(0.2, 0.4), Math.random() < 0.5 ? '#fa4' : '#fe8', 3);
    }

    function updateHumans(dt) {
      for (let i = hum.length - 1; i >= 0; i--) {
        const h = hum[i]; h.t += dt;
        if (h.st === 'walk') {
          if (Math.random() < dt * 0.4) h.vx = R(-14, 14);
          h.x = wrapX(h.x + h.vx * dt); h.y = ground(h.x);
        } else if (h.st === 'grabbed') {
          if (!h.by || h.by.dead) { h.st = 'fall'; h.fy = h.y; h.vy = 0; }
          else { h.x = h.by.x; h.y = h.by.y + 20; }
        } else if (h.st === 'fall') {
          h.vy = Math.min(320, h.vy + 230 * dt); h.y += h.vy * dt;
          if (ship.alive && !ship.carry && Math.abs(wd(h.x - ship.x)) < 22 && Math.abs(h.y - ship.y) < 22) {
            ship.carry = h; h.st = 'carried'; api.addScore(500); api.fx.text(scr(h.x), h.y - 10, 'CAUGHT +500', '#fe8', 14); api.sfx('pickup'); api.unlock('catch');
            boom(h.x, h.y, '#fe8', 10, 100, 0.4, 3);
          } else if (h.y >= ground(h.x)) {
            h.y = ground(h.x);
            if (h.y - h.fy > 190) { hum.splice(i, 1); boom(h.x, h.y - 4, '#f66', 14, 120, 0.6, 3); api.sfx('hit'); api.fx.text(scr(h.x), h.y - 20, 'LOST', '#f66', 13); continue; }
            h.st = 'walk'; h.vx = R(-12, 12); api.fx.text(scr(h.x), h.y - 20, 'SAFE', '#8f8', 12);
          }
        } else if (h.st === 'carried') {
          if (!ship.alive || ship.carry !== h) { h.st = 'fall'; h.fy = h.y; h.vy = 0; continue; }
          h.x = ship.x; h.y = ship.y + 16;
          if (planet && ship.y + 16 >= ground(ship.x) - 6) {
            h.st = 'walk'; h.y = ground(h.x); ship.carry = null; rescues++; api.addScore(500); api.fx.text(scr(h.x), h.y - 24, 'RESCUED +500', '#8f8', 14); api.sfx('coin'); api.unlock('deliver');
            boom(h.x, h.y - 6, '#8f8', 12, 110, 0.5, 3);
          }
        }
      }
      if (planet && hum.length === 0 && phase === 'play') destroyPlanet();
    }

    function updateEnemies(dt) {
      const sp = (1 + wave * 0.05) * dm;
      const live = quiet <= 0;
      for (const e of en) {
        if (e.dead) continue; e.t += dt;
        const dxs = wd(ship.x - e.x), dys = ship.y - e.y, near = Math.abs(dxs) < 520;
        switch (e.k) {
          case 'lander': {
            e.cool -= dt;
            if (e.st === 'seek') {
              if (!e.tgt || e.tgt.st !== 'walk' || (e.tgt.claim && e.tgt.claim !== e && !e.tgt.claim.dead)) { e.tgt = pickHuman(e); if (e.tgt) e.tgt.claim = e; }
              if (!e.tgt) { if (!planet) mutate(e); else { e.x = wrapX(e.x + Math.sin(e.t) * 50 * dt); } }
              else {
                const dx = wd(e.tgt.x - e.x); e.x = wrapX(e.x + clamp(dx * 1.2, -80 * sp, 80 * sp) * dt);
                e.y += (130 + Math.sin(e.t * 1.3) * 40 - e.y) * Math.min(1, dt);
                if (Math.abs(dx) < 36) e.st = 'descend';
              }
            } else if (e.st === 'descend') {
              const h = e.tgt;
              if (!h || h.st !== 'walk') { e.st = 'seek'; e.tgt = null; }
              else {
                e.x = wrapX(e.x + clamp(wd(h.x - e.x) * 4, -90, 90) * dt); e.y += 62 * sp * dt;
                if (e.y >= h.y - 20 && Math.abs(wd(h.x - e.x)) < 16) { h.st = 'grabbed'; h.by = e; e.st = 'abduct'; api.sfx('alarm'); api.fx.text(scr(e.x), e.y - 22, 'HELP!', '#f88', 12); }
              }
            } else if (e.st === 'abduct') {
              e.y -= 48 * sp * dt;
              if (e.y <= TOP + 10) { const h = e.tgt; const idx = hum.indexOf(h); if (idx >= 0) hum.splice(idx, 1); mutate(e); }
            }
            if (e.st !== 'abduct' && live && wave >= 2 && e.cool <= 0 && near) { e.cool = R(3, 6) / Math.min(1.8, sp); ebullet(e, 150 * Math.min(1.5, dm), 0.25); }
            break;
          }
          case 'mutant': {
            e.cool -= dt;
            const wob = Math.sin(e.t * 5) * 90;
            e.x = wrapX(e.x + (clamp(dxs, -1, 1) * 130 * sp) * dt + Math.sin(e.t * 3) * 30 * dt);
            e.y += (clamp(dys, -1, 1) * 90 * sp + wob * 0.8) * dt;
            e.y = clamp(e.y, TOP + 10, ground(e.x) - 14);
            if (live && e.cool <= 0 && near) { e.cool = R(1.6, 3.2) / Math.min(1.6, sp); ebullet(e, 190 * Math.min(1.5, dm), 0.2); }
            break;
          }
          case 'bomber': {
            e.x = wrapX(e.x + e.vx * dt * sp); e.y = e.base + Math.sin(e.t * 1.2) * 60; e.cool -= dt;
            if (live && e.cool <= 0) { e.cool = R(1.4, 2.8); mk('mine', e.x, e.y + 12, { life: 14, cool: 0 }); }
            break;
          }
          case 'mine': { e.life -= dt; if (e.life <= 0) e.dead = true; break; }
          case 'pod': { e.x = wrapX(e.x + e.vx * dt); e.y = e.base + Math.sin(e.t * 0.9) * 70; break; }
          case 'swarmer': {
            e.cool -= dt;
            const tx = dxs > 0 ? 1 : -1;
            e.vx += (tx * 230 * sp - e.vx) * Math.min(1, dt * 0.8); e.vy += (clamp(dys, -80, 80) * 2.5 + Math.sin(e.t * 4) * 120 - e.vy) * Math.min(1, dt * 2.5);
            e.x = wrapX(e.x + e.vx * dt); e.y = clamp(e.y + e.vy * dt, TOP + 8, ground(e.x) - 12);
            if (live && e.cool <= 0 && near && Math.abs(dys) < 160) { e.cool = R(1.4, 3) / Math.min(1.6, sp); ebullet(e, 230, 0.15); }
            break;
          }
          case 'baiter': {
            e.cool -= dt;
            e.vx += (clamp(dxs, -300, 300) * 2.2 - e.vx) * Math.min(1, dt * 1.5); e.vy += (clamp(dys, -200, 200) * 2 - e.vy) * Math.min(1, dt * 1.5);
            e.vx = clamp(e.vx, -480, 480);
            e.x = wrapX(e.x + e.vx * dt); e.y = clamp(e.y + e.vy * dt, TOP + 8, ground(e.x) - 12);
            if (live && e.cool <= 0 && near) { e.cool = R(1.0, 2.0); ebullet(e, 260, 0.12); }
            break;
          }
        }
      }
      // spawn baiters when slow
      const limit = Math.max(22, 48 - wave * 2) / (hard ? 1.3 : 1);
      if (phase === 'play' && waveT > limit) {
        baiterT -= dt;
        if (baiterT <= 0) { baiterT = 8; const nb = en.filter(e => e.k === 'baiter' && !e.dead).length; if (nb < 3 + (wave >> 3)) { const e = mk('baiter', ship.x + (Math.random() < 0.5 ? -1 : 1) * 700, R(TOP + 40, 350), { cool: 2 }); api.sfx('siren'); api.fx.text(400, 80, 'BAITER!', '#4ff', 16); } }
      }
    }

    function collisions(dt) {
      for (const b of pb) {
        const step = Math.abs(b.vx) * dt, dir = b.vx > 0 ? 1 : -1;
        for (const e of en) {
          if (e.dead) continue; const r = e.k === 'mine' ? 9 : e.k === 'pod' ? 18 : e.k === 'baiter' ? 17 : 14;
          const s = wd(e.x - b.x) * dir;
          if (s > -step - r && s < r && Math.abs(e.y - b.y) < r) { b.life = 0; killEn(e, true); break; }
        }
      }
      if (ship.alive) {
        for (const e of en) {
          if (e.dead) continue; const r = e.k === 'mine' ? 8 : 14;
          if (Math.abs(wd(e.x - ship.x)) < r + 10 && Math.abs(e.y - ship.y) < r + 6) { if (ship.inv > 0) continue; killEn(e, false); killShip(); break; }
        }
        for (const b of eb) if (b.life > 0 && ship.inv <= 0 && Math.abs(wd(b.x - ship.x)) < 12 && Math.abs(b.y - ship.y) < 9) { b.life = 0; killShip(); break; }
      }
    }

    function update(dt) {
      time += dt; waveT += dt; quiet -= dt; bannerT -= dt; alarmT -= dt; lavaT -= dt; flashShip += dt;
      updateShip(dt);
      for (const b of pb) { b.x = wrapX(b.x + b.vx * dt); b.life -= dt; }
      for (const b of eb) { b.x = wrapX(b.x + b.vx * dt); b.y += b.vy * dt; b.life -= dt; if (b.y > ground(b.x) || b.y < TOP) b.life = 0; }
      updateHumans(dt); updateEnemies(dt); collisions(dt);
      // cleanup
      for (let i = en.length - 1; i >= 0; i--) if (en[i].dead) en.splice(i, 1);
      for (let i = pb.length - 1; i >= 0; i--) if (pb[i].life <= 0) pb.splice(i, 1);
      for (let i = eb.length - 1; i >= 0; i--) if (eb[i].life <= 0) eb.splice(i, 1);
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 1.8 * dt; p.vy *= 1 - 1.8 * dt; }
      // camera
      camOff += (ship.f * 230 - camOff) * Math.min(1, dt * 3.5); camC = wrapX(ship.x + camOff);
      // wave flow
      if (phase === 'play' && lives > 0) {
        let left = 0; for (const e of en) if (e.k === 'lander' || e.k === 'mutant' || e.k === 'bomber' || e.k === 'pod' || e.k === 'swarmer') left++;
        if (left === 0) {
          phase = 'clear'; phaseT = 3.4; const bonus = planet ? hum.length * 100 : 0;
          api.addScore(bonus); banner = 'WAVE ' + wave + ' COMPLETE'; sub = planet ? 'HUMAN BONUS ' + bonus : 'NO PLANET - NO BONUS'; bannerT = 3.2; api.sfx('win');
          for (const e of en) if (!e.dead) { boom(e.x, e.y, '#fff', 8, 100, 0.4, 2); e.dead = true; } eb.length = 0;
        }
      } else if (phase === 'clear') {
        phaseT -= dt;
        if (phaseT <= 0) {
          if (wave % 5 === 0) { const was = !planet; if (!planet) { api.unlock('restore'); } spawnHumans(); planet = true; if (was) { api.fx.flash('#8f8', 0.5); } }
          spawnWave();
          if (planetLost === false) {}
          if (wave % 5 === 1 && wave > 1) { banner = 'WAVE ' + wave; sub = 'PLANET RESTORED - HUMANS REPLENISHED'; }
        }
      }
      if (api.score >= nextLife) { nextLife += 10000; lives++; bombs = Math.min(bombs + 1, 6); api.hud.lives = lives; api.sfx('powerup'); api.fx.text(400, 120, 'EXTRA SHIP + BOMB', '#8f8', 18); }
      if (api.score >= 20000) api.unlock('score20k');
      api.hud.lives = Math.max(0, lives); api.hud.extra = 'BOMB ' + bombs + '  HUM ' + hum.length;
    }

    /* ------------------------------------------------ drawing */
    function farLayer(g, f, per, base, amp, col, k1, k2) {
      g.fillStyle = col; g.beginPath(); g.moveTo(0, H);
      const off = camC * f;
      for (let x = 0; x <= W + 16; x += 16) {
        const u = (x + off) * TAU / per;
        g.lineTo(x, base - amp * (0.55 + 0.45 * Math.sin(u * k1 + 1)) - amp * 0.3 * Math.sin(u * k2 + 2));
      }
      g.lineTo(W, H); g.fill();
    }
    function drawHuman(g, h, x, y) {
      const up = h.st === 'grabbed' || h.st === 'fall' || h.st === 'carried', c = h.st === 'walk' ? '#fcb' : '#fff';
      g.fillStyle = '#58f'; g.fillRect(x - 2, y - 9, 4, 6);
      g.fillStyle = c; g.beginPath(); g.arc(x, y - 11, 2.4, 0, TAU); g.fill();
      g.strokeStyle = c; g.lineWidth = 1.5; g.beginPath();
      const w = h.st === 'walk' ? Math.sin(h.t * 6) * 2 : 0;
      g.moveTo(x - 1, y - 3); g.lineTo(x - 2 - w, y); g.moveTo(x + 1, y - 3); g.lineTo(x + 2 + w, y);
      if (up) { g.moveTo(x - 2, y - 8); g.lineTo(x - 5, y - 15); g.moveTo(x + 2, y - 8); g.lineTo(x + 5, y - 15); } else { g.moveTo(x - 2, y - 8); g.lineTo(x - 4, y - 4); g.moveTo(x + 2, y - 8); g.lineTo(x + 4, y - 4); }
      g.stroke();
    }
    function drawEnemy(g, e, x, y) {
      const t = e.t, k = e.k;
      g.save(); g.translate(x, y);
      if (k === 'lander') {
        g.globalCompositeOperation = 'lighter'; drawGlow(g, 0, 0, 30, '#3f3', 0.45); g.globalCompositeOperation = 'source-over';
        if (e.st === 'abduct' || e.st === 'descend') { g.strokeStyle = 'rgba(120,255,120,0.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-8, 8); g.lineTo(-14 - Math.sin(t * 8) * 2, 26); g.moveTo(8, 8); g.lineTo(14 + Math.sin(t * 8) * 2, 26); g.stroke(); }
        g.fillStyle = '#2a8a2a'; g.beginPath(); g.ellipse(0, 3, 15, 7, 0, 0, TAU); g.fill();
        g.fillStyle = '#5e5'; g.beginPath(); g.ellipse(0, 2, 13, 5, 0, 0, TAU); g.fill();
        g.fillStyle = '#bfb'; g.beginPath(); g.arc(0, 0, 8, Math.PI, 0); g.fill();
        g.fillStyle = '#d22'; g.fillRect(-4, -4, 3, 3); g.fillRect(2, -4, 3, 3);
        g.fillStyle = '#ff6'; for (let i = -1; i <= 1; i++) { g.globalAlpha = 0.5 + 0.5 * Math.sin(t * 8 + i * 2); g.fillRect(i * 7 - 1, 3, 2, 2); } g.globalAlpha = 1;
      } else if (k === 'mutant') {
        g.globalCompositeOperation = 'lighter'; drawGlow(g, 0, 0, 34, '#f3f', 0.55); g.globalCompositeOperation = 'source-over';
        g.fillStyle = '#c2c'; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 2, r = (i % 2 ? 7 : 15) + Math.sin(t * 20 + i * 3) * 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill();
        g.fillStyle = '#fff'; g.fillRect(-5, -3, 4, 4); g.fillRect(2, -3, 4, 4); g.fillStyle = '#400'; g.fillRect(-4, -2, 2, 2); g.fillRect(3, -2, 2, 2);
      } else if (k === 'bomber') {
        g.globalCompositeOperation = 'lighter'; drawGlow(g, 0, 0, 30, '#38f', 0.4); g.globalCompositeOperation = 'source-over';
        g.fillStyle = '#25b'; g.fillRect(-13, -9, 26, 18); g.fillStyle = '#6af'; g.fillRect(-10, -6, 20, 12);
        g.fillStyle = '#025'; g.fillRect(-6, -2, 12, 4); g.fillStyle = '#fd4'; g.fillRect(-13, -2, 3, 4); g.fillRect(10, -2, 3, 4);
        g.fillStyle = '#9cf'; g.fillRect(-4, 9, 8, 3 + Math.sin(t * 10));
      } else if (k === 'pod') {
        g.globalCompositeOperation = 'lighter'; drawGlow(g, 0, 0, 40, '#f33', 0.5); g.globalCompositeOperation = 'source-over';
        const gr = g.createRadialGradient(-4, -4, 2, 0, 0, 16); gr.addColorStop(0, '#fbb'); gr.addColorStop(1, '#a11'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 15, 0, TAU); g.fill();
        g.strokeStyle = '#fd8'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 19, 6, t * 2, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(0, 0, 6, 19, -t * 2, 0, TAU); g.stroke();
      } else if (k === 'swarmer') {
        g.globalCompositeOperation = 'lighter'; drawGlow(g, 0, 0, 18, '#ff3', 0.6); g.globalCompositeOperation = 'source-over';
        g.rotate(t * 6); g.fillStyle = '#fe3'; g.beginPath(); g.moveTo(0, -8); g.lineTo(6, 0); g.lineTo(0, 8); g.lineTo(-6, 0); g.fill(); g.fillStyle = '#a60'; g.fillRect(-2, -2, 4, 4);
      } else if (k === 'baiter') {
        g.globalCompositeOperation = 'lighter'; drawGlow(g, 0, 0, 40, '#3ff', 0.5); g.globalCompositeOperation = 'source-over';
        g.fillStyle = '#146'; g.beginPath(); g.ellipse(0, 0, 22, 7, 0, 0, TAU); g.fill();
        g.fillStyle = '#4ff'; g.beginPath(); g.ellipse(0, -1, 18, 4, 0, 0, TAU); g.fill();
        g.fillStyle = '#f4f'; for (let i = 0; i < 5; i++) { g.globalAlpha = (Math.sin(t * 12 - i) + 1) / 2; g.fillRect(-14 + i * 7, -1, 3, 3); } g.globalAlpha = 1;
      } else if (k === 'mine') {
        const bl = Math.sin(t * 8) > 0;
        g.globalCompositeOperation = 'lighter'; drawGlow(g, 0, 0, 14, bl ? '#f44' : '#f80', 0.7); g.globalCompositeOperation = 'source-over';
        g.fillStyle = '#c40'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t, r = i % 2 ? 4 : 8; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill();
      }
      g.restore();
    }
    function drawShip(g, x, y) {
      const sk = SKINS[skin]; g.save(); g.translate(x, y); g.scale(ship.f, 1);
      if (ship.inv > 0 && (Math.floor(time * 14) % 2)) g.globalAlpha = 0.35;
      g.globalCompositeOperation = 'lighter'; drawGlow(g, 0, 0, 34, sk.c1, 0.35);
      if (ship.thrust > 0.2) { const l = 14 + Math.random() * 12; g.fillStyle = 'rgba(255,170,60,0.85)'; g.beginPath(); g.moveTo(-9, -3); g.lineTo(-9 - l, 0); g.lineTo(-9, 3); g.fill(); g.fillStyle = 'rgba(255,255,200,0.9)'; g.beginPath(); g.moveTo(-9, -1.5); g.lineTo(-9 - l * 0.5, 0); g.lineTo(-9, 1.5); g.fill(); }
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = sk.c1; g.beginPath(); g.moveTo(17, 1); g.lineTo(-12, -9); g.lineTo(-7, 0); g.lineTo(-12, 8); g.closePath(); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.moveTo(17, 1); g.lineTo(-7, 0); g.lineTo(-12, 8); g.fill();
      g.fillStyle = sk.c2; g.beginPath(); g.moveTo(11, 0); g.lineTo(0, -4); g.lineTo(-1, 3); g.fill();
      g.fillStyle = '#f44'; g.fillRect(-12, -9, 4, 2);
      g.restore();
    }

    function draw(g) {
      // sky
      const sg = g.createLinearGradient(0, 0, 0, H); sg.addColorStop(0, '#04040f'); sg.addColorStop(0.55, '#24093a'); sg.addColorStop(1, planet ? '#a2411f' : '#c02a10');
      g.fillStyle = sg; g.fillRect(0, 0, W, H);
      for (const s of stars) { const x = (((s.x - camC * s.z) % W) + W) % W; g.fillStyle = 'rgba(255,255,255,' + (s.b * (0.6 + 0.4 * Math.sin(time * 3 + s.x))) + ')'; g.fillRect(x, s.y, 1.5, 1.5); }
      { const mx = (((600 - camC * 0.04) % 1000) + 1000) % 1000 - 100; g.fillStyle = '#e8a070'; g.beginPath(); g.arc(mx, 150, 38, 0, TAU); g.fill(); g.fillStyle = 'rgba(80,20,40,0.35)'; g.beginPath(); g.arc(mx - 10, 140, 12, 0, TAU); g.fill(); }
      farLayer(g, 0.3, 1600, 470, 120, '#3b1648', 3, 7);
      farLayer(g, 0.55, 2400, 500, 80, '#27103a', 4, 11);
      // terrain
      g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= W; x += 8) g.lineTo(x, ground(camC + x - 400));
      g.lineTo(W, H); g.closePath();
      const tg = g.createLinearGradient(0, 440, 0, H);
      if (planet) { tg.addColorStop(0, '#6a2a2a'); tg.addColorStop(1, '#1c0a18'); } else { tg.addColorStop(0, '#6a1a08'); tg.addColorStop(1, '#200400'); }
      g.fillStyle = tg; g.fill();
      g.lineWidth = 2.5; g.strokeStyle = planet ? '#ffa050' : '#ff4020'; g.stroke();
      if (!planet) { g.save(); g.globalCompositeOperation = 'lighter'; for (let x = 0; x < W; x += 40) { const wx = camC + x - 400; drawGlow(g, x, ground(wx), 30 + 10 * Math.sin(time * 4 + x), '#f60', 0.35); } g.restore(); }
      // humans
      for (const h of hum) { const x = scr(h.x); if (x < -20 || x > W + 20) continue; drawHuman(g, h, x, h.y); }
      // enemies
      for (const e of en) { const x = scr(e.x); if (x < -50 || x > W + 50) continue; drawEnemy(g, e, x, e.y); }
      // bullets
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const b of eb) { const x = scr(b.x); drawGlow(g, x, b.y, 12, '#f84', 0.8); g.fillStyle = '#fff'; g.fillRect(x - 2, b.y - 2, 4, 4); }
      for (const b of pb) {
        const x = scr(b.x), d = b.vx > 0 ? 1 : -1, len = 70 + (0.5 - b.life) * 120;
        const lg = g.createLinearGradient(x, 0, x - d * len, 0); lg.addColorStop(0, 'rgba(255,255,255,1)'); lg.addColorStop(0.2, 'rgba(120,230,255,0.9)'); lg.addColorStop(1, 'rgba(60,120,255,0)');
        g.fillStyle = lg; g.fillRect(Math.min(x, x - d * len), b.y - 1.5, len, 3);
        g.fillStyle = 'rgba(100,200,255,0.25)'; g.fillRect(Math.min(x, x - d * len), b.y - 4, len * 0.7, 8);
      }
      // particles
      for (const p of parts) { const x = scr(p.x); if (x < -10 || x > W + 10) continue; g.globalAlpha = Math.max(0, p.life / p.max); g.fillStyle = p.col; g.fillRect(x - p.size / 2, p.y - p.size / 2, p.size, p.size); }
      g.restore(); g.globalAlpha = 1;
      if (ship.alive) { const sx = scr(ship.x); drawShip(g, sx, ship.y); if (ship.carry) drawHuman(g, ship.carry, sx, ship.y + 20); }
      // radar
      drawRadar(g);
      // banners
      if (bannerT > 0 && phase !== undefined) {
        const a = Math.min(1, bannerT * 2); g.save(); g.globalAlpha = a; api.text(banner, 400, 150, 34, '#fff', 'center', '#fa4'); if (sub) api.text(sub, 400, 185, 15, '#ffd', 'center'); g.restore();
      }
      if (!ship.alive && lives > 0) { api.text('SHIP DESTROYED', 400, 280, 18, '#f88', 'center'); }
      if (ship.hyperT > 0.8) { g.fillStyle = 'rgba(160,255,255,' + (ship.hyperT - 0.8) * 1.5 + ')'; g.fillRect(0, 0, W, H); }
    }
    function drawRadar(g) {
      const rx = 130, rw = 540, ry = 4, rh = 38, sc = rw / WW;
      g.fillStyle = 'rgba(4,6,24,0.88)'; g.fillRect(rx, ry, rw, rh); g.strokeStyle = '#fa4'; g.lineWidth = 1.5; g.strokeRect(rx, ry, rw, rh);
      g.save(); g.beginPath(); g.rect(rx, ry, rw, rh); g.clip();
      g.strokeStyle = planet ? '#c84' : '#f42'; g.beginPath();
      for (let x = 0; x <= rw; x += 6) { const wx = camC + (x - rw / 2) / sc, y = ry + 4 + (ground(wx) - TOP) / (H - TOP) * (rh - 6); x ? g.lineTo(rx + x, y) : g.moveTo(rx + x, y); }
      g.stroke();
      const dot = (wx, wy, col, s) => { const x = rx + rw / 2 + wd(wx - camC) * sc, y = ry + 3 + (wy - TOP) / (H - TOP) * (rh - 6); g.fillStyle = col; g.fillRect(x - s / 2, y - s / 2, s, s); };
      for (const h of hum) dot(h.x, h.y - 4, '#8cf', 2);
      for (const e of en) if (e.k !== 'mine') dot(e.x, e.y, COLS[e.k], 3);
      if (ship.alive) dot(ship.x, ship.y, '#fff', 4);
      g.strokeStyle = 'rgba(255,255,255,0.6)'; g.strokeRect(rx + rw / 2 - W * sc / 2, ry + 1, W * sc, rh - 2);
      g.restore();
    }
    return { update, draw };
  },
});
})();
