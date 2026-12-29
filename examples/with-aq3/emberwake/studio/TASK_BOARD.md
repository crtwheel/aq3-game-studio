# Task Board — Emberwake

## M0 Intake
- [x] T-01 Fill GAME_BRIEF.md (identity sentence, three pillars, recipe, references, non-goals)
- [x] T-02 Run `studio.mjs doctor`, record routes in STATE, confirm 2D starter boots (starter supplied and read)

## M1 Design
- [x] T-03 Fill GAME_DESIGN.md (loop, verbs with numbers, enemies, pacing, screens, win/lose, onboarding)
- [x] T-04 Fill ART_BIBLE.md (palette hexes, look recipe, light, shapes, UI style, asset list, review sheet)
- [x] T-05 Fill TECHNICAL_PLAN.md and rewrite this board as concrete M2–M7 cards

## M2 Greybox
- [x] T-06 Implement move, flare and dash with feel numbers (buffer 0.12 s, hit-stop 60 ms, shake, i-frames 0.8 s)
- [x] T-07 Implement Gloomling, Wisp and Brute with tells, plus win/lose/restart rules and six-night pacing
- [ ] T-08 Playtest in browser: start → move → act → pause → resume → win → lose → restart; zero console errors (parent QA)

## M3 Production
- [x] T-09 Generate and palette-lock backdrop and title key art with `media_prep.py plate`
- [x] T-10 Generate sprites (keeper, gloomling, wisp, brute, cinder), key with `media_prep.py key`, register in manifest
- [x] T-11 Add code-drawn FX (flare crescent, ember glow, particles, afterimages) and wire them to events

## M4 Integration & juice
- [x] T-12 Replace starter content: Emberwake rules, arena, sorting, hit-stop, combo, cinders, HUD
- [x] T-13 Finish title, how-to, pause, settings, results, credits and narrow layout
- [ ] T-14 First-impression review: screenshots vs ART_BIBLE; fix the worst gap (parent QA)

## M5 Audio
- [x] T-15 Fill AUDIO_SHEET.md; generate/download music, ambience and 12 cues into assets/audio
- [x] T-16 Wire buses, sliders, mute and loops; code-level silent-button audit (ear check in parent QA)

## M6 QA & polish
- [ ] T-17 Run scripted playtest, manual matrix, perf run; log real evidence in QA_REPORT.md (parent QA)
- [ ] T-18 Pass P polish rounds; before/after notes in QA_REPORT.md (parent QA)
- [ ] T-19 `studio.mjs check` PASS with every gate row PASS and evidence; zero open S1/S2 bugs (parent QA)

## M7 Ship
- [ ] T-20 Capture screenshots in docs/, confirm README and STORE_PAGE match the build (parent QA)
- [ ] T-21 Clean-server test of the release folder; final check PASS; end-of-pass report (parent QA)
