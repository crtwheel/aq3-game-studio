# Struggle Log — small-model test of AQ-3 Game Studio

Run: 2026-12-29. Request given to the builder (exactly one line):

> `AQ3 MAKE: a precision platformer about a tiny knight climbing a collapsing clock tower`

Test conditions: the builder read only `SKILL.md`, `weak-model-protocol.md`, `2d-web-playbook.md`, `qa-gates.md` and `playbooks.md` first (the compact load order), then read further references only when a milestone named them (`pipeline.md`, `department-map.md`, `game-feel.md`, `art-direction.md` for M1–M2; `ui-ux.md`, `audio-direction.md` for M4–M5; `store-and-release.md` for M7). It did not read `scripts/studio.mjs` source, the existing examples (`emberwake`, `skyshard`), the baselines, the hub or root docs. It ran `studio.mjs --help`, `doctor`, `new`, `check`.

Note: the builder is a subagent with a large context window constrained to the weak-model load path — not an actual DeepSeek/Haiku-class model. Entries describe where the skill left gaps or forced guessing; several would hurt a real small model more than this run.

**Final state of the run:** `runs/small-model-test/clockwork-knight/`. 12 rooms, 3 hazard types, crumble plates, movers, 12 shards, win/lose/ranks, 7 screens. 8 runtime files, 4,652 code lines, 19 manifest assets (5 generated images + 14 synthesized audio), 968 KB of assets. Playtest 23/23 checks, 0 console errors; floors 1–4 cleared by real input; floors 5–12 loaded via `__aq3.warp()`; win/lose via hooks. `studio.mjs check` PASS — 0 failures, 19 warnings. 60 fps gameplay, 54–57 fps title, 60 s soak stable. Own scorecard 3.6/5 — below the skill's 4.0 sign-off bar; left as a release candidate, not self-awarded.

---

## S-01 · M0 · Templates point at a `scripts/studio.mjs` that does not exist in the project

- **What happened:** After `studio.mjs new runs/small-model-test/clockwork-knight --2d --title "Clockwork Knight"`, the generated `README.md`, `studio/TECHNICAL_PLAN.md`, `studio/QA_REPORT.md`, `studio/STORE_PAGE.md` all say to run `node scripts/studio.mjs serve . --port 3000` and `node scripts/studio.mjs check .` "from the game folder". There is no `scripts/` folder in the project — `studio.mjs` lives in the skill (`skills/aq3-game-studio/scripts/studio.mjs`). `new` prints a relative path (`../../../skills/...`) that only works for this exact folder depth.
- **Impact:** Every run command in the project docs fails with `Cannot find module .../scripts/studio.mjs` until fixed.
- **Workaround:** Used `node ../../../skills/aq3-game-studio/scripts/studio.mjs check .` from the game folder.
- **Suggested fix:** Template text should use `node <skill-dir>/scripts/studio.mjs …`, or `new` should copy/write a tiny `scripts/studio.mjs` shim into the project. Make `new` print the command with an absolute path.

## S-02 · M0 · Starter code uses `aq3.starter2d.*` storage keys, but the docs say `aq3.<slug>.*`

- **What happened:** `src/main.js` has `SAVE_KEY = 'aq3.starter2d.save.v1'` and `SETTINGS_KEY = 'aq3.starter2d.settings.v1'`. `2d-web-playbook.md` §9 and the scaffolded `studio/STATE.md` / `TECHNICAL_PLAN.md` say keys are prefixed `aq3.<slug>.` (`aq3.clockwork-knight.*`). `studio.mjs new` writes the title and slug into the docs but does not rewrite the constants in `src/main.js`.
- **Impact:** Two games scaffolded from the starter share one save/settings key and break the documented contract. A weak model that trusts the docs will never notice.
- **Workaround:** Edited the two constants by hand.
- **Suggested fix:** `studio.mjs new` should replace the keys (and the `<title>` / meta description / boot text) with the new slug and title.

## S-03 · M1/M2 · Route words send "platformer" to a top-down arena starter, and the playbook says never rewrite it

