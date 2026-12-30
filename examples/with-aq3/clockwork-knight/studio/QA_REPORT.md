# QA Report — Clockwork Knight

Version: 1.1.0 · Date: 2026-12-30 · Engine: browser, Canvas 2D, 480×270 logical · Pass P round 2 (after the 1.0.0 build)
Published copy: this is the cold small-model test run published as `examples/with-aq3/clockwork-knight/`. It keeps the `qa/` scripts and the JSON/log evidence in `qa-out/`; the PNG proof frames (`qa-out/final/`, `before-round2/`, numbered shots — 23 MB) stayed in the run workspace. The polished screenshots are in `docs/screenshots/`. To re-run a script: `cd examples/with-aq3/clockwork-knight && npm i playwright && npx playwright install chromium && node qa/playtest.mjs` (or point the script's `.qa-tools` fallback at a local Playwright install).
Playtest: `node qa/playtest.mjs` (headless Chromium 131, Playwright 1.49.1, 1440×900 + 500×693 touch) — **35/35 checks, 0 console/page/request errors**
Floor proof: `node qa/floors.mjs` — **floors 5–12 cleared with real keyboard input, 1 attempt each, 0 errors** (`qa-out/floors.json`)
Capture: `node qa/capture.mjs` — 0 errors, ready in 180 ms, title frames differ over 1 s, reduced-motion glint `display: none` (`qa-out/capture.json`)
Soak: 60 s on floor 12 with continuous inputs — 60 fps at every sample, heap 4.3 → 3.2 MB, 7 deaths all respawned, 0 errors (`qa-out/soak.log`)
FPS: title 56, floor 1 58, floor 6 59, floor 9 60, floor 12 59, narrow 60 (`qa-out/fps.log`); probe title 55 / play 60
Audio probe: 0 AudioContexts before gesture → 1 running, 14/14 buffers decoded, 2 loops started, cues counted, 0 warnings (`qa-out/audio-probe.log`)
Validator: `node skills/aq3-game-studio/scripts/studio.mjs check runs/small-model-test/clockwork-knight` → **PASS — 0 failures, 0 warnings** (8 runtime files, 5388 code lines, 19 manifest assets, 968 KB)
Polish: `studio/POLISH_LOG.md` — 3 passes P1–P3, 47/60 ticked, 7 N/A, 6 open (MUST 37/38 applicable: P44 open)

## Gate results

| Gate | Status | Evidence |
| --- | --- | --- |
| G0 Completeness | PASS | All 12 rooms, 3 hazard types (gear saws, clock hands, gear spikes), 2 platform types (crumbling plates, moving gears/lifts), 12 shards, 12 exits, 7 screens + boot/error exist; every floor cleared with real keyboard input (1–4 in playtest, 5–12 in `qa-out/floors.json`); how-to, pause, settings, credits, results win/lose, reduced motion, touch all reachable (`checks.*` 35/35) |
| G1 Build and boot | PASS | 0 console/page/request errors at 1440×900 and 500×693 touch (`playtest.json errors: []`); ready in 180 ms (`capture.json readyPerfNowMs`); `qa-out/01-title.png`, `04-narrow.png`; 19 local assets, zero external requests |
| G2 Core loop | PASS | Real input: first-run How to play → Play (80 ms to control, `controlMs` 59 ms latest), floors 1–4 cleared in the playtest and 5–12 in `qa/floors.mjs` (floor 12 reaches the bell hatch by real input → win beat without `__aq3.win()`); playtest also exercises `__aq3.win()`/`lose()` → results; Play again (Enter) resets run (`playAgainResets`, `retryUnder1500`); reload keeps best 26.4 s / 4 shards and `seenHowto`; corrupt storage boots to title (`corruptStorageSurvives: true`) |
| G3 Art direction | PASS | One palette (#0d1626 / #16324a, brass #f2a541 / #ffd27a, danger #ff5d4d, cyan #8ff3ff) across plate, sprites, canvas FX and DOM UI; 5 generated images keyed/quantized with `media_prep.py`, shard/FX code-drawn and disclosed; hand hubs now mounted on rods/brackets; title art drift + glint; screenshots `docs/screenshots/01-title.webp`, `02-gameplay.webp`, `03-hero.webp`, `04-escapement.webp`, `08-bell.webp` reviewed at game size; polish checklist 47/60, MUST 37/38 (`POLISH_LOG.md`) |
| G4 Game feel | PASS | Jump buffer 0.12 s, coyote 0.10 s, variable cut −140, rise 950 / fall 1350, dash 320×0.16 s with 0.16 s i-frames + 0.06 grace, air dash refilled on land, respawn 0.4 s, i-frames 0.8 s; input answers on the next 16.7 ms step, 59 ms click→control; every verb has animation + FX + sound + shake/HUD feedback; results ritual 1.15 s (count-up 0.70 s, stamp 0.76 s) skippable after 0.3 s, retry to control 0.019 s; floor-clear signature moment (260 ms freeze + 1.03 zoom); numbers live in `CFG` (`src/main.js`) |
| G5 Audio | PASS | 14 files in manifest, probe decodes 14/14 and starts music + ambience + cues after the first gesture (`audio-probe.log`); `ui_click`/`ui_back`/pause/new-best chime now wired (`CUE_ALIAS`, `duckMusic`, pause cue); pitch variation ±3–7 %; dynamic low-pass 900 Hz → 20 kHz from floor 9 (`intensityByFloor` 0,0,0,1,1,1,1; cutoff 19618 Hz); peaks ≤ −1.5 dBFS; sliders/toggles persist; pause suspends after cue; source synthesised and disclosed; heard by ear: no (Unverified) |
| G6 UI/UX and a11y | PASS | Keyboard-only path: Enter starts, How to play auto once, Esc pause/resume, settings, restart via focused Play again (Enter); touch 500×693: Jump 82 px, Dash 62 px, pause 44 px, no overflow (`capture.narrow`, `checks.touch`); reduced-motion class verified (`reducedTitle.htmlClass: true`, glint none, reduced play reachable); focus moves to primary per screen, nothing focused during results count-up; contrast reviewed on screenshots; live region announces floor, shard and time warnings |
| G7 Performance | PASS | FPS 2.5 s samples at 1440×900: title 56, floors 58–60, narrow 60 (`fps.log`); 60 s soak: 60 fps at all samples, heap 4.3 → 3.2 MB, particles ≤ 22, 7 deaths respawned, 0 errors (`soak.log`); 60 s playtest sample 55; 19 assets = 968 KB; resize + reload tested (playtest); software-rendered cloud VM, no GPU |
| G8 Release package | PASS | `studio.mjs check` PASS — 0 failures; README v1.1.0 filled (no tokens), STORE_PAGE, CREDITS (root + studio, credits copy corrected to "synthesised"), LICENSE, CHANGELOG 1.1.0, capsule `docs/capsule.webp`, 9 WebP screenshots (`01`–`08`, `01b`), manifest 19 assets with source + license, QA + POLISH_LOG + evidence files current |

## Scorecard (AQ-3 rubric, honest)

| Criterion | Score | Evidence |
| --- | --- | --- |
| First impression | 5 | Title key art with live drift + 7 s glint, 7-word hook, single amber Play, best chip "Best 0:07.0 · 1/12 shards" (`01-title.webp`, `01b-title-best.webp`); two title frames 1 s apart differ |
| Art direction | 4 | One palette and light across plate, sprites, FX and DOM UI; hand hubs mounted; no placeholders; generated art is still simple in the background (no layered parallax) |
| Game feel | 4 | Buffer/coyote/variable jump, i-frame dash, 0.4 s respawn, dust/ghosts/rings/shake; verified jump/dash/respawn numbers in playtest; no combat verbs (hit-stop not applicable) |
| Audio | 3 | 14 cues decode and trigger, loops start, sliders persist, pitch varies, ducking + low-pass open verified; still a synthesised fallback set and nobody listened by ear |
| UI/UX | 5 | Auto first-run How to play (3 cards), one-line contextual hints, designed panels, results ritual with medal/NEW BEST/next-goal bar and Enter skip, 82 px touch controls, reduced-motion proof, 0 overflow |
| Content and pacing | 4 | 12 authored rooms (teach → twist → test), 3 hazards, crumbles, movers, 12 shards, 4 ranks, late-floor light + music lift; all 12 floors cleared by real input; levels are conventional and there are no daily/trials |
| Originality | 3 | Clock-tower precision platformer is a familiar shape; Mainspring Dash and the collapsing-tower framing carry it; no mechanical surprise |
| Accessibility | 4 | Keyboard, pointer, touch, gamepad mapping, reduced motion, screen-shake toggle, persisted settings, live region, aria labels; no remapping or difficulty assist |
| Technical | 4 | 35/35 playtest, 8/8 floors, 0 errors, 58–60 fps gameplay, 60 s soak 60 fps / heap 3.2 MB, corrupt storage safe, 180 ms boot; no hardware GPU, Firefox or Safari test |
| Polish and finish | 4 | Results ritual, wipes, first-run teaching, mounted hands, late floors 9–12 mood, reduced-motion proof, refreshed screenshots; open gaps: NEW BEST particles / mid-run notice (P44), no parallax/trials/daily |

**Average: 4.0 / 5** — lowest criteria: Audio 3, Originality 3. Meets the sign-off bar (average ≥ 4.0, no criterion below 3). Round 1 was 3.6/5; this pass fixed every item listed as S-13 in the small-model test.

## Verified

- `node qa/playtest.mjs` → 35/35 checks, 0 errors (`qa-out/playtest.json`, `playtest.log`): first-run howto, 59 ms to control, hint "Space — jump. Hold for height.", goal banner, floor 1–4 real-input clears, dash through saw, pause/resume, 500×693 touch (no overflow, Jump 82 px), music intensity 0 on floors 6–8 → 1 on floors 9–12, results count-up (0:23.5 → 0:26.4; NEW BEST hidden while counting, "Play again" not focused), stamp (New best shown, medal gold, "Next: every shard — 4 / 12", bar 33 %), settled state, Enter retry 19 ms and reset to floor 1; lose half-time beat → results "The tower fell" → Enter at ~0.37 s skips (state stays `results`, `resultsAnimating` false, focus "Play again") → Enter restarts; reload persistence; corrupt storage; settings persist; how-to/credits; 0 errors.
- `node qa/floors.mjs` → floors 5–12 each cleared on the first attempt with real D / Space / Shift input in 8.1, 6.5, 5.2, 5.3, 5.3, 3.9, 7.1 and 4.7 s (`qa-out/floors.json`, `floors.log`); floor 12 reached the bell hatch by real input and triggered the win beat without `__aq3.win()`.
- `node qa/capture.mjs` → 0 errors; ready 180 ms; title frames differ; hero dash at floor 2 (x 359, dashCd 0.03, not dead); floor 9 `musicCutoff` 19618; win results 0:07.0, Gold cog, next "Next: every shard — 1 / 12" (8 %), New best shown, focus "Play again"; lose results 0:00.4, "Tower fell", next "Next: reach the bell — floor 7 of 12", New best hidden; title chip "Best 0:07.0 · 1/12 shards"; narrow no overflow; reduced-motion title glint `display: none`, reduced play reachable.
- Audio probe: 0 contexts before gesture → 1 running, 14/14 decoded, 3 sources at start → 5 after cues, 0 warnings.
- FPS + soak: clean runs after all edits — title 56, floors 58–60, narrow 60; soak 60 fps at every sample, heap 4.3 → 3.2 MB, 0 errors.
- `studio.mjs check` PASS after the final edit.

## Partial

- Floor proof: floors 1–4 were cleared in one continuous real-input run (playtest); floors 5–12 were each cleared with real input from a fresh floor start (`__aq3.start()` + `__aq3.warp(n)` to reset the 4:00 clock per floor). No single uninterrupted 12-floor run in one sitting was recorded.
- Difficulty and pacing: ranks (Gold < 1:40) are still estimates; the scripted floor runs are fast (~4–8 s per floor) and no human timing distribution exists.
- New-best state was observed for a 0:07.0 and a 0:26.4 run (Gold cog); the non-best "Best: <time>" path was seen only as text updates (not with a slower second win).
- Audio: decoded, looping, mixed, cued, ducked and filtered in the probe; never listened to by ear.
- FPS on the cloud VM without GPU: title 56, gameplay 58–60; hardware GPU headroom unknown.

## Unverified

- Hardware GPU performance and 1080p/1440p frame rate.
- Firefox, Safari, iOS/Android physical devices, gamepads.
- A complete human playthrough of all 12 floors in one run and human judging of difficulty on floors 7–12.
- Screen reader output (markup, labels and live-region text inspected only).
- Contrast ratios were not measured with a calculator; palette pairs were reviewed in screenshots.
- Music loop length is 38.4 s (target in aaa-craft D55 is 40–60 s; noted as a known limit).

## Bugs

| ID | Severity (S1–S4) | What | Status |
| --- | --- | --- | --- |
| B-01 | S2 | Rising lift under the player ejected the hero sideways | fixed (round 1), re-verified: floors 5–12 cleared incl. floors 6 and 9 lifts |
| B-02 | S2 | Starter keys `aq3.starter2d.*` instead of `aq3.clockwork-knight.*` | fixed |
| B-03 | S3 | Floor 1/3 landing windows too tight; crumble widths too small | fixed (round 1); floor 10 chain cleared by real input (1 attempt) |
| B-04 | S3 | Clock-hand hubs floated in mid-air | fixed this pass: hanging rod + ceiling/platform bracket (`drawHand`); verified visually on floors 9, 11, 12 |
| B-05 | S3 | Floors 5–12 were not played | fixed this pass: `qa/floors.mjs` clears 5–12 with real input, 1 attempt each; continuous 12-floor run still unrecorded (Partial) |
| B-06 | S3 | Software-renderer fps 32–56 due to `backdrop-filter` blur | fixed (round 1); 58–60 fps gameplay after this pass's grain/zoom additions |
| B-07 | S4 | Validator emitted 19 UNUSED_ASSET warnings for id-loaded assets | fixed in the skill CLI (id-aware check); 0 such warnings now |
| B-08 | S4 | 38.4 s synthesised music may feel repetitive | open (known limit); low-pass opens on floors 9–12 |
| B-09 | S4 | NEW BEST stamp has ring pulse + chime + medal pop but no particle burst and no mid-run "new best" notice (P44 MUST gap); trials, daily seed, parallax not built | open (listed in README Known limits and `POLISH_LOG.md` Open gaps) |

## Pass P round 2 record (after the first all-pass and round 1)

- **P1 Readability:** title ghost button given a dark backing; floor-1 banner sub-line "Climb 12 floors · ring the bell"; HUD clusters stagger in 180 ms; hand hubs mounted with rods/brackets (closes B-04).
- **P2 Feedback:** results ritual (count-up 700 ms, NEW BEST stamp + ring + chime at 760 ms, medal pop, next-goal bar, skip at 0.3 s, Play again focused at 1.15 s); first-run How to play once + per-floor hints; win/lose banners, flash/red vignette, lose half-time beat, music duck; 280 ms / 170 ms ink wipes; overlay exit fades 140 ms; pause cue; music low-pass opens from floor 9.
- **P3 Character:** title drift + glint + primary pulse + best chip + version footer; ambient dust, idle breathing, shard fly-in, ±3–7 % pitch variation, grain 3.8 %, floor-clear zoom punch; warm light + brighter embers on floors 9–12; all 12 floors proven by real input.
- Full pass table, measurements and P01–P60 checklist: `studio/POLISH_LOG.md`. Checklist result: 47/60 ticked, 7 N/A, 6 open (MUST 37/38 applicable; P44 open) — **below the 52/60 threshold in `aaa-craft.md` §7.1**; gaps are listed under Known limits.

## Test runs

| When | What ran | Result | Evidence file |
| --- | --- | --- | --- |
| 2026-12-30 | `node qa/playtest.mjs` | 35/35 checks, 0 errors, 59 ms to control, 19 ms retry, 55 fps sample | `qa-out/playtest.json`, `qa-out/playtest.log` |
| 2026-12-30 | `node qa/floors.mjs` | floors 5–12 cleared, 1 attempt each, 0 errors | `qa-out/floors.json`, `qa-out/floors.log` |
| 2026-12-30 | `node qa/capture.mjs` | 0 errors, 9 final screenshots + proof frames | `qa-out/capture.json`, `qa-out/final/` |
| 2026-12-30 | Playwright `fps.mjs` | title 56, floor 1 58, floor 6 59, floor 9 60, floor 12 59, narrow 60 | `qa-out/fps.log` |
| 2026-12-30 | Playwright `soak.mjs` | 60 s: 60 fps every sample, heap 4.3→3.2 MB, 7 deaths respawned, 0 errors | `qa-out/soak.log` |
| 2026-12-30 | Playwright `audio_probe.mjs` | 0 ctx → 1 running, 14 decoded, cues started, 0 warnings | `qa-out/audio-probe.log` |
| 2026-12-30 | `studio.mjs check .` | PASS — 0 failures | `qa-out/check.log` |

## Validator output (after the final edit)

Output of `node skills/aq3-game-studio/scripts/studio.mjs check runs/small-model-test/clockwork-knight` after the final edit (also in `qa-out/check.log`):

```text
AQ-3 studio check — clockwork-knight
  8 runtime files, 5388 code lines, 19 manifest assets, 968 KB of assets
PASS — 0 failures, 0 warnings
```
