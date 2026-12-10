/* PHOENIX - flapping bird waves, swirling formations, shield, destructible mothership */
(function () {
'use strict';

/* ------------------------------------------------------------------- art */
const BPAL = [
  { body: ['#5fe', '#0a8'], wing: ['#aff', '#08a'], beak: '#fd3', eye: '#fff' },
  { body: ['#fb4', '#c40'], wing: ['#fe8', '#d22'], beak: '#fff', eye: '#fff' },
  { body: ['#e5f', '#506'], wing: ['#f9f', '#82a'], beak: '#ff4', eye: '#ff0' },
];
function drawBird(g, pal, f, size) {
  g.save(); g.scale(size, size); g.lineJoin = 'round';
  const ty = -12 * f;
  for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(s * 5, -5); g.quadraticCurveTo(s * 15, ty - 16, s * 30, ty - 2); g.quadraticCurveTo(s * 27, ty + 4, s * 23, ty + 7);
    g.quadraticCurveTo(s * 22, ty + 13, s * 16, ty + 12); g.quadraticCurveTo(s * 13, ty + 18, s * 6, 9); g.closePath();
    const gr = g.createLinearGradient(0, ty - 14, 0, ty + 18); gr.addColorStop(0, pal.wing[0]); gr.addColorStop(1, pal.wing[1]); g.fillStyle = gr; g.fill();
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.2; g.stroke();
    g.beginPath(); g.moveTo(s * 14, ty - 4); g.lineTo(s * 12, 5); g.moveTo(s * 21, ty); g.lineTo(s * 17, 6); g.strokeStyle = 'rgba(0,0,0,.3)'; g.stroke();
  }
  g.beginPath(); g.moveTo(-5, -12); g.lineTo(0, -22); g.lineTo(5, -12); g.closePath(); g.fillStyle = pal.wing[1]; g.fill();
  const b = g.createRadialGradient(-2, -2, 1, 0, 0, 14); b.addColorStop(0, pal.body[0]); b.addColorStop(1, pal.body[1]);
  g.fillStyle = b; g.beginPath(); g.ellipse(0, 0, 8, 13, 0, 0, 6.3); g.fill(); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1.2; g.stroke();
  g.fillStyle = pal.beak; g.beginPath(); g.moveTo(-3.5, 11); g.lineTo(0, 20); g.lineTo(3.5, 11); g.closePath(); g.fill();
  g.fillStyle = pal.eye; g.beginPath(); g.arc(-3.5, 6, 2.2, 0, 6.3); g.arc(3.5, 6, 2.2, 0, 6.3); g.fill();
  g.fillStyle = '#200'; g.beginPath(); g.arc(-3.5, 6.6, 1, 0, 6.3); g.arc(3.5, 6.6, 1, 0, 6.3); g.fill();
  g.restore();
}
const FR = [-1, -0.5, 0, 0.5, 1, 0.5, 0, -0.5];
const BIRD = [0, 1, 2].map(t => FR.map(f => {
  const c = document.createElement('canvas'); c.width = c.height = 80; const g = c.getContext('2d'); g.translate(40, 40); g.shadowColor = BPAL[t].body[0]; g.shadowBlur = 6;
  drawBird(g, BPAL[t], f, t === 2 ? 1.2 : t === 1 ? 1 : 0.85); return c;
}));
const SKINS = [
  { name: 'SCARLET', c: ['#fff', '#e33', '#fa4'], need: 0 }, { name: 'SOLAR', c: ['#ffd', '#fb2', '#f60'], need: 4000 },
  { name: 'GLACIER', c: ['#eff', '#4ae', '#8ff'], need: 15000 }, { name: 'ORCHID', c: ['#fef', '#b4e', '#f8f'], need: 40000 },
  { name: 'PHOENIX', c: ['#ff8', '#f50', '#ff0'], need: 90000 },
];
const SHIPS = [];
function shipSprite(i) {
  if (SHIPS[i]) return SHIPS[i];
  const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'); g.translate(32, 32); g.lineJoin = 'round';
  const [a, b, d] = SKINS[i].c; g.shadowColor = b; g.shadowBlur = 8;
  const fin = [[7, 0], [20, 20], [16, 22], [7, 16]];
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 7, -2); g.quadraticCurveTo(s * 22, 4, s * 24, 22); g.lineTo(s * 14, 18); g.lineTo(s * 7, 14); g.closePath(); const gr = g.createLinearGradient(0, 0, 0, 22); gr.addColorStop(0, b); gr.addColorStop(1, '#411'); g.fillStyle = gr; g.fill(); g.strokeStyle = a; g.lineWidth = 1.2; g.stroke(); }
  g.beginPath(); g.moveTo(0, -26); g.quadraticCurveTo(10, -10, 8, 14); g.lineTo(-8, 14); g.quadraticCurveTo(-10, -10, 0, -26); g.closePath();
  const gr = g.createLinearGradient(-8, 0, 8, 0); gr.addColorStop(0, '#bbc'); gr.addColorStop(0.5, a); gr.addColorStop(1, '#889'); g.fillStyle = gr; g.fill(); g.strokeStyle = '#fff'; g.stroke();
  g.shadowBlur = 0; g.fillStyle = b; g.beginPath(); g.moveTo(0, -24); g.quadraticCurveTo(5, -16, 4, -10); g.lineTo(-4, -10); g.quadraticCurveTo(-5, -16, 0, -24); g.fill();
  g.fillStyle = '#4cf'; g.beginPath(); g.ellipse(0, -2, 3.5, 7, 0, 0, 6.3); g.fill(); g.fillStyle = d; g.fillRect(-1.5, 6, 3, 6);
  return SHIPS[i] = c;
}
const BGS = {};
const PALS = [['#1a0838', '#6a1a6a', '#ff7a4a'], ['#04163a', '#1a4a8a', '#5ad0ff'], ['#240c28', '#8a2a4a', '#ffb050'], ['#0a0a30', '#4a1a8a', '#e05af0'], ['#200808', '#7a1a1a', '#ff5030']];
function bgFor(i) {
  if (BGS[i]) return BGS[i];
  const c = document.createElement('canvas'); c.width = 800; c.height = 1140; const g = c.getContext('2d'); const p = PALS[i];
  const gr = g.createLinearGradient(0, 0, 0, 570); gr.addColorStop(0, p[0]); gr.addColorStop(0.75, p[1]); gr.addColorStop(1, p[2]);
  g.fillStyle = gr; g.fillRect(0, 0, 800, 570); g.fillRect(0, 570, 800, 570);
  const g2 = g.createLinearGradient(0, 570, 0, 1140); g2.addColorStop(0, p[2]); g2.addColorStop(0.25, p[1]); g2.addColorStop(1, p[0]); g.fillStyle = g2; g.fillRect(0, 570, 800, 570);
  const sg = g.createRadialGradient(400, 570, 20, 400, 570, 260); sg.addColorStop(0, 'rgba(255,240,200,.55)'); sg.addColorStop(1, 'rgba(255,200,100,0)'); g.fillStyle = sg; g.fillRect(0, 300, 800, 540);
  for (let k = 0; k < 14; k++) { const x = (k * 211 + 40) % 800, y = (k * 97) % 1140, w = 120 + (k * 37) % 160; g.fillStyle = 'rgba(255,255,255,.06)'; g.beginPath(); g.ellipse(x, y, w, 14 + k % 3 * 6, 0, 0, 6.3); g.fill(); g.beginPath(); g.ellipse(x + 40, y + 12, w * 0.6, 10, 0, 0, 6.3); g.fill(); }
  return BGS[i] = c;
}
const SHOT_GLOW = 'rgba(255,200,100,.35)';

