# QA Report — Emberwake

- Version: 0.1.0 · Date: 2026-12-29 · Stack: Canvas 2D (480×270 pixel art)
- Validator: `node skills/aq3-game-studio/scripts/studio.mjs check examples/with-aq3/emberwake` → **PASS — 0 failures, 21 warnings** (warnings: audio is loaded by asset id, so it is not referenced by path in code).

## Gate results

| Gate | Status | Evidence |
| --- | --- | --- |
| G0 Completeness | PASS | Boot, title, how-to, play, pause, settings, results screens plus credits line all reached; 3 enemy types (Gloomling, Wisp, Brute), cinders, 6-night table and every verb in GAME_DESIGN exist in `src/main.js` and were seen in browser runs |
| G1 Build and boot | PASS | 0 console or page errors across 6 cloud-browser Playwright runs; straight boot from HTTP; title renders key art at 1440×900 (`docs/shot-title.webp`) and 500×693 (`docs/shot-narrow.webp`) |
| G2 Core loop | PASS | Real keyboard and clicks: Enter/Play → play, x 241→279 and y 219→178 while moving, flare kill (score 10), cinder pickup, Escape pause and resume, `lose()` → results with best 10, Play again click resets to warmth 100, `win()` → "Dawn breaks!" best 300; scripted 68 s bot run cleared Night 1 in 10 s and reached Night 2 (score 440, 6 cinders) |
| G3 Art direction | PASS | Title, how-to, play, pause, settings, results, fail and win screens reviewed at 1440×900 and 500×693; keyed sprites (keeper 30×46, gloomling, wisp, brute, cinder) and 32-colour dithered backdrop prepared with `media_prep.py` and seen at game size; night palette matches ART_BIBLE |
| G4 Game feel | PASS | Flare arc, sparks, hit-stop, +10/+25/−10 floaters, dash afterimages, hit blink, knockback and wave banner visible in screenshots; dash/flare cooldown meters in HUD update; Screen shake and Reduced motion checkboxes toggle and persist in `aq3.emberwake.settings.v1` |
| G5 Audio | PASS | Instrumented run: 0 AudioContexts before a user gesture; after clicking Play 1 running context, 14/14 buffers decoded, 0 decode errors, 2 sources started (theme + fire ambience), 15 sources started after 3 flares + dash; sliders persist. Not heard by a human ear — see Unverified |
| G6 UI/UX and a11y | PASS | Real clicks: How to play → Back → title, Play → play, Pause → Settings → Back → pause; focus moves to the primary button of each overlay; 500×693 layout has no overflow (scrollWidth 500 = innerWidth 500) and touch controls show |
| G7 Performance | PASS | 60 fps measured over 2.5 s at 1440×900 (requestAnimationFrame count) in the cloud VM; zero console errors and no leaks observed over the 68 s bot run |
| G8 Release package | PASS | `studio.mjs check` PASS after the final edit (0 failures, 21 by-id warnings); 21 manifest assets with source + license; README, CREDITS, STORE_PAGE, ART_BIBLE and TECHNICAL_PLAN filled |

## Verified

- Static: `node --check` passes for all six modules; `studio.mjs check` has no TOKEN, DOCS, MANIFEST, UNREGISTERED, PLACEHOLDER or EXTERNAL_URL failure.
- Assets: 7 images built by `scripts/media_prep.py` (`key` for five sprites, `plate` for backdrop and key art); 14 audio files (theme 48.9 s loop, fire 7.4 s loop, 12 one-shots) built with ffmpeg loudnorm and a numpy equal-power crossfade, checked with ffprobe (no empty files).
- Browser (cloud Chromium, 1440×900 and 500×693): title → how-to → title, Play, movement, flare, dash, cinder pickup, damage, pause/resume, settings toggle persistence, lose and win results, restart, best score persistence (`aq3.emberwake.save.v1`), zero console/page errors.
- Audio path: context created only after a gesture; 14 buffers decoded without error; music, ambience, UI click, flare, dash sources started.
- Wave flow: Night 1 spawns, clears and advances to Night 2 with a horn and banner; a stationary player dies to enemies in 13 s (warmth 100→0 in 2 s samples), so the lose condition is real.
- Balance note: Night 1 is cleared in about 10 s by active play and the wave-2 Wisps kite away from a circling bot until chased; this matches the design (alive enemies must be defeated).

## Partial

- Nights 3–6 were never played to completion by a human or bot. Waves 4–6 (Brutes with 14 HP plus Wisp bolts) are tuned on paper; a full six-night run is the first thing to replay by hand.
- A scripted bot cleared Night 1 and reached Night 2 (68 s, warmth 54, 6 cinders, score 440) but could not target kiting Wisps; it does not prove a full-run win.

## Unverified

- Human playthrough of all six nights and of the real win path (the win screen was reached through `__aq3.win()`, which calls the same finish code as clearing Night 6).
- Audio by ear: loudness balance, loop seams and the silent-button audit were not listened to; only decode and source-start counts were measured.
- Touch input and gamepad input on real devices (buttons render and the stick zone exists at 500×693, but no touch events were sent).
- Firefox and Safari rendering and audio.

## Bugs

| ID | Severity (S1–S4) | What | Status |
| --- | --- | --- | --- |
| BUG-01 | S4 | Pointer aim stays active for a short window after mouse movement; a keyboard player who brushes the mouse can flare toward the cursor once | open (by design; not observed in keyboard runs) |
| BUG-02 | S4 | Results sub-line says "0 shadows fell" if the win is triggered without kills (hook path only) | open (cosmetic, hook-only path) |

## Test runs

| When | What ran | Result | Evidence file |
| --- | --- | --- | --- |
| 2026-12-29 | `node --check src/*.js` | pass (6 files) | terminal log |
| 2026-12-29 | `studio.mjs check examples/with-aq3/emberwake` | PASS — 0 failures, 21 warnings | terminal log |
| 2026-12-29 | Playwright desktop run (title → play → move → flare → pause → lose → restart → win) | pass, 0 console errors | `docs/shot-title.webp`, `shot-play.webp`, `shot-hero.webp`, `shot-results.webp` |
| 2026-12-29 | Playwright UI run (how-to, settings toggle, narrow 500×693) | pass, 0 console errors, no overflow | `docs/shot-narrow.webp` |
| 2026-12-29 | Audio probe (decode + source start counters) | 14 decoded, 0 errors, 15 sources started, 60 fps | terminal log |
| 2026-12-29 | Idle + bot runs (13 s death, 68 s bot) | idle dies in 13 s; bot clears Night 1, reaches Night 2 | terminal log |