- **What happened:** `playbooks.md` route words: "if the user says … 'platformer' … → 2D starter", and recipe 2 (Precision platformer) is a side-view single-screen room game with jump/dash/coyote. The 2D starter is "Star Gather": a top-down arena where you move in 2D and pulse-pull 8 stars in 40 s. It has no gravity, no jump input, no solid platforms, one arena, no rooms, no hazards. `2d-web-playbook.md` §0 says **"Extend it. Do not rewrite it."**
- **Impact:** To make a platformer, roughly 60% of `src/main.js` (player physics, pulse, orbs, arena bounds, win/lose rules, HUD semantics) had to be replaced, the input map needed a jump action (`W`/`↑`) and the touch button relabeled Jump, and `src/ui.js` + `index.html` + `styles.css` needed their whole demo copy and HUD structure rewritten. This contradicts the "extend, do not rewrite" rule and is the largest source of risk in the run. There is no porting guide for "starter is the wrong camera/genre".
- **Workaround:** Kept the starter's boot, settings/save pattern, scene machine shape, input/audio/assets modules, engine helpers and `window.__aq3` hook. Rewrote the gameplay half of `main.js` (physics, rooms, hazards, drawing) and adapted `ui.js` / `input.js` / `index.html` / `styles.css`.
- **Suggested fix:** Either add a second 2D starter (side-view platformer) and route "platformer / side view / jump" to it, or add a section "Adapting the starter to another view" with explicit keep/swap lists. At minimum, soften the "do not rewrite" rule to "keep the architecture: loop, input actions, assets loader, audio buses, UI plumbing, test hook".

## S-04 · M1 · Design and UI templates hard-code the arena verb set

- **What happened:** `studio/GAME_DESIGN.md` verbs table is fixed to `Move / Primary / Dash / Special` and adds "Use the defaults in game-feel.md (buffer 120 ms, coyote 100 ms, hit-stop 60–90 ms, i-frames 0.8 s, dash 0.18 s / 0.9 s cooldown)". Recipe 2's platformer has Jump as the primary verb and no "Special". `game-feel.md` has platformer numbers only in the general movement table, plus a "2D action and arcade" checklist that talks about combos and waves.
- **Impact:** A weak model copies the template literally and gives a platformer "hit-stop, knockback, 3 enemy types + elite, 5 waves". I replaced the table rows with Move / Jump / Dash / Respawn.
- **Suggested fix:** Make the verbs table rows generic ("Main verb", "Secondary verb", "Mobility verb", "Optional") and add a platformer-specific checklist to `game-feel.md` (coyote/jump buffer verification, jump height, variable jump, landing squash, respawn time).

## S-05 · M1 · Starter demo copy is scattered across `index.html`, `src/ui.js` and `styles.css`

- **What happened:** Hidden demo strings ("AQ-3 starter · 2D", "A tiny starter world — replace the demo, keep the architecture", "Gather eight fallen stars before the lantern dims", how-to text about stars/orbs, `aria-label` on `#stage`, meta description, `<title>`, favicon star) live in three files. No checklist in the skill lists them; `TASK_BOARD` only says "Finish title, how-to, pause, settings, results, credits screens".
- **Impact:** Easy to leave "AQ-3 starter" text in a shipped game (fails G3 / G0). I had to grep the project for "starter", "star", "lantern", "pulse" and rewrite each.
- **Suggested fix:** Add a "Starter strings to replace" list to `2d-web-playbook.md` §0 and a `studio.mjs check` warning for leftover `AQ-3 starter` / `starter2d` / `{{` strings.

## S-06 · M1 · `game-feel.md` has no jump-arc numbers for a precision platformer

- **What happened:** The movement table gives walk speed, jump buffer, coyote, apex hold and fall gravity ratio, but not the numbers a platformer needs in a 480×270 room: jump velocity, rise gravity, max jump height, airtime. I had to derive them by hand and tune in the browser.
- **Impact:** Several tuning rounds; first attempt (accel 2400, airDrag 0.35, jump 280/950 hold 0.8× / fall 1350) made every full jump travel ~96 px and feel twitchy; retuned to accel 1400, airMul 0.7, airDrag 1.1 so hops and landings are controllable. A weak model may not iterate and ship a floaty or 16-px-hop jump.
- **Suggested fix:** Add a "Precision platformer" preset block: jump height ≈ 50 px full hold / ≈ 12 px tap, jump velocity 280 px/s, rise gravity 950 px/s² (×0.8 while held), fall gravity 1350 px/s², max fall 380 px/s, ground accel 1400, air control 0.7, air drag 1.1, dash 0.16 s × 320 px/s, respawn 0.4 s.

## S-07 · M3 · `media_prep.py` flags in the docs do not match the tool; keyer leaves magenta spill

