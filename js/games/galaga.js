/* GALAGA - formations, tractor beams, dual fighters, bosses, challenge stages. */
(function () {
'use strict';
const W = 800, H = 570, TAU = Math.PI * 2, PI = Math.PI, D2R = PI / 180;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
function compact(a, keep) { let j = 0; for (let i = 0; i < a.length; i++) { const v = a[i]; if (keep(v)) a[j++] = v; } a.length = j; }

/* ------------------------------------------------------------------ sprites */
function mk(w, h, fn) {
  const S = 2, c = document.createElement('canvas'); c.width = w * S; c.height = h * S;
  const x = c.getContext('2d'); x.scale(S, S); x.translate(w / 2, h / 2); fn(x); return { c, w, h };
}
function blit(g, s, x, y, rot, sc) {
  if (rot || sc && sc !== 1) {
    g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (sc && sc !== 1) g.scale(sc, sc);
    g.drawImage(s.c, -s.w / 2, -s.h / 2, s.w, s.h); g.restore();
  } else g.drawImage(s.c, x - s.w / 2, y - s.h / 2, s.w, s.h);
}
function poly(x, p, fill, stroke, lw) {
  x.beginPath(); for (let i = 0; i < p.length; i += 2) i ? x.lineTo(p[i], p[i + 1]) : x.moveTo(p[i], p[i + 1]); x.closePath();
  if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw || 1; x.stroke(); }
}
function sym(x, p, fill, stroke, lw) {
  poly(x, p, fill, stroke, lw); const q = []; for (let i = 0; i < p.length; i += 2) { q.push(-p[i], p[i + 1]); } poly(x, q, fill, stroke, lw);
}
function lin(x, x0, y0, x1, y1, a, b, m) {
  const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); if (m) g.addColorStop(0.5, m); g.addColorStop(1, b); return g;
}
function rad(x, cx, cy, r0, r1, stops) {
  const g = x.createRadialGradient(cx, cy, r0, cx, cy, r1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g;
}
function ell(x, cx, cy, rx, ry, fill, stroke, lw) {
  x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw || 1; x.stroke(); }
}
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const PALS = [
  { h0: '#f2f8ff', h1: '#6a8bb8', w0: '#5a9cff', w1: '#1a3a90', ac: '#ffd84a', gl: '90,170,255' },
  { h0: '#fff0d8', h1: '#c98a4a', w0: '#ffa040', w1: '#a03a10', ac: '#fff25a', gl: '255,150,60' },
  { h0: '#d8ffe8', h1: '#4a9a78', w0: '#a45aff', w1: '#40148a', ac: '#4affc8', gl: '170,100,255' },
  { h0: '#ffe4e4', h1: '#b06060', w0: '#ff4a4a', w1: '#7a1010', ac: '#ffffff', gl: '255,70,70' },
];
function drawShip(x, k, p) {
  const gl = rad(x, 0, 4, 2, 28, [[0, 'rgba(' + p.gl + ',0.35)'], [1, 'rgba(' + p.gl + ',0)']]); x.fillStyle = gl; x.fillRect(-30, -26, 60, 60);
  const wg = lin(x, 0, -10, 0, 18, p.w0, p.w1), hg = lin(x, -6, 0, 6, 0, p.h0, p.h1, '#ffffff');
  if (k === 0) {
    sym(x, [5, -4, 21, 10, 23, 17, 9, 14, 5, 9], wg, '#0a1a40', 1);
    sym(x, [8, 4, 19, 12.5, 20, 14.5, 9, 11.5], p.ac);
    poly(x, [0, -22, 4, -9, 6, 8, 3, 15, -3, 15, -6, 8, -4, -9], hg, '#223', 1);
  } else if (k === 1) {
    sym(x, [4, -8, 22, 8, 24, 18, 12, 13, 4, 6], wg, '#401000', 1);
    sym(x, [3, -15, 11, -9, 3, -6], p.ac, '#401000', 0.8);
    poly(x, [0, -24, 3.5, -8, 4.5, 10, 2.5, 16, -2.5, 16, -4.5, 10, -3.5, -8], hg, '#321', 1);
  } else if (k === 2) {
    sym(x, [2, -16, 23, 17, 13, 13, 6, 17, 2, 12], wg, '#180038', 1);
    sym(x, [2, -4, 14, 12, 8, 11, 2, 6], p.ac);
    poly(x, [0, -22, 4, 2, 3.5, 15, -3.5, 15, -4, 2], hg, '#223', 1);
  } else {
    sym(x, [5, -4, 21, 10, 23, 17, 9, 14, 5, 9], wg, '#300', 1);
    poly(x, [0, -22, 4, -9, 6, 8, 3, 15, -3, 15, -6, 8, -4, -9], hg, '#300', 1);
  }
  ell(x, 0, -6, 2.6, 5, rad(x, 0, -8, 0, 6, [[0, '#fff'], [0.4, '#7ff'], [1, '#05a']]));
  sym(x, [2, 15, 4.5, 15, 4, 18.5, 2.5, 18.5], '#555');
  x.fillStyle = '#f33'; x.fillRect(-23, 15, 2, 2); x.fillStyle = '#3f6'; x.fillRect(21, 15, 2, 2);
}
function drawBee(x, f) {
  const wa = f ? 0.95 : 0.3;
  for (const m of [1, -1]) {
    x.save(); x.translate(m * 4, -3); x.rotate(m * wa);
    ell(x, m * 6, 0, 10, 4.6, lin(x, 0, 0, m * 14, 0, 'rgba(210,245,255,.9)', 'rgba(90,170,255,.45)'), 'rgba(255,255,255,.8)', 0.8); x.restore();
  }
  ell(x, 0, -4, 6.4, 8.6, lin(x, -6, 0, 6, 0, '#ffe65a', '#e8861a', '#fff6a0'), '#5a3000', 0.8);
  x.strokeStyle = '#27358f'; x.lineWidth = 2;
  for (const y of [-8, -4, 0]) { const hw = Math.sqrt(Math.max(0, 1 - ((y + 4) / 8.6) ** 2)) * 6.2; x.beginPath(); x.moveTo(-hw, y); x.lineTo(hw, y); x.stroke(); }
  poly(x, [-1.5, -12, 1.5, -12, 0, -16], '#ddd');
  ell(x, 0, 6.5, 5.4, 4.8, rad(x, 0, 5, 0, 6, [[0, '#7aa0ff'], [1, '#1d2a80']]), '#0a1050', 0.8);
  ell(x, -2.7, 7.4, 2, 2, '#f22'); ell(x, 2.7, 7.4, 2, 2, '#f22'); ell(x, -3, 6.8, 0.7, 0.7, '#fff'); ell(x, 3, 6.8, 0.7, 0.7, '#fff');
  x.strokeStyle = '#fd5'; x.lineWidth = 1; x.beginPath(); x.moveTo(-2, 10); x.lineTo(-3.5, 13); x.moveTo(2, 10); x.lineTo(3.5, 13); x.stroke();
}
function drawMoth(x, f) {
  x.save(); x.scale(f ? 0.8 : 1, 1);
  sym(x, [2, -2, 13, -11, 18, -4, 14, 4, 3, 3], lin(x, 0, -10, 16, 6, '#ff6a8a', '#a0104a', '#ff3a5a'), '#ffd', 1);
  sym(x, [2, 3, 12, 6, 10, 14, 3, 9], lin(x, 0, 3, 10, 14, '#5a7aff', '#1a2a8a'), '#cdf', 0.8);
  x.restore();
  ell(x, 12 * (f ? 0.8 : 1), -4, 2.2, 2.2, '#fff'); ell(x, -12 * (f ? 0.8 : 1), -4, 2.2, 2.2, '#fff');
  ell(x, 0, 0, 2.8, 8.5, lin(x, -3, 0, 3, 0, '#8a4ac8', '#2a1050'), '#100', 0.8);
  ell(x, 0, 8.5, 3.6, 3.4, '#4a2a90', '#100', 0.8); ell(x, -1.6, 9.2, 1.3, 1.3, '#ff0'); ell(x, 1.6, 9.2, 1.3, 1.3, '#ff0');
  x.strokeStyle = '#fcd'; x.lineWidth = 1; x.beginPath(); x.moveTo(-1.5, 11); x.quadraticCurveTo(-5, 14, -7, 13); x.moveTo(1.5, 11); x.quadraticCurveTo(5, 14, 7, 13); x.stroke();
}
function drawCmdr(x, f, hurt) {
  const c0 = hurt ? '#c88aff' : '#6aff8a', c1 = hurt ? '#4a1a90' : '#0a7a3a';
  const wy = f ? 3 : 0;
  sym(x, [6, -6 + wy, 19, -12 + wy, 22, -1 + wy, 17, 9, 6, 6], lin(x, 6, -10, 20, 8, hurt ? '#a05aff' : '#4a8aff', hurt ? '#301080' : '#12307a'), '#ffd84a', 1.2);
  sym(x, [9, -3 + wy, 18, -7 + wy, 19, 0, 15, 5, 9, 3], 'rgba(255,255,255,.18)');
  poly(x, [0, -13, 8, -7, 10, 4, 6, 12, 0, 15, -6, 12, -10, 4, -8, -7], lin(x, -8, -8, 8, 12, c0, c1, hurt ? '#c05aff' : '#2ac860'), '#052', 1);
  sym(x, [4, 9, 10, 14, 7, 18, 2, 13], '#ffd84a', '#750', 0.8);
  poly(x, [-4, -12, -2, -16, 0, -13, 2, -16, 4, -12], '#ffd84a', '#750', 0.8);
  ell(x, -3.5, 5, 2.6, 2.2, '#f22', '#400', 0.6); ell(x, 3.5, 5, 2.6, 2.2, '#f22', '#400', 0.6);
  ell(x, 0, -2, 3, 2, 'rgba(255,255,255,.35)');
}
function drawDrone(x) {
  ell(x, 0, 0, 9, 9, rad(x, -2, -2, 1, 10, [[0, '#cfe'], [0.5, '#4a8a7a'], [1, '#142a30']]), '#8ff', 1);
  x.strokeStyle = '#6ff'; x.lineWidth = 1.2; x.beginPath(); x.ellipse(0, 0, 12, 4, 0.5, 0, TAU); x.stroke(); ell(x, 0, 0, 3, 3, '#f55');
}
function drawCap(x, col, ch) {
  const r = 11; x.beginPath(); x.moveTo(-r + 4, -r); x.arcTo(r, -r, r, r, 5); x.arcTo(r, r, -r, r, 5); x.arcTo(-r, r, -r, -r, 5); x.arcTo(-r, -r, r, -r, 5); x.closePath();
  x.fillStyle = lin(x, 0, -r, 0, r, '#fff', col, col); x.globalAlpha = 0.95; x.fill(); x.globalAlpha = 1; x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.stroke();
  x.font = 'bold 15px "Courier New",monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText(ch, 0.5, 1.5); x.fillStyle = '#fff'; x.fillText(ch, 0, 1);
}
function glowBlob(x, r, c0, c1) { x.fillStyle = rad(x, 0, 0, 0, r, [[0, '#fff'], [0.25, c0], [0.6, c1], [1, 'rgba(0,0,0,0)']]); x.fillRect(-r, -r, r * 2, r * 2); }

