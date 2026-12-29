# Task Board — Skyshard

## M0 Intake
- [x] T-01 Scaffold from the AQ-3 3D starter (`studio.mjs new … --3d`, `studio.mjs add three`), review starter files
- [x] T-02 Generate and process audio (11 cues) with the host sound tool and ffmpeg; register in manifest

## M1 Design
- [x] T-03 Fill GAME_BRIEF.md and GAME_DESIGN.md (flight numbers, 12 shards, 3 rings, fall/respawn, beacon, medals)
- [x] T-04 Fill ART_BIBLE.md (palette, lighthouse/skiff shapes, UI styles, asset list)
- [x] T-05 Fill TECHNICAL_PLAN.md (layout table, input map, save shape, test hook, budgets, risks)

## M2 Greybox
- [x] T-06 Extend the world to 4 shard islands + lighthouse island + 4 decor islands; add lighthouse geometry and beacon FX
- [x] T-07 Implement rings (plane-crossing test), shard anchors, beacon goal with locked/open states, early-beacon nudge
- [x] T-08 Implement fall (cloud sea / world edge), tumble, nearest-anchor respawn and blink invulnerability
- [x] T-09 Implement the finish beat, win/lose results, medal rule and save shape

## M3 Production
- [x] T-10 Skiff, shards, rings, trails, bursts, sky rays, clouds, crystal halos with the golden-hour palette
- [x] T-11 Rewrite DOM screens: title copy, howto, HUD ring pips + hint, toast, flash, medal, results tiles, credits
- [x] T-12 Wire audio: theme + wind ambience channels in audio.js, 9 SFX/UI ids, rising shard pitch, boost edge only

## M4 QA & polish (parent-run in browser)
- [ ] T-13 Browser boot check at 1440×900 and 500×693: zero console errors, title screenshot
- [ ] T-14 Scripted playtest: start → steer → boost → shard pickup → ring pass → fall/respawn → early beacon hint
- [ ] T-15 End states: `win()` medal for each tier, `lose()` time-up, best save and reload persistence
- [ ] T-16 Performance sample over 60 s (calls, tris, fps) and visual review against ART_BIBLE
- [ ] T-17 Fill QA_REPORT.md gates G0–G8 with evidence; any bug found goes in the Bugs table and is fixed

## M5 Ship
- [ ] T-18 Capture docs screenshots (`docs/shot-*.png`), fill STORE_PAGE screenshot table, README run notes
- [ ] T-19 `studio.mjs check` PASS after the final edit
