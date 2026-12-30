# Weak-model protocol — how small, fast models ship polished games

**Use when:** you run on a small or fast model (DeepSeek Flash, Claude Haiku, mini, nano, local models), your context window is tight, or you feel tempted to stop early.
**Read this with:** pipeline.md (task loop), playbooks.md (commands), qa-gates.md (release checks).

AQ-3 assumes the model may be fast and shallow. That is fine. The studio does the thinking through files, defaults, checklists and a validator. Your job is to follow the loop honestly and not skip steps.

## Why small models ship unfinished games

| Failure | What it looks like | AQ-3 countermeasure |
|---|---|---|
| Blank-page design | Generic clone of the last game it saw | Genre recipe + identity sentence first (M0) |
| Too much at once | Half-built systems, broken build | One task card at a time, WIP = 1 |
| Art by code | Coloured circles called "final art" | Outsourcing contract + palette lock + review at game size |
| No audio | Silent buttons and menus | Cue sheet + silent-button audit (M5) |
| Stops at MVP | Title, play, then "you could add…" | Complete-edges constitution + gates G0–G8 |
| Demo feel | Every gate passes but the game scores 3.6/5: no results ritual, no wipes, no hints, flat title | 12 weak-model musts + three-pass polish protocol (aaa-craft.md); checklist in POLISH_LOG.md; scorecard read by `check` |
| Wrong starter | A platformer built by rewriting a top-down arena | Pick the starter by genre: `--2d`, `--platformer`, `--3d`; never convert one into another |
| No verification | "This should work" | Scripted playtest + screenshots + `studio.mjs check` |
| Quota panic | Cuts polish and content to finish early | No quota, budget or time limit; finish the pass |
| Context loss | Forgets coordinates, keys, decisions | Facts go into STATE, design docs and manifest immediately |

## The twelve rules

1. **Never design from a blank page.** Use the genre recipe and the defaults below. Make one creative choice: the theme and art direction. Everything else has a known-good starting point.
2. **One card at a time.** Take the top unchecked card in `studio/TASK_BOARD.md`. Do not start the next one until it is verified and ticked.
3. **Read at most three files per card:** the card's file list, plus (if named) one reference section. Do not scan the whole project.
4. **Write a 3-line plan before editing:** what changes, how you will prove it, what could break.
5. **Change the smallest thing** that completes the card. Never rewrite the starter's loop, input, audio or UI architecture to "clean it up".
6. **Copy proven patterns** from the starter and references (state machine, fixed loop, pooled particles, audio buses, DOM screens). Copying is a feature.
7. **Verify after every card** with the card's check: a command, a scripted browser step, or a screenshot you actually look at. No verification, no tick.
8. **Two strikes → fallback.** If the same tool, prompt or fix fails twice, switch to the next route in department-map.md, write that in STATE, and move on.
9. **Record facts immediately.** Coordinates, keys, colours, timings, cue names, asset paths: write them to STATE or the manifest the moment they are true.
10. **Do not ask permission and do not stop early.** Do not ask "shall I continue?", do not summarize progress halfway and wait. Keep going through the pipeline until the requested pass is complete or you are truly blocked by missing access.
11. **No placeholders in anything you call done.** If a fallback asset must be temporary, write `status: "temp"` in the manifest and list it under Partial in the report. Never call it finished.
12. **Tell the truth in the report.** Verified / Partial / Unverified, evidence paths, next task. Never claim AAA or a test you did not run. There is no clock to beat; polish takes the passes it takes.

## Defaults (do not decide these again)

