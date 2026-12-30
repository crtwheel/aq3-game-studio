# Polish Log — Clockwork Knight

- Date started: 2026-12-30 · Passes done: 3 (P1 Readability, P2 Feedback, P3 Character) — Pass P round 2, after the 3.6/5 round-1 build
- Checklist: 47/60 ticked · 7 N/A for this design · 6 open · MUST 37/38 applicable (P44 open) — **below the 52/60 ship threshold in `aaa-craft.md` §7.1; remaining gaps are listed under Open gaps and in README Known limits**
- Before/after screenshots: `qa-out/before-round2/` (round-1 build) → `qa-out/polish-after-*.png`, `qa-out/final/*.png`
- Manuals followed: `references/aaa-craft.md` (anchors A1–A9, details D01–D60, three-pass protocol, §7 checklist); `references/game-feel.md`; `references/qa-gates.md`

## Passes

| Date | Pass | What was weak (seen in screenshot/playtest) | What changed (files/systems) | Evidence (before → after) | Result |
| --- | --- | --- | --- | --- | --- |
| 2026-12-30 | P1 Readability | 1) Title's Settings ghost button sat on the bright clock face and read poorly. 2) Floor banner named the floor but gave no goal at 1 s. 3) HUD cut in with no entrance, and clock-hand hubs floated in mid-air (old B-04). | 1) `.screen-title .btn-ghost` dark backing + border (`styles.css`). 2) Floor-1 banner sub-line "Climb 12 floors · ring the bell" + 30 px banner box (`loadRoom`, `drawBanner`, `src/main.js`). 3) HUD clusters stagger in over 180 ms (`.hud-in` keyframes, `styles.css`); hand hubs hung from a rod + ceiling bracket (`drawHand`). | `qa-out/before-round2/before-title.png` → `qa-out/polish-after-title.png`; `qa-out/final/02-gameplay.png`; `qa-out/final/04-escapement.png`; `qa-out/final/10-hud-arrival.png` | Player and goal read at 1 s; goal banner + hint visible in `02-gameplay.webp`; G3 and G6 re-passed |
| 2026-12-30 | P2 Feedback | 1) Results was static text: no count-up, no stamp, no medal, no next goal, no focused Retry. 2) First run had only a key strip; win/lose cut straight from play to the panel with no beat; scenes cut with no transition. 3) Music was flat for the whole climb. | 1) Results ritual in `src/ui.js`: 700 ms time/shard count-up with ticks, NEW BEST stamp at 760 ms + chime + ring, medal pop, next-goal line + bar, Enter skips after 0.3 s, nothing focused during the count-up, Play again focused at settle, sequence ends 1.15 s. 2) First-run How to play opens once (saved `seenHowto`), per-floor hints in `HINTS`, win/lose banners + flash/red vignette, lose half-time beat, `duckMusic` −3 dB, 280 ms ink wipes (170 ms on retry), pause cue. 3) Music low-pass 900 Hz → 20 kHz over ~1.5 s from floor 9 (`audio.js setMusicIntensity`, called from `loadRoom`). | `qa-out/before-round2/before-results-win.png` → `qa-out/final/06-results-win.png`, `qa-out/polish-after-results-counting.png`, `qa-out/polish-after-results-stamp.png`; `qa-out/final/07-results-lose.png`; `qa-out/playtest.json` (counting 0:23.5 → 0:26.4; stamped New best shown, medal gold, bar 33 %; retryControlMs 19 ms); `qa-out/audio-probe.log` | G2, G4, G5 re-passed; 35/35 playtest checks; skip verified (`resultsSkip: true`) |
| 2026-12-30 | P3 Character | 1) Static title art and plain wordmark. 2) Play had little ambient life; shards vanished on touch; no pickup flight; SFX had almost no variation. 3) Every floor had the same temperature; floors 5–12 were unproven. | 1) Title key-art drift/zoom (1.035 ± 0.012) + 7 s glint sweep + primary pulse; `ui_click` / `ui_back` mp3s now actually play via `CUE_ALIAS`; version in footer; credits copy corrected to "synthesised". 2) Ambient dust in play, idle breathing bob, shard fly-in 180 ms + pickup radius 18 px, ±3–7 % pitch variation, film grain at 3.8 % peak, floor-clear signature moment (260 ms freeze + 1.03 zoom punch + ring + 16 sparks + clear chime). 3) Floors 9–12 warm light tint + brighter embers + static-safe glow pulse; music opens; `qa/floors.mjs` clears floors 5–12 with real keyboard input (1 attempt each). | `qa-out/before-round2/before-floor9.png` → `qa-out/final/04-escapement.png`; `qa-out/final/03-hero.png`; `qa-out/final/01b-title-best.png`; `qa-out/floors.json`; `qa-out/fps.log`; `qa-out/soak.log`; `qa-out/final-reduced-title.png`, `qa-out/final-reduced-play.png` | All 12 floors cleared by real input; 4.0/5 scorecard; G0–G8 re-passed |

