(function () {
const CS = 40, GW = 20, GH = 12, TOT = 25;
const MAPS = [
  { id: 'serpent', name: 'SERPENT', desc: 'Long winding road. Gentle start.', c: '#3a7', p: [[-1,2],[17,2],[17,5],[2,5],[2,8],[17,8],[17,10],[20,10]] },
  { id: 'zigzag', name: 'ZIGZAG', desc: 'Tight turns: great for splash.', c: '#6a4', p: [[-1,6],[4,6],[4,1],[8,1],[8,10],[12,10],[12,1],[16,1],[16,10],[20,10]] },
  { id: 'canyon', name: 'CANYON', desc: 'Few corners, long straights.', c: '#a85', p: [[-1,10],[6,10],[6,3],[13,3],[13,8],[19,8],[19,1],[20,1]] },
  { id: 'spiral', name: 'SPIRAL', desc: 'Inward spiral. Hard mode.', c: '#58a', p: [[-1,1],[18,1],[18,10],[1,10],[1,3],[15,3],[15,8],[4,8],[4,5],[10,5]] },
];
const TW = [
  { n: 'GUN', cost: 50, r: 110, d: 9, rate: 0.35, c: '#4af' },
  { n: 'CANNON', cost: 100, r: 120, d: 28, rate: 1.2, c: '#fa4', splash: 50 },
  { n: 'FROST', cost: 80, r: 100, d: 2, rate: 0.6, c: '#8ef', slow: 1 },
  { n: 'LASER', cost: 150, r: 130, d: 11, rate: 0.14, c: '#f4a' },
  { n: 'SNIPER', cost: 175, r: 260, d: 90, rate: 2, c: '#ee5', lock: 'wave10' },
];
const EN = {
  grunt: { hp: 30, sp: 52, g: 4, c: '#7c5', r: 9 }, fast: { hp: 20, sp: 100, g: 4, c: '#fd4', r: 7 },
  tank: { hp: 160, sp: 34, g: 9, c: '#c64', r: 13 }, armor: { hp: 90, sp: 46, g: 8, c: '#99a', r: 11, ar: 5 },
  flyer: { hp: 45, sp: 62, g: 7, c: '#c6f', r: 9, fly: 1 }, boss: { hp: 1800, sp: 26, g: 120, c: '#f33', r: 20, ar: 3 },
};
function pathCells(p) { const s = new Set(); for (let i = 0; i < p.length - 1; i++) { let [x, y] = p[i]; const [tx, ty] = p[i + 1]; const dx = Math.sign(tx - x), dy = Math.sign(ty - y); for (;;) { s.add(x + ',' + y); if (x === tx && y === ty) break; x += dx; y += dy; } } return s; }
function waveList(n) {
  const l = []; const add = (t, k, gap) => { for (let i = 0; i < k; i++) l.push([t, gap]); };
  add('grunt', 5 + n * 2, 0.7); if (n >= 3) add('fast', n, 0.5); if (n >= 5) add('tank', Math.floor(n / 2), 1.4);
  if (n >= 7) add('armor', Math.floor(n / 2), 1); if (n >= 6) add('flyer', n - 3, 0.8); if (n % 10 === 0) add('boss', n / 10, 3);
  return l;
}
Arcade.register({
  id: 'towerdefence', name: 'TOWER DEFENCE', category: 'other', color: '#4f8',
  tagline: 'Build, upgrade and survive 25 waves', 
  modes: MAPS.map(m => ({ id: m.id, name: m.name, desc: m.desc })),
  instructions: ['Enemies march along the road. Build towers on the grass to stop them. Each enemy that escapes costs a life; lose all 20 and it is over. Survive all 25 waves to win.',
    'GUN: fast and cheap. CANNON: splash damage. FROST: slows everything in range. LASER: rapid beam. SNIPER: huge damage, long range (unlock by reaching wave 10). Click a tower to upgrade (3 levels) or sell it. Armoured enemies shrug off weak hits; flyers ignore the road; bosses arrive every 10 waves.'],
  controls: [['MOUSE','Pick tower / place / click tower'], ['ARROWS','Move build cursor'], ['1-5','Choose tower type'], ['SPACE','Place / select / upgrade'], ['X','Sell selected tower'], ['N or ENTER','Call next wave early (bonus gold)'], ['F','Toggle fast forward']],
  achievements: [{ id: 'kill', name: 'First Kill', desc: 'Destroy an enemy' }, { id: 'tower5', name: 'Fortress', desc: 'Have 8 towers at once' }, { id: 'upg', name: 'Maxed Out', desc: 'Upgrade a tower to level 3' },
    { id: 'wave10', name: 'Holding Strong', desc: 'Reach wave 10 (unlocks SNIPER)' }, { id: 'boss', name: 'Boss Slayer', desc: 'Defeat a boss' }, { id: 'rich', name: 'Tycoon', desc: 'Hold 1500 gold' }, { id: 'win', name: 'Defender', desc: 'Survive all 25 waves' }, { id: 'perfect', name: 'Untouchable', desc: 'Reach wave 15 without losing a life' }],
  music: { bpm: 112, root: 52, wave: 'triangle', bassWave: 'square', vol: 0.9,
    lead: [0,null,3,null,7,null,10,null,12,null,10,null,7,null,3,null, 5,null,8,null,12,null,15,null,14,null,12,null,8,null,5,null], bass: [0,null,null,0,null,null,0,null,-4,null,null,-4,null,null,-4,null], perc: 'k...s...k.k.s...' },
  art(g, t) {
    g.fillStyle = '#2a5a2a'; g.fillRect(0, 0, 800, 600); g.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = 0; y < 15; y++) for (let x = 0; x < 20; x++) if ((x + y) & 1) g.fillRect(x * 40, y * 40, 40, 40);
    g.strokeStyle = '#c9a56a'; g.lineWidth = 44; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, 240); g.lineTo(560, 240); g.lineTo(560, 140); g.lineTo(240, 140); g.lineTo(240, 330); g.lineTo(800, 330); g.stroke();
    g.strokeStyle = '#a58450'; g.lineWidth = 30; g.stroke();
    [[400, 190, '#4af'], [160, 190, '#fa4'], [640, 190, '#8ef'], [400, 290, '#f4a'], [120, 290, '#ee5']].forEach(([x, y, c], i) => { g.fillStyle = '#334'; g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); g.save(); g.translate(x, y); g.rotate(t * 1.2 + i); g.fillRect(0, -4, 30, 8); g.restore(); });
    for (let i = 0; i < 6; i++) { const d = ((t * 90 + i * 110) % 1100); let x, y; if (d < 560) { x = d; y = 240; } else if (d < 660) { x = 560; y = 240 - (d - 560); } else if (d < 980) { x = 560 - (d - 660); y = 140; } else { x = 240; y = 140 + (d - 980); } g.fillStyle = ['#7c5', '#c64', '#fd4'][i % 3]; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); }
  },
  create(api, modeId) {
    const map = MAPS.find(m => m.id === modeId) || MAPS[0], pts = map.p.map(([x, y]) => [x * CS + 20, y * CS + 20]);
    const cells = pathCells(map.p), cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = cum[cum.length - 1];
    const posAt = d => { let i = 1; while (i < pts.length - 1 && cum[i] < d) i++; const k = (d - cum[i - 1]) / (cum[i] - cum[i - 1]); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]; };
    const S = { gold: 220, lives: 20, wave: 0, towers: [], en: [], q: [], qT: 0, cd: 14, shots: [], beams: [], sel: 0, picked: null, cx: 9, cy: 6, fast: 1, lost: false, mx: -1, my: -1, bossK: 0 };
    const hp = n => Math.pow(1.13, n) * api.diffMul * (api.diff === 0 ? 0.9 : 1);
    const cost = t => Math.round(TW[t.k].cost * 0.75 * t.l * 1.0 + TW[t.k].cost * 0.25);
    const upCost = t => Math.round(TW[t.k].cost * 0.7 * (t.l + 1));
    const dmgOf = t => TW[t.k].d * Math.pow(1.55, t.l - 1), rOf = t => TW[t.k].r * (1 + 0.1 * (t.l - 1));
    const unlocked = k => !TW[k].lock || api.hasAch(TW[k].lock);
    const at = (x, y) => S.towers.find(t => t.x === x && t.y === y);
    function hud() { api.hud.lives = S.lives; api.hud.level = S.wave; api.hud.extra = '$' + S.gold + (S.fast > 1 ? ' >>' : ''); }
    function hurt(e, d, aoe) {
      d = Math.max(1, d - (EN[e.t].ar || 0)); e.hp -= d; if (e.hp > 0 || e.dead) return; e.dead = true;
      S.gold += EN[e.t].g; api.addScore(EN[e.t].g * 5); api.fx.burst(e.x, e.y, EN[e.t].c, e.t === 'boss' ? 40 : 10, 110); api.sfx(e.t === 'boss' ? 'bigexplode' : 'hit'); api.unlock('kill');
      if (e.t === 'boss') { api.unlock('boss'); api.fx.shake(10); }
      if (S.gold >= 1500) api.unlock('rich');
    }
    function place(gx, gy) {
      const t = at(gx, gy);
      if (t) { if (S.picked === t) upgrade(t); else { S.picked = t; api.sfx('click'); } return; }
      S.picked = null; if (gx < 0 || gy < 0 || gx >= GW || gy >= GH || cells.has(gx + ',' + gy)) { api.sfx('beep'); return; }
      const d = TW[S.sel]; if (!unlocked(S.sel) || S.gold < d.cost) { api.sfx('beep'); return; }
      S.gold -= d.cost; S.towers.push({ x: gx, y: gy, k: S.sel, l: 1, cd: 0, a: 0 }); api.sfx('drop'); api.fx.ring(gx * CS + 20, gy * CS + 20, d.c, 30, 0.3);
      if (S.towers.length >= 8) api.unlock('tower5');
    }
    function upgrade(t) { if (t.l >= 3) { api.sfx('beep'); return; } const c = upCost(t); if (S.gold < c) { api.sfx('beep'); return; } S.gold -= c; t.l++; api.sfx('powerup'); api.fx.ring(t.x * CS + 20, t.y * CS + 20, '#fff', 40, 0.4); if (t.l === 3) api.unlock('upg'); }
    function sell() { const t = S.picked; if (!t) return; S.gold += Math.floor(cost(t) * 0.6 + TW[t.k].cost * 0.2); S.towers.splice(S.towers.indexOf(t), 1); S.picked = null; api.sfx('coin'); }
    function nextWave() {
      if (S.q.length || S.en.length && S.wave >= TOT) return; if (S.wave >= TOT) return;
      if (S.cd > 0 && S.wave > 0) { S.gold += Math.ceil(S.cd * 2); }
      S.wave++; S.q = waveList(S.wave); S.qT = 0; S.cd = 0; api.sfx('alarm'); api.fx.text(400, 250, 'WAVE ' + S.wave, '#fff', 30);
      api.setMusicSpeed(1 + S.wave / 40); if (S.wave >= 10) api.unlock('wave10'); if (S.wave >= 15 && !S.lost) api.unlock('perfect');
    }
    function button(x, y, w, h) { return api.mouse.pressed && api.mouse.x >= x && api.mouse.x <= x + w && api.mouse.y >= y && api.mouse.y <= y + h; }
    return {
      update(dt0) {
        const m = api.mouse; if (m.x !== S.mx || m.y !== S.my) { S.mx = m.x; S.my = m.y; if (m.inside && m.y < GH * CS) { S.cx = Math.floor(m.x / CS); S.cy = Math.floor(m.y / CS); } }
        if (api.leftPressed()) S.cx = Math.max(0, S.cx - 1); if (api.rightPressed()) S.cx = Math.min(GW - 1, S.cx + 1); if (api.upPressed()) S.cy = Math.max(0, S.cy - 1); if (api.downPressed()) S.cy = Math.min(GH - 1, S.cy + 1);
        for (let i = 0; i < 5; i++) if (api.pressed('Digit' + (i + 1))) S.sel = i;
        if (api.firePressed()) place(S.cx, S.cy); if (api.pressed('KeyX')) sell(); if (api.pressed('KeyF')) S.fast = S.fast > 1 ? 1 : 2;
        if (api.pressed('KeyN') || api.pressed('Enter')) nextWave();
        if (m.pressed) {
          if (m.y < GH * CS) place(Math.floor(m.x / CS), Math.floor(m.y / CS));
          else { for (let i = 0; i < 5; i++) if (button(8 + i * 92, 490, 86, 72)) { if (unlocked(i)) { S.sel = i; S.picked = null; api.sfx('click'); } else api.sfx('beep'); }
            if (S.picked && button(475, 488, 100, 34)) upgrade(S.picked); if (S.picked && button(585, 488, 90, 34)) sell();
            if (button(685, 488, 105, 34)) nextWave(); if (button(685, 528, 105, 34)) S.fast = S.fast > 1 ? 1 : 2; }
        }
        const dt = dt0 * S.fast;
        if (!S.q.length && !S.en.length && S.wave < TOT) { S.cd -= dt; if (S.cd < -900) S.cd = 0; if (S.wave === 0 || S.cd <= 0) { if (S.cd <= 0) { S.cd = 0; if (S.wave > 0 || true) { nextWave(); } } } else { /* countdown */ } }
        if (!S.q.length && !S.en.length && S.wave >= TOT) { api.unlock('win'); api.addScore(5000 + S.lives * 200); api.gameOver(true); return; }
        if (S.q.length) { S.qT -= dt; if (S.qT <= 0) { const [t, gap] = S.q.shift(); const sp = EN[t]; const e = { t, d: 0, hp: sp.hp * hp(S.wave) * (t === 'boss' ? 1 : 1), max: 0, x: pts[0][0], y: pts[0][1], slow: 0 }; e.max = e.hp; S.en.push(e); S.qT = gap; } }
        else if (!S.en.length && S.cd === 0 && S.wave > 0 && S.wave < TOT) { S.cd = 12; S.gold += 20 + S.wave * 5; api.addScore(100 * S.wave); }
        for (const e of S.en) {
          const sp = EN[e.t]; e.slow -= dt; e.d += sp.sp * (e.slow > 0 ? 0.5 : 1) * dt;
          if (sp.fly) { const k = Math.min(1, e.d / total); e.x = pts[0][0] + (pts[pts.length - 1][0] - pts[0][0]) * k; e.y = pts[0][1] + (pts[pts.length - 1][1] - pts[0][1]) * k; e.fk = k; }
          else { const p = posAt(Math.min(e.d, total)); e.x = p[0]; e.y = p[1]; }
          if (e.d >= total) { e.dead = true; e.esc = true; S.lives--; S.lost = true; api.sfx('thud'); api.fx.shake(6); api.fx.flash('#f00', 0.25); if (S.lives <= 0) { api.gameOver(false); } }
        }
        for (const t of S.towers) {
          t.cd -= dt; const d = TW[t.k], r = rOf(t), cx = t.x * CS + 20, cy = t.y * CS + 20; let best = null, bd = -1;
          for (const e of S.en) if (!e.dead && Math.hypot(e.x - cx, e.y - cy) <= r + 6 && e.d > bd) { best = e; bd = e.d; }
          if (!best) continue; t.a = Math.atan2(best.y - cy, best.x - cx); if (t.cd > 0) continue; t.cd = d.rate * (t.k === 2 ? 1 : 1 / (1 + (t.l - 1) * 0.2));
          const dm = dmgOf(t);
          if (t.k === 0) { S.shots.push({ x: cx, y: cy, e: best, v: 420, dm, sp: 0 }); api.sfx('shoot'); }
          else if (t.k === 1) { S.shots.push({ x: cx, y: cy, e: best, v: 240, dm, sp: d.splash }); api.sfx('launch'); }
          else if (t.k === 2) { for (const e of S.en) if (Math.hypot(e.x - cx, e.y - cy) <= r) { e.slow = 1.5 + t.l * 0.5; hurt(e, dm); } S.beams.push({ ring: 1, x: cx, y: cy, r, t: 0.25, c: d.c }); }
          else { hurt(best, dm); S.beams.push({ x1: cx, y1: cy, x2: best.x, y2: best.y, t: t.k === 4 ? 0.2 : 0.07, c: d.c }); api.sfx(t.k === 4 ? 'laser' : 'zap'); }
        }
        for (const s of S.shots) {
          const e = s.e; if (e.dead) { s.done = 1; continue; } const dx = e.x - s.x, dy = e.y - s.y, L = Math.hypot(dx, dy), st = s.v * dt;
          if (L <= st + e.t.length * 0 + 6) { s.done = 1; if (s.sp) { api.fx.ring(e.x, e.y, '#fa4', s.sp, 0.3); api.fx.burst(e.x, e.y, '#fa4', 10, 100); api.sfx('explode'); for (const o of S.en) if (!o.dead && Math.hypot(o.x - e.x, o.y - e.y) <= s.sp) hurt(o, s.dm); } else hurt(e, s.dm); } else { s.x += dx / L * st; s.y += dy / L * st; }
        }
        for (const b of S.beams) b.t -= dt;
        S.shots = S.shots.filter(s => !s.done); S.beams = S.beams.filter(b => b.t > 0); S.en = S.en.filter(e => !e.dead);
        hud();
      },
      draw(g) {
        g.fillStyle = map.c; g.fillRect(0, 0, 800, 570); g.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if ((x + y) & 1) g.fillRect(x * CS, y * CS, CS, CS);
        g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = '#c9a56a'; g.lineWidth = 38; g.stroke(); g.strokeStyle = '#a58450'; g.lineWidth = 26; g.stroke();
        const cx = S.cx * CS, cy = S.cy * CS, pk = S.picked;
        for (const t of S.towers) {
          const x = t.x * CS + 20, y = t.y * CS + 20, d = TW[t.k]; g.fillStyle = '#334'; g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill(); g.fillStyle = d.c; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill();
          g.save(); g.translate(x, y); g.rotate(t.a); g.fillStyle = '#eee'; g.fillRect(0, -3, 18, 6); g.restore(); g.fillStyle = '#fd5'; for (let i = 0; i < t.l; i++) g.fillRect(x - 12 + i * 8, y + 14, 6, 3);
        }
        if (pk) { g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 2; g.beginPath(); g.arc(pk.x * CS + 20, pk.y * CS + 20, rOf(pk), 0, 7); g.stroke(); }
        for (const e of S.en) { const sp = EN[e.t]; if (sp.fly) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(e.x + 6, e.y + 12, sp.r, sp.r * 0.5, 0, 0, 7); g.fill(); } g.fillStyle = e.slow > 0 ? '#9ef' : sp.c; g.beginPath(); g.arc(e.x, e.y, sp.r, 0, 7); g.fill(); g.strokeStyle = '#000'; g.lineWidth = 1.5; g.stroke();
          g.fillStyle = '#400'; g.fillRect(e.x - 12, e.y - sp.r - 7, 24, 3); g.fillStyle = '#4f4'; g.fillRect(e.x - 12, e.y - sp.r - 7, 24 * Math.max(0, e.hp / e.max), 3); }
        for (const s of S.shots) { g.fillStyle = s.sp ? '#fa4' : '#fff'; g.beginPath(); g.arc(s.x, s.y, s.sp ? 5 : 3, 0, 7); g.fill(); }
        for (const b of S.beams) { g.strokeStyle = b.c; g.globalAlpha = Math.min(1, b.t * 5); if (b.ring) { g.lineWidth = 2; g.beginPath(); g.arc(b.x, b.y, b.r * (1 - b.t * 3), 0, 7); g.stroke(); } else { g.lineWidth = 3; g.beginPath(); g.moveTo(b.x1, b.y1); g.lineTo(b.x2, b.y2); g.stroke(); } g.globalAlpha = 1; }
        const ph = S.towers.length || 1, ok = !at(S.cx, S.cy) && !cells.has(S.cx + ',' + S.cy) && S.gold >= TW[S.sel].cost && unlocked(S.sel);
        g.strokeStyle = ok ? '#6f6' : '#f66'; g.lineWidth = 2; g.strokeRect(cx + 1, cy + 1, CS - 2, CS - 2);
        if (!at(S.cx, S.cy)) { g.strokeStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); g.arc(cx + 20, cy + 20, TW[S.sel].r, 0, 7); g.stroke(); }
        g.fillStyle = '#0a0c1a'; g.fillRect(0, 480, 800, 90); g.fillStyle = '#334'; g.fillRect(0, 480, 800, 2);
        TW.forEach((d, i) => { const x = 8 + i * 92, lk = !unlocked(i); g.fillStyle = i === S.sel ? '#335' : '#1a1c30'; g.fillRect(x, 490, 86, 72); g.strokeStyle = i === S.sel ? '#fff' : '#445'; g.lineWidth = 2; g.strokeRect(x, 490, 86, 72);
          g.fillStyle = lk ? '#555' : d.c; g.beginPath(); g.arc(x + 43, 517, 12, 0, 7); g.fill(); api.text((i + 1) + ' ' + d.n, x + 43, 538, 11, '#fff', 'center'); api.text(lk ? 'WAVE 10' : '$' + d.cost, x + 43, 553, 11, lk ? '#f88' : (S.gold >= d.cost ? '#fd5' : '#a66'), 'center'); });
        if (pk) { const d = TW[pk.k]; api.text(d.n + ' LV' + pk.l + '  DMG ' + Math.round(dmgOf(pk)), 475, 548, 12, '#cde'); g.fillStyle = '#254'; g.fillRect(475, 488, 100, 34); api.text(pk.l >= 3 ? 'MAXED' : 'UPGRADE $' + upCost(pk), 525, 505, 11, '#fff', 'center'); g.fillStyle = '#522'; g.fillRect(585, 488, 90, 34); api.text('SELL $' + Math.floor(cost(pk) * 0.6 + d.cost * 0.2), 630, 505, 11, '#fff', 'center'); }
        else api.text('Select a tower, click grass to build', 475, 505, 11, '#9ab');
        g.fillStyle = '#334'; g.fillRect(685, 488, 105, 34); g.fillRect(685, 528, 105, 34);
        api.text(S.q.length || S.en.length ? 'CALL WAVE [N]' : S.wave >= TOT ? 'FINAL' : 'NEXT ' + Math.ceil(S.cd) + 's [N]', 737, 505, 11, '#fff', 'center'); api.text(S.fast > 1 ? 'SPEED x2 [F]' : 'SPEED x1 [F]', 737, 545, 11, '#fff', 'center');
        api.text('WAVE ' + S.wave + '/' + TOT, 475, 532, 12, '#fd5');
      },
    };
  },
});
})();
