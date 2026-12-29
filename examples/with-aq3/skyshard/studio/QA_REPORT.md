# QA Report — Skyshard

- Version: 0.1.0 · Date: 2026-12-29 · Stack: Three.js 0.170 (WebGL2)
- Validator: run `node scripts/studio.mjs check .` and paste the summary line under G8.

> Contract: every gate row below begins with `| G0 ` … `| G8 ` and must read `PASS` with evidence of 8+ characters before release. While a gate is open, leave it `PENDING`; if it fails, write `FAIL` and describe the bug. `studio.mjs check` fails on missing rows, non-PASS statuses or short evidence. Never write PASS without evidence you actually collected.

## Gate results

| Gate | Status | Evidence |
| --- | --- | --- |
| G0 Completeness | PENDING | |
| G1 Build and boot | PENDING | |
| G2 Core loop | PENDING | |
| G3 Art direction | PENDING | |
| G4 Game feel | PENDING | |
| G5 Audio | PENDING | |
| G6 UI/UX and a11y | PENDING | |
| G7 Performance | PENDING | |
| G8 Release package | PENDING | |

### Gate notes (what evidence goes where)

- **G0 Completeness:** every screen, verb, pickup and state in GAME_DESIGN exists (title, howto, play, pause, settings, results, credits, error; steer, climb/dive, boost, pause; 12 shards, 3 rings, fall/respawn, beacon, medals).
- **G1 Build and boot:** zero console/page errors; title screenshot at 1440×900 and 500×693.
- **G2 Core loop:** scripted playtest output: start → steer → boost → shard → ring → fall/respawn → early beacon nudge → win → lose → restart → reload persistence.
- **G3 Art direction:** screenshots reviewed against ART_BIBLE at game size; no debug shapes, no clipped UI, lighthouse and beacon read clearly.
- **G4 Game feel:** feedback table for steer, climb/dive, boost, shard, ring, fall, respawn, finish; tuning values in CONFIG confirmed live.
- **G5 Audio:** all 11 cues loaded, no decode warnings, silent-button audit, sliders live-apply, pause ducking.
- **G6 UI/UX and a11y:** keyboard focus, touch targets, reduced motion, pause, restart, narrow 500×693 layout, focus rings.
- **G7 Performance:** measured fps over 5–10 s, draw calls and triangles via `__aq3.snapshot`, 60 s run stability (calls/geometries settle).
- **G8 Release package:** `studio.mjs check` PASS after the final edit; README, credits, licenses, manifest valid.

## Verified

- Static: all six JS files pass `node --check`; `assets/manifest.json` parses; 11 audio files exist with sizes 8 KB–755 KB.
- Static: geometry script confirmed 12 shard positions y 29.6–52.1 (ceiling 54), 5.5–9.4 units from their island centres, ring positions clear of island bodies, beacon core at (−2.0, 48.8, −86.2) with 5.2 units headroom to the ceiling.
- Static: `studio.mjs check` shows no PLACEHOLDER, EXTERNAL_URL, MANIFEST, UNREGISTERED or TOKEN failures (UNUSED_ASSET warnings are expected: audio is loaded by id).

## Partial

- Code review of state machine, ring plane-crossing test, beacon cylinder check, fall/respawn anchor selection, medal thresholds and save shape (not yet exercised in a browser).

## Unverified

- Real browser run: boot, rendering, console cleanliness, camera framing, lighthouse/beacon appearance, title orbit.
- Live input: steering, boost, fall/respawn, ring pass, shard pickup, early-beacon toast.
- Win via `win()` and lose via `lose()`, results copy, medal pill, best save, reload persistence, Reset best.
- Audio: unlock, decode of 11 cues, volume sliders, pause ducking.
- Performance numbers (fps, draw calls, triangles) and the 60 s stability run.
- Touch layout and gamepad input on real devices.

## Bugs

| ID | Severity (S1–S4) | What | Status |
| --- | --- | --- | --- |
| — | — | No bugs logged yet (browser QA pending) | — |

## Test runs

| When | What ran | Result | Evidence file |
| --- | --- | --- | --- |
| 2026-12-29 | `node --check src/*.js` (6 files) | PASS | terminal log |
| 2026-12-29 | `studio.mjs check examples/with-aq3/skyshard` | only QA_GATE rows pending at time of run | terminal log |
| 2026-12-29 | Geometry reachability script (Python) | PASS | terminal log |
| pending | Browser playtest (Playwright) | not run by this agent | qa/ (parent) |
