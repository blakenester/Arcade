# ULTIMATE ARCADE – game contract

Plain browser JS, no build step, no dependencies, no external assets (all art is drawn with canvas code, all audio is synthesized).
Framework: `js/core.js` (DO NOT EDIT – if you need a framework change, tell the lead in your final report). One file per game: `js/games/<id>.js`,
already referenced by `index.html` and `test.html`. A game file is an IIFE that calls `Arcade.register({...})`.

The framework provides: launcher grid, title screen (modes menu, difficulty, how-to-play, high scores, achievements panels), HUD bar, pause menu,
game-over + high-score name entry, restart, achievements toasts, music sequencer, SFX synth, particles, screen shake, localStorage persistence.
YOU provide the game itself, title/launcher artwork, instructions, music pattern, achievements, modes.

## Definition
```js
Arcade.register({
  id: 'galaga',                 // exact id from the list below (also the filename)
  name: 'GALAGA',               // shown in launcher (<=16 chars; long names shrink)
  category: 'space',            // 'space' | 'missile' | 'classic' | 'other'
  color: '#4af',                // accent colour
  tagline: 'one-line pitch',
  modes: [{id:'classic', name:'CLASSIC', desc:'shown under menu'}, ...],   // >=1; add real modes where it makes sense
  instructions: ['paragraph', ...],           // wrapped automatically (~70 chars/line); explain goal, scoring, pickups, enemies
  controls: [['ARROWS / A D','Move'], ['SPACE','Fire'], ...],   // max ~8 rows
  achievements: [{id:'first',name:'First Blood',desc:'Destroy an enemy'}, ...],   // >= 6, mix of easy/hard; unlock via api.unlock(id)
  music: { bpm:140, root:57, wave:'square', bassWave:'triangle', stepsPerBeat:2, vol:1,
           lead:[0,null,4,7,...],   // semitone offsets above root+12, one per step, null = rest. Loop length arbitrary (16-64 steps)
           bass:[0,null,0,null,-5,...],  // offsets from root, loops independently
           perc:'k.h.s.h.' },       // k=kick s=snare h=hat .=none, loops. Give each game its OWN distinct tune/feel (minor, major, chiptune etc).
  art(g, t) { /* draw 800x600 title artwork on canvas context g; t = seconds, animate it. Used full-size on the title screen AND scaled down
                (0.185x) as launcher thumbnail, so make it bold & readable, and cheap (<1ms). Leave y 30-130 free-ish: the title text goes there,
                and the bottom 55% is darkened for the menu. Put the main imagery in the upper-middle (y 120-300). Original artwork, no copyrighted sprites. */ },
  create(api, modeId) {          // called for every new run (restart = create again). Return the game instance:
    return { update(dt){...}, draw(g){...} };
  }
});
```
Playfield is `api.W x api.H` = 800 x 570 (the HUD bar sits above it; framework translates/clips for you). `draw(g)` must paint the whole
playfield incl. background every frame. `dt` is seconds (capped 1/30) – use it for everything. Keep per-frame work light.

## api
- Input (poll in update): `api.left() right() up() down()` (arrows+WASD), `api.fire()` (Space/Z), `api.fire2()` (X/Shift/K), `*Pressed()` variants
  fire only on the frame the key went down (`api.firePressed()`, `api.leftPressed()`…), `api.held('KeyQ')`, `api.pressed('Enter')` raw codes,
  `api.axisX()`/`axisY()`. Mouse: `api.mouse = {x,y,down,pressed,inside}` in playfield coords. P/Esc (pause), M (mute) and R/Enter menus are handled by the framework – don't bind them.
- Scoring/flow: `api.addScore(n)`, `api.score`, `api.hiScore`, `api.gameOver(win)` (framework shows overlay after ~1.3s; update() stops being called then; effects keep animating),
  `api.over`, `api.mode`, `api.diff` (0 easy,1 normal,2 hard), `api.diffMul` (0.8/1/1.3 – scale enemy speed/aggression/lives with it).