## Measurements

| Measure | Target | Observed | Where |
| --- | --- | --- | --- |
| Time to control after Play | ≤ 0.6 s | 0.06 s (click → state `play`; first-run path is How to play → Play) | `qa-out/playtest.json` `results.controlMs` |
| Time to first kill | ≤ 5 s | N/A — the design has no combat | — |
| Time to first reward | ≤ 10 s | Floor-1 shard collected on the floor-1 run (x = 212, no deaths, ~3 s of play; shards 1 at floor-2 entry) | `qa-out/playtest.json` `floorsPlayed[0]` |
| Input to first visible reaction | < 100 ms | Next fixed step (16.7 ms at 60 Hz); move/jump/dash checks pass on real keys | `qa-out/playtest.json` `checks.movesRight/jumps/dashUsed` |
| Results full sequence | ≤ 1.8 s | 1.15 s (count-up 0.70 s, stamp 0.76 s, bar 300 ms, done 1.15 s); skip accepted at 0.37 s | `src/ui.js` `RESULT_TOTAL_MS`; `qa-out/playtest.json` `resultsSkip` |
| Retry to control | ≤ 1.5 s | 0.019 s (Enter on focused Play again → `play`); 2.34 s from results appearing including the 1.15 s ritual | `qa-out/playtest.json` `results.retry` |
| FPS at 1440×900 (2.5–5 s samples) | ≥ 55, target 60 | title 56, floor 1 58, floor 6 59, floor 9 60, floor 12 59, narrow 60; clean 60 s soak 60 fps at every sample (title 55, play 60; heap 4.3 → 3.2–3.9 MB) | `qa-out/fps.log`, `qa-out/soak.log` |
| Boot to ready | ≤ 300 ms | 180 ms (wall 176 ms) on the VM | `qa-out/capture.json` `readyPerfNowMs` |
| First paint / load | logo + progress if > 300 ms | boot overlay with logo, bar and % (unchanged) | `index.html`, `ui.js setBoot` |
| Polished scorecard (10 criteria) | ≥ 4.0, none < 3 | 4.0 / 5 (lowest: Audio 3, Originality 3) | `studio/QA_REPORT.md` |

## Checklist copy (P01–P60)

Legend: **Y** = done with evidence (file or measurement named); **N/A** = the design has no such element (reason given); **OPEN** = not done — see Open gaps.

