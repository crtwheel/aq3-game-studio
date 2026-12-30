# 2D Web Playbook — Canvas 2D games that ship

**Use when:** you build or extend a 2D browser game with the AQ-3 starter (`node <skill-dir>/scripts/studio.mjs new <dir> --2d`, or `--platformer` for a side-view precision platformer), or when a 2D game needs architecture, input, rendering, audio or a verification pass.

**Pairs with:** [SKILL.md](../SKILL.md), [game-feel.md](game-feel.md), [art-direction.md](art-direction.md), [ui-ux.md](ui-ux.md), [audio-direction.md](audio-direction.md), [qa-gates.md](qa-gates.md), [playbooks.md](playbooks.md).

## 0. The starter you extend

`studio.mjs new <dir> --2d` writes a working top-down arena game and `studio.mjs new <dir> --platformer` writes a working side-view single-screen platformer (12 demo rooms, jump + air dash, hazards, results ritual, hints, 14 cues). Both boot, play, pause, restart and answer `window.__aq3`. **Extend the starter — do not rewrite it.** Keep the architecture: boot, fixed loop, input actions, assets loader, audio buses, UI plumbing, results ritual and the test hook. A rewrite burns context, breaks the test hook and re-opens bugs the starter already solved.

Pick the starter by camera and genre; do not convert one into the other:

| Your game | Command | Starter demo | Logic lives in |
| --- | --- | --- | --- |
| Top-down arena, twin-stick, catch, maze, tower defense | `new <dir> --2d` | "Star Gather": move, pulse, gather 8 stars in 40 s | `src/main.js` (arena, orbs, pulse) |
| Side-view platformer (jump, dash, rooms, hazards) | `new <dir> --platformer` | "Clockwork Knight": 12 single-screen rooms, jump + air dash, saws/hands/spikes, crumble plates, lifts, shards, 4 ranks | `src/main.js` `CFG` + `ROOMS` |
| 3D flight, driving, collectathon | `new <dir> --3d` then `add three <dir>` | "Sun Skiff" glider | `src/main.js` |

**Starter strings to replace** (a shipped game must not keep demo text; `studio.mjs check` warns `STARTER_TEXT`): in the 2D starter grep for `Star Gather`, `AQ-3 starter`, `lantern`, `pulse`, `eight fallen stars`, `Waking the lantern` in `index.html`, `src/ui.js`, `src/main.js`, `styles.css`; in the platformer starter grep for the demo room names in `ROOMS`, `clock`, `knight`, `bell` and the manifest `prompt`/`notes`; in the 3D starter grep for `Sun Skiff`, `AQ-3 starter`, `skiff`. Replace the `<title>`, meta description, `aria-label`, boot text, title, tagline, how-to cards, credits line and `TASK_BOARD` copy — then re-run the grep until it is clean.

| File | Role | You normally… |
|---|---|---|
| `index.html` | `<canvas>`, `#ui` DOM overlay, module entry | add meta/title, nothing else |
| `src/main.js` | boot, asset load, scene machine, game rules wiring | add your rules and scenes |
| `src/engine.js` | fixed-step loop, camera, particles, screen shake, draw helpers | leave alone; add a helper only if two scenes need it |
| `src/input.js` | actions (`moveX/moveY`, `aimX/aimY`, `primary`, `secondary`, `dash`, `pause`, `confirm`, `back`) from keys, pointer, touch, gamepad | add action names to the map, never read raw keys in game code |
| `src/assets.js` | manifest loader, image/audio decode, failure list | add files to `assets/manifest.json` |
| `src/audio.js` | unlock on first gesture, buses, music loop, SFX pool | add cue names |
| `src/ui.js` | DOM screens: title, howto, pause, settings, results, credits | edit copy, add rows/cards |
| `assets/manifest.json` | every runtime file with `source` + `license` | register each asset |
| `studio/` | brief, design, art bible, technical plan, QA report, state, task board | fill before and during work |

Snippets below show the required behavior. If a name in your checkout differs slightly, adapt the name and keep the architecture.

## 1. Choose the canvas

| Look | Logical size | Backing store | Scaling | Pick when |
|---|---|---|---|---|
| Pixel art | 480×270 (16:9) or 320×180 | `canvas.width=480`, `canvas.height=270` | CSS integer scale where possible, else fit with `image-rendering: pixelated` | Sprites from Forge/pixelfx, retro action, anything where crisp pixels are the identity |
| HD illustrated | 1280×720 | `1280*dpr × 720*dpr`, `dpr = min(devicePixelRatio, 2)` | `ctx.setTransform(dpr,0,0,dpr,0,0)`, design everything in 1280×720 units | Painted plates, smooth vector art, HD-2D without visible pixels |