- HUD (set any time): `api.hud.lives = n` (number → hearts; null hides), `api.hud.level = n`, `api.hud.extra = 'BOMBS 3'` (short text).
- Achievements: `api.unlock('id')` (idempotent, toast shown automatically). `api.hasAch('id')`. Persistent per-game data (unlocked ships/tracks/etc.):
  `api.save.get(key, default)` / `api.save.set(key, value)`  (JSON-serialisable). Use these for unlockable content.
- Audio: `api.sfx(name)` with names: shoot laser zap explode bigexplode hit pickup coin jump powerup bonus death blip beep select click start win lose
  bounce drop rotate lineclear thud alarm launch siren step warp splash whoosh. Custom: `api.tone(freq,dur,'square'|'sawtooth'|'triangle'|'sine',vol,slideMultiplier)`.
  `api.setMusicSpeed(1.0..2.0)` speeds the music up as tension rises.
- Effects: `api.fx.burst(x,y,color,count,speed,life,size)`, `api.fx.ring(x,y,color,radius,life)`, `api.fx.text(x,y,'+100',color,size)`, `api.fx.shake(mag)`, `api.fx.flash(color,alpha)`.
  Drawn by framework on top of your draw(); coords are playfield coords.
- Helpers: `api.text(str,x,y,size,color,align,glow)` (monospace bold, uses the shared canvas), `api.rand(a,b)`, `api.rint(a,b)`.

## Quality bar (user's explicit requirements – every game)
Title screen art, original artwork (code-drawn sprites with gradients/glow, not plain rectangles), clear instructions, complete gameplay, animated effects
(particles, screen shake, flashes, parallax backgrounds), sound effects on every meaningful event, its own music, scoring + high scores (framework),
difficulty progression (levels/waves get harder, also scale with api.diffMul), pause (framework), game over + restart (framework), keyboard controls,
>= 6 achievements, multiple modes and unlockable content where appropriate. Fully playable end to end: no placeholders, no TODOs, no dead ends.
Game over must be reachable and winning/level-clear flows must work. Don't call api.gameOver from `create`. Never throw inside update/draw.
Lose-state: when the player has no lives left call `api.gameOver(false)`; if the game has a true ending, `api.gameOver(true)`.
Games must be playable by a human at sane difficulty: first level easy, fair collision boxes, readable.
All games must stay at 60fps: avoid per-frame allocation storms, shadowBlur on many objects (it is slow – use sparingly / pre-render sprites to offscreen canvases).

## Testing (required before you report done)
No node available; use headless Chrome. Smoke test (random/mash/idle input for 2400 frames per mode, forced game over, restart, pause):
```
cd /home/blakenester/Arcade && google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=120000 --dump-dom "file://$PWD/test.html?test&only=ID1,ID2" 2>/dev/null | sed -n '/<pre/,/<\/pre>/p'
```
Output should show PASS lines and `DONE`; no FAIL/META warnings. Visual check – screenshots (then Read the PNG to look at it):
```
google-chrome --headless=new --no-sandbox --disable-gpu --window-size=800,700 --virtual-time-budget=20000 --screenshot=/tmp/shots/ID_play.png "file://$PWD/test.html?test&game=ID&frames=400&strategy=mash"
... "file://$PWD/test.html?test&game=ID&title=1"             (title screen)   ... &title=1&panel=instr
```
(&mode=MODE picks a mode; &frames=N how many frames to simulate; screenshot taken at the end. Use unique /tmp/shots filenames; only your own files.)
Looking at screenshots of title + gameplay (several frame counts / modes) is REQUIRED; fix what looks ugly or broken. Also reason carefully about gameplay logic since
automated input can't prove the game is fun or winnable: write small deterministic checks via additional `?test&game=` runs if useful (e.g. frames=3000 and confirm level advances).
Only edit your own game files. Do not edit core.js, index.html, test.html, or other agents' files (other agents are working in parallel in the same dir).
Final report to lead: short — files, modes, unlockables, test results, known issues.