function drawArt(g, t) {
  const bg = bgFor(0); g.drawImage(bg, 0, 0, 800, 570, 0, 0, 800, 600);
  g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 30; i++) g.fillRect((i * 173) % 800, (i * 61) % 200, 2, 2);
  const fi = ((t * 8) | 0) % 8;
  for (let k = 0; k < 14; k++) {
    const a = t * 0.9 + k * (6.283 / 14), r = 190, x = 400 + Math.cos(a) * r, y = 205 + Math.sin(a) * r * 0.42;
    g.drawImage(BIRD[k % 3][(fi + k) % 8], x - 40, y - 40);
  }
  const hawk = BIRD[2][fi]; g.save(); g.translate(400, 190 + Math.sin(t * 2) * 8); g.scale(1.9, 1.9); g.drawImage(hawk, -40, -40); g.restore();
  const sh = shipSprite(0), sx = 400 + Math.sin(t * 0.8) * 130; g.drawImage(sh, sx - 44, 330, 88, 88);
  g.strokeStyle = 'rgba(120,220,255,' + (0.4 + 0.2 * Math.sin(t * 6)) + ')'; g.lineWidth = 4; g.beginPath(); g.arc(sx, 372, 50, 0, 6.3); g.stroke();
  g.fillStyle = 'rgba(255,220,140,.8)'; g.fillRect(sx - 2, 270 - ((t * 300) % 70), 4, 20);
}

const ACH = [
  { id: 'first', name: 'Hatchling Hunter', desc: 'Shoot down a bird' },
  { id: 'shield', name: 'Bubble Up', desc: 'Block an enemy shot with your shield' },
  { id: 'shield15', name: 'Immovable', desc: 'Block 15 projectiles in a single run' },
  { id: 'hawk', name: 'Hawk Down', desc: 'Destroy a hawk' },
  { id: 'stage3', name: 'Swirl Breaker', desc: 'Reach stage 3' },
  { id: 'boss', name: 'Mothership Breaker', desc: 'Destroy a mothership core' },
  { id: 'cells', name: 'Demolition Crew', desc: 'Destroy 100 hull cells' },
  { id: 'round2', name: 'Second Wind', desc: 'Begin round 2' },
  { id: 'brave', name: 'Brave Heart', desc: 'Clear a bird stage without raising your shield' },
  { id: 'flawless', name: 'Untouched', desc: 'Clear any stage without losing a life' },
  { id: 'score15k', name: 'Fifteen Thousand', desc: 'Score 15,000 points' },
  { id: 'rush3', name: 'Giant Slayer', desc: 'Defeat 3 motherships in BOSS RUSH' },
];