- **What happened:** `department-map.md` §5 documents `media_prep.py key --input raw.jpg --output ...` and `plate --input raw.jpg`; the tool rejects `--input` ("unrecognized arguments") and takes a positional input plus `-o`. Also `plate --dither` at 32 colours on a busy AI painting produced 1-px speckle; re-ran without dither at 40 colours. And `media_prep.py key` output on the knight left pink pixels on the plume (palette included `#eb7f78`) from magenta-background blending, although the manual says the key tool despills edges. I wrote a 15-line Pillow pre-pass replacing magenta-contaminated pixels (R>140, B>0.72·G) with #FF00FF, then keyed again — clean result.
- **Impact:** Three failed command attempts plus a custom cleanup script; a weak model may ship a pink-fringed sprite or fail on `--input`.
- **Suggested fix:** Fix the documented flags to match `--help`; mark dither as "smooth plates only"; add `--despill` or document the spill pre-pass in department-map §5.

## S-08 · M3 · Image generation limit reached mid-asset-list

- **What happened:** `generate_image` succeeded for 5 of 6 planned images (plate, keyart, knight, gear-saw, clock-door) and returned "Image generation limit reached" for the 6th (clock shard).
- **Impact:** Minor; the shard is a simple shape, so I drew it in code and recorded "code-drawn canvas crystal (image limit reached; disclosed)" in ART_BIBLE, manifest notes, CREDITS and README.
- **Suggested fix:** Add a note in `department-map.md` §4 (fallback ladder) that the host image tool may have a per-session/per-day cap; budget the 5–6 most valuable images first (plate, key art, hero, main hazard, pickup) and draw trivial pickups/FX in code.

## S-09 · M5 · Host sound tools refused every cue; music allowance was already gone

