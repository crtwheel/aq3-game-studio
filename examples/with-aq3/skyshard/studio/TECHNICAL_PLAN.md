# Technical Plan — Skyshard

## Stack

- Engine: AQ-3 3D starter (Three.js 0.170, pinned in `vendor/three.module.min.js` with its MIT license file)
- Logical resolution / camera: full-viewport WebGL canvas, CSS sized; perspective camera FOV 58 (66 while boosting, 55 on the title orbit), aspect from window; renderer DPR capped by quality tier (2 / 1.5 / 1.25)
- Rendering: ACES Filmic tone mapping, sRGB output; one merged vertex-colour world mesh, one unlit crystal/lantern mesh, additive glow sprites, 12 cloud sprites, sky dome shader, one InstancedMesh of 7 sky rays; no post-processing
- Build: none (static folder served over HTTP). Run: `node scripts/studio.mjs serve . --port 3000`
- Runtime dependencies: Three.js 0.170 only (local `vendor/`); zero npm packages, no CDN

## Files and ownership

| File | Owns | Changes planned |
| --- | --- | --- |
| `src/main.js` | CONFIG numbers, world layout, lighthouse, shards, rings, flight, fall/respawn, beacon finish, medals, save, camera, test hook | rewritten around the starter's architecture |
| `src/engine.js` | fixed 60 Hz loop, renderer + tiers, glow/cloud textures, geometry builder | unchanged from the starter |
| `src/input.js` | actions from keys, pointer drag, touch buttons, gamepad | unchanged from the starter |
| `src/audio.js` | buses, music loop, SFX pool, synthetic fallback blip | added a second loop channel (`playAmbience`, `stopAmbience`) on the music bus; fallback cue id renamed to `shard` |
| `src/ui.js` | DOM screens, HUD, toasts, flash, touch controls, focus, aria-live | added ring pips, objective hint, toast, flash, medal and rings results, back-button cue |
| `src/assets.js` | manifest loader, tolerant of missing files | unchanged from the starter |
| `index.html`, `styles.css` | screens, HUD markup, theme | Skyshard copy, HUD hint cluster, toast, flash, medal, results tile, narrow-screen rules |

## Input map

| Action | Keyboard | Pointer | Touch | Gamepad |
| --- | --- | --- | --- | --- |
| Steer (`steerX`) | A / D, ← / → | drag left / right half of canvas | pad left / right | left stick X (dead zone 0.22) |
| Climb / dive (`climb`) | W / S, ↑ / ↓ | — | pad up / down | left stick Y inverted |
| Boost (`boost`, `primary`) | Space, Shift | — | BOOST button | RT / RB / A |
| Pause (`pause`) | Esc, P | pause button | pause button | Start |
| Confirm (`confirm`) | Enter | buttons | buttons | — |
| Back (`back`) | Esc | Back / Quit / Title buttons | same | B |

## Data and persistence

- Settings key: `aq3.skyshard.settings.v1` → `{ master, music, sfx, quality, shake, reducedMotion }` (volumes 0–100 step 5; quality `high|balanced|low`)
- Save key: `aq3.skyshard.save.v1` → `{ bestTime, bestMedal, bestShards, bestRings, wins, plays }`
- World constants: soft bound radius 118, fall radius 136, fall height y < 2.5, ceiling y = 54; spawn (0, 30, 70) facing −Z; beacon core (−2.0, 48.8, −86.2), radius 4.6, height ±6.0. All numbers in `CONFIG` at the top of `src/main.js`.

### World layout

| Feature | Position | Notes |
| --- | --- | --- |
| Pinewatch | (−38, 24, 28) r 9.5 | pines, rocks, crystal shelf; 3 shards at (−38, 29.6, 33.5), (−45, 33.4, 26.0), (−33, 35.6, 21.0) |
| Archfall | (34, 31, 18) r 10 | ruined arch, crystal shelves; 3 shards at (34, 36.7, 23.5), (41, 39.9, 14.5), (27, 42.4, 21.0) |
| Mistcrown | (−22, 40, −34) r 10.5 | high island, crystal crown; 3 shards at (−22, 45.7, −28.0), (−30, 49.9, −37.0), (−14, 52.1, −39.0) |
| Sunward | (44, 27, −44) r 9.5 | pine stands, crystal shelf; 3 shards at (44, 32.6, −38.0), (37, 37.2, −48.0), (51, 33.9, −49.5) |
| Lighthouse island | (−2, 36, −84) r 8.5 | lighthouse base at (−2, 37.2, −86.2), lantern core y 48.8 |
| Decor islands | (64, 20, −10), (−64, 18, −8), (10, 49, −16), (−52, 22, −70) | rock + crystal + halo silhouettes |
| Ring 1 | (−17.1, 28.2, 51.1) | 45 % along spawn → Pinewatch |
| Ring 2 | (−30.8, 33.2, 0.1) | 45 % along Pinewatch → Mistcrown |
| Ring 3 | (17.8, 38.9, −27.9) | 45 % along Archfall → Lighthouse |
| Respawn anchors | spawn + south of each of the 5 islands | nearest anchor by horizontal distance; each faces −Z toward its island |

## Test hook

`window.__aq3`: `ready`, `state` (getter), `snapshot` (getter), `start()`, `press(action, down)`, `setVirtual(action, down)`, `teleport(x, y, z)`, `win()`, `lose()`.
- Snapshot fields: `state, shards, rings, time, x, y, z, speed, calls, tris, medal, falling, finishing`
- `win()` (play only) grants all 12 shards, then runs the real `startFinish()` path; `lose()` (play only) sets time to 0, so the next step runs the real time-up `endRun(false)` path. `start()` / `press()` drive the same code as the Play button and inputs.
- Start button selector: `[data-aq3="start"]`; screens: `[data-screen="boot|title|howto|pause|settings|results|credits|error"]`.

## Quality tiers / performance budget

- Target: 60 fps at 1080p; 50 fps floor on the QA machine (integrated GPU, high tier).
- Budget: steady-state draw calls ≤ 100 (hard limit 120), triangles < 60k, additive sprites alive < 150 (bursts capped at 32/24/16 by tier), zero textures loaded from disk (glow and cloud CanvasTextures only).
- 3D only: draw calls < 120, triangles < 100k, runtime textures ≤ 8 (CanvasTextures: 2 glow + 4 cloud variants, cached).
- Quality tiers (starter engine.js): high = DPR 2, 12 clouds, trails, 32 bursts; balanced = DPR 1.5, 9 clouds, trails, 24 bursts; low = DPR 1.25, 6 clouds, no trails, 16 bursts.
- Per-frame allocations: none in the loop (preallocated Vector3/Color/Object3D temporaries, fixed burst pool, fixed trail buffers).

## Risks and fallbacks

| Risk | Fallback |
| --- | --- |
| WebGL2 unavailable or context lost | full-screen fallback panel with Reload; boot error panel if the engine module fails to load |
| Audio decode/autoplay blocked before a gesture | all cues silent no-ops; context unlocked on first key or click; theme and ambience queued until then |
| Device cannot hold 60 fps at high tier | quality select in Settings (DPR, clouds, trails, burst count), auto-picked from `hardwareConcurrency` / `deviceMemory` |
| Reduced motion preference | camera shake off, boost FOV kick off, slower clouds / beams / title orbit, flash skipped, CSS animations disabled |
| Player misses the beacon or gets lost | HUD objective hint switches at 12 shards; early beacon visits show "needs every shard n / 12"; the beacon column is visible across the map |
