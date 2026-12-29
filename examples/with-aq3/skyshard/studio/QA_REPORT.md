# QA Report — Skyshard

- Version: 0.1.0 · Date: 2026-12-29 · Stack: Three.js 0.170 (WebGL2, vendored locally)
- Validator: `node skills/aq3-game-studio/scripts/studio.mjs check examples/with-aq3/skyshard` → **PASS — 0 failures, 11 warnings** (warnings: audio is loaded by asset id, so it is not referenced by path in code).

## Gate results

| Gate | Status | Evidence |
| --- | --- | --- |
| G0 Completeness | PASS | Boot, title, how-to, play, pause, settings, results, error fallback and credits reached or wired; 12 shards, 3 rings, fall + respawn, early-beacon hint, beacon goal, medals (55 s / 80 s), 3 quality tiers and adaptive resolution exist in `src/main.js` / `src/engine.js` |
| G1 Build and boot | PASS | 0 console or page errors across 6 cloud-browser Playwright runs (cache disabled); boots from static HTTP with vendored Three 0.170 and no network calls; title renders live world at 1440×900 (`docs/shot-title.webp`) and 500×693 (`docs/shot-narrow.webp`) |
| G2 Core loop | PASS | Real input: Enter and Play click → play; steer x 0→31.1→62.3, boost speed 16→21.7→16 u/s; real shard pickup 0→1; real ring pass 0→1 (toast "Sky ring 1 of 3. Boost refilled."); fall below y 2.5 → falling → respawn; early beacon toast "The beacon needs every shard: 2 / 12"; `win()` → results Gold 0:09.2, best saved; `lose()` → "Night fell" with 0:00.0; Play again click resets shards 0, time 149.1; `teleport(10,20,10)` works |
| G3 Art direction | PASS | Title, play (start view), play (ring view), pause, results (win, lose) and narrow screenshots reviewed against ART_BIBLE; golden-hour dome, faceted islands, lighthouse beams, rings, shards and skiff read clearly; DOM HUD is crisp at every render scale; no debug geometry or clipped UI |
| G4 Game feel | PASS | Banking roll, climb/dive pitch, boost speed and FOV change, pickup burst, ring flash and boost refill, fall tumble and respawn blink all observed live or in code; tuning lives in one CONFIG block and matches GAME_DESIGN |
| G5 Audio | PASS | Instrumented run: 0 AudioContexts before a gesture; after clicking Play 1 running context, 11/11 buffers decoded, 0 decode errors, 2 sources started (theme + wind), 5 sources started after shard, ring and boost; sliders persist. Not heard by a human ear — see Unverified |
| G6 UI/UX and a11y | PASS | Real click on Play (`data-aq3="start"`), Escape pause and resume, results Play again click; 500×693 layout has no overflow (scrollWidth 500 = innerWidth 500); touch buttons and steer pad present; reduced-motion and screen-shake settings wired |
| G7 Performance | PASS | 1440×900 in the cloud VM (virtual AMD GPU): 16 fps before adaptive resolution and 24 fps on the low tier; with `createAdaptiveScale` enabled 45 fps on the title orbit and 56 fps in play at scale 0.45 (648×405 buffer upscaled to 1440×900); 720×450 runs 59–60 fps at full scale; draw calls 13–66, triangles 7.5k–9.4k (budget < 120 / < 250k) |
| G8 Release package | PASS | `studio.mjs check` PASS after the final edit (0 failures, 11 by-id warnings); 11 manifest assets with source + license; Three.js 0.170 license in `vendor/`; README, CREDITS, STORE_PAGE, ART_BIBLE and TECHNICAL_PLAN filled |

## Verified

- Static: `node --check` passes for all six modules; `studio.mjs check` has no TOKEN, DOCS, MANIFEST, UNREGISTERED, PLACEHOLDER or EXTERNAL_URL failure; geometry notes (shard anchors 29.6–52.1 height, ring lines clear of island bodies, beacon core at (−2.0, 48.8, −86.2)) checked before browser QA.
- Browser (cloud Chromium, 1440×900 and 500×693, WebGL2): title, how-to, Play, steering, climb, boost, pause/resume, settings, results (win and lose), restart and persistence of `aq3.skyshard.save.v1`; zero console/page errors.
- Live rules: real shard collection by flying through it (0→1 and later 1→2), real ring pass with toast and boost refill (0→1), fall at y < 2.5 with tumble and respawn, early beacon visit refused with the "needs every shard" toast, `win()` through the beacon finish path with Gold medal and best time, `lose()` on timer zero.
- Audio path: context created only after a gesture; 11 buffers decoded without error; theme, wind, shard, ring, boost and UI sources started.
- Rendering cost at 1440×900: 13–66 draw calls, 7.5k–9.4k triangles, 1 texture atlas set; frame rate with adaptive scaling 45 fps (title) / 56 fps (play) on the VM's virtual GPU.

## Partial

- No human or bot completed a full 12-shard + beacon run with real input. Win was reached through `__aq3.win()` (grant all shards, then the normal beacon finish code) and lose through timer zero; the collection, ring and fall rules were each exercised individually with real flight.
- Medal thresholds (Gold ≤ 55 s, Silver ≤ 80 s, Bronze otherwise) are tuned on paper; a fast real run has not been timed.
- 60 s leak run was not repeated after the adaptive-resolution change; the earlier run showed stable geometry counts and draw calls.

## Unverified

- Audio by ear: loudness balance, loop seams and the silent-button audit; only decode and source-start counts were measured.
- Real GPU performance (physical hardware was not available; the VM uses a virtual AMD adapter): on a real GPU the adaptive scaler should stay at scale 1.0, but that was not observed here.
- Touch and gamepad input on real devices; only DOM presence was checked.
- Firefox and Safari (WebGL2 + import maps + ES modules).
- The WebGL2-unavailable fallback panel was not triggered in a browser.

## Bugs

| ID | Severity (S1–S4) | What | Status |
| --- | --- | --- | --- |
| BUG-01 | S4 | A sky-ray silhouette can fly very close to the camera during the results orbit and cross a screen corner (seen once at top-left of an early results screenshot) | open (cosmetic) |
| BUG-02 | S4 | Browser module cache can serve an old `src/engine.js` against a newer `src/main.js` after edits, which shows as a stuck "Warming the sky…" boot; a hard reload fixes it | open (dev-server caching only) |

## Test runs

| When | What ran | Result | Evidence file |
| --- | --- | --- | --- |
| 2026-12-29 | `node --check src/*.js` | pass (6 files) | terminal log |
| 2026-12-29 | `studio.mjs check examples/with-aq3/skyshard` | PASS — 0 failures, 11 warnings | terminal log |
| 2026-12-29 | Playwright run (title → play → steer/boost → pause → win → Play again → teleport → lose, narrow) | pass, 0 console errors | `docs/shot-title.webp`, `shot-play.webp`, `shot-hero.webp`, `shot-results.webp`, `shot-narrow.webp` |
| 2026-12-29 | Playwright rules run (shard pickup, ring pass, fall + respawn, early beacon toast) | pass: shards 1→2, rings 1, falling true → false, toast "needs every shard: 2 / 12" | terminal log |
| 2026-12-29 | Playwright audio probe | 11 decoded, 0 errors, 5 sources started | terminal log |
| 2026-12-29 | Frame-rate probe 1440×900 and 720×450, before/after adaptive resolution | 16 / 24 fps → 45 title / 56 play fps at scale 0.45; 59–60 fps at 720×450 | terminal log |
