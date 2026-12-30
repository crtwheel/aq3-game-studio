# Task Board — Clockwork Knight

> One card in progress. A card is done only when its Verify step passed. Tick it, then update STATE.md.

## M0 Intake
- [x] T-01 Fill GAME_BRIEF.md (identity, pillars, recipe 2, references, non-goals) — verified: no tokens, studio.mjs check
- [x] T-02 Run `studio.mjs doctor`, record routes, scaffold `--2d --title "Clockwork Knight"` — verified: doctor output; image/fx/music/sfx routes recorded in STATE

## M1 Design
- [x] T-03 Fill GAME_DESIGN.md (loop, verbs with numbers, 3 hazards + 2 platform types, 12-room pacing table, screens, win/lose, ranks) — verified: read-through, numbers match CFG
- [x] T-04 Fill ART_BIBLE.md (palette hexes, HD pixel-art recipe, light, shapes, UI style, 5-image asset list, review sheet) — verified: every asset reviewed at game size
- [x] T-05 Fill TECHNICAL_PLAN.md and rewrite this board as concrete M2–M7 cards — this file

## M2 Greybox
- [x] T-06 Port starter from top-down arena to side-view platformer: gravity, jump (buffer/coyote/variable/apex), Mainspring Dash (i-frames, air charge, cooldown) — verify: playtest move/jump/dash checks
- [x] T-07 Implement 12 rooms, hazards (saws, hands, spikes), crumbles, movers, shards, exits, 4:00 timer, win/lose/ranks, full reset on respawn — verify: playtest floors 1–4 cleared by real input; warp loads 6–12; win/lose hooks
- [x] T-08 Scripted playtest: start → move → jump → pause → resume → win → lose → restart → reload — verify: 23/23 checks, 0 errors (`qa-out/playtest.json`)
- [x] T-08b Fix lift X-collision bug found on floor 9 (rising lift pushed hero sideways) — verify: warp 9 snapshot x 70, on lift y 210–215

## M3 Production
- [x] T-09 Generate key art + tower plate; palette-lock with `media_prep.py plate`; view at 480×270 — verified: title + gameplay screenshots
- [x] T-10 Generate knight, gear-saw, clock-door sprites; magenta spill cleanup; `media_prep.py key`; register in manifest — verify: asset previews on #0d1626, manifest 19 assets
- [x] T-11 Code FX (dust, landing, dash ghosts/trail, shard sparkle, death burst, clear flash, win confetti) and code-drawn shard/beams/hands/spikes (pixelfx not installed; image limit hit) — verify: screenshots 02–04, no placeholders

## M4 Integration & juice
- [x] T-12 Replace greybox: key art title, plate backdrop, hero rim glow, beams, hazards, shard, exit, HUD (floor pips, time, shards, dash/air-dash), floor banner — verify: `01-title.webp`, `02-gameplay.webp`
- [x] T-13 Title, how-to (3 cards), pause, settings, credits, results (win/lose/rank), loading + error copy, narrow layout — verify: playtest opens/closes panels; `05-narrow.webp`
- [x] T-14 First-impression review vs ART_BIBLE; tuned air drag, knight glow, banner — verify: 01–04 screenshots re-taken

## M5 Audio
- [x] T-15 Fill AUDIO_SHEET.md; host `make_music`/`make_sound` refused (allowance/rate limit) → synthesize 14 cues in `qa/audio_synth.py`; register in manifest — verify: ffprobe durations, volumedetect peaks
- [x] T-16 Wire music, ambience, SFX, UI clicks, synth fallbacks; sliders, mute-by-master, pause suspend; audio probe — verify: 0 ctx before gesture → 1 running, 14 decoded, loops + cues started, 0 warnings

## M6 QA & polish
- [x] T-17 Playtest 23/23, audio probe, 60 s soak; evidence in `qa-out/` — verify: logs listed in QA_REPORT
- [x] T-18 Pass P round 1 (feel, readability, fairness, edges) — verify: Pass P record in QA_REPORT
- [x] T-19 `studio.mjs check` PASS; fill G0–G8 with evidence; honest scorecard 3.6/5 (release candidate) — verify: `qa-out/check.log`
- [x] T-19b Pass P round 2 (v1.1.0): floors 5–12 cleared by scripted real input (`qa/floors.mjs`, 1 attempt each), hand hubs mounted, late-floor light + music lift, results ritual, first-run How to play + hints, wipes/glint/grain, scorecard 4.0/5 — verified: `qa-out/floors.json`, `playtest.json` 35/35, `capture.json`, `POLISH_LOG.md`
- [x] T-19c P44 partial: NEW BEST stamp + ring + chime + medal pop done; particle burst + mid-run notice still open — verified: `10c-results-stamp.png`
- [ ] T-19d Optional backlog: NEW BEST particle burst and mid-run notice (P44), 3-layer parallax (P36), local trials (P46), daily seed (P47), share line (P48), count-in banner (P18)

## M7 Ship
- [x] T-20 README/store page, capsule (`docs/capsule.html` → `capsule.webp`), 9 WebP screenshots, CREDITS (root + studio), LICENSE, CHANGELOG 1.1.0 — verified: files exist, links resolve, no tokens
- [x] T-22 Release v1.1.0 docs: QA_REPORT rewrite (4.0/5 scorecard), POLISH_LOG (P01–P60), STATE, README/STORE_PAGE limits updated — verified: `studio.mjs check` PASS
- [x] T-21 Clean-folder test from `python3 -m http.server 3099`; final check PASS; end-of-pass report — verify: `qa-out/check.log`, `qa-out/playtest.log`