| Decision | Default |
|---|---|
| 2D stack | AQ-3 2D starter (`--2d`, top-down arena) or platformer starter (`--platformer`, side-view single-screen rooms): Canvas 2D, logical 480×270 (pixel art) or 1280×720 (HD), DOM UI over canvas, no framework |
| 3D stack | AQ-3 3D starter (`--3d` + `add three`): Three.js pinned in `vendor/`, WebGL2, stylized vertex colours, DOM UI |
| Loop | Fixed 60 Hz simulation with `dt` clamp 0.1 s; render once per animation frame |
| Input | 2D: WASD + arrows, mouse aim or auto-aim, Space/J primary, Shift/K dash, E special, Esc pause. 3D: A/D steer, W/S climb or accel/brake, Space/Shift boost, Esc pause. Touch controls always present |
| Screens | Title, How to play (≤ 3 cards), HUD, Pause, Settings (master/music/SFX, screen shake, reduced motion), Win, Lose, Credits |
| Persistence | `localStorage` keys `aq3.<slug>.save.v1` and `aq3.<slug>.settings.v1` (the starter gets the slug from `new`; never leave `aq3.starter2d`/`starter3d` keys); versioned object |
| Palette | Take Palette A/B/C from art-direction.md or the ART_BIBLE; max 6–8 base colours + 2 accents |
| Juice | Numbers from game-feel.md: input buffer 120 ms, hit-stop 60–90 ms, shake trauma 0.3–0.5, i-frames 0.8 s, dash 0.18 s |
| Audio | 1 music loop (40–60 s), 1 ambience loop, UI click + back, every verb, hit, death, pickup, win, lose |
| Asset budget | 2D: 1 plate, 4–6 sprites, 6–10 FX; 3D: key art + code-built world. Total downloads under 8 MB |
| Test hook | `window.__aq3 = { ready, state(), start(), press(action, down) }`; DOM start button `[data-aq3="start"]` |
| Polish | The 12 weak-model musts below, three passes P1–P3, checklist and measurements in `studio/POLISH_LOG.md` |
| Release | `node <skill-dir>/scripts/studio.mjs check .` PASS + G0–G8 PASS + scorecard ≥ 4.0 (nothing below 3) in QA_REPORT |

## The 12 polish musts — always do these

If you remember nothing else from the craft manual, do these twelve. They give the largest jump in perceived quality per line of code. Exact specs, proof and the full 60-detail catalogue: [aaa-craft.md](aaa-craft.md) §3 and §6.1.

| # | Must | Numbers |
| --- | --- | --- |
| 1 | Designed logo + live title | Display face 56–88 px + one glyph/rule in accent; glint every 6–8 s; attract scene or slow-drift art, 12–24 ambient particles |
| 2 | Scene wipes, never hard cuts | 250–400 ms wipe Title → Play → Results; 180–220 ms overlay fades; 170 ms on Retry; 120 ms fade under reduced motion |
| 3 | Button states + UI sounds | Hover 80 ms, press scale 0.96 for 70 ms, focus ring 2 px; click/back/tick cue on every control (silent-button audit = 0) |
| 4 | Complete feedback cards | Every verb: animation + particles + sound + camera or HUD; hit-stop 40–90 ms; hit flash 70 ms; 3–5 sparks; pitch ±4–6% |
| 5 | Kill / reward confirmation | 150–300 ms reaction, 8–14 particles, chime, score pip or pickup flies in 150–250 ms, HUD pulse 1.15→1 over 120 ms |
| 6 | Results ritual | Count-up 700 ms, NEW BEST stamp 220 ms + chime, medal pop, next-goal bar, Retry focused, total ≤ 1.8 s, skippable after 0.3 s, retry to control ≤ 1.5 s |
| 7 | First 10 seconds teach by doing | Control ≤ 0.6 s; first reward ≤ 10 s (first kill ≤ 5 s if combat exists); one hint ≤ 64 chars; goal visible at 1 s |
| 8 | Win and lose are ceremonies | 0.35–0.6 s slow-mo, stinger (win 1.2–2.0 s, lose 0.8–1.5 s), 200 ms dim, then results; outcome banner ≤ 4 words |
| 9 | Music lifts and resolves | Final 25% opens a low-pass 800 Hz→20 kHz over 1.5 s (or adds a stem / +2 dB); ducks 3 dB on results; fades in 0.5 s on first gesture |
| 10 | Reduced motion + narrow proof | Shake, sweep, flicker and parallax off or ≤ 20%; 500×693 playable, targets ≥ 44 px, no overflow; both screenshots in QA |
| 11 | Safe persistence + best chip | Keys `aq3.<slug>.*`; best score on Title; corrupt JSON boots to defaults with 0 errors |
| 12 | Three polish passes, logged | P1 Readability → P2 Feedback → P3 Character; before/after screenshots; a row per pass in `studio/POLISH_LOG.md`; honest re-score |

## The card loop in practice

Example card: *"T-12 · Add dash with i-frames and trail."*