/* big bosses ~ 240x160 centred */
function drawBossBody(x, k) {
  const M = (y0, y1, a, b, c) => lin(x, 0, y0, 0, y1, a, b, c);
  if (k === 0) { // Gorgon saucer
    ell(x, 0, 22, 62, 16, M(8, 38, '#4a5470', '#12182a'));
    sym(x, [60, 14, 86, 22, 76, 50, 62, 44], M(14, 50, '#6a7a9a', '#1a2038'), '#9ab', 1);
    ell(x, 0, 8, 102, 28, M(-20, 36, '#cfd8ea', '#2a3350', '#7a88aa'), '#dfe8ff', 1.5);
    ell(x, 0, 8, 80, 18, 'rgba(0,0,0,.35)');
    for (let i = -6; i <= 6; i++) { const px = i * 14, py = 8 + 22 * Math.sqrt(Math.max(0, 1 - (px / 100) ** 2)); ell(x, px, py - 1, 2.6, 2.6, i % 2 ? '#ff5' : '#5ff'); }
    ell(x, 0, -6, 42, 34, rad(x, -10, -22, 4, 44, [[0, 'rgba(220,255,255,.9)'], [0.5, 'rgba(60,160,220,.65)'], [1, 'rgba(10,30,80,.8)']]), '#bff', 1.5);
    for (const m of [-1, 1]) { x.fillStyle = '#333'; x.fillRect(m * 74 - 4, 44, 8, 14); x.fillStyle = '#f66'; x.fillRect(m * 74 - 2, 56, 4, 3); }
  } else if (k === 1) { // Hive queen
    sym(x, [16, -30, 90, -64, 112, -26, 84, 4, 30, 0], lin(x, 20, -40, 100, 0, 'rgba(255,220,120,.85)', 'rgba(200,90,20,.5)'), '#fd8', 1.5);
    sym(x, [14, -6, 70, -4, 90, 24, 40, 18], lin(x, 20, 0, 80, 20, 'rgba(255,190,90,.8)', 'rgba(160,60,10,.45)'), '#fc8', 1.2);
    ell(x, 0, -22, 34, 54, M(-70, 30, '#7acb3a', '#1d4a10', '#a6e45a'), '#0a2a00', 1.5);
    x.strokeStyle = '#2a6a10'; x.lineWidth = 3; for (let y = -58; y < 20; y += 14) { const hw = Math.sqrt(Math.max(0, 1 - ((y + 22) / 54) ** 2)) * 33; x.beginPath(); x.moveTo(-hw, y); x.quadraticCurveTo(0, y + 8, hw, y); x.stroke(); }
    ell(x, 0, 38, 30, 26, M(14, 66, '#ffd84a', '#a06010'), '#4a2800', 1.5);
    sym(x, [8, 58, 30, 74, 22, 78, 6, 66], '#fff', '#400', 1);
    for (const m of [-1, 1]) { ell(x, m * 16, 34, 8, 10, '#f22', '#400', 1); ell(x, m * 16, 33, 3, 4, '#fe8'); }
    sym(x, [8, 6, 52, 32, 46, 40, 6, 20], '#5a8a2a', '#0a2a00', 1);
  } else if (k === 2) { // Crystal eye
    const facet = (p, c) => poly(x, p, c, 'rgba(220,240,255,.8)', 1);
    facet([0, -68, 62, 0, 0, 0], '#7a5ae0'); facet([0, -68, -62, 0, 0, 0], '#a58aff');
    facet([0, 68, 62, 0, 0, 0], '#4a2aa8'); facet([0, 68, -62, 0, 0, 0], '#6a4ad0');
    sym(x, [70, -26, 104, -4, 76, 18, 82, -4], '#9a7aff', '#dcf', 1.2); sym(x, [66, 26, 90, 50, 70, 44], '#6a4ad0', '#dcf', 1);
    ell(x, 0, 0, 38, 26, rad(x, 0, 0, 2, 40, [[0, '#fff'], [0.7, '#ffe9f5'], [1, '#b080d0']]), '#203', 2);
    ell(x, 0, 2, 17, 17, rad(x, -3, -3, 1, 17, [[0, '#ffa0d0'], [0.5, '#d01870'], [1, '#400020']]));
    ell(x, 0, 2, 7, 11, '#100');
  } else if (k === 3) { // Dread carrier
    poly(x, [-110, -12, 110, -12, 118, 8, 66, 36, -66, 36, -118, 8], M(-12, 36, '#7a8aa6', '#1a2236', '#4a566e'), '#cde', 1.5);
    poly(x, [-50, -12, -34, -40, 34, -40, 50, -12], M(-40, -12, '#a0aec6', '#3a465e'), '#cde', 1.2);
    x.fillStyle = '#9ff'; x.fillRect(-26, -34, 52, 7); x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(-30, 6, 60, 20);
    x.fillStyle = '#c33'; x.fillRect(-100, -4, 200, 4);
    for (const m of [-1, 1]) {
      ell(x, m * 88, 16, 20, 30, M(-14, 46, '#8a98b4', '#202840'), '#cde', 1.2);
      x.fillStyle = '#444'; x.fillRect(m * 88 - 3, 38, 6, 22); ell(x, m * 88, 14, 6, 6, '#f44');
      for (let i = 0; i < 4; i++) ell(x, m * (-8 + i * 22 + 40) + 0, 30, 2.5, 2.5, '#ff5');
    }
  } else if (k === 4) { // Star reaper
    for (const m of [-1, 1]) {
      x.save(); x.scale(m, 1); x.strokeStyle = lin(x, 0, -60, 90, 40, '#ff4a4a', '#500010'); x.lineWidth = 22; x.lineCap = 'round';
      x.beginPath(); x.arc(0, -16, 84, 0.1 * PI, 0.62 * PI); x.stroke(); x.strokeStyle = 'rgba(255,200,200,.5)'; x.lineWidth = 4; x.stroke();
      poly(x, [38, 56, 58, 74, 20, 66], '#ff8a8a', '#400', 1.2); x.restore();
    }
    ell(x, 0, 0, 44, 52, M(-52, 52, '#40121c', '#0a0206', '#80203a'), '#ff6a8a', 2);
    sym(x, [4, -52, 22, -74, 14, -40], '#ff4a6a', '#400', 1);
    ell(x, 0, -4, 24, 14, '#000', '#f55', 1.5);
  } else { // Galaxy core
    x.lineWidth = 6; for (const r of [[92, 40, 0.3, '#5af'], [74, 74, 0, '#f5f'], [92, 40, -0.3, '#5fa']]) { x.strokeStyle = r[3]; x.beginPath(); x.ellipse(0, 0, r[0], r[1], r[2], 0, TAU); x.stroke(); }
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8; poly(x, [Math.cos(a - 0.16) * 56, Math.sin(a - 0.16) * 56, Math.cos(a) * 82, Math.sin(a) * 82, Math.cos(a + 0.16) * 56, Math.sin(a + 0.16) * 56], i % 2 ? '#ffd84a' : '#fff', '#630', 1); }
    ell(x, 0, 0, 54, 54, rad(x, -12, -12, 2, 58, [[0, '#fff'], [0.4, '#7ab4ff'], [1, '#10206a']]), '#cfe', 2);
    ell(x, 0, 0, 30, 30, rad(x, 0, 0, 1, 30, [[0, '#fff'], [0.5, '#f8a'], [1, '#a0105a']]), '#fff', 1.5);
  }
}
const BOSSDEF = [
  { name: 'GORGON', w: 196, h: 60, cy: 0, col: '#4ff', atk: [['fan', 'aimed'], ['fan', 'ring', 'curtain'], ['spiral', 'curtain', 'ring', 'aimed']] },
  { name: 'HIVE QUEEN', w: 120, h: 120, cy: -20, col: '#fd5', atk: [['summon', 'aimed'], ['summon', 'fan', 'ring'], ['summon', 'spiral', 'laser']] },
  { name: 'CRYSTAL EYE', w: 130, h: 130, cy: 0, col: '#f8f', atk: [['laser', 'fan'], ['laser', 'ring', 'aimed'], ['laser', 'spiral', 'curtain']] },
  { name: 'DREAD CARRIER', w: 220, h: 70, cy: 8, col: '#f66', atk: [['curtain', 'aimed'], ['curtain', 'fan', 'summon'], ['curtain', 'laser', 'spiral', 'ring']] },
  { name: 'STAR REAPER', w: 160, h: 110, cy: -4, col: '#f44', atk: [['aimed', 'fan'], ['spiral', 'aimed', 'ring'], ['spiral', 'laser', 'curtain', 'fan']] },
  { name: 'GALAXY CORE', w: 140, h: 140, cy: 0, col: '#8cf', atk: [['ring', 'fan', 'laser'], ['spiral', 'ring', 'curtain', 'summon'], ['spiral', 'ring', 'curtain', 'laser', 'summon', 'aimed']] },
];

const SP = {};
function build() {
  SP.ship = PALS.map((p, i) => mk(56, 56, x => drawShip(x, Math.min(i, 3) === 3 ? 0 : i, p)));
  SP.bee = [0, 1].map(f => mk(34, 36, x => drawBee(x, f)));
  SP.moth = [0, 1].map(f => mk(40, 34, x => drawMoth(x, f)));
  SP.boss = [0, 1].map(h => [0, 1].map(f => mk(52, 52, x => drawCmdr(x, f, h))));
  SP.drone = mk(30, 30, drawDrone);
  const caps = { S: ['#ff8a2a', 'S'], R: ['#ffe03a', 'R'], L: ['#3ad8ff', 'L'], P: ['#4aff6a', 'P'], H: ['#4a7aff', 'H'], B: ['#ff4a4a', 'B'], W: ['#c84aff', 'W'], U: ['#ff6ab8', '+'], '*': ['#ffd23a', '$'], G: ['#9ab4cc', 'G'] };
  SP.cap = {}; for (const k in caps) SP.cap[k] = mk(30, 30, x => drawCap(x, caps[k][0], caps[k][1]));
  SP.pb = mk(10, 24, x => { ell(x, 0, 0, 3, 10, lin(x, 0, -10, 0, 10, '#fff', '#2ae'), '#aef', 0.8); glowBlob(x, 5, 'rgba(100,220,255,.5)', 'rgba(60,160,255,.2)'); });
  SP.pr = mk(8, 18, x => { ell(x, 0, 0, 2.4, 7, lin(x, 0, -7, 0, 7, '#fff', '#fd2'), '#fe8', 0.6); });
  SP.ps = mk(10, 18, x => { ell(x, 0, 0, 3, 7, lin(x, 0, -7, 0, 7, '#fff', '#f82'), '#fb6', 0.7); });
  SP.pl = mk(14, 56, x => { x.fillStyle = lin(x, 0, -26, 0, 26, 'rgba(80,220,255,0)', 'rgba(80,200,255,.7)', 'rgba(220,255,255,.95)'); x.fillRect(-2.5, -26, 5, 52); x.fillStyle = '#fff'; x.fillRect(-1, -22, 2, 44); x.fillStyle = 'rgba(80,200,255,.25)'; x.fillRect(-6, -24, 12, 48); });
  SP.pw = mk(8, 14, x => { ell(x, 0, 0, 2.2, 5.5, lin(x, 0, -5, 0, 5, '#fff', '#4f6'), '#afa', 0.6); });
  SP.eb = [
    mk(20, 20, x => { glowBlob(x, 10, '#ff7a4a', 'rgba(255,40,40,.5)'); }),
    mk(12, 28, x => { ell(x, 0, 0, 2.6, 11, lin(x, 0, -11, 0, 11, '#fff', '#f4a'), '#f8d', 0.8); x.fillStyle = rad(x, 0, 0, 0, 7, [[0, 'rgba(255,100,220,.4)'], [1, 'rgba(255,0,150,0)']]); x.fillRect(-7, -12, 14, 24); }),
    mk(20, 20, x => { glowBlob(x, 10, '#6af', 'rgba(40,120,255,.5)'); }),
  ];
  SP.fire = mk(80, 80, x => { x.fillStyle = rad(x, 0, 0, 0, 40, [[0, 'rgba(255,255,230,1)'], [0.25, 'rgba(255,200,60,.9)'], [0.6, 'rgba(255,80,20,.45)'], [1, 'rgba(120,20,0,0)']]); x.fillRect(-40, -40, 80, 80); });
  SP.bigb = BOSSDEF.map((d, i) => mk(240, 160, x => drawBossBody(x, i)));
  // nebulae (tile vertically)
  const NP = [['#3a2aa0', '#a02a8a', '#1a6aa0'], ['#a03a1a', '#a08a1a', '#6a1a4a'], ['#1a8a6a', '#1a4aa0', '#6a2aa0']];
  SP.neb = NP.map((pal, pi) => {
    const c = document.createElement('canvas'); c.width = 800; c.height = 600; const x = c.getContext('2d'), r = mulberry(77 + pi * 31);
    x.fillStyle = '#04040e'; x.fillRect(0, 0, 800, 600); x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) {
      const bx = r() * 800, by = r() * 600, br = 90 + r() * 170, col = pal[i % 3];
      for (const oy of [-600, 0, 600]) { const gg = x.createRadialGradient(bx, by + oy, 0, bx, by + oy, br); gg.addColorStop(0, col + '38'); gg.addColorStop(0.5, col + '18'); gg.addColorStop(1, col + '00'); x.fillStyle = gg; x.fillRect(bx - br, by + oy - br, br * 2, br * 2); }
    }
    return c;
  });
  SP.dust = (() => {
    const c = document.createElement('canvas'); c.width = 800; c.height = 600; const x = c.getContext('2d'), r = mulberry(5);
    x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 24; i++) {
      const bx = r() * 800, by = r() * 600, w = 60 + r() * 140;
      for (const oy of [-600, 0, 600]) { const gg = x.createLinearGradient(bx, by + oy, bx + w, by + oy + 30); gg.addColorStop(0, 'rgba(160,190,255,0)'); gg.addColorStop(0.5, 'rgba(160,190,255,.07)'); gg.addColorStop(1, 'rgba(160,190,255,0)'); x.fillStyle = gg; x.fillRect(bx, by + oy, w, 30); }
    }
    return c;
  })();
}
let built = false;
try { build(); built = true; } catch (e) { console.error('galaga build', e); }

