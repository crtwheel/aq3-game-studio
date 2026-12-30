# Technical Plan — Clockwork Knight

## Stack

- Engine: AQ-3 2D starter, adapted from top-down arena to side-view platformer (boot, loop, input, assets, audio, UI plumbing and test hook kept; gameplay rewritten)
- Logical resolution / camera: 480×270 canvas, single-screen rooms, no scrolling camera (3 px look-ahead isn't needed; screens are fixed)
- Rendering: Canvas 2D, `imageSmoothingEnabled = false`, nearest-neighbour, DPR 1 backing store scaled by CSS
- Build: none (static folder served over HTTP). Run: `node <skill-dir>/scripts/studio.mjs serve <game-dir> --port 3000`
- Runtime dependencies: none

## Files and ownership

| File | Owns | Changes planned |
| --- | --- | --- |
| `src/main.js` | state machine, rules, wiring | platformer physics, 12-room data, hazards, movers, crumble, shards, exits, timer, ranks, title art, drawing |
| `src/engine.js` | loop, rendering helpers | unchanged |
| `src/input.js` | actions from keys, pointer, touch, gamepad | W/↑ jump action, touch button copy Jump |
| `src/audio.js` | buses, music, SFX | extra synth fallbacks (jump, land, crumble, ring, bell) |
| `src/ui.js` | DOM screens and HUD | new copy, floor/time/shards HUD, credits screen, rank results, reset-best |
| `src/assets.js` | manifest loader | unchanged |
| `index.html`, `styles.css` | entry and styles | title/meta/aria copy, gear favicon, small HUD additions |
| `assets/manifest.json` | asset registry | 5 images + 12 audio cues |

## Input map

| Action | Keyboard | Pointer | Touch | Gamepad |
| --- | --- | --- | --- | --- |
| Move | A/D or ←/→ | — | left stick / pad | left stick |
| Jump | Space, W, ↑, K | left click | JUMP button | A / RB |
| Dash | Shift, K | right click | DASH button | X / LB |
| Pause | Esc or P | pause button | pause button | Start |

## Data and persistence

- Settings key: `aq3.clockwork-knight.settings.v1` → `{ master, music, sfx, shake, reducedMotion }`
- Save key: `aq3.clockwork-knight.save.v1` → `{ bestTime, bestShards, wins, runs }` (bestTime = lowest seconds, 0 = none)
- World constants: screen 480×270; floors/rooms 1–12 in `ROOMS` data in `src/main.js`; player hitbox 10×14; run limit 240 s

## Test hook

`window.__aq3`: `ready`, `state`, `paused`, `snapshot`, `start()`, `press(action, down)`, `warp(floor, shard?)`, `win()`, `lose()`, `fps`
- Snapshot fields: `state, floor, floorName, room, shards, time, timeLeft, best, bestShards, rank, x, y, vx, vy, onGround, airDash, dashLeft, dead, deaths, paused, fps`

## Quality tiers / performance budget

- Target: 60 fps at 1080p; 55 fps floor on the QA machine.
- Budget: < 120 active particles, < 12 hazard/mover objects per room, 1 plate draw + ≤ 30 sprite draws per frame.

## Risks and fallbacks

| Risk | Fallback |
| --- | --- |
| Starter is a top-down arena, not a platformer | Keep boot/loop/input/assets/audio/UI plumbing/test hook; rewrite gameplay and drawing in main.js |
| Image generation limit reached for a shard sprite | Code-drawn cyan crystal shard, disclosed in CREDITS and manifest |
| No local browser tool from the agent policy | Run QA with a locally installed headless Chromium (Playwright) served on 127.0.0.1 |
| Crumble/hand rooms too hard to clear | Generous timings (0.55 s crumble, ≥ 1.0 rad/s hands), 4:00 limit, test each floor with the test hook |