Rules for both:

- **Design in logical units only.** Gameplay, UI layout inside canvas and particle sizes use the logical size. Never read `canvas.width` for game math.
- Letterbox with CSS: `canvas { aspect-ratio: 16/9; max-width: 100vw; max-height: 100vh; width: auto; height: auto; display: block; }` in a centered flex stage; fill the leftover with `#0b0c14` (or your palette's darkest color).
- Pixel art: `ctx.imageSmoothingEnabled = false` after every resize/context reset; `image-rendering: pixelated` on the canvas and on `<img>` sprites in DOM.
- Never use fractional camera positions when drawing pixel art: `Math.round(cam.x - w/2)`. Sub-pixel motion shows shimmer.
- Test at 1440×900 and 500×693. The game must stay playable at both.

## 2. The loop

One `requestAnimationFrame` loop. Simulation runs at a fixed 60 Hz step; rendering runs once per frame. Physics never sees raw frame time.

```js
const STEP = 1 / 60;
let acc = 0, last = performance.now();

function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - last) / 1000;
  last = now;
  if (dt > 0.1) dt = 0.1;            // tab was hidden or the frame hitched: never simulate 3 seconds at once
  if (game.state === 'play' && !game.paused) {
    acc += dt;
    let steps = 0;
    while (acc >= STEP && steps < 5) { fixedUpdate(STEP); acc -= STEP; steps++; }
    if (steps === 5) acc = 0;        // spiral-of-death guard
  }
  render(dt);                         // camera, shake, particles that only need visuals may use dt
}
requestAnimationFrame(frame);
```

- `fixedUpdate(STEP)` owns movement, collisions, timers, spawns, wave logic, cooldowns. Deterministic = testable.
- `render(dt)` owns interpolation-free drawing, camera easing, screen shake decay, visual particles, DOM HUD sync (or update HUD at 10 Hz to avoid layout churn).
- Pause = stop calling `fixedUpdate`; the render loop keeps drawing the frozen scene plus a dim overlay. `dt` clamp still applies when resuming.
- In tests, advance with real time (`page.waitForTimeout(600)`), never by calling internal `fixedUpdate` directly.

## 3. Scenes and flow

Scenes live in `main.js` as a small machine (or the starter's scene table). DOM screens overlay the canvas; only one DOM screen is visible at a time. The canvas keeps rendering behind overlays.

```
boot → title → howto → play ⇄ (pause → settings | howto) → results(win|lose) → play | title
```

| Scene | Canvas draws | DOM overlay | Must work |
|---|---|---|---|
| `boot` | progress bar / logo pulse | none or loading text | asset load failure shows a readable message and a Retry button |
| `title` | animated backdrop, idling hero or fire | logo, tagline, **Play**, How to play, Settings, best score | Enter/Space/click/tap starts; music + first UI tick unlock audio |
| `howto` | dimmed title art | 3 short cards: goal, controls, one tip | Back returns to title; never a wall of text |
| `play` | world, entities, FX, HUD | HUD only (score, health/warmth, ability meters, wave) | pause key, pointer, touch controls |
| `pause` | frozen game dimmed | Resume, Restart, How to play, Settings, Quit to title | opens in < 1 frame, Esc resumes, focus moves to Resume |
| `settings` | unchanged | Master / Music / SFX sliders, Screen shake, Reduced motion, High contrast (if built), Back | changes apply live, persist to localStorage |
| `results` | frozen or slow-mo scene | outcome title, stats, best, **Play again**, Title | restart is one input away; best score saved |

Transition rule: a scene change clears transient input state, cancels pending timers, and plays one transition — a 250–400 ms wipe for Title → Play → Results (about 170 ms on Retry; 120 ms fade under reduced motion), 180–220 ms fade + 8 px rise for overlays. No scene may be entered twice in the same frame. Details: aaa-craft.md A4.

## 4. Assets

`assets/manifest.json` is the single source of truth (see the skill's `templates/` and `studio.mjs check`):

```json
{ "assets": [
  { "id": "hero", "path": "assets/sprites/keeper.png", "type": "sprite", "source": "generated image (host tool), keyed + palette-locked", "license": "project original" },
  { "id": "music_title", "path": "assets/audio/emberwake.mp3", "type": "music", "source": "generated music tool", "license": "project original" }
] }
```

Loader behavior (in `assets.js`):

1. `fetch('assets/manifest.json')` → for each entry, `Image` for sprites/plates (`img.decode()`) or `fetch → arrayBuffer → audioCtx.decodeAudioData` for audio.
2. Resolve all with `Promise.allSettled`. Missing sprite → draw nothing and log one warning; missing audio cue → silent no-op (game never crashes because a sound failed).
3. `boot` screen shows `loaded / total`; on any rejection show the failing path in plain words.
4. Cache sprites by `id`; expose `sprite('hero')`, `sfx('hit')`. Never construct asset URLs in game code.

Never reference a file that is not in the manifest, and never hotlink an external URL. `studio.mjs check` fails on both.

## 5. Rendering cookbook

**Draw order** (back to front): plate/parallax → ground decals → shadows → entities sorted by `y` → projectiles → FX → lighting overlay → particles → vignette → in-canvas HUD (prefer DOM HUD).

**Sprites and anchors.** Store a feet anchor per sprite (`anchor = {x: 0.5, y: 0.92}`) so characters stand on the ground:

```js
function drawSprite(ctx, img, x, y, anchor, flip, scale = 1) {
  const w = img.width * scale, h = img.height * scale;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(img, -w * anchor.x, -h * anchor.y, w, h);
  ctx.restore();
}
```

**Hit flash / tint without per-frame canvases.** Draw the sprite normally, then draw it again with `globalCompositeOperation = 'lighter'` at `globalAlpha = flash` (white flash), or pre-render one white silhouette per sprite at load (`source-in` fill) and draw that. Flash for 60–90 ms, not longer.

**Camera.**

```js
// camera follows the player with a dead zone, look-ahead and clamped world bounds
const lookX = clamp(player.vx * 0.18, -28, 28);
cam.x += (player.x + lookX - cam.x) * (1 - Math.exp(-6 * dt));
cam.y += (player.y - cam.y) * (1 - Math.exp(-8 * dt));
cam.x = clamp(cam.x, viewW / 2, worldW - viewW / 2);
// shake: trauma decays, offset scales with trauma^2, disabled under reduced motion
const hashNoise = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }; // 0..1, no Math.random
shake.t = Math.max(0, shake.t - dt * 1.8);
const amp = reducedMotion ? 0 : shake.trauma * shake.trauma * 9;
const sx = (hashNoise(tick, 1) * 2 - 1) * amp, sy = (hashNoise(tick, 2) * 2 - 1) * amp;
```

Use seeded/hash noise, not `Math.random()`, for shake offsets; it reads as smooth and is testable. Snap the final draw offset to whole pixels for pixel art.

**Parallax.** Two or three layers (far sky/mountains at 0.15×, mid trees at 0.45×, plate at 1×). Vertical parallax minimal. Loop wide layers by drawing twice at `x % layerWidth`.

**Light overlay at logical resolution (HD-2D trick).** Draw a dark tinted plate over the scene, then "cut out" light with additive/screen blends:

```js
ctx.save();
ctx.globalCompositeOperation = 'multiply';       // night tint
ctx.fillStyle = '#1a2350'; ctx.fillRect(viewX, viewY, viewW, viewH);
ctx.restore();
// warm firelight pool (pre-rendered radial gradient sprite, additive)
ctx.save();
ctx.globalCompositeOperation = 'lighter';
ctx.globalAlpha = 0.55 + Math.sin(time * 9) * 0.04; // subtle flicker
ctx.drawImage(lightPool, ember.x - 190, ember.y - 190, 380, 380);
ctx.restore();
```

Keep tint multiplication mild (≈ 0.75–0.9 brightness retained) so gameplay reads. With `reducedMotion`, drop flicker and shake, never lighting.

**Particles.** One pooled array (fixed capacity, e.g. 400) with `{x, y, vx, vy, life, maxLife, size, color, kind, additive}`. Spawn helpers: `burst(x, y, n, opts)`, `embers(x, y)`, `snow()`. Update in `fixedUpdate`; skip allocation in `render`. No `Math.random()` in `fixedUpdate` — use the engine's seeded PRNG so replays/tests stay stable.

**Cheap FX.** Arcs/slashes: rotated additive sprite or `ctx.arc` with tapering `globalAlpha`. Rings: stroked circle expanding with decaying alpha. Trails: keep the last 6 positions and draw additive circles with fading size. Floating numbers: small array, rise 18 px over 0.6 s, fade.

## 6. Simulation and collisions

- **Entities**: plain objects in arrays (`enemies`, `projectiles`, `pickups`, `hazards`), each with `id`, `x, y, r` (hit circle), `vx, vy`, `hp`, `iframes`, `dead`. Remove with swap-pop in one place at the end of the step.
- **Spatial hash** only when counts exceed ~60 active entities; grid cell = 64 logical px; rebuild each step. Below that, pair checks are fine.
- **Collision**: circles for actors/projectiles (`dx*dx + dy*dy < (r1+r2)**2`); AABB for walls/rooms; resolve movement per axis for tile walls (move X, resolve, move Y, resolve) to avoid corner sticking.
- **I-frames**: after damage, `iframes = 0.7` s; skip damage while `> 0`; blink alpha `Math.floor(t*20)%2`. Dash: 0.18 s at 3.2× speed, i-frames during it, 0.8 s cooldown.
- **Fairness**: telegraph every enemy attack (wind-up flash, sound, ground marker) for at least 0.35 s; projectiles move slower than the player's dash; spawn enemies outside the camera but inside the arena with a visible spawn puff.
- **Waves/director**: budget by points per wave; spawn at least 0.5 s apart; last 0.6 s of a wave are quiet; a big wave always follows a quiet beat. Store `wave`, `waveTimer`, `spawnQueue` in game state so tests can read them.

## 7. Input

Game code reads **actions**, not keys. `input.js` produces, each step: `moveX/moveY` (-1..1), `aimX/aimY` (unit vector), `down.primary/secondary/dash/pause/confirm/back`, and edge flags `pressed.*`.

| Source | Mapping (default) | Notes |
|---|---|---|
| Keyboard | WASD + arrows move; Space/J primary; Shift/K dash; E/Q secondary; Esc/P pause; Enter confirm | Use `event.code` (layout independent). `preventDefault()` on Space/arrows so the page never scrolls |
| Mouse | cursor = aim; left button primary; right button secondary | `pointermove` on window; ignore when pointer is over DOM UI |
| Touch | left 45% of screen = virtual stick (appears at touch point, 48 px radius, 12 px dead zone); right side = 2 buttons (primary ≥ 72 px, dash ≥ 56 px) | Track by `pointerId`; `setPointerCapture`; `touch-action: none` on canvas and controls; buttons use `pointerdown`, show pressed state |
| Gamepad | left stick move, right stick aim, A/RB primary, X/LB dash, Y secondary, Start pause | Poll in `fixedUpdate` from `navigator.getGamepads()[0]`; dead zone 0.22 |

- **Buffer inputs**: if primary is pressed while on cooldown and cooldown ≤ 0.12 s, queue it and fire when ready. Never swallow a press that happened during hit-stop.
- Show control hints on the play screen until the player has used each verb once (or for 6 s).
- When a DOM dialog is open, do not let Space/Enter leak to the game.

## 8. Audio

`audio.js` follows [audio-direction.md](audio-direction.md). Call shapes your rules use:

```js
audio.unlock();                  // call on first pointerdown/keydown (browsers require a gesture)
audio.playMusic('music_game');   // looped, crossfades from the previous track
audio.stopMusic(0.4);
audio.sfx('hit');                // one-shot from the pool (plays even while music is off)
audio.sfx('pickup', { pitch: 1 + combo * 0.03 }); // light per-instance variation
```

Cue wiring is part of every verb: attack → `slash`, hit → `hit`, kill → `death`, pickup → `pickup`, damage → `hurt`, wave start → `night`, win → `dawn`, lose → `lose`, every button → `click`. A silent button is a G5 failure.

## 9. Persistence

- Keys: `aq3.<slug>.save.v1` (JSON `{ best, wins, plays, lastResult }`) and `aq3.<slug>.settings.v1` (`{ master, music, sfx, shake, reducedMotion, highContrast }`).
- Wrap `localStorage` in try/catch (private mode throws). On parse error, fall back to defaults and keep going.
- Version the shape (`v1`); when changing it, migrate or ignore old data — never crash on old saves.
- Save best score at `results` entry, not every frame.

## 10. Test hook and scripted playtest

The starter sets `window.__aq3`. Keep it accurate; QA scripts drive the real game through it.

```js
window.__aq3 = {
  ready: true,                       // set after assets + first frame
  get state() { return game.state; },// 'title' | 'howto' | 'play' | 'pause' | 'results'
  get paused() { return game.paused; },
  get snapshot() {                   // plain data for assertions
    return { state: game.state, wave: game.wave, score: game.score, warmth: game.warmth,
             enemies: enemies.length, playerX: Math.round(player.x), playerY: Math.round(player.y) };
  },
  start() { startRun(); },           // same path as clicking Play
  press(action, down = true) { input.setVirtual(action, down); },
};
```

Playwright sketch (desktop 1440×900 then 500×693; save screenshots to `qa/`):

```js
const errors = [];
page.on('console', m => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', e => errors.push(String(e)));
await page.goto(url); await page.waitForFunction(() => window.__aq3?.ready);
await page.screenshot({ path: 'qa/title.png' });
await page.keyboard.press('Enter');                 // real input path
await page.waitForFunction(() => window.__aq3.state === 'play');
await page.keyboard.down('KeyD'); await page.waitForTimeout(500); await page.keyboard.up('KeyD');
await page.mouse.click(900, 450);                   // primary action via real pointer
await page.waitForTimeout(1500);
await page.screenshot({ path: 'qa/play.png' });
await page.keyboard.press('Escape');                // pause overlay
await page.keyboard.press('Escape');
```

Assert: state moves through the expected scenes, `snapshot.playerX` changed, enemies spawned, `errors.length === 0`.

## 11. Performance and leak check

Budgets at 1440×900 on the QA machine: steady 60 fps (≥ 55 fps average, no frame > 50 ms in normal play), < 200 active entities, < 400 particles, DOM HUD updates ≤ 15/s, memory stable over 60 s.

- Keep the number of canvas state changes low: batch same-style fills, avoid `filter`, avoid creating gradients or `Image` objects per frame, draw text rarely.
- **No `backdrop-filter: blur()` on HUD clusters or modal panels, and no giant `box-shadow` on the stage.** In software-rendered and low-end browsers this alone cost 20+ fps in a real test (32–56 → 54–60 fps after removal). Use a more opaque `rgba()` background and a 1 px border instead; measure the frame rate after adding any CSS effect.
- Full-screen grain or vignette is one static pre-rendered pattern; never a per-frame canvas blur filter.
- A 60 s leak test: start a run, hold movement + fire for 60 s via the hook, read `performance.memory.usedJSHeapSize` at 10 s and 60 s (Chromium); growth > 15 MB or entity/particle counts climbing without bound = fail. Also check `enemies.length` returns to 0 between waves.
- If the game has a soft body or particle sim, cap it; never let a wave leave orphaned objects on the field.

## 12. Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| Game runs double-speed on a 120 Hz screen | physics uses raw `dt` per frame | fixed 60 Hz accumulator as in §2 |
| Player teleports through walls after a hitch | single collision step with a big dt | clamp dt, per-axis resolution, keep max speed × STEP < wall thickness |
| Pixel art looks blurry | smoothing left on, or canvas scaled to a non-integer size by CSS without `pixelated` | `imageSmoothingEnabled=false`, `image-rendering: pixelated`, integer-friendly fit |
| Pixel art shimmers while walking | camera drawn at fractional coordinates | round camera and sprite positions |
| Touch buttons stick "on" | button only listens to `pointerup` on itself | capture pointer, clear on `pointerup`/`pointercancel`/blur |
| Page scrolls when pressing Space or arrows | no `preventDefault()` | prevent on game keys when no text input is focused |
| Music starts silent or late | `AudioContext` created before a gesture | create/resume in `audio.unlock()` on first input |
| Restart shows stale enemies or music doubled | scene change does not reset pools/timers | one `resetRun()` that clears arrays, timers, queues, stops one-shot loops |
| Buttons in overlays need two clicks | pointerdown on canvas also fired under the overlay | hide/disable the play input layer while an overlay is open |
| Works on desktop, unplayable on phone | no touch layer or tiny targets | virtual stick + two ≥ 56 px buttons, test at 500×693 |
| Frame drops in late waves | per-frame allocations, unbounded particles | pools, swap-pop arrays, particle cap |
| Score best lost after refresh | saved only on `beforeunload`, which mobile never fires | save on results entry |

## Done when

- [ ] It runs from `node <skill-dir>/scripts/studio.mjs serve . --port 3000` with zero console errors at 1440×900 and 500×693.
- [ ] Scenes title → howto → play → pause → settings → results → play again all work from real input (keyboard, pointer, touch, gamepad if claimed).
- [ ] Fixed-step loop, dt clamp, seeded randomness, no per-frame allocations in hot paths.
- [ ] Every sprite/audio file is in `assets/manifest.json` with source and license; no external URLs.
- [ ] Audio unlocks on the first gesture; music and every cue in the design fire; sliders mute/mix live.
- [ ] Settings and best score persist across reload; corrupt storage does not crash the boot.
- [ ] `window.__aq3` reflects real state and the Playwright script passes (movement, action, pause, restart, zero errors).
- [ ] 60 s leak check shows bounded entities/particles and stable memory.
- [ ] `node <skill-dir>/scripts/studio.mjs check .` passes (use `--wip` while gates are still open).