```
PLAN
1. Add a dash state to the player in src/game.js: speed 3.2x for 0.18 s, cooldown 0.9 s, i-frames 0.16 s.
2. Prove it with window.__aq3.press('dash', true) and measure x before/after 0.2 s.
3. Risk: dash can cancel the slash cooldown — leave slash timers untouched.

BUILD   (only the named function + one sfx call + 6 trail particles)
VERIFY  run the playtest snippet; read the numbers; take a gameplay screenshot; console errors = 0
RECORD  tick T-12; STATE: "dash 0.18 s / 0.9 s cd / 0.16 s i-frames — verified"
```

If the verification fails: read the actual output, fix one cause, re-run. Do not "improve" unrelated code while you are in the file.

## Context strategy

- **Session start:** `STATE.md` → `TASK_BOARD.md` → the card's files. That is all.
- **Before a new milestone:** read the milestone table row in pipeline.md and the one reference file for that craft.
- **Before release:** qa-gates.md + check output + QA_REPORT.
- **If context is nearly full:** finish the current card, write STATE, then continue. Never leave STATE stale.
- **If you must re-read something:** read the section named in the card, not the whole manual.

## Recovery

| Problem | Do this |
|---|---|
| Blank page / no idea | Pick the closest recipe in playbooks.md; theme = user's words; title = two words |
| Build or page fails | Read the first error line only; fix that line; re-run; repeat |
| Tool missing | `studio.mjs doctor`; take the fallback ladder; record the route |
| Starter is the wrong view or genre | Do not convert it. Scaffold the right one (`--2d`, `--platformer`, `--3d`) and copy over your docs, data and assets |
| Host sound tools refuse or are out of allowance | `python3 <skill-dir>/scripts/audio_synth.py --set platformer|action|all --out assets/audio`, label the files "synthesized" in the manifest, AUDIO_SHEET and CREDITS, wire the cues |
| Image tool hits its cap | Spend the remaining budget on the 5–6 most valuable images first (plate, key art, hero, main hazard, pickup); draw trivial pickups and FX in code and disclose it |
| No browser for QA | qa-gates.md §3 troubleshooting; if a preview link returns 403, ask the user to refresh it; only if nothing works, leave the gates open (`PENDING`) and say "browser verification blocked" honestly |
| `check` fails on open PENDING gates while building | Run `studio.mjs check . --wip`; the final run has no `--wip` |
| `check` fails on QA_SCORECARD | Fix the lowest criteria with the aaa-craft.md passes, re-score honestly; never edit a number without evidence |
| Check fails | Fix only the first FAIL line in the output; re-run `studio.mjs check` |
| A screenshot looks bad | Name the worst visible problem (one); fix it; re-screenshot. Do not redesign everything |
| Tempted to add a feature | Write it under "Parked ideas" in STATE; keep shipping the current scope |
| User changes the idea mid-build | Update the brief and the affected cards; do not restart from M0 |
| Unsure whether something is done | Apply the 12 questions below; if any answer is "no", it is not done |

## Twelve questions before you say "done"

1. Does the game open from a clean static server with zero console errors?
2. Did you start it, play the core loop, reach win AND lose, and restart?
3. Does every screen in GAME_DESIGN exist?
4. Is there any placeholder shape, lorem text, or "coming soon" left on screen?
5. Does every asset in the manifest exist, have a source and license, and appear at game size?
6. Does every verb have animation, particle/VFX, sound and camera or HUD feedback?
7. Does music play, and does every button and cue make a sound? Do sliders and mute work?
8. Do pause, settings and best score survive a refresh?
9. Do keyboard, mouse and touch all work, and does the narrow layout hold?
10. Did the scripted playtest run since your last code change, and did `studio.mjs check` PASS?
11. Did you measure fps and look at the last screenshots with your own eyes?
12. Does `studio/QA_REPORT.md` list only real PASS gates, an honest scorecard (average ≥ 4.0, nothing below 3), the polish checklist result (MUST items done or gaps listed) and honest Verified / Partial / Unverified items?

## Never do these

- Never write "should work", "probably fine", "AAA quality achieved" without evidence.
- Never replace a working system with a rewrite while chasing a small card.
- Never skip audio, pause, restart, touch or reduced motion because they are "extra".
- Never present a fallback or temporary asset as final.
- Never tick a checklist item, scorecard row or gate that you did not verify in the running game.
- Never touch files another agent owns without taking ownership first.
- Never stop mid-pipeline to ask a question the docs answer.

**Done when:** every card you touched is verified and ticked, STATE is current, the next card is obvious, and your report separates Verified, Partial and Unverified.