/* ---------------------------------------------------------------- path data */
function turtle(x, y, hd, cmds) {
  const P = [x, y], st = 5; hd *= D2R;
  for (const c of cmds) {
    if (c[0] === 's') { const n = Math.max(1, Math.round(c[1] / st)); for (let i = 0; i < n; i++) { x += Math.cos(hd) * st; y += Math.sin(hd) * st; P.push(x, y); } }
    else { const ang = c[1] * D2R, r = c[2], al = Math.abs(ang) * r, n = Math.max(1, Math.round(al / st)), da = ang / n; for (let i = 0; i < n; i++) { hd += da / 2; x += Math.cos(hd) * al / n; y += Math.sin(hd) * al / n; hd += da / 2; P.push(x, y); } }
  }
  return P;
}
const ENTRY = [
  turtle(190, -30, 84, [['s', 250], ['t', 270, 60], ['s', 40]]),
  turtle(-30, 360, -14, [['s', 180], ['t', -200, 85], ['t', 60, 100], ['s', 20]]),
  turtle(400, -30, 92, [['s', 110], ['t', 80, 90], ['t', -150, 90], ['s', 30]]),
  turtle(-30, 520, -40, [['s', 150], ['t', 110, 130], ['s', 30]]),
];
const CHAL = [
  turtle(-30, 150, 15, [['s', 160], ['t', 300, 80], ['s', 140], ['t', -80, 110], ['s', 900]]),
  turtle(400, -30, 90, [['s', 100], ['t', 80, 80], ['s', 90], ['t', -160, 80], ['s', 90], ['t', 80, 80], ['s', 900]]),
  turtle(-30, 480, -25, [['s', 200], ['t', -240, 90], ['s', 100], ['t', 100, 120], ['s', 900]]),
  turtle(120, -30, 70, [['s', 220], ['t', -250, 70], ['s', 100], ['t', 120, 90], ['s', 900]]),
  turtle(-30, 300, 0, [['s', 200], ['t', 160, 100], ['s', 120], ['t', -160, 100], ['s', 900]]),
];
const LAY = [
  ['...BBBB...', '.MMMMMMMM.', '.MMMMMMMM.', 'WWWWWWWWWW', 'WWWWWWWWWW'],
  ['B.M....M.B', 'MMW....WMM', '.WWW..WWW.', '..WWWWWW..', '...WWWW...', '....BB....'],
  ['....BB....', '...MMMM...', '..MMWWMM..', '.WWWWWWWW.', '..WWMMWW..', '...WWWW...', '....BB....'],
  ['B.B.BB.B.B', '.M.MMMM.M.', 'W.W.WW.W.W', '.W.WWWW.W.', 'W.W.WW.W.W'],
  ['BMMMMMMMMB', 'M........M', 'W..MBBM..W', 'W........W', 'WWWWWWWWWW'],
  ['..BBBBBB..', 'MMMMMMMMMM', 'WWWWWWWWWW', 'WWWWWWWWWW', 'MMMMMMMMMM'],
];
const LAY1 = ['...BBBB...', '..MMMMMM..', '..WWWWWW..', '.WWWWWWWW.'];
window.__galPaths = { ENTRY, CHAL };

/* --------------------------------------------------------------------- data */
const ACH = [
  { id: 'first', name: 'First Blood', desc: 'Destroy an enemy' },
  { id: 'stage5', name: 'Veteran', desc: 'Reach stage 5 (unlocks RAPID start)' },
  { id: 'stage10', name: 'Galactic Legend', desc: 'Reach stage 10' },
  { id: 'rescue', name: 'Rescue Mission', desc: 'Rescue a captured fighter (unlocks SPREAD)' },
  { id: 'captured', name: 'Caught in the Beam', desc: 'Get captured by a Boss Galaga' },
  { id: 'perfect', name: 'Perfect!', desc: 'Hit all 40 in a challenge stage (unlocks LASER)' },
  { id: 'boss', name: 'Boss Slayer', desc: 'Defeat a boss (unlocks PHANTOM)' },
  { id: 'combo10', name: 'Chain Reaction', desc: 'Reach a 10-kill chain' },
  { id: 'score10k', name: 'Ten Grand', desc: 'Score 10,000 (unlocks COMET)' },
  { id: 'score50k', name: 'Star Ace', desc: 'Score 50,000' },
  { id: 'allpick', name: 'Full Arsenal', desc: 'Collect every pickup type in one run' },
  { id: 'bomber', name: 'Big Bang', desc: 'Destroy 5+ enemies with one bomb' },
  { id: 'untouched', name: 'Untouchable', desc: 'Clear stage 3+ without being hit' },
  { id: 'rush', name: 'Rush Complete', desc: 'Defeat all six bosses in BOSS RUSH' },
  { id: 'victory', name: 'Galaxy Saved', desc: 'Win CLASSIC mode' },
];
const SHIPS = [
  { name: 'VIPER', desc: 'BALANCED', speed: 330, req: null },
  { name: 'COMET', desc: 'FAST: +20% SPEED', speed: 400, req: 'score10k' },
  { name: 'PHANTOM', desc: 'STARTS SHIELDED, 2 BOMBS', speed: 340, req: 'boss' },
];
const WPNS = [
  { name: 'BLASTER', key: 'single', req: null }, { name: 'RAPID', key: 'rapid', req: 'stage5' },
  { name: 'SPREAD', key: 'spread', req: 'rescue' }, { name: 'LASER', key: 'laser', req: 'perfect' },
];
const WP = {
  single: { cd: [0.22, 0.22, 0.2], pat: [[[0, 0]], [[-6, 0], [6, 0]], [[0, 0], [-9, -0.07], [9, 0.07]]], sp: 880, dmg: 1, spr: 'pb' },
  rapid: { cd: [0.105, 0.085, 0.075], pat: [[[0, 0]], [[-5, 0], [5, 0]], [[-6, 0], [6, 0]]], sp: 950, dmg: 0.9, spr: 'pr' },
  spread: { cd: [0.3, 0.3, 0.3], pat: [[[0, 0], [0, -0.2], [0, 0.2]], [[0, 0], [0, -0.17], [0, 0.17], [0, -0.34], [0, 0.34]], [[0, 0], [0, -0.13], [0, 0.13], [0, -0.26], [0, 0.26], [0, -0.39], [0, 0.39]]], sp: 780, dmg: 0.9, spr: 'ps' },
  laser: { cd: [0.17, 0.15, 0.13], pat: [[[0, 0]], [[-7, 0], [7, 0]], [[0, 0], [-12, 0], [12, 0]]], sp: 1300, dmg: 1.3, spr: 'pl', pierce: true },
};
const CAPCOL = { S: '#ff8a2a', R: '#ffe03a', L: '#3ad8ff', P: '#4aff6a', H: '#4a7aff', B: '#ff4a4a', W: '#c84aff', U: '#ff6ab8', '*': '#ffd23a' };