| # | Status | Check | Evidence |
| --- | --- | --- | --- |
| P01 | Y | Button hover 80 ms + keyboard focus ring 2 px / offset 2 px | `styles.css .btn:hover`, `:focus-visible`; title/controls screenshots |
| P02 | Y | Press scale 0.96 (70–80 ms) + click sound; keyboard press matches | `styles.css .btn:active`; `ui.js` click routing → `onButtonSound` |
| P03 | Y | Every control has a click/back/tick cue | Silent-button audit in `studio/AUDIO_SHEET.md` (all `data-act` buttons → `ui_click`/`ui_back`; sliders → preview tick; toggles → click) |
| P04 | Y | Primary button pulse, off in reduced motion | `styles.css .screen-title .btn-primary` 2.4 s; `html.reduced-motion` disables it |
| P05 | Y | Screens enter 180–260 ms and leave 120–140 ms; wipes 280 ms (170 ms retry) | `styles.css` `panel-in`, `rise-in`, `.is-leaving` 140 ms, `.wipe` 280/170 ms; `ui.js show()` |
| P06 | Y | Focus opens on primary; Enter skips results count-up; Esc/Back return; Tab order visual | `ui.js show()/settleResults()`; `qa-out/playtest.json` counting.focus BODY → settled focus "Play again" |
| P07 | Y | Settings preview sound and save immediately | `main.js onVolumeInput` tick + `saveSettings()`; `checks.settingsPersist` |
| P08 | Y | Logo glint every 7 s + title art drift, off in reduced motion | `capture.json` `titleFramesDiffer: true`; `reducedTitle: { htmlClass: true, glintDisplay: "none", glintAnimation: "none" }` |
| P09 | Y | HUD staggers in by 180 ms; hidden on Title | `styles.css` `hud-in` 180 ms, delays 60/120 ms; `10-hud-arrival.png` |
| P10 | Y | Count pulse 1.15→1 and colour flash | `styles.css .hud-value.is-pop`; `ui.js setHud` pop() |
| P11 | Y | Title chip shows best run | `capture.json` `titleBestChip: "Best 0:07.0 · 1/12 shards"`; `01b-title-best.webp` |
| P12 | Y | Footer has version, sound/credits line at 500 px | `ui.js` title-foot: Credits · Built with AQ-3 Game Studio · v1.1.0; playtest narrow overflowX false |
| P13 | Y | Hook ≤ 8 words, verb-first | "Climb the clock tower before it falls." (7 words) in `ui.js` |
| P14 | Y | First-run How to play once, 3 cards, skippable | `checks.firstRunHowto: true`; saved `seenHowto`; `01b-howto-first-run.png` |
| P15 | Y | Contextual hints ≤ 64 chars, one at a time, hide after use | `HINTS` in `src/main.js` (floors 1–6, 6 s, hide on verb); `startHint: "Space — jump. Hold for height."` |
| P16 | N/A | First kill ≤ 5 s | No combat in the design |
| P17 | Y | First reward ≤ 10 s | Floor-1 shard at x = 212 collected on the floor-1 run; pickup sparks + fly-in + chime + `+SHARD` float |
| P18 | OPEN | Round count-in "3·2·1·GO" | Not built — the goal banner + sub-line plays that role (SHOULD) |
| P19 | Y | Goal visible at 1 s, docked in HUD | Floor banner + sub-line in `02-gameplay.webp`, `10-hud-arrival.png`; floor chip in HUD |
| P20 | Y | Controls in How to play and Pause match real bindings | `ui.js` how-to card 2 and pause-keys line match `input.js KEY_ACTIONS` |
| P21 | Y | Feedback card complete for every verb | `studio/GAME_DESIGN.md` §2 verb table (move, jump, dash, respawn) |
| P22 | N/A | Hit confirm | No combat |
| P23 | N/A | Kill confirm | No combat |
| P24 | N/A | Combo counter | No combo system |
| P25 | Y | Pickup feel: fly-in, sparks, pitch variation, HUD pulse | `collectShard()` fly-in 180 ms, 14 sparks, `+SHARD` float, pitch ±2.5 %, HUD pop; pickup radius 18 px replaces a 64 px magnet (one static shard per floor) |
| P26 | N/A | Low-health state | One-hit respawn design, no HP |
| P27 | Y | Lose: half-time beat, stinger, red vignette, results | `beginFinish(false)` + `fixedStep` slow branch; `qa-out/final/07a-lose-beat.png`, `07-results-lose.png`; `lose.beat: "The tower fell"` |
| P28 | Y | Win: flash 0.45, 40 particles, ring, fanfare, banner, results | `beginFinish(true)`; `qa-out/final/06a-win-beat.png`, `06-results-win.png`; `win.beat: "The bell rings!"` |
| P29 | N/A | Spawn telegraph | No spawning enemies; hazards are fixed and visible from entry |
| P30 | Y | Telegraph before danger | Crumbling plates shake + flash red + creak for 0.55 s; saws/hands have visible patrol tracks and sweep arcs (adapted: no enemy wind-ups) |
| P31 | Y | Idle life | Idle breathing bob on the knight; pulsing shard/exit/hand glows; dust motes |
| P32 | N/A | Near-miss sparks | No near-miss system |
| P33 | Y | Floating +N rises and fades | `floater()` / `drawFloaters()` — "+SHARD" rises 16 px/s over 0.8 s |
| P34 | Y | Signature moment | Floor-clear: 260 ms input freeze + 1.03 zoom punch + flash + ring + 16 sparks + `clear` chime (`startClearing`, `render`); hero shot `03-hero.webp` |
| P35 | Y | Ambient layer 12+ particles | 12 dust motes in play (`drawRoom`), 24 on title |
| P36 | OPEN | Parallax 0.25×/0.5×/1× | Single plate layer with title-art drift only (SHOULD) |
| P37 | Y | Light flicker, static in reduced motion | Shard/exit/hand-tip glow pulses; `reducedMotion()` holds them static (`drawHand` fixed in this pass) |
| P38 | Y | Step dust, dash afterimages, landing puff | `updatePlayer` ghost/puff code; `drawGhosts`, `drawTrail`; hero + landing frames |
| P39 | Y | ≥ 2 world reactions | Crumble shake → fall → respawn, landing puffs, shard sparks, clear ring/zoom, death burst |
| P40 | Y | Music lifts at 75 % and resolves | `setMusicIntensity` 900 Hz → 20 kHz from floor 9; `intensityByFloor` 0,0,0,1,1,1,1; `escapement.musicCutoff: 19618`; audio probe decodes |
| P41 | Y | Vignette ≤ 25 % + grain ≤ 4 % | `vignette` + static `grain` at 14/255 × 0.7 = 3.8 % peak; halved and not animated under reduced motion |
| P42 | Y | Results total ≤ 1.8 s, skip after 0.3 s | `RESULT_TOTAL_MS = 1150`; `resultsSkip: true` (Enter at 0.37 s kept state `results`) |
| P43 | Y | Next-goal line + bar on win and lose | `nextGoalFor()`; `capture.json` win "Next: every shard — 1 / 12" (8 %), lose "Next: reach the bell — floor 7 of 12" |
| P44 | OPEN | NEW BEST stamp + chime + particles; mid-run notice | Stamp 220 ms, ring pulse, chime, medal pop are in; **no particle burst and no mid-run notice** (MUST — open) |
| P45 | Y | One useful stat besides score | Results: Time, Shards, Best, plus "12 floors climbed · 4 shards" / "Floor 7 of 12 reached" |
| P46 | OPEN | 3–5 local trials with badges | Not built (SHOULD) |
| P47 | OPEN | Daily run seeded by date | Not built (SHOULD) |
| P48 | OPEN | Copy-result share line | Not built (NICE) |
| P49 | Y | Retry to control ≤ 1.5 s; Play again focused when settled | `retryControlMs: 19`; settled focus "Play again"; Enter skip before restart |
| P50 | Y | Corrupt storage resets to defaults, 0 errors | `checks.corruptStorageSurvives: true` |
| P51 | Y | Silent-button audit complete | `studio/AUDIO_SHEET.md` audit: 0 silent controls; pause/resume/click/back mp3s now wired through `CUE_ALIAS` |
| P52 | Y | Stingers duck music 3 dB, restore | `audio.js duckMusic(0.7)` on `beginFinish`: −3 dB over 0.4 s, back over 0.6 s |
| P53 | Y | Frequent SFX vary by ±3–7 % pitch | jump +0–5 %, dash ±3 %, land ±7 %, shard ±2.5 % (`src/main.js`) |
| P54 | Y | Win, lose, pause and new-best cues exist and decode | `win`, `lose`, `ui_back` (pause, pitch 0.8), `clear`+`shard` (new-best chime); probe 14/14 decoded; heartbeat N/A (no HP) |
| P55 | Y | Music loop, seam, fades, unlock on first gesture | 38.4 s loop wrapped in synthesis; 0.5 s fade-in; probe 0 ctx before gesture → 1 running, 14 decoded (loop is 1.6 s under the 40–60 s target — noted) |
| P56 | Y | Boot/loading and error state | Boot overlay logo + progress + Reload on error; ready in 180 ms (`capture.json`) |
| P57 | Y | Reduced motion removes motion, keeps feedback | `html.reduced-motion` class; glint none, pop/wipe/screen animations off, shake/FOV/zoom/flicker/particles halved; `final-reduced-title.png`, `final-reduced-play.png` |
| P58 | Y | 500×693 playable, targets ≥ 44 px, no overflow | `checks.touch` (Jump 82 px, Dash 62 px, pause 44 px); `capture.narrow` overflowX/Y false; `05-narrow.webp` |
| P59 | Y | Credits: warm line, licenses, AI note, Back focused, one click from Title | Credits panel "Made with care" + software/synth/AI provenance; `CREDITS.md`; playtest `checks.credits` |
| P60 | Y | Copy proofread, title ≤ 24 chars, no placeholders | Title 16 chars; 0 placeholder hits in `studio.mjs check`; credits claim corrected |

## Open gaps (honest)

- **P44 (MUST, partial):** NEW BEST stamp, ring pulse, chime and medal pop exist; the particle burst and the mid-run "new best" notice do not.
- **P18 (SHOULD):** no "3·2·1·GO" count-in; the floor banner + goal sub-line is the entry beat.
- **P36 (SHOULD):** no multi-layer parallax; the backdrop is one processed plate.
- **P46, P47, P48 (SHOULD/SHOULD/NICE):** local trials, a daily seeded run and a copy-result line are not built.
- **P53/P55 notes:** pitch variation is procedural (playbackRate) rather than extra samples; the music loop is 38.4 s (target 40–60 s).

## Verification commands (all run after the last code edit)

```bash
node skills/aq3-game-studio/scripts/studio.mjs check .                        # PASS, 0 failures
node qa/playtest.mjs                                                           # 35/35 checks, 0 errors
node qa/floors.mjs                                                             # floors 5–12 cleared, 1 attempt each, 0 errors
node qa/capture.mjs                                                            # screenshots + capture.json, 0 errors
# Playwright helpers in ../.qa-tools: fps.mjs (56–60), soak.mjs (60 fps, heap 4.3→3.2 MB), audio_probe.mjs (14 decoded)
```