- **What happened:** `make_music` at 45 s: "Not enough of today's music allowance is left for this. Make a shorter piece" (the account's daily 120 s had been spent elsewhere). Retried at 15 s: "This sound cannot be made right now. Go on without it, or ask the user for a file." Then 8 `make_sound` calls batched in one message: 5 returned "This sound cannot be made right now", 2 returned "Too many sound effects were asked for in one minute". Two more single retries minutes apart returned "This sound cannot be made right now". So neither music nor SFX could be generated.
- **Impact:** The whole cue sheet (music loop, ambience, 12 SFX) had to move to the fallback ladder. The fallback text in `audio-direction.md` describes Web Audio synthesis in code; I instead wrote `qa/audio_synth.py` (numpy additive/FM synthesis: music-box, celesta pads, bell partials, ticks, noise thuds; circular wrapping for seamless loops; ffmpeg MP3 encode) — 14 files, 758 KB, 120+ lines. Everything is labelled "synthesized" in AUDIO_SHEET, manifest, CREDITS and the report. The audio probe confirms 14 buffers decode and cues start; nobody heard it by ear.
- **Suggested fix:** State in `SKILL.md`/`audio-direction.md` that host audio quota is shared across sessions and may be zero; give a one-command procedural fallback (or ship a tiny synth script with the skill) instead of only describing Web Audio oscillators. Note that batching `make_sound` calls in one message trips a per-minute limit — call them one at a time.

## S-10 · M6 · Browser QA was blocked in this environment; had to build a local headless Chromium from scratch

- **What happened:** `preview_playwright` (the chat browser) first refused ("call preview_open with mode browser"), then after resuming tabs the `pv-…freebuff.site` preview URL returned **403 "Preview unavailable. Ask the agent to show the dev server again."** for every path, and the cloud browser blocks `http://127.0.0.1` / `http://localhost` with `ERR_BLOCKED_BY_ADMINISTRATOR`. `cloud_show_dev_server` (which would refresh the preview link) is not available to a subagent. The VM had no Chromium, no Playwright and **no system libraries** for Chromium (no libnss3, libglib, libatk, libgbm…), only `apt-get` without sudo.
- **Workaround (≈30 min):** installed Playwright 1.49.1 in `runs/small-model-test/.qa-tools/`, `apt-get update` into a private `aptlists` dir, resolved 120 recursive dependencies with `apt-cache depends --recurse`, `apt-get download` + `dpkg-deb -x` into a private `sysroot`, ran Chromium with `LD_LIBRARY_PATH` pointing there. The first screenshots had **no text at all** (no fonts installed) — built a custom `fonts.conf` pointing at the sysroot's fonts and mapped `system-ui`/`ui-monospace`/`ui-serif` to DejaVu, which fixed rendering.
- **Impact:** Without this, browser QA and all screenshots would have been impossible, and the honest outcome would have been `Unverified` gates. `qa-gates.md` says "npm i -D playwright && npx playwright install chromium" as if it just works; on a bare cloud VM it does not.
- **Suggested fix:** Add a troubleshooting box to `qa-gates.md`: check `ldd` on the Chromium binary; no sudo → `apt-get download` + `dpkg-deb -x` sysroot + `LD_LIBRARY_PATH`; fonts → custom `FONTCONFIG_FILE`; and note that `file://` and localhost may be blocked in hosted browsers. Also make `studio.mjs doctor` report whether a usable browser exists.

## S-11 · M6 · Honest gating vs `studio.mjs check`; validator warnings are noisy

- **What happened:** (a) The generated `studio/QA_REPORT.md` template says "While a gate is open, leave it `PENDING`; if it fails, write `FAIL`" — but `studio.mjs check` fails on any row that is not `PASS`. A project therefore cannot have a passing check while a gate is honestly open; the path of least resistance for a weak model is to write `PASS` without evidence. (b) `check` printed 19 `WARN UNUSED_ASSET` warnings (one for every image/audio file) because the game loads assets by manifest id (`assets.sprite('knight')`, `audio.sfx('jump')`), not by path string in code; the starter's own loader works this way. The warnings say "confirm it is wired". (c) `check` mechanically requires nine `PASS` rows but does not read the scorecard — my run passes `check` with a 3.6/5 scorecard, below the skill's own 4.0 sign-off bar.
- **Workaround:** Kept real evidence in every `PASS` row, listed the scorecard below threshold under "Scorecard" and marked the package a release candidate. Warnings accepted as known noise (documented in QA_REPORT B-07).
- **Suggested fix:** Add a `--draft`/`BLOCKED` state or make `check` only fail on `FAIL`/missing rows while warning on `PENDING`; detect manifest-id usage (`assets.sprite('id')`, `cue('id')`, `audio.*('id')`) before warning `UNUSED_ASSET`; add a `studio/SCORECARD.md` (or a scorecard section in QA_REPORT) that `check` reads and warns when the average is below 4.0.

## S-12 · M6 · Bugs my own playtests caught (the loop works, but it took several rounds)

- **Lift collision (S2):** On floor 9 the hero stood on a rising lift and was ejected sideways to x=105 (X collision treated the lift's 1 px upward move as a wall). Found only because I warped to floor 9 and read the snapshot; fixed by skipping X resolution for surfaces at or just above the feet. A weak model that only tests floor 1 would have shipped it.
- **Landing windows (S3):** My first floor 1 / floor 3 geometry was only passable with frame-perfect jumps at full speed (steps 28 px apart, crumble plates 56 px wide, 96 px full jump). Scripted attempts missed the ledge; widened crumble plates to 68–72 px, widened lifts, increased air drag and air control. Three tuning rounds.
- **Performance (S3):** Software-rendered fps was 32–56 (title 32–50, floors 6–9 40–56). Cause: `backdrop-filter: blur` on the starter's HUD clusters and modal panels plus a large canvas box-shadow. Removing them raised fps to 54–60 everywhere. The starter ships `backdrop-filter: blur(3px)` and `blur(2px)` — worth removing or noting in `2d-web-playbook.md` §11.
- **Test script selectors:** `[data-act="restart"]` matched the hidden pause-screen button before the visible results button — not a game bug, but a reminder that selector-based scripts need `[data-screen="results"]` scoping.

## S-13 · M6 · The polish ceiling: strong on systems, thin on "feels like a real commercial game" and on money

- **What happened:** After all gates passed, the game still reads as a clean, coherent small platformer rather than a standout commercial one. My honest scorecard: first impression 4, art 4, feel 4, audio 3, UI 4, content/pacing 3, originality 3, accessibility 4, technical 4, polish 3 → **3.6/5**. What the skill gave me: feel numbers, palette/light rules, cue sheets, focus/screen checklists, store packaging. What it did not give me:
  - **Micro-detail recipes that make small games feel premium** — logo/title flourish, results count-up and rank medal animation, first-run inline tutorial beats, near-miss/slow-mo moments, combo/streak callouts, "one more run" hooks (daily seed, ghost best-time replay), micro camera work on floor clear, decorated transitions. `game-feel.md` covers combat/pickup numbers well but not these "finish" beats.
  - **Real-game deconstruction** (Disfigure-style clarity and micro-feedback, Fortnite-style first-10-seconds and event cadence, Warframe-style movement expression and reward cadence) reduced to concrete rules a weak model can copy. `art-direction.md` references are only examples of principles.
  - **Any commercial/revenue guidance**: `store-and-release.md` is about packaging and publishing, not demand, niche choice, wishlists, pricing, clips for short-video platforms, launch timing, or what makes a small browser game earn. "Good and makes money" is not something the skill addresses at all.
  - **A second Pass P loop with concrete targets**: S-13 items are what I would do in Pass P round 2 (rank medal animation, results count-up, early-floor teaching prompts, floor-tinted late-game light, ghost best-time replay) and they are listed as open in STATE/QA_REPORT.
- **Suggested fix (for the skill owner):** add a "finish details" manual with copyable micro-interaction recipes and a 40-item polish checklist; add deconstruction notes for 4–6 reference games as rules (not aesthetics); add a commercial/launch manual with honest no-guarantee framing; make the scorecard a file the validator reads.

## S-14 · M7 · Release packaging is straightforward once templates are filled

- `studio.mjs check` requires zero `{{tokens}}` across README, STORE_PAGE, CREDITS, AUDIO_SHEET, QA_REPORT; filling them from real data took one pass. Rendering the capsule from HTML over the generated key art (1280×720, Playwright screenshot → WebP 79 KB) worked well and follows `store-and-release.md` §5. WebP conversion of screenshots via Pillow was quick (57 KB each at 1280 px). No friction worth logging beyond S-01's path mismatch.

---

## After (Pass P round 2) — the upgraded skill applied to the same game

Run date: 2026-12-30. After the cold run above, the skill gained `references/aaa-craft.md` (697 lines) and the parent wired it into SKILL.md, playbooks, weak-model protocol, game-feel and the CLI, plus a platformer starter and a shipped `scripts/audio_synth.py` fallback. This game then got a second polish pass that read only `aaa-craft.md` (§2–§7), the existing QA_REPORT/STATE and the QA tools already in `../.qa-tools/`.

**What the second pass fixed in the game**
- Results ritual (A7/D42–D44/D49): 700 ms count-up, NEW BEST stamp + ring + chime, medal pop, next-goal bar, skip after 0.3 s, Play again focused; 1.15 s total; retry to control 19 ms.
- First 10 seconds (D13–D19): 7-word hook, auto How-to-play once, per-floor hints ≤ 64 chars, goal banner + sub-line at 1 s, control in 59 ms.
- Wipes 280/170 ms, overlay exit fades 140 ms, HUD stagger, title glint/drift/pulse, best chip, version footer, `ui_click`/`ui_back` MP3s actually wired.
- Outcome beats (D27/D28): banner + flash / red vignette, half-time lose beat, music duck, floor-clear 1.03 zoom punch under the 260 ms freeze.
- World (D35–D41): ambient dust, idle bob, shard fly-in, ±3–7 % pitch variation, 3.8 % grain, mounted hand hubs (B-04 closed), late-floor warm light + embers, music low-pass 900 Hz → 20 kHz from floor 9.
- Floors 5–12 proven with real keyboard input via new `qa/floors.mjs` — 1 attempt each, floor 12 reaches the bell naturally (B-05 closed except "no single continuous 12-floor run").
- Honest scorecard 3.6 → 4.0/5; craft checklist 47/60, MUST 37/38 (P44 open: no NEW BEST particle burst or mid-run notice; P18/P36/P46/P47/P48 open).

**Which original struggles are answered by the skill now:** the parent is wiring the S-01–S-13 fixes (templates/CLI, starter keys, platformer starter, game-feel preset, media_prep flags, audio_synth fallback, QA troubleshooting, id-aware check + scorecard read) and the new `aaa-craft.md` / `commercial.md` manuals into the skill. Within this game, the S-13 items (demo-feel polish and the 3.6 scorecard) were the ones fixed here; S-01/S-02/S-03/S-04/S-05/S-07/S-08/S-09/S-10/S-11 are skill-side fixes outside this folder.

**What still needed judgement beyond the manual in this pass**
- The manual's 60-item checklist is written for action games: 7 items are N/A here (no combat, HP, spawns, near-miss) and the score is 47/60, below its own 52/60 threshold because SHOULD/NICE meta features (trials, daily seed, share, parallax) were out of scope for a polish pass. A weaker model would report 52/60 by ticking them anyway; the checklist needs explicit "N/A" scoring guidance, not only "Open gaps".
- "Play again focused at 1.8 s" vs "Retry ≤ 1.5 s": focusing Retry only at the end of the ritual means Enter during the first 1.15 s skips, then needs a second Enter. That is what the manual asks for, but the test script had to be taught the two-press rule.
- Measuring retry time is ambiguous: 19 ms from the Enter press, 2.34 s from the results screen appearing (includes the 1.15 s ritual). Both are recorded in the QA report.
- The manual gives no recipe for making an overlay exiting the screen fade while the game underneath is already live (needed a 140 ms `.is-leaving` crossfade in `ui.show()`).
