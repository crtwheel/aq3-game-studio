# Postmortem — Clockwork Knight v1.0.0 (release candidate)

Shipped: not shipped — release candidate built 2026-12-29 in a small-model test run of AQ-3 Game Studio.
Folder: `runs/small-model-test/clockwork-knight/` · Size: ~1.0 MB runtime assets · 8 runtime files

## What was built
A 12-floor single-screen precision platformer (Canvas 2D, 480×270) with a Mainspring Dash, three hazard types, crumble plates, moving lifts, 12 optional shards, a 4:00 run clock, ranks and saved bests. Best feature: the title key art and one coherent brass/teal look across sprites, hazards, DOM UI and capsule. Evidence: 23/23 scripted checks, 0 console errors, 60 fps gameplay, validator PASS.

## What worked
- `studio.mjs new` gave a working loop, input, assets, audio, UI plumbing and test hook — keeping those and replacing only the gameplay half was fast and avoided re-solving audio unlock, focus, persistence and the test hook.
- The art bible palette + `media_prep.py key/plate` produced one coherent look from five generated images with almost no rework (one magenta-spill cleanup pass on the knight).
- Being forced to write a scripted playtest caught real bugs: the lift collision bug, a save-key mismatch and a too-tight landing window on floor 1.

## What failed or took too long
- The 2D starter is a top-down arena while the recipe was a side-view platformer; the "extend, do not rewrite" rule could not be followed literally and the UI template/strings needed a full copy rewrite.
- Host sound tools were rate-limited and the music allowance was exhausted; generating 14 cues moved into a custom numpy synth (disclosed).
- Browser QA was blocked: the cloud preview link said "Preview unavailable", the cloud browser blocks localhost, and local Chromium needed 120 Ubuntu packages extracted into a sysroot plus a fontconfig file to render text.
- Template commands (`node scripts/studio.mjs …`) and `media_prep.py --input` did not match the real CLI/tool arguments.

## Top five lessons for the next game
1. Add a platformer starter or a "starter is the wrong view" porting guide before routing "platformer" to the top-down starter.
2. Give the sound route a reliable offline fallback recipe (a small synth kit) and say so at M1, not at M5.
3. Playtest each floor with real input before calling the game done — hooks prove states, not fun.
4. Run the scorecard honestly: the gates passed mechanically while the scorecard sat at 3.6/5.
5. Make `studio.mjs check` and the templates agree on tool paths and arguments.

## Next version candidates (not promised)
- A pass on floors 5–12 with human timing; a third visual beat for floors 9–12; wall-jump or boss floor; time-trial ghosts; physical-device and GPU tests.

---

## After Pass P round 2 (v1.1.0, 2026-12-30)

The skill gained `references/aaa-craft.md` (reference DNA, A1–A9 anchors, D01–D60 details, three-pass polish protocol, P01–P60 checklist) and this game was used as the first real test of it. Applied as a second polish pass:

- **Readability (P1):** dark backing on the title's Settings button, goal sub-line on the floor-1 banner, staggered HUD arrival, clock-hand hubs hung from rods and brackets (closes B-04).
- **Feedback (P2):** results ritual (700 ms count-up, NEW BEST stamp + ring + chime, medal pop, next-goal bar, skip after 0.3 s, Play again focused, 1.15 s total), first-run How to play once, one hint per early floor, win/lose banners + flash + half-time lose beat + music duck, 280/170 ms wipes, pause cue, music low-pass opening from floor 9.
- **Character (P3):** title drift + glint + primary pulse + best chip + version footer; dust, idle breathing, shard fly-in, ±3–7 % pitch variation, 3.8 % grain, floor-clear zoom punch; warm light on floors 9–12; `qa/floors.mjs` clears floors 5–12 with real keyboard input, 1 attempt each (closes B-05; floor 12 reaches the bell without hooks).

Result: 35/35 playtest checks, 8/8 floor clears, 58–60 fps gameplay, 60 fps soak at every sample, 0 console errors. Honest scorecard 3.6 → **4.0/5** (lowest: Audio 3, Originality 3). Craft checklist **47/60**, MUST 37/38 — P44 (NEW BEST particle burst + mid-run notice) and five SHOULD/NICE items stay open and are listed in `studio/POLISH_LOG.md` and README Known limits. Remaining environment limits are unchanged: synthesized audio never heard by ear, headless Chromium only, no continuous 12-floor human run.

