# Technical Plan — Emberwake

## Stack

- Engine: AQ-3 2D starter (Canvas 2D, ES modules, no bundler, no runtime dependencies)
- Logical resolution / camera: 480×270 backing store, integer upscale where it fits, `image-rendering: pixelated`; no camera scroll (single arena)
- Rendering: one `requestAnimationFrame` loop from `engine.js` — fixed 60 Hz simulation, one render per frame, dt clamp 0.1 s, max 5 steps
- Build: none (static folder served over HTTP). Run: `node scripts/studio.mjs serve . --port 3000`
- Runtime dependencies: none

## Files and ownership

| File | Owns | Changes planned |
| --- | --- | --- |
| `src/main.js` | state machine, rules, waves, rendering, test hook | rewritten for Emberwake (CFG block, waves, enemies, flare/dash, cinders, rendering, `__aq3`) |
| `src/engine.js` | fixed-step loop, math, seeded PRNG, particle pool, trauma shake, canvas fit | unchanged from starter |
| `src/input.js` | actions from keyboard, pointer, touch stick + buttons, gamepad | touch Flare label, KeyL as extra dash binding |
| `src/audio.js` | buses, music loop, SFX pool, synth fallback | added a second loop channel (`playAmbience`) for fire ambience and renamed synth cue keys |
| `src/ui.js` | DOM screens, HUD, focus, live region, boot overlay | Emberwake template: warmth bar, night pips, combo pill, 4-stat results, new copy |
| `src/assets.js` | manifest loader tolerant of missing or empty entries | unchanged from starter |
| `styles.css` | all DOM styling and responsive rules | warmth bar, combo pill, 4-column stats, narrower HUD pieces, title gradient |

## Input map

| Action | Keyboard | Pointer | Touch | Gamepad |
| --- | --- | --- | --- | --- |
| Move | WASD / arrow keys | — | left stick zone | left stick, d-pad |
| Flare | Space or J | left click (aims at cursor) | FLARE button | A / RB |
| Dash | Shift, K or L | right click | DASH button | X / LB |
| Pause / back | Esc or P; Backspace backs out | HUD pause button | HUD pause button | Start |
| Confirm | Enter / Space | button click | tap | A |

## Data and persistence

- Settings key: `aq3.emberwake.settings.v1` → `{ master, music, sfx, shake, reducedMotion }`
- Save key: `aq3.emberwake.save.v1` → `{ best, wins, plays }`
- World constants: arena ellipse centre (241, 205), rx 176, ry 44, player margin 8 / 5; ember at (241, 199); player start (241, 219)
- Enemy roster: Gloomling 2 HP, 10 contact damage; Wisp 1 HP, no contact damage, fires 6-damage bolts; Brute 14 HP, 22 damage on contact or charge. All numbers live in `CFG` at the top of `src/main.js`.

## Test hook

`window.__aq3`: `ready`, `state`, `paused`, `snapshot`, `start()`, `press(action, down)`, `setVirtual(action, down)`, `win()`, `lose()`.
- Snapshot fields: `{ state, wave, nights, phase, score, warmth, enemies, cinders, combo, playerX, playerY, best }` where `wave` is the current night number (1–6).
- `win()` / `lose()` only act during play and route through the same `beginFinish()` path as real wins and losses.

## Quality tiers / performance budget

- Target: 60 fps at 1080p; 55 fps floor on the QA machine.
- Budget: 60 Hz fixed simulation, ≤ 14 live enemies, ≤ 22 cinders, ≤ 400 pooled particles, no per-frame closures in the hot path; canvas draws only sprites, additive glow images, arcs and a few text floaters.
- Reduced motion: no shake, no flicker (ember, eyes, title embers steady), smaller particle counts, banner rise removed.

## Risks and fallbacks

| Risk | Fallback |
| --- | --- |
| Generated image asset missing or fails to decode | `assets.js` logs one warning and continues; `main.js` draws code-drawn fallback shapes for every sprite and a gradient backdrop |
| Audio cue missing or AudioContext unavailable | `audio.sfx()` returns false and `audio.synth()` plays a small WebAudio blip; loops are silent |
| Brute charges off the arena rim | wall contact ends the charge into recovery with dust and a small shake |
| Tab hidden mid-run | visibilitychange pauses the run and suspends audio; returning keeps the pause screen |