/* ---------------------------------------------------------------- the game */
Arcade.register({
  id: 'galaga', name: 'GALAGA', category: 'space', color: '#4af',
  tagline: 'Swarms, tractor beams, dual fighters and giant bosses',
  modes: [
    { id: 'classic', name: 'CLASSIC', desc: '15 stages: formations, challenge stages, 3 bosses' },
    { id: 'endless', name: 'ENDLESS', desc: 'Never-ending waves and bosses, ever harder' },
    { id: 'rush', name: 'BOSS RUSH', desc: 'Six giant multi-phase bosses back to back' },
  ],
  instructions: [
    'Blast the alien swarm as it flies into formation, then dodge and shoot divers as they peel off to attack. Hit enemies in formation for fewer points, shoot them mid-dive for double.',
    'BOSS GALAGA (green) can freeze you in a TRACTOR BEAM and steal your ship. Shoot that boss while it dives to RESCUE your fighter and fly as a DUAL FIGHTER with double firepower. Shoot it in formation and the captive turns on you.',
    'Every 4th stage is a CHALLENGING STAGE: enemies just fly by, hit all 40 for a 10,000 PERFECT bonus. Every 5th stage is a giant BOSS with three phases.',
    'Kill chains build a combo multiplier (up to x5). Enemies drop capsules: S spread, R rapid, L laser, P power-up (weapon level), H shield, B bomb (X / Shift), W wingmen, + extra life, $ bonus.',
    'Pick your fighter and starting weapon on the launch screen (1/2/3 ships, UP/DOWN weapon). Earn achievements to unlock new ships and weapons.',
  ],
  controls: [['ARROWS / A D', 'Move (and nudge up/down)'], ['SPACE / Z', 'Fire (hold)'], ['X / SHIFT / K', 'Smart bomb'], ['1 2 3', 'Quick ship select'], ['UP / DOWN', 'Pick start weapon'], ['P / ESC', 'Pause']],
  achievements: ACH,
  music: {
    bpm: 150, root: 57, wave: 'square', bassWave: 'sawtooth', stepsPerBeat: 2, vol: 0.9,
    lead: [0, null, 3, 5, 7, null, 5, 3, 0, null, 3, 5, 8, null, 7, 5, 12, null, 10, 8, 7, null, 8, 10, 12, null, 15, null, 14, 12, 10, 7,
      0, 0, 7, null, 5, null, 3, null, 0, 3, 7, 12, 10, null, 7, null, 8, null, 7, null, 5, null, 3, 5, 7, null, 10, null, 12, null, null, null],
    bass: [0, null, 0, 0, null, 0, 0, null, 0, null, 0, 0, null, 0, 0, null, -4, null, -4, -4, null, -4, -4, null, -2, null, -2, -2, null, -2, -2, null,
      0, null, 0, 0, null, 0, 0, null, -4, null, -4, -4, null, -4, -4, null, -5, null, -5, -5, null, -5, -5, null, -7, null, -7, -7, null, -7, -2, -2],
    perc: 'k.hhs.hhk.k.s.hh',
  },
  art(g, t) {
    g.fillStyle = '#04040e'; g.fillRect(0, 0, 800, 600);
    if (!built) return;
    g.drawImage(SP.neb[0], 0, 0);
    g.globalAlpha = 0.7; g.drawImage(SP.neb[1], 0, -(t * 6 % 600)); g.drawImage(SP.neb[1], 0, 600 - (t * 6 % 600)); g.globalAlpha = 1;
    const r = mulberry(9);
    for (let i = 0; i < 90; i++) { const sx = r() * 800, sy = (r() * 600 + t * (8 + r() * 30)) % 600, s = r() < 0.15 ? 3 : 1.6; g.fillStyle = 'rgba(210,225,255,' + (0.3 + r() * 0.6) + ')'; g.fillRect(sx, sy, s, s); }
    g.save(); g.translate(0, -28);
    // boss with tractor beam and captured ship
    const bx = 250, by = 180 + Math.sin(t * 2) * 6;
    g.save(); const bg = g.createLinearGradient(0, by, 0, 330); bg.addColorStop(0, 'rgba(120,200,255,.7)'); bg.addColorStop(1, 'rgba(120,200,255,.1)');
    g.fillStyle = bg; g.beginPath(); g.moveTo(bx - 20, by + 40); g.lineTo(bx + 20, by + 40); g.lineTo(bx + 100, 340); g.lineTo(bx - 100, 340); g.fill();
    g.strokeStyle = 'rgba(220,245,255,.8)'; g.lineWidth = 3;
    for (let k = 0; k < 6; k++) { const yy = by + 40 + ((k * 40 + t * 80) % 240), hw = 20 + (yy - by - 40) * 0.33; g.beginPath(); g.moveTo(bx - hw, yy); g.lineTo(bx + hw, yy); g.stroke(); }
    g.restore();
    blit(g, SP.boss[0][(t * 4 | 0) % 2], bx, by, 0, 3.2);
    blit(g, SP.ship[3], bx + Math.sin(t * 3) * 4, 290 - ((t * 20) % 30), (t * 3), 2);
    // swarm
    for (let i = 0; i < 9; i++) {
      const row = i < 4 ? 0 : 1, c = i < 4 ? i : i - 4, x = 480 + c * 62 + (row ? 31 : 0), y = 170 + row * 62 + Math.sin(t * 2 + i) * 5;
      blit(g, row ? SP.bee[(t * 5 + i | 0) % 2] : SP.moth[(t * 5 + i | 0) % 2], x, y, 0, 2.1);
    }
    blit(g, SP.boss[0][(t * 4 + 1 | 0) % 2], 630, 135 + Math.sin(t * 2 + 2) * 5, 0, 2.2);
    // player ship with bolts
    const px = 520 + Math.sin(t * 1.3) * 50;
    for (let k = 0; k < 4; k++) { const yy = 300 - ((t * 400 + k * 90) % 360); blit(g, SP.pb, px, yy, 0, 2); }
    g.globalCompositeOperation = 'lighter'; blit(g, SP.fire, px, 318, 0, 0.5 + Math.sin(t * 30) * 0.05); g.globalCompositeOperation = 'source-over';
    blit(g, SP.ship[0], px, 305, 0, 2.6);
    g.restore();
  },
  create(api, modeId) {
    const W_ = api.W, H_ = api.H, dm = api.diffMul, mode = modeId, fx = api.fx;
    let T = 0, scene = 'select', selT = 0, lockMsg = 0, lockTxt = '';
    let selShip = clamp(api.save.get('ship', 0) | 0, 0, 2), selW = clamp(api.save.get('wpn', 0) | 0, 0, 3);
    if (!api.hasAch(SHIPS[selShip].req || '__none__') && SHIPS[selShip].req) selShip = 0;
    if (WPNS[selW].req && !api.hasAch(WPNS[selW].req)) selW = 0;
    const unl = r => !r || api.hasAch(r);
    const achName = id => (ACH.find(a => a.id === id) || {}).name || id;

    // --- world state
    const P = { x: W_ / 2, y: 530, alive: true, inv: 0, resp: 0, dual: false, wpn: 'single', lvl: 1, shield: false, bombs: 1, wing: 0, cd: 0, speed: 330, ship: 0, caught: null, flame: 0, tilt: 0 };
    const wm = [{ x: W_ / 2 - 40, y: 540, cd: 0.2 }, { x: W_ / 2 + 40, y: 540, cd: 0.4 }];
    const enemies = [], ebul = [], pbul = [], items = [], fires = [], waves = [];
    let B = null, rescue = null, lives = mode === 'rush' ? 4 : 3, nextLife = 20000;
    let stage = 1, phase = 'banner', bannerT = 0, banner = null, clearT = 0, winT = 0, clearInfo = null;
    let ft = 0, formAmp = 0, diveT = 3, fireT = 3, chain = 0, chainT = 0, mult = 1, chalHits = 0, chalTotal = 0, isChal = false, hitStage = false, bossDown = false;
    let starBoost = 1, starTarget = 1, shake0 = 0, kills = 0, stageStartT = 0, collected = {}, bossKills = 0, flashT = 0;
    const sndT = {};
    const snd = (n, gap) => { if (T - (sndT[n] || -9) >= (gap || 0)) { sndT[n] = T; api.sfx(n); } };
    const stars = []; for (let i = 0; i < 95; i++) { const z = i < 45 ? 0 : i < 75 ? 1 : 2; stars.push({ x: rnd(0, W_), y: rnd(0, H_), z, sp: [14, 38, 95][z] * rnd(0.8, 1.3), c: ['#9bf', '#fff', '#fda', '#aff'][i % 4] }); }

    const isBossStage = s => mode === 'rush' || s % 5 === 0;
    const isChalStage = s => mode !== 'rush' && s % 4 === 3 && s % 5 !== 0;

    function say(txt, sub, col, t, big) { banner = { txt, sub: sub || '', col: col || '#fff', t, max: t, big }; }

    // ---------------------------------------------------------- player helpers
    function beginRun() {
      scene = 'play'; const sh = SHIPS[selShip]; P.ship = selShip; P.speed = sh.speed; P.wpn = WPNS[selW].key; P.lvl = 1;
      if (selShip === 2) { P.shield = true; P.bombs = 2; }
      api.save.set('ship', selShip); api.save.set('wpn', selW);
      if (mode === 'rush') P.lvl = 2; api.hud.lives = lives; startStage(1); api.sfx('start');
    }
    function hitPlayer() {
      if (!P.alive || P.inv > 0) return;
      hitStage = true; chain = 0; chainT = 0;
      if (P.shield) { P.shield = false; P.inv = 1.2; fx.ring(P.x, P.y, '#6af', 70, 0.5); fx.burst(P.x, P.y, '#8cf', 18, 220, 0.5, 3); snd('hit'); fx.shake(5); return; }
      if (P.dual) {
        P.dual = false; P.inv = 1.5; fx.burst(P.x + 14, P.y, '#f84', 26, 240, 0.7, 3); fx.ring(P.x + 14, P.y, '#fa6', 50, 0.5); snd('explode'); fx.shake(8); fireAt(P.x + 14, P.y, 0.7); return;
      }
      P.alive = false; lives--; api.hud.lives = Math.max(0, lives); P.wing = 0; P.lvl = Math.max(1, P.lvl - 1);
      fx.burst(P.x, P.y, '#6cf', 36, 280, 0.9, 4); fx.burst(P.x, P.y, '#fc6', 24, 180, 0.8, 3); fx.ring(P.x, P.y, '#fff', 90, 0.6); fx.shake(14); fx.flash('#fff', 0.35);
      fireAt(P.x, P.y, 1.2); api.sfx('death');
      if (lives <= 0) { api.gameOver(false); } else P.resp = 1.7;
    }
    function fireAt(x, y, s) { if (fires.length < 40) fires.push({ x, y, s, t: 0, max: 0.55 }); }
    function addScoreMult(base, x, y, noMult) {
      const m = noMult ? 1 : mult; const v = Math.round(base * m); api.addScore(v);
      fx.text(x, y - 10, m > 1 ? v + ' x' + m : '' + v, m > 1 ? '#fd5' : '#fff', m > 1 ? 15 : 12);
      if (api.score >= nextLife) { lives++; nextLife += nextLife === 20000 ? 50000 : 70000; api.hud.lives = lives; snd('powerup'); fx.text(P.x, P.y - 40, '1UP!', '#f9c', 18); }
      if (api.score >= 10000) api.unlock('score10k'); if (api.score >= 50000) api.unlock('score50k');
    }
    function pickupEffect(k) {
      const names = { S: 'SPREAD', R: 'RAPID', L: 'LASER', P: 'POWER UP', H: 'SHIELD', B: 'BOMB +1', W: 'WINGMEN', U: '1UP', '*': 'BONUS 1000' };
      fx.text(P.x, P.y - 34, names[k], CAPCOL[k], 14);
      if (k === 'S' || k === 'R' || k === 'L') { P.wpn = k === 'S' ? 'spread' : k === 'R' ? 'rapid' : 'laser'; collected[P.wpn] = 1; api.sfx('powerup'); }
      else if (k === 'P') { P.lvl = Math.min(3, P.lvl + 1); api.sfx('powerup'); if (P.lvl === 3) fx.text(P.x, P.y - 54, 'MAX', '#4f6', 14); }
      else if (k === 'H') { P.shield = true; collected.H = 1; api.sfx('powerup'); }
      else if (k === 'B') { P.bombs = Math.min(5, P.bombs + 1); collected.B = 1; api.sfx('pickup'); }
      else if (k === 'W') { P.wing = 22; collected.W = 1; api.sfx('powerup'); }
      else if (k === 'U') { lives++; api.hud.lives = lives; api.sfx('powerup'); }
      else { addScoreMult(1000, P.x, P.y - 10, true); api.sfx('coin'); }
      if (collected.spread && collected.rapid && collected.laser && collected.H && collected.B && collected.W) api.unlock('allpick');
      fx.ring(P.x, P.y, CAPCOL[k], 50, 0.4);
    }
    function dropItem(x, y, force) {
      const tbl = [['P', 25], ['H', 12], ['B', 12], ['S', 10], ['R', 10], ['L', 8], ['W', 10], ['*', 14]];
      let k = force; if (!k) { let tot = 0; tbl.forEach(t => tot += t[1]); let r = Math.random() * tot; for (const t of tbl) { r -= t[1]; if (r <= 0) { k = t[0]; break; } } k = k || 'P'; }
      items.push({ x, y, k, t: rnd(0, 6), vy: 70 });
    }

    // -------------------------------------------------------------- enemies
    const SLOTDX = 46, SLOTDY = 40;
    function slotPos(e) {
      const b = 1 + formAmp * 0.05 * Math.sin(ft * 1.1), sw = formAmp * Math.sin(ft * 0.55) * 36;
      e.tx = 400 + (e.col - 4.5) * SLOTDX * b + sw; e.ty = 96 + e.row * SLOTDY * (1 + formAmp * 0.03 * Math.sin(ft * 1.1));
    }
    function mkEnemy(type, col, row) {
      const hp = type === 2 ? 2 : type === 1 ? (stage >= 8 ? 2 : 1) : type === 0 ? (stage >= 12 ? 2 : 1) : 1;
      return { type, col, row, x: -100, y: -100, hd: PI / 2, st: 'wait', wait: 0, hp, tpl: null, side: 1, s: 0, v: 280, tx: 0, ty: 0, anim: rnd(0, 3), hit: 0, captive: false, dead: false, launchAt: 0, dv: null, chal: false, shootAt: -1, shot: false };
    }
    function buildWave() {
      enemies.length = 0; formAmp = 0; ft = 0; diveT = 3.5;
      const v = (250 + Math.min(stage, 16) * 9) * (0.9 + 0.1 * dm);
      if (isChal) {
        chalHits = 0; chalTotal = 40; const cv = 300 + stage * 4;
        for (let sq = 0; sq < 5; sq++) for (let i = 0; i < 8; i++) {
          const e = mkEnemy(sq % 2 ? 0 : 1, 0, 0); if (sq === 4) { e.type = 2; e.hp = 1; }
          e.hp = 1; e.chal = true; e.tpl = CHAL[(sq + stage) % CHAL.length]; e.side = sq % 2 ? -1 : 1; e.wait = sq * 2.1 + i * 0.17 + 0.3; e.v = cv; enemies.push(e);
        }
        return;
      }
      const lay = stage === 1 ? LAY1 : LAY[(stage - 2 + 60) % LAY.length], slots = [];
      for (let r = 0; r < lay.length; r++) for (let c = 0; c < 10; c++) { const ch = lay[r][c]; if (ch !== '.') slots.push({ c, r, t: ch === 'B' ? 2 : ch === 'M' ? 1 : 0 }); }
      slots.forEach((s, i) => {
        const e = mkEnemy(s.t, s.c, s.r), sq = Math.floor(i / 8);
        e.tpl = ENTRY[(sq + stage) % ENTRY.length]; e.side = sq % 2 ? -1 : 1; e.wait = 0.3 + sq * 1.9 + (i % 8) * 0.14; e.v = v;
        if (stage >= 3 && Math.random() < 0.3) e.shootAt = rnd(20, 60); enemies.push(e);
      });
    }
    function placeOnPath(e, idx) {
      const T_ = e.tpl, i = Math.min(Math.floor(idx), T_.length / 2 - 2), f = idx - i;
      const x0 = T_[2 * i], y0 = T_[2 * i + 1], x1 = T_[2 * i + 2], y1 = T_[2 * i + 3];
      let x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f, dx = x1 - x0;
      if (e.side < 0) { x = W_ - x; dx = -dx; }
      e.x = x; e.y = y; e.hd = Math.atan2(y1 - y0, dx);
    }
    function ebullet(x, y, ang, sp, type) {
      if (ebul.length > 280) return; ebul.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, type: type || 0, ang });
    }
    const bspd = () => Math.min(300, 165 + stage * 8) * (0.9 + 0.1 * dm);
    function aimAt(x, y, noise) { return Math.atan2(P.y - y, P.x - x) + (noise ? rnd(-noise, noise) : 0); }
    function startDive(e, kind) {
      e.st = 'dive'; const dir = (e.x < W_ / 2 ? -1 : 1) * (Math.random() < 0.75 ? 1 : -1);
      e.dv = { t: 0, t0: rnd(0.55, 0.85), w: rnd(2.6, 3.4), dir, sp: (200 + Math.min(stage, 20) * 7) * (0.9 + 0.1 * dm), tr: 1.4 + Math.min(stage, 12) * 0.05, off: rnd(-60, 60), kind: kind != null ? kind : (e.type === 1 ? 1 : 0), shots: stage >= 2 ? 1 + Math.floor(rnd(0, Math.min(2.99, stage / 3))) : (Math.random() < 0.4 ? 1 : 0), shotT: rnd(0.7, 1.1) };
      if (e.captive) e.dv.sp *= 0.8;
      e.hd = -PI / 2; snd('whoosh', 0.2);
    }
    function startBeamDive(e) {
      e.st = 'dive'; e.dv = { t: 0, kind: 3, tx: clamp(P.x, 130, W_ - 130), ty: 320, shots: 0, shotT: 9 }; e.hd = PI / 2; e.bt = 0; snd('alarm', 0.5);
    }
    function formEnemies() { return enemies.filter(e => e.st === 'form' && !e.dead); }
    function scheduleDives(dt) {
      if (isChal) return;
      for (const e of enemies) if (e.st === 'wait' || e.st === 'path') return;
      diveT -= dt; if (diveT > 0) return;
      const form = formEnemies(); if (!form.length) { diveT = 1; return; }
      diveT = Math.max(0.55, 2.5 - 0.13 * Math.min(stage, 14)) / dm * rnd(0.8, 1.2); if (form.length <= 4) diveT *= 0.55;
      const maxD = Math.min(1 + Math.floor(stage / 2), 7); let active = 0, beaming = false, hasCap = !!(P.caught || rescue);
      for (const e of enemies) { if (e.st === 'dive' || e.st === 'beam') { active++; if (e.st === 'beam' || (e.dv && e.dv.kind === 3)) beaming = true; } if (e.captive) hasCap = true; }
      if (active >= maxD) return;
      const bosses = form.filter(e => e.type === 2 && !e.captive);
      if (stage >= 2 && bosses.length && !beaming && !hasCap && !P.dual && P.alive && !P.caught && Math.random() < 0.4) { startBeamDive(bosses[(Math.random() * bosses.length) | 0]); return; }
      const b = form.filter(e => e.type === 2); let e;
      if (b.length && Math.random() < 0.35) {
        e = b[(Math.random() * b.length) | 0]; startDive(e, 0);
        const esc = form.filter(f => f !== e && f.type !== 2 && Math.abs(f.col - e.col) <= 1 && f.row > e.row).slice(0, 2);
        esc.forEach((f, i) => { f.launchAt = 0.25 + i * 0.22; });
      } else {
        e = form[(Math.random() * form.length) | 0]; startDive(e);
        if (stage >= 4 && Math.random() < 0.4) { const f = form.find(f => f !== e && f.row === e.row && Math.abs(f.col - e.col) === 1); if (f) f.launchAt = 0.28; }
      }
    }
    function updEnemy(e, dt) {
      e.anim += dt; if (e.hit > 0) e.hit -= dt;
      switch (e.st) {
        case 'wait': e.wait -= dt; if (e.wait <= 0) { e.st = e.chal ? 'chal' : 'path'; e.s = 0; placeOnPath(e, 0); } break;
        case 'chal': case 'path': {
          e.s += e.v * dt; const n = e.tpl.length / 2 - 2, idx = e.s / 5;
          if (idx >= n) {
            if (e.chal) { e.x += Math.cos(e.hd) * e.v * dt; e.y += Math.sin(e.hd) * e.v * dt; if (e.x < -80 || e.x > W_ + 80 || e.y < -90 || e.y > H_ + 70) { e.dead = true; e.escaped = true; } }
            else e.st = 'home';
          } else placeOnPath(e, idx);
          if (e.shootAt > 0 && !e.shot && e.s > e.shootAt * 5 && e.y > 40 && e.y < 400) { e.shot = true; ebullet(e.x, e.y, aimAt(e.x, e.y, 0.15), bspd(), 0); }
          break;
        }
        case 'home': {
          slotPos(e); const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy), sp = e.v || 280;
          if (d < 70) {
            const step = Math.min(d, Math.max(110, d * 5) * dt); if (d > 0.001) { e.x += dx / d * step; e.y += dy / d * step; }
            e.hd += angDiff(e.hd, PI / 2) * Math.min(1, 9 * dt);
            if (d < 3) { e.st = 'form'; e.x = e.tx; e.y = e.ty; e.hd = PI / 2; }
          } else { const want = Math.atan2(dy, dx); e.hd += clamp(angDiff(e.hd, want), -5 * dt, 5 * dt); e.x += Math.cos(e.hd) * sp * dt; e.y += Math.sin(e.hd) * sp * dt; }
          break;
        }
        case 'form': {
          slotPos(e); e.x = e.tx; e.y = e.ty; e.hd = PI / 2;
          if (e.launchAt > 0) { e.launchAt -= dt; if (e.launchAt <= 0) startDive(e); }
          break;
        }
        case 'dive': updDive(e, dt); break;
        case 'beam': {
          e.bt += dt; e.hd = PI / 2;
          if (e.bt > 0.7 && !P.caught && P.alive && P.inv <= 0 && !P.dual && !e.captive) {
            const hw = 16 + (P.y - e.y) * 0.3; if (Math.abs(P.x - e.x) < hw) {
              P.caught = { e, t: 0, x0: P.x, y0: P.y }; P.alive = false; e.bt = Math.min(e.bt, 1.6); api.sfx('warp'); fx.shake(4); api.unlock('captured');
              fx.text(P.x, P.y - 30, 'CAPTURED!', '#f66', 18); hitStage = true; chain = 0;
            }
          }
          if (P.caught && P.caught.e === e) e.bt = Math.min(e.bt, 2.0);
          if (e.bt > 2.8) { e.st = 'home'; e.v = 300; }
          break;
        }
      }
    }
    function updDive(e, dt) {
      const D = e.dv; D.t += dt;
      if (D.kind === 3) {
        const dx = D.tx - e.x, dy = D.ty - e.y, d = Math.hypot(dx, dy);
        if (d < 8) { e.st = 'beam'; e.bt = 0; e.hd = PI / 2; api.sfx('zap'); return; }
        e.hd += clamp(angDiff(e.hd, Math.atan2(dy, dx)), -3 * dt, 3 * dt); e.x += Math.cos(e.hd) * 190 * dt; e.y += Math.sin(e.hd) * 190 * dt; return;
      }
      if (D.t < D.t0) e.hd += D.dir * D.w * dt;
      else {
        let want = Math.atan2(P.y - e.y, P.x + D.off - e.x); want = clamp(want, 35 * D.tr / D.tr * D2R, 145 * D2R); if (want !== want) want = PI / 2;
        const zig = D.kind === 1 ? Math.sin(D.t * 6) * 0.7 : 0; e.hd += clamp(angDiff(e.hd, want + zig), -D.tr * dt, D.tr * dt);
      }
      e.x += Math.cos(e.hd) * D.sp * dt; e.y += Math.sin(e.hd) * D.sp * dt;
      D.shotT -= dt; if (D.shots > 0 && D.shotT <= 0 && e.y < P.y - 100 && e.y > 20) { D.shots--; D.shotT = 0.55; ebullet(e.x, e.y + 10, aimAt(e.x, e.y, 0.12), bspd() * 1.1, 0); }
      if (e.y > H_ + 40 || e.x < -80 || e.x > W_ + 80) {
        if (e.rogue || e.drone) { e.dead = true; e.escaped = true; }
        else { slotPos(e); e.st = 'home'; e.x = clamp(e.tx, 30, W_ - 30); e.y = -30; e.hd = PI / 2; e.v = 300; }
      }
    }
    function chainKill() {
      chain++; chainT = 1.9; mult = chain >= 30 ? 5 : chain >= 20 ? 4 : chain >= 12 ? 3 : chain >= 6 ? 2 : 1;
      if (chain >= 10) api.unlock('combo10');
    }
    function killEnemy(e, bomb) {
      if (e.dead) return; e.dead = true; kills++; api.unlock('first');
      const diving = e.st === 'dive' || e.st === 'beam' || e.st === 'chal' || e.st === 'home' && !e.rogue;
      let base = e.chal ? 100 * (1 + Math.floor(stage / 8)) : e.type === 0 ? (diving ? 100 : 50) : e.type === 1 ? (diving ? 160 : 80) : e.type === 2 ? (diving ? 400 : 150) : e.type === 3 ? 500 : 50;
      if (e.type === 2 && e.st === 'beam') base = 800;
      addScoreMult(base, e.x, e.y, e.chal); if (!e.chal) chainKill();
      const col = e.type === 0 ? '#fd4' : e.type === 1 ? '#f6a' : e.type === 2 ? '#6f8' : '#8cf';
      fx.burst(e.x, e.y, col, 14, 190, 0.6, 3); fx.burst(e.x, e.y, '#fff', 6, 120, 0.35, 2); fx.ring(e.x, e.y, col, 34, 0.35); fireAt(e.x, e.y, e.type === 2 ? 0.9 : 0.6);
      snd('explode', 0.04); if (e.type === 2) fx.shake(4);
      if (e.chal) { chalHits++; } else if (!e.drone && !e.rogue && Math.random() < (diving ? 0.2 : 0.09)) dropItem(e.x, e.y);
      if (e.type === 2 && e.captive) {
        e.captive = false;
        if (e.st !== 'form') { rescue = { x: e.x, y: e.y, t: 0, rot: 0 }; fx.text(e.x, e.y - 24, 'FIGHTER FREED!', '#6cf', 14); api.sfx('bonus'); }
        else { const r = mkEnemy(3, 0, 0); r.rogue = true; r.x = e.x; r.y = e.y; r.hp = 1; r.type = 3; startDive(r, 0); r.dv.shots = 2; enemies.push(r); fx.text(e.x, e.y - 24, 'IT TURNED ON YOU!', '#f66', 12); }
      }
    }
    function damageEnemy(e, dmg) {
      if (e.dead || e.st === 'wait') return; e.hp -= dmg; e.hit = 0.12;
      if (e.hp <= 0.001) killEnemy(e); else { snd('hit', 0.05); fx.burst(e.x, e.y, '#fff', 4, 100, 0.25, 2); }
    }

    // ------------------------------------------------------------------ boss
    function newBoss() {
      const L = mode === 'rush' ? stage : stage / 5 * 1.5, bi = mode === 'rush' ? (stage - 1) % 6 : (mode === 'classic' && stage === 15 ? 5 : (stage / 5 - 1) % 6 | 0);
      const def = BOSSDEF[bi], max = Math.round((80 + 60 * L) * (0.9 + 0.1 * dm));
      B = { kind: bi, L, def, x: W_ / 2, y: -140, hp: max, max, ph: 0, st: 'enter', t: 0, atk: null, cd: 1.6, flash: 0, dieT: 0, ai: (Math.random() * 3) | 0, last: '', spark: 0 };
      enemies.length = 0; bossDown = false; api.setMusicSpeed(1.2); dropItem(W_ * 0.3, -20, 'P'); dropItem(W_ * 0.7, -40, P.wpn === 'laser' ? 'S' : 'L');
    }
    const bspeed = v => v * (0.92 + 0.08 * dm) * (1 + 0.04 * Math.min(B ? B.L : 1, 8));
    function eb(x, y, a, s, t) { ebullet(x, y, a, s, t); }
    function runAtk(dt) {
      const a = B.atk, ph = B.ph; a.t += dt; const by = B.y + B.def.h * 0.35;
      switch (a.n) {
        case 'fan': { const bursts = 2 + ph; if (a.i < bursts && a.t >= a.i * 0.62) { a.i++; const n = 5 + 2 * ph + (a.i % 2), base = aimAt(B.x, by); for (let k = 0; k < n; k++) eb(B.x, by, base + (k - (n - 1) / 2) * 0.17, bspeed(210), 0); snd('shoot', 0.1); } return a.t > bursts * 0.62 + 0.5; }
        case 'aimed': { const shots = 6 + 2 * ph; if (a.i < shots && a.t >= a.i * 0.17) { a.i++; const mx = B.x + (a.i % 2 ? -1 : 1) * B.def.w * 0.3; eb(mx, by, aimAt(mx, by, 0.05), bspeed(270), 1); snd('shoot', 0.1); } return a.t > shots * 0.17 + 0.4; }
        case 'ring': { const rings = 2 + ph; if (a.i < rings && a.t >= a.i * 0.8) { a.i++; const n = 16 + 4 * ph, off = a.i * 0.23; for (let k = 0; k < n; k++) eb(B.x, B.y + 10, off + k * TAU / n, bspeed(135), 2); snd('zap', 0.2); } return a.t > rings * 0.8 + 0.7; }
        case 'spiral': { const dur = 2.4 + 0.4 * ph; a.acc = (a.acc || 0) + dt; while (a.acc >= 0.07 && a.t < dur) { a.acc -= 0.07; a.ang = (a.ang || 0) + 0.38; const arms = 2 + ph; for (let k = 0; k < arms; k++) eb(B.x, B.y + 10, a.ang + k * TAU / arms, bspeed(165), 0); } if (((a.t * 10) | 0) % 3 === 0) snd('blip', 0.15); return a.t > dur + 0.3; }
        case 'curtain': { if (a.i < 3 && a.t >= a.i * 0.85) { a.i++; const gx = clamp(P.x + rnd(-150, 150), 90, W_ - 90); for (let x = 20; x < W_; x += 42) if (Math.abs(x - gx) > 72) eb(x, B.y + 24, PI / 2, bspeed(150), 0); snd('thud', 0.2); } return a.t > 3 * 0.85 + 0.6; }
        case 'laser': {
          if (a.t < 0.9) B.x += (P.x - B.x) * Math.min(1, 2.5 * dt);
          a.on = a.t > 1.2 && a.t < 1.9; if (a.t > 1.2 && !a.fired) { a.fired = true; api.sfx('laser'); fx.shake(6); }
          if (a.on && P.alive && Math.abs(P.x - B.x) < 26 + (P.dual ? 14 : 0)) hitPlayer();
          return a.t > 2.2;
        }
        case 'summon': { const n = 3 + ph; if (a.i < n && a.t >= a.i * 0.35) { a.i++; let c = 0; for (const e of enemies) if (e.drone) c++; if (c < 8) { const d = mkEnemy(4, 0, 0); d.drone = true; d.x = B.x + rnd(-50, 50); d.y = B.y + 30; d.hp = 1; startDive(d, 1); d.dv.t0 = 0; d.dv.shots = 1; d.hd = PI / 2; d.st = 'dive'; enemies.push(d); snd('launch', 0.2); } } return a.t > n * 0.35 + 1.2; }
      }
      return true;
    }
    function updBoss(dt) {
      B.t += dt; B.flash = Math.max(0, B.flash - dt * 4); const def = B.def;
      if (B.st === 'enter') { B.y += (130 - B.y) * Math.min(1, 1.6 * dt) + 20 * dt; if (B.y > 128) { B.y = 130; B.st = 'fight'; B.t = 0; } return; }
      if (B.st === 'dying') {
        B.dieT += dt; B.spark -= dt;
        if (B.spark <= 0) { B.spark = 0.1; const x = B.x + rnd(-def.w / 2, def.w / 2), y = B.y + rnd(-def.h / 2, def.h / 2); fx.burst(x, y, '#fa4', 14, 200, 0.6, 3); fx.ring(x, y, '#fd8', 40, 0.4); fireAt(x, y, rnd(0.7, 1.4)); snd('explode', 0.1); fx.shake(6); }
        if (B.dieT > 2.8) bossFinish();
        return;
      }
      const ph = B.hp < B.max * 0.33 ? 2 : B.hp < B.max * 0.66 ? 1 : 0;
      if (ph > B.ph) {
        B.ph = ph; B.atk = null; B.cd = 1.6; ebul.length = 0; fx.flash('#fff', 0.5); fx.shake(14); fx.ring(B.x, B.y, '#f84', 200, 0.7); api.sfx('bigexplode');
        say('PHASE ' + (ph + 1), B.def.name, '#f84', 1.6); fx.burst(B.x, B.y, '#fa4', 40, 300, 0.9, 4);
      }
      if (ph >= 1 && (B.spark -= dt) <= 0) { B.spark = 0.35 / ph; fx.burst(B.x + rnd(-def.w / 2, def.w / 2), B.y + rnd(-def.h / 2, def.h / 2), '#f84', 3, 80, 0.5, 2); }
      const frozen = B.atk && B.atk.n === 'laser';
      if (!frozen) { const sw = 220 + (def.w < 150 ? 50 : 0); B.x += (W_ / 2 + Math.sin(B.t * (0.55 + 0.15 * ph)) * sw - B.x) * Math.min(1, 3 * dt); }
      B.y += (128 + Math.sin(B.t * 0.9) * 12 - B.y) * Math.min(1, 3 * dt);
      B.x = clamp(B.x, def.w / 2 + 8, W_ - def.w / 2 - 8);
      if (!B.atk) {
        B.cd -= dt; if (B.cd <= 0) {
          const list = def.atk[B.ph]; B.ai = (B.ai + 1 + ((Math.random() * 2) | 0)) % list.length; let n = list[B.ai]; if (n === B.last && list.length > 1) { B.ai = (B.ai + 1) % list.length; n = list[B.ai]; }
          B.last = n; B.atk = { n, t: 0, i: 0 };
        }
      } else if (runAtk(dt)) { B.atk = null; B.cd = Math.max(0.45, (1.35 - 0.3 * B.ph) / (1 + 0.05 * B.L)); }
    }
    function hitBoss(dmg) {
      if (!B || B.st !== 'fight') return; B.hp -= dmg; B.flash = 1; api.addScore(2); snd('hit', 0.08);
      if (B.hp <= 0) { B.hp = 0; B.st = 'dying'; B.dieT = 0; B.atk = null; ebul.length = 0; api.sfx('bigexplode'); fx.flash('#fff', 0.4); say('BOSS DESTROYED', '', '#fd5', 2.6); }
    }
    function bossFinish() {
      const x = B.x, y = B.y; fx.flash('#fff', 0.8); fx.shake(22); api.sfx('bigexplode');
      for (let i = 0; i < 5; i++) { fx.burst(x + rnd(-60, 60), y + rnd(-30, 30), ['#fa4', '#fff', '#f55', '#ff8'][i % 4], 30, 320, 1.0, 4); fx.ring(x, y, '#fff', 120 + i * 40, 0.5 + i * 0.12); fireAt(x + rnd(-50, 50), y + rnd(-30, 30), 1.8); }
      addScoreMult(3000 + 2000 * Math.round(B.L), x, y, true); dropItem(x - 40, y, 'P'); dropItem(x + 40, y, 'H'); dropItem(x, y + 20, Math.random() < 0.5 ? 'B' : 'W');
      if (Math.random() < 0.4 || mode === 'rush') dropItem(x, y - 20, 'U');
      B = null; bossDown = true; bossKills++; api.unlock('boss');
    }

    // ---------------------------------------------------------------- stages
    function startStage(s) {
      stage = s; phase = 'banner'; hitStage = false; ebul.length = 0; enemies.length = 0; chalHits = 0; starTarget = 1;
      isChal = isChalStage(s); bossDown = false; api.hud.level = s; B = null;
      api.setMusicSpeed(Math.min(1.45, 1 + s * 0.025));
      if (s >= 5) api.unlock('stage5'); if (s >= 10) api.unlock('stage10');
      if (isBossStage(s)) {
        const bi = mode === 'rush' ? (s - 1) % 6 : (mode === 'classic' && s === 15 ? 5 : (s / 5 - 1) % 6 | 0);
        say('WARNING', BOSSDEF[bi].name + (mode === 'rush' ? '   BOSS ' + s + '/6' : ''), '#f44', 3, true); bannerT = 3; api.sfx('alarm'); setTimeout(() => api.sfx('alarm'), 350);
      } else if (isChal) { say('CHALLENGING STAGE', 'HIT ALL 40 FOR A PERFECT BONUS', '#6ff', 2.6); bannerT = 2.6; api.sfx('start'); }
      else { say('STAGE ' + s, s === 1 ? 'GET READY' : '', '#8cf', 2.2); bannerT = 2.2; api.sfx('start'); }
      stageStartT = T;
    }
    function beginPlay() {
      if (isBossStage(stage)) newBoss(); else buildWave();
    }
    function stageClear() {
      phase = 'clear'; clearT = 2.8; starTarget = 1;
      if (isChal) {
        const perfect = chalHits >= chalTotal; clearInfo = { hits: chalHits, perfect };
        if (perfect) { addScoreMult(10000, W_ / 2, 300, true); api.unlock('perfect'); api.sfx('win'); fx.flash('#ffd', 0.4); } else api.sfx('bonus');
        say(perfect ? 'PERFECT!' : 'NUMBER OF HITS ' + chalHits, perfect ? 'BONUS 10000' : 'OUT OF ' + chalTotal, perfect ? '#fd5' : '#8cf', 3.2); clearT = 3.4;
      } else {
        say('STAGE ' + stage + ' CLEAR', '', '#6f8', 2.4); api.sfx('bonus');
        if (!hitStage && stage >= 3) api.unlock('untouched');
        if (mode === 'rush') { P.lvl = Math.min(3, P.lvl + 1); P.shield = true; if (stage % 2 === 0) { lives++; api.hud.lives = lives; } }
      }
      if (mode === 'classic' && stage === 15) { phase = 'win'; winT = 3.6; say('VICTORY!', 'THE GALAXY IS SAVED', '#6f8', 3.6, true); api.unlock('victory'); api.sfx('win'); fx.flash('#fff', 0.6); }
      else if (mode === 'rush' && stage === 6) { phase = 'win'; winT = 3.6; say('RUSH COMPLETE!', 'ALL BOSSES DEFEATED', '#fd5', 3.6, true); api.unlock('rush'); api.sfx('win'); fx.flash('#fff', 0.6); }
    }

    // ----------------------------------------------------------------- bombs
    function doBomb() {
      P.bombs--; let n = 0; api.sfx('bigexplode'); api.sfx('launch'); fx.flash('#fff', 0.7); fx.shake(18); fx.ring(P.x, P.y, '#fff', 500, 0.8); fx.ring(P.x, P.y, '#fa4', 340, 0.6);
      waves.push({ x: P.x, y: P.y, t: 0 }); ebul.length = 0; P.inv = Math.max(P.inv, 0.8);
      for (const e of enemies) { if (e.dead || e.st === 'wait') continue; if (e.type === 2 && e.hp > 1 && !e.chal) { e.hp = 1; e.hit = 0.3; if (!e.dead) { killEnemy(e, true); n++; } } else { killEnemy(e, true); n++; } }
      if (B && B.st === 'fight') hitBoss(22 + B.max * 0.03);
      if (n >= 5) api.unlock('bomber');
    }

    // ---------------------------------------------------------------- update
    function updSelect(dt) {
      selT += dt; lockMsg = Math.max(0, lockMsg - dt);
      const tryShip = i => { if (unl(SHIPS[i].req)) { selShip = i; api.sfx('blip'); } else { lockMsg = 1.6; lockTxt = SHIPS[i].name + ' LOCKED: ' + achName(SHIPS[i].req).toUpperCase(); selShip = i; api.sfx('hit'); } };
      const tryW = i => { if (unl(WPNS[i].req)) { selW = i; api.sfx('blip'); } else { lockMsg = 1.6; lockTxt = WPNS[i].name + ' LOCKED: ' + achName(WPNS[i].req).toUpperCase(); api.sfx('hit'); } };
      if (api.leftPressed()) tryShip((selShip + 2) % 3); if (api.rightPressed()) tryShip((selShip + 1) % 3);
      if (api.upPressed()) { let i = (selW + 3) % 4; tryW(i); } if (api.downPressed()) tryW((selW + 1) % 4);
      for (let i = 0; i < 3; i++) if (api.pressed('Digit' + (i + 1)) || api.pressed('Numpad' + (i + 1))) tryShip(i);
      const m = api.mouse;
      if (m.pressed) {
        for (let i = 0; i < 3; i++) { const x = 80 + i * 224; if (m.x >= x && m.x <= x + 200 && m.y >= 130 && m.y <= 340) { if (selShip === i && unl(SHIPS[i].req)) selT = 1; tryShip(i); } }
        for (let i = 0; i < 4; i++) { const x = 100 + i * 150; if (m.x >= x && m.x <= x + 130 && m.y >= 390 && m.y <= 460) tryW(i); }
        if (m.x >= 280 && m.x <= 520 && m.y >= 490 && m.y <= 540 && selT > 0.3) { selT = 1; if (unl(SHIPS[selShip].req)) { beginRun(); return; } }
      }
      if (selT > 0.4 && (api.firePressed() || api.pressed('Enter'))) {
        if (unl(SHIPS[selShip].req) && unl(WPNS[selW].req)) beginRun(); else { lockMsg = 1.6; lockTxt = 'THAT SELECTION IS LOCKED'; api.sfx('hit'); }
      }
      for (const s of stars) { s.y += s.sp * dt; if (s.y > H_) { s.y = 0; s.x = rnd(0, W_); } }
    }
    function updPlayer(dt) {
      P.flame += dt; P.inv = Math.max(0, P.inv - dt);
      if (P.caught) {
        const c = P.caught; c.t += dt; const k = Math.min(1, c.t / 1.4), e = c.e, ee = k * k * (3 - 2 * k);
        P.x = c.x0 + (e.x - c.x0) * ee; P.y = c.y0 + (e.y + 30 - c.y0) * ee;
        if (c.t >= 1.4) {
          e.captive = true; e.bt = 3; P.caught = null; lives--; api.hud.lives = Math.max(0, lives);
          fx.burst(P.x, P.y, '#8cf', 20, 160, 0.6, 3); P.wing = 0; P.lvl = Math.max(1, P.lvl - 1);
          if (lives <= 0) api.gameOver(false); else P.resp = 1.3;
        }
        return;
      }
      if (!P.alive) { if (P.resp > 0) { P.resp -= dt; if (P.resp <= 0 && lives > 0) { P.alive = true; P.x = W_ / 2; P.y = 530; P.inv = 2.6; P.shield = P.shield; fx.ring(P.x, P.y, '#6cf', 60, 0.5); } } return; }
      const ax = api.axisX(), ay = api.axisY(); const sp = P.speed;
      const tx = ax * sp; P.tilt += (ax - P.tilt) * Math.min(1, 12 * dt);
      P.x += tx * dt; P.y = clamp(P.y + ay * sp * 0.6 * dt, 470, 545); P.x = clamp(P.x, P.dual ? 34 : 20, W_ - (P.dual ? 34 : 20));
      P.cd -= dt;
      if (api.fire() && P.cd <= 0) fireWeapon();
      if (api.fire2Pressed() && P.bombs > 0) doBomb();
      if (P.wing > 0) {
        P.wing -= dt; for (let i = 0; i < 2; i++) {
          const w = wm[i], tx2 = P.x + (i ? 46 : -46), ty2 = P.y + 12 + Math.sin(T * 3 + i * 2) * 3; w.x += (tx2 - w.x) * Math.min(1, 7 * dt); w.y += (ty2 - w.y) * Math.min(1, 7 * dt);
          w.cd -= dt; if (w.cd <= 0 && api.fire()) { w.cd = 0.3; pbul.push({ x: w.x, y: w.y - 10, vx: 0, vy: -760, dmg: 0.8, spr: 'pw', pierce: false, hit: null }); }
        }
      } else { wm[0].x = P.x - 46; wm[1].x = P.x + 46; wm[0].y = wm[1].y = P.y + 12; }
    }
    function fireWeapon() {
      const w = WP[P.wpn], l = P.lvl - 1; P.cd = w.cd[l]; const pat = w.pat[l], offs = P.dual ? [-14, 14] : [0];
      for (const ox of offs) for (const p of pat) {
        if (pbul.length > 160) break;
        pbul.push({ x: P.x + ox + p[0], y: P.y - 18, vx: Math.sin(p[1]) * w.sp, vy: -Math.cos(p[1]) * w.sp, dmg: w.dmg, spr: w.spr, pierce: !!w.pierce, hit: w.pierce ? [] : null, ang: p[1] });
      }
      if (P.wpn === 'laser') snd('laser', 0.1); else snd('shoot', 0.06);
    }
    function updPBullets(dt) {
      for (const b of pbul) { b.x += b.vx * dt; b.y += b.vy * dt; }
      for (const b of pbul) {
        if (b.dead) continue;
        const bw = b.spr === 'pl' ? 7 : 5, bh = b.spr === 'pl' ? 22 : 9;
        for (const e of enemies) {
          if (e.dead || e.st === 'wait' || (b.hit && b.hit.indexOf(e) >= 0)) continue;
          const r = e.type === 2 ? 15 : 13; if (Math.abs(e.x - b.x) < r + bw * 0.6 && Math.abs(e.y - b.y) < r + bh * 0.6) {
            damageEnemy(e, b.dmg); if (b.hit) b.hit.push(e); else { b.dead = true; break; }
          }
        }
        if (!b.dead && B && B.st === 'fight' && !(b.hit && b.hit.indexOf(B) >= 0)) {
          if (Math.abs(B.x - b.x) < B.def.w / 2 && Math.abs(B.y + B.def.cy - b.y) < B.def.h / 2) { hitBoss(b.dmg); fx.burst(b.x, b.y, '#8ef', 3, 90, 0.25, 2); if (b.hit) b.hit.push(B); else b.dead = true; }
        }
      }
      compact(pbul, b => !b.dead && b.y > -40 && b.x > -40 && b.x < W_ + 40);
    }
    function updEBullets(dt) {
      const hx = P.dual ? 24 : 9;
      for (const b of ebul) {
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (P.alive && P.inv <= 0 && Math.abs(b.x - P.x) < hx + 2 && Math.abs(b.y - P.y) < 11) { b.dead = true; hitPlayer(); }
      }
      compact(ebul, b => !b.dead && b.y < H_ + 30 && b.y > -40 && b.x > -40 && b.x < W_ + 40);
    }
    function updItems(dt) {
      for (const it of items) {
        it.t += dt; it.y += it.vy * dt; it.x += Math.sin(it.t * 3) * 25 * dt;
        if (P.alive && Math.abs(it.x - P.x) < (P.dual ? 34 : 22) && Math.abs(it.y - P.y) < 22) { it.dead = true; pickupEffect(it.k); }
      }
      compact(items, it => !it.dead && it.y < H_ + 30);
    }
    function updRescue(dt) {
      if (!rescue) return; const r = rescue; r.t += dt; r.rot += dt * 8;
      if (!P.alive) { r.y = Math.min(r.y + 60 * dt, 440); return; }
      const tx = P.x, ty = P.y, d = Math.hypot(tx - r.x, ty - r.y), sp = 80 + r.t * 220;
      if (d < 14) { rescue = null; P.dual = true; api.unlock('rescue'); addScoreMult(1000, P.x, P.y - 10, true); fx.ring(P.x, P.y, '#6cf', 90, 0.6); fx.burst(P.x, P.y, '#8cf', 24, 220, 0.6, 3); api.sfx('powerup'); fx.text(P.x, P.y - 40, 'DUAL FIGHTER!', '#6cf', 16); }
      else { r.x += (tx - r.x) / d * Math.min(d, sp * dt); r.y += (ty - r.y) / d * Math.min(d, sp * dt); }
    }
    function update(dt) {
      if (scene === 'select') { updSelect(dt); return; }
      T += dt; ft += dt; if (chainT > 0) { chainT -= dt; if (chainT <= 0) { chain = 0; mult = 1; } }
      starBoost += (starTarget - starBoost) * Math.min(1, 3 * dt); for (const s of stars) { s.y += s.sp * dt * starBoost; if (s.y > H_) { s.y -= H_ + 6; s.x = rnd(0, W_); } }
      if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; }
      for (const f of fires) f.t += dt; compact(fires, f => f.t < f.max);
      for (const w of waves) w.t += dt; compact(waves, w => w.t < 0.8);
      updPlayer(dt); updPBullets(dt); updEBullets(dt); updItems(dt); updRescue(dt);
      if (phase === 'banner') { bannerT -= dt; if (bannerT <= 0) { phase = 'play'; beginPlay(); } }
      else if (phase === 'play') {
        let waiting = false;
        for (const e of enemies) { updEnemy(e, dt); if (e.st === 'wait' || e.st === 'path') waiting = true; }
        if (!waiting && !isChal) formAmp = Math.min(1, formAmp + dt * 0.8);
        // collisions body
        for (const e of enemies) {
          if (e.dead || e.chal || e.st === 'wait' || !P.alive || P.inv > 0) continue;
          if (Math.abs(e.x - P.x) < (P.dual ? 30 : 17) && Math.abs(e.y - P.y) < 17) { if (!(e.chal && false)) { const t = e.type; killEnemy(e); hitPlayer(); void t; } }
        }
        compact(enemies, e => !e.dead);
        scheduleDives(dt);
        // formation shooting
        if (!isChal && formAmp > 0.5 && stage >= 2) { fireT -= dt; if (fireT <= 0) { fireT = Math.max(0.8, 3.4 - 0.18 * stage) / dm * rnd(0.7, 1.3); const f = formEnemies(); if (f.length) { const e = f[(Math.random() * f.length) | 0]; ebullet(e.x, e.y + 10, aimAt(e.x, e.y, 0.2), bspd() * 0.9, 0); } } }
        if (B) updBoss(dt);
        if (isBossStage(stage)) { if (bossDown && !B) { let live = false; for (const e of enemies) if (!e.dead) live = true; if (!live || true) stageClear(); } }
        else if (!enemies.length) stageClear();
      } else if (phase === 'clear') {
        for (const e of enemies) updEnemy(e, dt); compact(enemies, e => !e.dead);
        clearT -= dt; if (clearT < 1.0) starTarget = 7; if (clearT <= 0) startStage(stage + 1);
      } else if (phase === 'win') {
        winT -= dt; starTarget = 3; if (B) updBoss(dt); if (winT <= 0) api.gameOver(true);
        if (Math.random() < dt * 6) fx.burst(rnd(50, 750), rnd(60, 350), ['#fd5', '#6f8', '#6cf', '#f8c'][(Math.random() * 4) | 0], 20, 180, 0.9, 3);
      }
      api.hud.extra = (P.wpn === 'single' ? 'BLASTER' : P.wpn.toUpperCase()) + ' L' + P.lvl + '  BOMB ' + P.bombs + (P.dual ? '  DUAL' : '') + (mult > 1 ? '  x' + mult : '');
    }

    // ------------------------------------------------------------------ draw
    function drawBG(g) {
      const pal = ((stage - 1) / 3 | 0) % 3; g.fillStyle = '#04040e'; g.fillRect(0, 0, W_, H_);
      let off = (T * 8) % 600; g.drawImage(SP.neb[pal], 0, off - 600); g.drawImage(SP.neb[pal], 0, off);
      off = (T * 22) % 600; g.drawImage(SP.dust, 0, off - 600); g.drawImage(SP.dust, 0, off);
      for (const s of stars) {
        g.fillStyle = s.c; g.globalAlpha = s.z === 0 ? 0.45 : s.z === 1 ? 0.7 : 1;
        if (s.z === 2) g.fillRect(s.x, s.y, 2, 2 + Math.min(14, (starBoost - 1) * 4 + 1)); else g.fillRect(s.x, s.y, s.z + 1, s.z + 1 + (starBoost > 1.5 ? starBoost : 0));
      }
      g.globalAlpha = 1;
    }
    function drawEnemy(g, e) {
      if (e.st === 'wait') return; const f = ((e.anim * (e.st === 'form' ? 4 : 9)) | 0) % 2; let s;
      if (e.type === 0) s = SP.bee[f]; else if (e.type === 1) s = SP.moth[f]; else if (e.type === 2) s = SP.boss[e.hp < 2 ? 1 : 0][f]; else if (e.type === 3) s = SP.ship[3]; else s = SP.drone;
      let rot = e.hd - PI / 2; if (e.type === 3) rot += PI;
      if (e.captive) { blit(g, SP.ship[3], e.x - Math.cos(e.hd) * 30, e.y - Math.sin(e.hd) * 30, e.hd - PI / 2 + PI, 0.8); }
      if (e.st === 'beam') drawBeam(g, e);
      blit(g, s, e.x, e.y, rot, 1);
      if (e.hit > 0) { g.globalAlpha = 0.7; g.globalCompositeOperation = 'lighter'; blit(g, s, e.x, e.y, rot, 1); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    }
    function drawBeam(g, e) {
      const grow = Math.min(1, e.bt / 0.5), fade = e.bt > 2.5 ? Math.max(0, 1 - (e.bt - 2.5) / 0.3) : 1, yb = H_ + 10, y0 = e.y + 18;
      const hw1 = 16 + (yb - e.y) * 0.3; g.save(); g.globalAlpha = 0.55 * grow * fade;
      const gr = g.createLinearGradient(0, y0, 0, yb); gr.addColorStop(0, 'rgba(160,240,255,.9)'); gr.addColorStop(1, 'rgba(60,120,255,.15)'); g.fillStyle = gr;
      g.beginPath(); g.moveTo(e.x - 12, y0); g.lineTo(e.x + 12, y0); g.lineTo(e.x + hw1, yb); g.lineTo(e.x - hw1, yb); g.closePath(); g.fill();
      g.globalAlpha = 0.8 * grow * fade; g.strokeStyle = '#dff'; g.lineWidth = 2;
      for (let k = 0; k < 14; k++) { const yy = y0 + ((k * 34 + e.bt * 160) % 420) * grow; if (yy > yb) continue; const hw = 12 + (yy - e.y) * 0.3 * 0.95; g.beginPath(); g.moveTo(e.x - hw, yy); g.quadraticCurveTo(e.x, yy + 8, e.x + hw, yy); g.stroke(); }
      g.restore();
    }
    function drawPlayerShip(g, x, y, alpha, rot) {
      const fl = 5 + Math.sin(P.flame * 50) * 2, k = P.ship;
      g.save(); g.globalAlpha = alpha; g.translate(x, y); if (rot) g.rotate(rot); g.globalCompositeOperation = 'lighter';
      g.fillStyle = 'rgba(' + PALS[k].gl + ',.8)'; g.beginPath(); g.moveTo(-3, 16); g.lineTo(3, 16); g.lineTo(0, 16 + fl * 2.4); g.fill();
      g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.moveTo(-1.4, 16); g.lineTo(1.4, 16); g.lineTo(0, 16 + fl * 1.2); g.fill(); g.globalCompositeOperation = 'source-over';
      g.drawImage(SP.ship[k].c, -28, -28, 56, 56); g.restore();
    }
    function draw(g) {
      if (!built) { g.fillStyle = '#000'; g.fillRect(0, 0, W_, H_); return; }
      if (scene === 'select') { drawSelect(g); return; }
      drawBG(g);
      for (const it of items) { const k = it.k; blit(g, SP.cap[k], it.x, it.y, 0, 1 + Math.sin(it.t * 6) * 0.08); }
      if (B) drawBoss(g);
      for (const e of enemies) drawEnemy(g, e);
      if (rescue) blit(g, SP.ship[3], rescue.x, rescue.y, rescue.rot, 1);
      for (const b of pbul) blit(g, SP[b.spr], b.x, b.y, b.ang ? b.ang : 0, 1);
      g.globalCompositeOperation = 'lighter';
      for (const b of ebul) { if (b.type === 1) blit(g, SP.eb[1], b.x, b.y, Math.atan2(b.vy, b.vx) - PI / 2, 1); else blit(g, SP.eb[b.type === 2 ? 2 : 0], b.x, b.y, 0, 1); }
      g.globalCompositeOperation = 'source-over';
      // player
      if (P.caught) { drawPlayerShip(g, P.x, P.y, 1, P.caught.t * 9); }
      else if (P.alive) {
        const bl = P.inv > 0 && ((T * 14) | 0) % 2 === 0 ? 0.35 : 1, rot = P.tilt * 0.12;
        if (P.dual) { drawPlayerShip(g, P.x - 14, P.y, bl, rot); drawPlayerShip(g, P.x + 14, P.y, bl, rot); } else drawPlayerShip(g, P.x, P.y, bl, rot);
        if (P.wing > 0) for (let i = 0; i < 2; i++) { const w = wm[i]; if (P.wing < 3 && ((T * 8) | 0) % 2) continue; g.save(); g.translate(w.x, w.y); g.scale(0.5, 0.5); g.drawImage(SP.ship[P.ship].c, -28, -28, 56, 56); g.restore(); }
        if (P.shield) { const r = P.dual ? 38 : 26; g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(120,200,255,' + (0.55 + Math.sin(T * 8) * 0.2) + ')'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(P.x, P.y, r + (P.dual ? 6 : 0), r, 0, 0, TAU); g.stroke(); g.fillStyle = 'rgba(80,160,255,.14)'; g.fill(); g.restore(); }
      }
      // lasers (boss)
      if (B && B.atk && B.atk.n === 'laser') {
        const a = B.atk; g.save(); g.globalCompositeOperation = 'lighter';
        if (a.t < 1.2) { g.strokeStyle = 'rgba(255,60,60,' + (0.3 + 0.5 * Math.abs(Math.sin(a.t * 14))) + ')'; g.lineWidth = 2; g.beginPath(); g.moveTo(B.x, B.y); g.lineTo(B.x, H_); g.stroke(); }
        else if (a.on) { const w = 44 * (a.t < 1.35 ? (a.t - 1.2) / 0.15 : a.t > 1.75 ? (1.9 - a.t) / 0.15 : 1); const gr = g.createLinearGradient(B.x - w / 2, 0, B.x + w / 2, 0); gr.addColorStop(0, 'rgba(255,0,60,0)'); gr.addColorStop(0.3, 'rgba(255,90,90,.8)'); gr.addColorStop(0.5, '#fff'); gr.addColorStop(0.7, 'rgba(255,90,90,.8)'); gr.addColorStop(1, 'rgba(255,0,60,0)'); g.fillStyle = gr; g.fillRect(B.x - w / 2, B.y, w, H_); }
        g.restore();
      }
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const f of fires) { const k = f.t / f.max, s = f.s * (0.5 + k * 1.1); g.globalAlpha = 1 - k; g.drawImage(SP.fire.c, f.x - 40 * s, f.y - 40 * s, 80 * s, 80 * s); }
      for (const w of waves) { const k = w.t / 0.8; g.globalAlpha = 1 - k; g.strokeStyle = '#ffd'; g.lineWidth = 10 * (1 - k) + 2; g.beginPath(); g.arc(w.x, w.y, k * 620, 0, TAU); g.stroke(); }
      g.restore(); g.globalAlpha = 1;
      drawOverlay(g);
    }
    function drawBoss(g) {
      const def = B.def, s = SP.bigb[B.kind]; let bob = 0;
      g.save(); if (B.st === 'dying') g.translate(rnd(-3, 3), rnd(-3, 3));
      blit(g, s, B.x, B.y, 0, 1);
      if (B.flash > 0) { g.globalAlpha = B.flash * 0.6; g.globalCompositeOperation = 'lighter'; blit(g, s, B.x, B.y, 0, 1); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
      const pulse = 0.6 + 0.4 * Math.sin(B.t * (4 + B.ph * 3)), col = ['0,255,255', '255,200,40', '255,40,40'][B.ph];
      g.globalCompositeOperation = 'lighter'; const r = 14 + pulse * 8 + B.ph * 4; const gr = g.createRadialGradient(B.x, B.y + def.cy, 0, B.x, B.y + def.cy, r * 2);
      gr.addColorStop(0, 'rgba(255,255,255,' + (0.4 + pulse * 0.4) + ')'); gr.addColorStop(0.35, 'rgba(' + col + ',.45)'); gr.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = gr; g.fillRect(B.x - r * 2, B.y + def.cy - r * 2, r * 4, r * 4);
      g.globalCompositeOperation = 'source-over'; g.restore(); void bob;
    }
    function drawOverlay(g) {
      if (B && (B.st === 'fight' || B.st === 'dying' || B.st === 'enter')) {
        const w = 420, x = (W_ - w) / 2, y = 12, k = B.hp / B.max;
        g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x - 3, y - 3, w + 6, 16); const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#f33'); gr.addColorStop(1, '#fa3'); g.fillStyle = gr; g.fillRect(x, y, w * k, 10);
        g.fillStyle = 'rgba(255,255,255,.7)'; for (const m of [0.33, 0.66]) g.fillRect(x + w * m - 1, y - 3, 2, 16);
        api.text(B.def.name + '  ' + 'PHASE ' + (B.ph + 1), W_ / 2, y + 24, 12, B.def.col, 'center');
      }
      if (mult > 1 && chainT > 0) { api.text('CHAIN ' + chain + '  x' + mult, 16, H_ - 18, 14 + mult, '#fd5', 'left', true); g.fillStyle = '#fd5'; g.fillRect(16, H_ - 8, 120 * clamp(chainT / 1.9, 0, 1), 3); }
      if (banner) {
        const k = banner.t / banner.max, a = Math.min(1, k * 4, (1 - k) * 6 + 0.3), y = 215 + (banner.big ? 0 : 0);
        g.save(); g.globalAlpha = clamp(a, 0, 1);
        if (banner.big && banner.col === '#f44') { g.fillStyle = 'rgba(255,0,0,' + (0.08 + 0.08 * Math.sin(T * 12)) + ')'; g.fillRect(0, 0, W_, H_); }
        api.text(banner.txt, W_ / 2, y, banner.big ? 60 : 44, banner.col, 'center', true); if (banner.sub) api.text(banner.sub, W_ / 2, y + 48, 18, '#fff', 'center');
        g.restore();
      }
      if (P.alive && P.inv <= 0 && false) { /* reserved */ }
    }
    function drawSelect(g) {
      for (const s of stars) { }
      g.drawImage(SP.neb[0], 0, 0); g.fillStyle = 'rgba(0,0,10,.35)'; g.fillRect(0, 0, W_, H_);
      for (const s of stars) { g.fillStyle = s.c; g.globalAlpha = 0.7; g.fillRect(s.x, s.y, s.z + 1, s.z + 1); } g.globalAlpha = 1;
      api.text('CHOOSE YOUR FIGHTER', W_ / 2, 40, 32, '#4af', 'center', true);
      api.text('LEFT / RIGHT or 1 2 3', W_ / 2, 76, 13, '#9ab', 'center');
      for (let i = 0; i < 3; i++) {
        const x = 80 + i * 224, y = 130, sel = i === selShip, lk = !unl(SHIPS[i].req);
        g.fillStyle = sel ? 'rgba(40,80,160,.6)' : 'rgba(10,14,40,.7)'; g.fillRect(x, y, 200, 210); g.strokeStyle = sel ? '#fff' : '#456'; g.lineWidth = sel ? 3 : 1.5; g.strokeRect(x, y, 200, 210);
        g.save(); g.translate(x + 100, y + 92 + Math.sin(selT * 2 + i) * 4); g.scale(2.6, 2.6); if (lk) g.globalAlpha = 0.25;
        const fl = 4 + Math.sin(selT * 40) * 2; g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(' + PALS[i].gl + ',.8)'; g.beginPath(); g.moveTo(-3, 16); g.lineTo(3, 16); g.lineTo(0, 16 + fl * 2.4); g.fill(); g.globalCompositeOperation = 'source-over';
        g.drawImage(SP.ship[i].c, -28, -28, 56, 56); g.restore();
        api.text(SHIPS[i].name, x + 100, y + 168, 18, lk ? '#678' : '#fff', 'center'); api.text(lk ? 'LOCKED' : SHIPS[i].desc, x + 100, y + 190, 11, lk ? '#f88' : '#9cf', 'center');
        if (lk) api.text('NEED: ' + achName(SHIPS[i].req).toUpperCase(), x + 100, y + 120, 11, '#fd5', 'center');
      }
      api.text('STARTING WEAPON  (UP / DOWN)', W_ / 2, 370, 14, '#9ab', 'center');
      const icons = ['G', 'R', 'S', 'L'];
      for (let i = 0; i < 4; i++) {
        const x = 100 + i * 150, y = 390, sel = i === selW, lk = !unl(WPNS[i].req);
        g.fillStyle = sel ? 'rgba(40,80,160,.6)' : 'rgba(10,14,40,.7)'; g.fillRect(x, y, 130, 70); g.strokeStyle = sel ? '#fff' : '#456'; g.lineWidth = sel ? 3 : 1.5; g.strokeRect(x, y, 130, 70);
        g.save(); if (lk) g.globalAlpha = 0.3; blit(g, SP.cap[icons[i]], x + 28, y + 35, 0, 1.4); g.restore();
        api.text(WPNS[i].name, x + 82, y + 28, 12, lk ? '#678' : '#fff', 'center'); api.text(lk ? 'LOCKED' : 'READY', x + 82, y + 48, 10, lk ? '#f88' : '#6f8', 'center');
      }
      const ok = unl(SHIPS[selShip].req) && unl(WPNS[selW].req), pulse = 0.6 + 0.4 * Math.sin(selT * 6);
      g.fillStyle = ok ? 'rgba(40,160,80,' + (0.3 + 0.3 * pulse) + ')' : 'rgba(80,40,40,.5)'; g.fillRect(280, 490, 240, 50); g.strokeStyle = ok ? '#6f8' : '#855'; g.lineWidth = 2; g.strokeRect(280, 490, 240, 50);
      api.text(ok ? 'LAUNCH  (SPACE)' : 'LOCKED', W_ / 2, 515, 20, ok ? '#fff' : '#a88', 'center', ok);
      if (lockMsg > 0) api.text(lockTxt, W_ / 2, 470, 14, '#f88', 'center');
    }

    window.__gal = { P, enemies, get stage() { return stage; }, get phase() { return phase; }, get scene() { return scene; }, get B() { return B; }, get lives() { return lives; }, start: beginRun, setStage: s => { startStage(s); }, skipBanner: () => { bannerT = 0; }, get chalHits() { return chalHits; }, sel: (s, w) => { selShip = s; selW = w; }, killAll() { for (const e of enemies.slice()) killEnemy(e); }, hurtBoss: n => hitBoss(n), rescueNow: () => { rescue = { x: P.x, y: 300, t: 0, rot: 0 }; }, drop: k => dropItem(P.x, P.y - 60, k), ebul };
    return { update, draw };
  },
});
})();