/* ------------------------------------------------------------------ game */
Arcade.register({
  id: 'phoenix', name: 'PHOENIX', category: 'space', color: '#fa5',
  tagline: 'Feathered fury, a shield, and one giant mothership',
  modes: [
    { id: 'classic', name: 'CAMPAIGN', desc: 'Four bird stages, then the mothership. Loops harder.' },
    { id: 'bossrush', name: 'BOSS RUSH', desc: 'Back-to-back motherships with tougher cores' },
    { id: 'survival', name: 'SURVIVAL', desc: 'One life, random stages, double score' },
  ],
  instructions: [
    'Stage 1 FLEDGLINGS: weaving rows of small birds. Stage 2 THE SWIRL: rings of birds that spin and break off to chase you. Stage 3 HAWK SQUADRON: tough hawks in V formation. Stage 4 VORTEX: snaking streams of birds. Stage 5 MOTHERSHIP, then the whole thing loops, harder.',
    'Hold X (or SHIFT/K) to raise your SHIELD: you are invulnerable and shots are destroyed, but you cannot fire. The shield drains and recharges - if it runs dry it is locked until it refills a bit. Use the arrow keys to roam the lower part of the screen.',
    'The mothership hull is destructible. Dome and pylons are static; the four belt rows underneath rotate in opposite directions. Chew a gap through the belts and shoot the alien core inside. Birds drop energy (E) and triple shot (T) capsules. Score thresholds unlock ship colors (press C).',
  ],
  controls: [['ARROWS / WASD', 'Move (lower area)'], ['SPACE / Z', 'Fire (hold)'], ['X / SHIFT / K', 'Shield (hold, no firing)'], ['C', 'Cycle unlocked ship color'], ['P / ESC', 'Pause']],
  achievements: ACH,
  music: {
    bpm: 132, root: 50, wave: 'triangle', bassWave: 'sawtooth', stepsPerBeat: 2, vol: 0.9,
    lead: [0, null, 3, null, 7, null, 10, 7, 3, null, 0, null, -2, null, 0, null, 5, null, 8, null, 12, null, 8, null, 7, null, 3, null, 2, null, 3, null, 0, null, 3, 7, 10, null, 7, 3, 5, null, 8, 12, 15, null, 12, null, 10, null, 7, null, 3, null, 7, null, 5, null, 3, null, 0, null],
    bass: [0, null, 0, 7, null, 0, null, 7, 3, null, 3, 10, null, 3, null, 10, 5, null, 5, 12, null, 5, null, 12, -2, null, -2, 5, null, -2, null, 5],
    perc: 'k.h.s.hhk.hks.h.',
  },
  art: drawArt,

  create(api, modeId) {
    const W = api.W, H = api.H, R = api.rand, rint = api.rint;
    const surv = modeId === 'survival', rush = modeId === 'bossrush';
    const SM = surv ? 2 : 1;
    let total = api.save.get('total', 0), skin = api.save.get('skin', 0);
    const nSkins = () => SKINS.filter(s => total >= s.need).length;
    if (skin >= nSkins()) skin = 0;
    let lives = surv ? 1 : api.diff === 0 ? 4 : 3, stage = 0, round = 1, time = 0, savedT = 0, nextLife = 8000;
    const P = { x: W / 2, y: H - 70, alive: true, respT: 0, inv: 1.2, cd: 0 };
    let sh = 100, shOn = false, shLock = false, shIdle = 0, usedShield = false, hurt = false, blocked = 0, rushKills = 0, cellsKilled = 0;
    let birds = [], pb = [], eb = [], pups = [], boss = null, st = 'intro', stT = 2, stTime = 0, kind = 0, tri = 0, started = false, banner = '';
    let bgi = 0, bgY = 0, startedStarted = false;
    const stars = []; for (let i = 0; i < 50; i++) stars.push({ x: R(0, W), y: R(0, H), z: R(0.3, 1.5) });
    const STAGES = ['FLEDGLINGS', 'THE SWIRL', 'HAWK SQUADRON', 'VORTEX', 'MOTHERSHIP'];
    const rmul = () => 1 + (round - 1) * 0.16;
    const add = n => { api.addScore(n * SM); total += n * SM; if (api.score >= 15000) api.unlock('score15k'); if (api.score >= nextLife) { nextLife += 10000; if (!surv) { lives++; api.hud.lives = lives; } api.fx.text(P.x, P.y - 34, surv ? 'BONUS!' : '1UP!', '#8f8', 18); api.sfx('powerup'); } };
    const saveNow = () => { api.save.set('total', total); const have = nSkins(), seen = api.save.get('seen', 1); if (have > seen) { api.save.set('seen', have); api.fx.text(W / 2, 250, 'SHIP COLOR UNLOCKED: ' + SKINS[have - 1].name, '#ff6', 18); } };

    function mkBird(type, mode, extra) {
      const hp = type === 2 ? 3 + (round > 2 ? 1 : 0) : type === 1 ? 1 + (round > 1 ? 1 : 0) : 1;
      return Object.assign({ type, hp, x: W / 2, y: -50, flap: R(0, 8), mode, st: 'slot', entT: 0, cd: R(1.5, 4), a: 0, dt: 0, vx: 0, vy: 0, hit: 0, tt: 0 }, extra || {});
    }
    function stageKind(n) {
      if (rush) return 4;
      if (surv) { return n % 4 === 0 ? 4 : rint(0, 3); }
      return (n - 1) % 5;
    }
    function startStage() {
      stage++; round = rush ? stage : surv ? Math.floor((stage - 1) / 4) + 1 : Math.floor((stage - 1) / 5) + 1;
      kind = stageKind(stage); api.hud.level = stage; api.hud.extra = 'ROUND ' + round;
      if (stage >= 3 || round >= 2) api.unlock('stage3'); if (round >= 2) api.unlock('round2');
      birds = []; pb.length = 0; eb.length = 0; pups.length = 0; boss = null; stTime = 0; usedShield = false; hurt = false; bgi = kind;
      const d = [];
      if (kind === 0) {
        for (let r = 0; r < 3; r++) for (let c = 0; c < (r === 2 ? 6 : 8); c++) birds.push(mkBird(r === 2 ? 1 : 0, 'grid', { c: c + (r === 2 ? 1 : 0), r, entT: -(r * 0.25 + c * 0.08) }));
      } else if (kind === 1) {
        for (let i = 0; i < 6; i++) birds.push(mkBird(1, 'ring', { rr: 0, a: i * 6.283 / 6, n: 6, entT: -i * 0.1 }));
        for (let i = 0; i < 12; i++) birds.push(mkBird(0, 'ring', { rr: 1, a: i * 6.283 / 12, n: 12, entT: -0.6 - i * 0.07 }));
      } else if (kind === 2) {
        for (let i = -3; i <= 3; i++) birds.push(mkBird(2, 'vee', { i, row: 0, entT: -Math.abs(i) * 0.15 }));
        for (let i = -2; i <= 3; i++) birds.push(mkBird(i % 2 ? 1 : 0, 'vee', { i: i - 0.5, row: 1, entT: -0.8 - Math.abs(i) * 0.1 }));
      } else if (kind === 3) {
        for (let k = 0; k < 9; k++) { birds.push(mkBird(k === 0 ? 2 : 1, 'stream', { k, side: 1, entT: -k * 0.12 })); birds.push(mkBird(k === 0 ? 2 : 0, 'stream', { k, side: -1, entT: -k * 0.12 })); }
      } else {
        makeBoss();
      }
      st = 'intro'; stT = 2.2; banner = STAGES[kind]; api.sfx(kind === 4 ? 'alarm' : 'start'); if (kind === 4) api.fx.flash('#f42', 0.25);
    }

    /* ----- boss */
    const CW = 14, CH = 11, NC = 22, RW = NC * CW;
    function makeBoss() {
      const rows = [], mask = [];
      const widths = [8, 12, 16, 20];
      for (let j = 0; j < 10; j++) {
        const row = new Uint8Array(NC);
        if (j < 4) { const w = widths[j], o = (NC - w) / 2; for (let i = o; i < o + w; i++) row[i] = 1; }
        else if (j < 6) { for (let i = 0; i < 4; i++) { row[i] = 1; row[NC - 1 - i] = 1; } }
        else row.fill(1);
        const hpv = round >= 3 ? 2 : 1; if (j >= 6 && round >= 2) for (let i = 0; i < NC; i++) row[i] = (j === 9 || j === 6) ? hpv : 1;
        rows.push(row);
      }
      const coreHp = Math.round((14 + 5 * round) * (0.85 + 0.15 * api.diffMul));
      boss = { x: W / 2, y: -140, rows, off: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], coreHp, coreMax: coreHp, t: 0, atk: 2, atk2: 3.5, flash: 0, entering: true, coreF: 0, adds: 0, rage: false };
      aliveCells = null;
    }
    let aliveCells = null;
    const bx0 = () => boss.x - RW / 2, by0 = () => boss.y;
    const beltV = j => (j % 2 ? -1 : 1) * (26 + j * 3) * (1 + (round - 1) * 0.12);
    function cellAt(px, py) {
      const j = Math.floor((py - by0()) / CH); if (j < 0 || j > 9) return null;
      let rx = px - bx0(); if (rx < 0 || rx >= RW) return null;
      let i;
      if (j >= 6) { rx = (((rx - boss.off[j]) % RW) + RW) % RW; i = Math.floor(rx / CW); } else i = Math.floor(rx / CW);
      return boss.rows[j][i] ? [j, i] : null;
    }
    function coreBox() { return [boss.x - 24, by0() + 4 * CH + 2, 48, 2 * CH - 4]; }
    function killBoss() {
      add(3000 * round); api.unlock('boss'); api.sfx('bigexplode'); api.fx.shake(20); api.fx.flash('#fff', 0.8);
      for (let i = 0; i < 14; i++) api.fx.burst(boss.x + R(-150, 150), boss.y + R(0, 110), ['#f84', '#fd4', '#fff', '#f4a'][i % 4], 24, 280, 1.1, 4);
      api.fx.text(boss.x, boss.y + 60, 'CORE DESTROYED  +' + 3000 * round * SM, '#ff6', 18);
      for (let k = 0; k < 3; k++) pups.push({ x: boss.x + (k - 1) * 40, y: boss.y + 100, t: k === 0 ? 'T' : 'E' });
      if (rush) { rushKills++; if (rushKills >= 3) api.unlock('rush3'); }
      boss = null; eb.length = 0; clearStage();
    }

    function clearStage() {
      st = 'clear'; stT = 2.8; api.sfx('win'); const bonus = 300 * round + (kind === 4 ? 1000 : 0); add(bonus);
      api.fx.text(W / 2, 250, 'STAGE CLEAR  +' + bonus * SM, '#8f8', 20);
      if (!hurt) { api.unlock('flawless'); add(200); api.fx.text(W / 2, 280, 'FLAWLESS +200', '#ff6', 15); }
      if (!usedShield && kind !== 4) { api.unlock('brave'); }
      saveNow();
    }
    function hurtPlayer() {
      if (!P.alive || P.inv > 0 || shOn) return;
      hurt = true; P.alive = false; lives--; api.hud.lives = lives; api.sfx('death');
      api.fx.burst(P.x, P.y, '#fff', 20, 240, 0.8, 4); api.fx.burst(P.x, P.y, '#f84', 26, 220, 0.9, 3); api.fx.ring(P.x, P.y, '#fa4', 70, 0.6); api.fx.shake(10); api.fx.flash('#f44', 0.3);
      eb.length = 0; saveNow(); sh = 100; shLock = false; tri = 0;
      if (lives <= 0) api.gameOver(false); else P.respT = 1.4;
    }
    function shoot(b, type) {
      if (type === 'aim') { const dx = P.x - b.x, dy = P.y - b.y, d = Math.hypot(dx, dy) || 1, s = 230 * rmul() * 0.95; eb.push({ x: b.x, y: b.y + 14, vx: dx / d * s, vy: dy / d * s, k: 1 }); }
      else eb.push({ x: b.x, y: b.y + 14, vx: R(-20, 20), vy: (200 + R(0, 40)) * rmul() * 0.95, k: 0 });
      api.sfx('blip');
    }
    function killBird(b) {
      const i = birds.indexOf(b); if (i < 0) return; birds.splice(i, 1);
      const pts = [100, 150, 400][b.type] * (b.st === 'dive' ? 2 : 1); add(pts);
      const col = BPAL[b.type].body[0]; api.fx.burst(b.x, b.y, col, 16, 190, 0.7, 3); api.fx.burst(b.x, b.y, '#fff', 8, 120, 0.4, 2);
      for (let k = 0; k < 6; k++) api.fx.burst(b.x, b.y, BPAL[b.type].wing[0], 1, 130, 1.2, 5);
      api.fx.text(b.x, b.y - 10, '+' + pts * SM, b.type === 2 ? '#ff6' : '#fff', b.type === 2 ? 18 : 13); api.sfx(b.type === 2 ? 'bigexplode' : 'explode');
      api.unlock('first'); if (b.type === 2) api.unlock('hawk');
      if (Math.random() < (b.type === 2 ? 0.35 : 0.07) && !boss) pups.push({ x: b.x, y: b.y, t: Math.random() < 0.55 ? 'E' : 'T' });
    }

    /* ----- slots */
    function slotOf(b) {
      const t = stTime, sp = rmul();
      if (b.mode === 'grid') { const gx = W / 2 + Math.sin(t * 0.55 * sp) * 150, gy = 100 + 28 * (1 - Math.cos(t * 0.3 * sp)); return [gx + (b.c - 3.5) * 62, gy + b.r * 52 + Math.sin(t * 3 + b.c) * 3]; }
      if (b.mode === 'ring') { const cx = W / 2 + Math.sin(t * 0.42 * sp) * 120, cy = 205 + Math.sin(t * 0.7) * 20, rx = b.rr ? 215 : 100, ry = b.rr ? 90 : 48, a = b.a + (b.rr ? -1 : 1) * t * (0.75 + 0.12 * round); return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; }
      if (b.mode === 'vee') { const cx = W / 2 + Math.sin(t * 0.45 * sp) * 170, cy = 90 + 45 * (1 - Math.cos(t * 0.28 * sp)); return [cx + b.i * 52, cy + Math.abs(b.i) * 34 + b.row * 70 + Math.sin(t * 2 + b.i) * 4]; }
      const u = t * 0.85 * sp - b.k * 0.3 + 0.0; return [W / 2 + b.side * 300 * Math.sin(u), 190 + 90 * Math.sin(u * 2 + 0.5) + 60 * Math.sin(t * 0.35 - b.k * 0.05)];
    }

    function update(dt) {
      if (!started) { started = true; api.hud.lives = lives; startStage(); }
      time += dt; savedT += dt; if (savedT > 12) { savedT = 0; api.save.set('total', total); }
      bgY = (bgY + dt * 22) % 1140;
      for (const s of stars) { s.y += s.z * 60 * dt; if (s.y > H) { s.y = 0; s.x = R(0, W); } }
      if (api.pressed('KeyC')) { skin = (skin + 1) % nSkins(); api.save.set('skin', skin); api.sfx('select'); api.fx.text(P.x, P.y - 44, SKINS[skin].name, '#fff', 14); }
      if (P.inv > 0) P.inv -= dt; if (tri > 0) tri -= dt;

      /* player */
      shOn = false;
      if (P.alive && st !== 'intro') {
        const want = api.fire2();
        if (want && !shLock && sh > 0) { shOn = true; usedShield = true; sh -= (surv ? 28 : 38) * dt; shIdle = 0.6; if (sh <= 0) { sh = 0; shLock = true; api.sfx('hit'); } }
        else { shIdle -= dt; if (shIdle <= 0) sh = Math.min(100, sh + (surv ? 34 : 22) * dt); if (shLock && sh >= 30) shLock = false; }
      } else sh = Math.min(100, sh + 20 * dt);
      if (P.alive) {
        const sp = shOn ? 190 : 300;
        P.x = Math.max(26, Math.min(W - 26, P.x + api.axisX() * sp * dt)); P.y = Math.max(H - 150, Math.min(H - 40, P.y + api.axisY() * sp * 0.8 * dt)); P.cd -= dt;
        if (api.fire() && !shOn && st !== 'intro' && P.cd <= 0 && pb.length < 8) {
          pb.push({ x: P.x, y: P.y - 26, vx: 0 }); if (tri > 0) { pb.push({ x: P.x - 8, y: P.y - 20, vx: -90 }); pb.push({ x: P.x + 8, y: P.y - 20, vx: 90 }); }
          P.cd = 0.2; api.sfx('shoot');
        }
      } else if (!api.over) { P.respT -= dt; if (P.respT <= 0) { P.alive = true; P.x = W / 2; P.y = H - 70; P.inv = 2; } }

      if (st === 'intro') { stT -= dt; if (stT <= 0) st = 'play'; }
      else if (st === 'clear') { stT -= dt; if (stT <= 0 && !api.over) startStage(); }
      if (st !== 'clear') stTime += dt;

      /* birds */
      const sp = rmul() * (0.9 + api.diffMul * 0.12);
      let diving = 0; for (const b of birds) if (b.st === 'dive') diving++;
      for (let i = birds.length - 1; i >= 0; i--) {
        const b = birds[i]; b.flap += dt * (b.st === 'dive' ? 14 : 8); if (b.hit > 0) b.hit -= dt;
        if (st === 'intro' || b.entT < 1) {
          b.entT += dt * 0.8; const s = slotOf(b); const k = Math.max(0, Math.min(1, b.entT)); const e = 1 - Math.pow(1 - k, 3);
          b.x = s[0]; b.y = s[1] - 420 * (1 - e); if (b.entT < 0) { b.y = -80; } continue;
        }
        if (b.st === 'slot') {
          const s = slotOf(b); b.x = s[0]; b.y = s[1];
          if (st === 'play' && b.mode !== 'stream' && diving < Math.min(1 + Math.floor((round + stage) / 3), 4) && Math.random() < dt * 0.12 * sp * (birds.length < 6 ? 2.5 : 1) && P.alive) {
            b.st = 'dive'; b.tt = 0; b.dtype = kind === 1 || Math.random() < 0.4 ? 'chase' : 'weave'; b.x0 = b.x; b.vy = 150; b.vx = 0; b.hd = Math.PI / 2; diving++; api.sfx('whoosh');
          }
        } else if (b.st === 'dive') {
          b.tt += dt;
          if (b.dtype === 'chase' && b.tt < 2.2 && P.alive) {
            const want = Math.atan2(P.y - b.y, P.x - b.x); let d = want - b.hd; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; b.hd += Math.max(-1, Math.min(1, d)) * 2.4 * dt * sp;
            const spd = 230 * sp; b.x += Math.cos(b.hd) * spd * dt; b.y += Math.sin(b.hd) * spd * dt;
          } else if (b.dtype === 'chase') { b.y += 260 * sp * dt; b.x += Math.cos(b.hd) * 120 * dt; }
          else { b.y += 190 * sp * dt; b.x = b.x0 + Math.sin(b.tt * 4.2) * 85 + Math.sin(b.tt * 9) * 12; }
          if (b.x < 20) b.x = 20; if (b.x > W - 20) b.x = W - 20;
          if (b.y > H + 40) { if (b.mode === 'free') { birds.splice(i, 1); continue; } b.st = 'ret'; b.tt = 0; }
        } else if (b.st === 'ret') {
          b.tt += dt; const s = slotOf(b), k = Math.min(1, b.tt / 1.2), e = 1 - Math.pow(1 - k, 2); b.x = s[0]; b.y = -40 + (s[1] + 40) * e; if (k >= 1) b.st = 'slot';
        }
        /* shooting */
        b.cd -= dt;
        if (b.cd <= 0 && st === 'play' && b.y > 20 && b.y < H - 180 && P.alive) {
          const cap = 3 + Math.floor(round * 1.5) + (surv ? 1 : 0);
          if (eb.length < cap) {
            if (b.type === 2) { shoot(b, 'aim'); if (round > 1) { b.x += 0; } } else shoot(b, Math.random() < 0.25 ? 'aim' : 'drop');
          }
          b.cd = R(2.2, 4.8) / sp / (b.type === 2 ? 1.2 : 1) / (birds.length < 6 ? 1.4 : 1);
        }
        /* ram */
        if (P.alive && P.inv <= 0 && Math.abs(b.x - P.x) < 26 && Math.abs(b.y - P.y) < 24) {
          if (shOn) { killBird(b); api.fx.ring(P.x, P.y, '#6cf', 50, 0.3); } else { killBird(b); hurtPlayer(); }
        }
      }

      if (boss) updateBoss(dt);
      else if (st === 'play' && !birds.length) clearStage();

      /* player bullets */
      for (let i = pb.length - 1; i >= 0; i--) {
        const b = pb[i]; let gone = false; const steps = Math.ceil(740 * dt / 5);
        for (let s = 0; s < steps && !gone; s++) {
          b.y -= 740 * dt / steps; b.x += b.vx * dt / steps; if (b.y < -20) { gone = true; break; }
          if (boss && !boss.entering) {
            const c = cellAt(b.x, b.y);
            if (c) {
              const hp = --boss.rows[c[0]][c[1]]; gone = true; api.sfx('click');
              if (hp <= 0) { cellsKilled++; if (cellsKilled >= 100) api.unlock('cells'); add(10); api.fx.burst(b.x, b.y, ['#fc6', '#f8a', '#fff'][cellsKilled % 3], 6, 110, 0.5, 3); } else api.fx.burst(b.x, b.y, '#fff', 3, 80, 0.2, 2);
              break;
            }
            const cb = coreBox();
            if (b.x > cb[0] && b.x < cb[0] + cb[2] && b.y > cb[1] && b.y < cb[1] + cb[3]) {
              gone = true; boss.coreHp--; boss.coreF = 0.12; api.sfx('hit'); api.fx.burst(b.x, b.y, '#f84', 6, 140, 0.4, 3); add(50);
              if (boss.coreHp <= boss.coreMax / 2 && !boss.rage) { boss.rage = true; api.fx.text(W / 2, 220, 'THE PILOT IS ENRAGED!', '#f64', 16); api.sfx('alarm'); }
              if (boss.coreHp <= 0) killBoss();
              break;
            }
          }
          for (const bd of birds) if (bd.entT >= 0.5 && Math.abs(b.x - bd.x) < 18 + bd.type * 3 && Math.abs(b.y - bd.y) < 18) {
            bd.hp--; bd.hit = 0.1; gone = true; if (bd.hp <= 0) killBird(bd); else { api.sfx('hit'); api.fx.burst(b.x, b.y, '#fd4', 5, 100, 0.3, 2); } break;
          }
        }
        if (gone) pb.splice(i, 1);
      }
      /* enemy bullets */
      for (let i = eb.length - 1; i >= 0; i--) {
        if (i >= eb.length) continue; const b = eb[i]; b.x += b.vx * dt; b.y += b.vy * dt;
        if (P.alive) {
          const d = Math.hypot(b.x - P.x, b.y - P.y);
          if (shOn && d < 34) { eb.splice(i, 1); blocked++; api.unlock('shield'); if (blocked >= 15) api.unlock('shield15'); api.sfx('zap'); api.fx.burst(b.x, b.y, '#6cf', 8, 140, 0.3, 2); sh = Math.max(0, sh - 3); continue; }
          if (P.inv <= 0 && !shOn && Math.abs(b.x - P.x) < 12 && Math.abs(b.y - P.y) < 15) { eb.splice(i, 1); hurtPlayer(); continue; }
        }
        if (b.y > H + 10 || b.x < -20 || b.x > W + 20) eb.splice(i, 1);
      }
      for (let i = pups.length - 1; i >= 0; i--) {
        const p = pups[i]; p.y += 90 * dt;
        if (P.alive && Math.abs(p.x - P.x) < 26 && Math.abs(p.y - P.y) < 24) {
          pups.splice(i, 1); api.sfx('powerup'); api.fx.ring(P.x, P.y, '#ff6', 40, 0.4); add(50);
          if (p.t === 'E') { sh = 100; shLock = false; api.fx.text(P.x, P.y - 34, 'SHIELD FULL', '#6cf', 14); } else { tri = 12; api.fx.text(P.x, P.y - 34, 'TRIPLE SHOT', '#fd3', 14); }
        } else if (p.y > H + 10) pups.splice(i, 1);
      }
      api.setMusicSpeed(kind === 4 ? 1.25 : 1 + Math.min(0.3, (round - 1) * 0.08));
      if (boss && boss.flash > 0) boss.flash -= dt;
    }

    function updateBoss(dt) {
      const b = boss; b.t += dt; if (b.coreF > 0) b.coreF -= dt;
      if (b.entering) { b.y += (30 - b.y) * Math.min(1, dt * 1.6) + 20 * dt; if (b.y >= 28) { b.y = 30; b.entering = false; } return; }
      if (st !== 'play') return;
      b.x = W / 2 + Math.sin(b.t * 0.4 * (b.rage ? 1.3 : 1)) * (W / 2 - RW / 2 - 12);
      for (let j = 6; j < 10; j++) b.off[j] = (b.off[j] + beltV(j) * dt) % RW;
      const rate = 1 / (rmul() * (0.9 + api.diffMul * 0.12)) * (b.rage ? 0.7 : 1);
      b.atk -= dt; if (b.atk <= 0) { b.atk = 1.1 * rate; const px = b.x + R(-RW / 2 + 20, RW / 2 - 20); eb.push({ x: px, y: b.y + 112, vx: 0, vy: 230 * (0.95 + round * 0.06), k: 2 }); api.sfx('blip'); }
      b.atk2 -= dt; if (b.atk2 <= 0 && P.alive) {
        b.atk2 = 3.6 * rate; for (let k = -1; k <= 1; k++) { const dx = P.x - b.x + k * 60, dy = P.y - (b.y + 112), d = Math.hypot(dx, dy); eb.push({ x: b.x, y: b.y + 112, vx: dx / d * 250, vy: dy / d * 250, k: 1 }); } api.sfx('laser');
      }
      if (b.rage) { b.adds -= dt; if (b.adds <= 0 && birds.length < 4) { b.adds = 6 * rate; for (let k = -1; k <= 1; k += 2) { const nb = mkBird(0, 'free', { entT: 2, st: 'dive', dtype: 'chase', tt: 0, x: b.x + k * 100, y: b.y + 80, hd: Math.PI / 2, x0: b.x }); birds.push(nb); } } }
    }

    /* ------------------------------------------------------------- draw */
    function drawBoss(g) {
      const b = boss, x0 = bx0(), y0 = b.y;
      g.fillStyle = '#201530'; g.fillRect(x0 + 4 * CW, y0 + 4 * CH, RW - 8 * CW, 2 * CH);
      const cg = g.createLinearGradient(0, y0 + 4 * CH, 0, y0 + 6 * CH); cg.addColorStop(0, '#1a2a4a'); cg.addColorStop(1, '#0a0a20'); g.fillStyle = cg; g.fillRect(x0 + 4 * CW, y0 + 4 * CH, RW - 8 * CW, 2 * CH);
      /* core */
      const cb = coreBox(), cx = b.x, cy = y0 + 5 * CH, pr = 17 + Math.sin(b.t * 5) * 1.5;
      const grd = g.createRadialGradient(cx, cy, 2, cx, cy, pr + 14); grd.addColorStop(0, b.coreF > 0 ? '#fff' : '#fe8'); grd.addColorStop(0.4, b.rage ? '#f42' : '#f90'); grd.addColorStop(1, 'rgba(255,60,0,0)');
      g.fillStyle = grd; g.beginPath(); g.arc(cx, cy, pr + 14, 0, 6.3); g.fill();
      g.fillStyle = b.coreF > 0 ? '#fff' : '#412'; g.beginPath(); g.ellipse(cx, cy, 14, 10, 0, 0, 6.3); g.fill(); g.fillStyle = b.rage ? '#f33' : '#fd2'; g.beginPath(); g.ellipse(cx + Math.sin(b.t * 2) * 3, cy, 5, 8, 0, 0, 6.3); g.fill();
      g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(cx - 30, y0 + 6 * CH - 7, 60, 4); g.fillStyle = b.rage ? '#f44' : '#fa3'; g.fillRect(cx - 30, y0 + 6 * CH - 7, 60 * Math.max(0, b.coreHp / b.coreMax), 4);
      const col = ['#9a8aff', '#b07aff', '#d07acc', '#f28a9a', '#ff9a6a', '#ffb870', '#e86a8a', '#c85aa0', '#a84ab8', '#8a4ad0'];
      for (let j = 0; j < 10; j++) {
        const row = b.rows[j], y = y0 + j * CH;
        for (let i = 0; i < NC; i++) {
          const hp = row[i]; if (!hp) continue; let x = x0 + i * CW;
          if (j >= 6) { x = x0 + ((i * CW + b.off[j]) % RW + RW) % RW; }
          const dr = (xx) => { g.fillStyle = hp > 1 ? '#fff6e0' : col[j]; g.fillRect(xx, y, CW - 1, CH - 1); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(xx, y, CW - 1, 2); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(xx, y + CH - 3, CW - 1, 2); };
          if (j >= 6 && x > x0 + RW - CW) { g.save(); g.beginPath(); g.rect(x0, y - 1, RW, CH + 2); g.clip(); dr(x); dr(x - RW); g.restore(); } else dr(x);
        }
      }
      g.fillStyle = '#334'; g.fillRect(x0 + 30, y0 + 10 * CH, 18, 6); g.fillRect(x0 + RW - 48, y0 + 10 * CH, 18, 6); g.fillRect(x0 + RW / 2 - 10, y0 + 10 * CH, 20, 8);
      g.fillStyle = Math.floor(b.t * 6) % 2 ? '#ff6' : '#f44'; g.fillRect(x0 + 41, y0 + 3 * CH + 4, 4, 4); g.fillRect(x0 + RW - 45, y0 + 3 * CH + 4, 4, 4);
    }

    function draw(g) {
      const bg = bgFor(bgi), h1 = Math.min(570, 1140 - bgY); g.drawImage(bg, 0, bgY, 800, h1, 0, 0, 800, h1); if (h1 < 570) g.drawImage(bg, 0, 0, 800, 570 - h1, 0, h1, 800, 570 - h1);
      for (const s of stars) { g.fillStyle = 'rgba(255,255,255,' + (0.2 + s.z * 0.25) + ')'; g.fillRect(s.x, s.y, 1.5, 1.5); }
      if (boss) drawBoss(g);
      for (const b of birds) {
        if (b.entT < 0) continue; const fr = BIRD[b.type][Math.floor(b.flap) & 7];
        g.save(); g.translate(b.x, b.y); if (b.st === 'dive') { const a = b.dtype === 'chase' ? b.hd - Math.PI / 2 : Math.cos(b.tt * 4.2) * 0.35; g.rotate(a); }
        const sc = b.type === 2 ? 1 : 1; g.scale(sc, sc);
        if (b.hit > 0) { g.globalAlpha = 0.7; } g.drawImage(fr, -40, -40);
        if (b.hit > 0) { g.globalCompositeOperation = 'lighter'; g.drawImage(fr, -40, -40); }
        g.restore();
      }
      if (P.alive && (P.inv <= 0 || Math.floor(time * 14) % 2 === 0)) {
        const s = shipSprite(skin); g.drawImage(s, P.x - 32, P.y - 32);
        g.fillStyle = 'rgba(255,170,60,' + (0.6 + 0.3 * Math.sin(time * 45)) + ')'; g.beginPath(); g.moveTo(P.x - 4, P.y + 14); g.lineTo(P.x + 4, P.y + 14); g.lineTo(P.x, P.y + 26 + Math.sin(time * 50) * 4); g.fill();
        if (shOn) {
          g.save(); g.globalCompositeOperation = 'lighter'; const pu = 0.6 + 0.3 * Math.sin(time * 14);
          const sg = g.createRadialGradient(P.x, P.y, 12, P.x, P.y, 34); sg.addColorStop(0, 'rgba(80,200,255,0)'); sg.addColorStop(0.8, 'rgba(80,200,255,' + 0.35 * pu + ')'); sg.addColorStop(1, 'rgba(160,240,255,' + pu + ')');
          g.fillStyle = sg; g.beginPath(); g.arc(P.x, P.y, 34, 0, 6.3); g.fill(); g.restore();
        }
      }
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const b of pb) { g.fillStyle = SHOT_GLOW; g.fillRect(b.x - 4, b.y - 10, 8, 22); g.fillStyle = '#fff'; g.fillRect(b.x - 1.5, b.y - 9, 3, 16); }
      for (const b of eb) {
        const c = b.k === 1 ? '255,80,255' : b.k === 2 ? '255,60,60' : '255,170,50';
        g.fillStyle = 'rgba(' + c + ',.35)'; g.beginPath(); g.arc(b.x, b.y, b.k === 2 ? 12 : 9, 0, 6.3); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(b.x, b.y, b.k === 2 ? 4 : 3, b.k === 2 ? 8 : 5, Math.atan2(-b.vx, b.vy), 0, 6.3); g.fill();
      }
      g.restore();
      for (const p of pups) {
        const col = p.t === 'E' ? '#6cf' : '#fd3'; g.fillStyle = col; g.globalAlpha = 0.3; g.beginPath(); g.arc(p.x, p.y, 17, 0, 6.3); g.fill(); g.globalAlpha = 1;
        g.fillStyle = '#112'; g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.arc(p.x, p.y, 11, 0, 6.3); g.fill(); g.stroke(); api.text(p.t, p.x, p.y + 1, 14, col, 'center');
      }
      /* shield bar */
      g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(12, H - 22, 124, 14); g.fillStyle = shLock ? '#f64' : '#4cf'; g.fillRect(14, H - 20, 120 * sh / 100, 10);
      api.text('SHIELD' + (shLock ? ' LOCKED' : ''), 18, H - 14, 9, '#fff', 'left');
      if (tri > 0) api.text('TRIPLE ' + Math.ceil(tri), 150, H - 14, 11, '#fd3', 'left');
      if (st === 'intro') { g.globalAlpha = Math.min(1, stT * 1.5); api.text('STAGE ' + stage, W / 2, 285, 20, '#fff', 'center'); api.text(banner, W / 2, 325, 38, kind === 4 ? '#f55' : '#fb5', 'center', true); if (kind === 4) api.text('BREAK THE HULL - HIT THE CORE', W / 2, 365, 15, '#fff', 'center'); g.globalAlpha = 1; }
    }
    return { update, draw };
  },
});
})();
