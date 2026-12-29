# Task Board — {{TITLE}}

> One card in progress. A card is done only when its Verify step passed. Tick it, then update STATE.md.

## M0 Intake
- [ ] T-01 Fill GAME_BRIEF.md (identity sentence, three pillars, recipe, references, non-goals)
- [ ] T-02 Run `studio.mjs doctor`, record routes in STATE, confirm 2D/3D starter boots

## M1 Design
- [ ] T-03 Fill GAME_DESIGN.md (loop, verbs with numbers, enemies, pacing, screens, win/lose, onboarding)
- [ ] T-04 Fill ART_BIBLE.md (palette hexes, look recipe, light, shapes, UI style, asset list, review sheet)
- [ ] T-05 Fill TECHNICAL_PLAN.md and rewrite this board as concrete M2–M7 cards (each ≤ 30 minutes)

## M2 Greybox
- [ ] T-06 Implement the signature verb with feel numbers (buffer, hit-stop, shake, i-frames)
- [ ] T-07 Implement the first enemy/obstacle and the win/lose/restart rules
- [ ] T-08 Playtest: start → move → act → pause → resume → win → lose → restart; zero console errors

## M3 Production
- [ ] T-09 Generate key art or the main plate; palette-lock it; view it at game size
- [ ] T-10 Generate sprites (hero, enemies, pickups); key, desize, palette-check, register in manifest
- [ ] T-11 Add FX (pixelfx or generated sheets), wire to events, register and credit

## M4 Integration & juice
- [ ] T-12 Replace greybox art, wire particles, light overlay, camera feel, HUD
- [ ] T-13 Finish title, how-to, pause, settings, results, credits screens; narrow layout
- [ ] T-14 First-impression review: screenshot vs ART_BIBLE; fix the worst gap

## M5 Audio
- [ ] T-15 Fill AUDIO_SHEET.md; generate/download music, ambience, SFX, UI cues into assets/audio
- [ ] T-16 Wire buses, sliders, mute, loops; run the silent-button audit

## M6 QA & polish
- [ ] T-17 Run scripted playtest, manual matrix, perf run; log real evidence in QA_REPORT.md
- [ ] T-18 Pass P polish rounds (feel, readability, art, UI, audio, edges, perf); before/after screenshots
- [ ] T-19 `studio.mjs check` PASS; fill every gate row PASS with evidence; zero open S1/S2 bugs

## M7 Ship
- [ ] T-20 Write README/store page, capture screenshots, build capsule, fill CREDITS.md and licenses
- [ ] T-21 Clean-server test of the release folder; final check PASS; end-of-pass report
