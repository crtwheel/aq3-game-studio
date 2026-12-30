# Polish Log — {{TITLE}}

- Date started: {{DATE}} · Passes done: 0 (target: P1 Readability, P2 Feedback, P3 Character)
- Checklist: 0/60 · MUST 0/43 · Open gaps: <none / list>
- Manual: `references/aaa-craft.md` (anchors A1–A9, details D01–D60, three-pass protocol, P01–P60 checklist)
- Before/after screenshots: `qa-out/polish-*.png`

## Passes

| Date | Pass | What was weak (seen in screenshot/playtest) | What changed (files/systems) | Evidence (before → after) | Result |
| --- | --- | --- | --- | --- | --- |
| <YYYY-MM-DD> | P1 Readability | <top 3 problems, ranked> | <the 3 fixes and where> | qa-out/polish-1-before.png → polish-1-after.png | <what now reads, gates re-checked> |
| <YYYY-MM-DD> | P2 Feedback | <top 3 missing channels or timings> | <the 3 fixes and values> | qa-out/polish-2-hit.png, -kill.png, -results.png | <measured numbers, gates re-checked> |
| <YYYY-MM-DD> | P3 Character | <top 3 weak anchors> | <the 3 fixes and copy> | qa-out/polish-3-title.png, -hero.png, -narrow.png | <scorecard average, gates re-checked> |

## Measurements

| Measure | Target | Observed | Where |
| --- | --- | --- | --- |
| Time to control after Play | ≤ 0.6 s | <n> s | playtest.json |
| Time to first kill | ≤ 5 s | <n> s (N/A if no combat) | playtest.json |
| Time to first reward | ≤ 10 s | <n> s | playtest.json |
| Input to first visible reaction | < 100 ms | <n> ms | playtest.json |
| Results full sequence | ≤ 1.8 s | <n> s | playtest.json |
| Retry to control | ≤ 1.5 s | <n> s | playtest.json |
| FPS at 1440×900 (5 s average) | ≥ 55, target 60 | <n> | playtest.json |
| Boot to ready | ≤ 300 ms | <n> ms | playtest.json |
| Polished scorecard (10 criteria) | ≥ 4.0, none < 3 | <n>/5 | QA_REPORT.md |

## Checklist copy (P01–P60)

Legend: **Y** = done with evidence (file or measurement named); **N/A** = the design has no such element (reason given); **OPEN** = not done (list under Open gaps and README Known limits).

| # | Status | Check | Evidence |
| --- | --- | --- | --- |
| P01 | | Button hover/focus visible in 80 ms; no layout shift | |
| P02 | | Press scale 0.96 + click on press; keyboard press matches | |
| P03 | | Every control has a click/back/tick cue | |
| P04 | | Primary button signature motion, off in reduced motion | |
| P05 | | Screens enter 180–220 ms / leave 120–160 ms, same direction | |
| P06 | | Focus opens on primary; Esc returns focus; Tab order visual | |
| P07 | | Settings preview sound/motion and save immediately | |
| P08 | | Logo glint every 6–8 s + parallax ≤ 6 px, off in reduced motion | |
| P09 | | HUD staggers in by 180 ms; hidden on Title | |
| P10 | | Count pulse 1.15→1 over 120 ms + colour flash | |
| P11 | | Title chip shows best/medal or "No runs yet" | |
| P12 | | Footer has version, sound line, Credits link at 500 px | |
| P13 | | Hook ≤ 8 words, verb-first | |
| P14 | | First-run How to play: auto once, ≤ 3 cards, skippable | |
| P15 | | One hint at a time, ≤ 64 chars, never after 20 s | |
| P16 | | First kill ≤ 5 s after control | |
| P17 | | First reward ≤ 10 s | |
| P18 | | Count-in or GO banner; control unlocks on GO | |
| P19 | | Goal visible at 1 s, then docked in HUD | |
| P20 | | Controls in How to play and Pause match real bindings | |
| P21 | | Feedback card complete for every verb | |
| P22 | | Hit: flash 70 ms, 3–5 sparks, ≤ 6 numbers, hit-stop 40–90 ms, pitch ±4–6% | |
| P23 | | Kill: 150–300 ms reaction, 8–14 particles, chime, pip flies 250 ms | |
| P24 | | Combo counter, callouts at 5/10/20, break feedback (if combo exists) | |
| P25 | | Pickup: magnet 64 px, 150–220 ms fly-in, sparks, pitch ladder, HUD pulse | |
| P26 | | Low health: vignette 0.35 at 1.2 Hz, heartbeat, low-pass 800 Hz, restores | |
| P27 | | Lose: 0.35 s slow-mo, stinger, 200 ms dim, results | |
| P28 | | Win: 0.6 s slow-mo, 20–30 particles, fanfare 1.2–2 s, results | |
| P29 | | Spawn telegraph 0.45 s (0.9 s heavy), no damage during, 80 px clear | |
| P30 | | Enemy wind-up 0.35–0.6 s with pose/sound; damage on contact | |
| P31 | | Idle life: player breathe/blink, enemy sway | |
| P32 | | Near-miss sparks + whoosh, cooldown ≥ 0.5 s | |
| P33 | | Floating +N rises 24 px over 500 ms; pool cap 8 | |
| P34 | | Signature moment: zoom 1.03, hit-stop 120–180 ms, unique sound | |
| P35 | | Ambient layer: 12–24 particles, 4–12 px/s | |
| P36 | | Parallax 0.25×/0.5×/1× or 3D fog + 2 landmark distances | |
| P37 | | Light flicker 2–4% at 3–7 Hz, static in reduced motion | |
| P38 | | Step dust, 4–6 dash afterimages for 0.2 s, landing puff | |
| P39 | | ≥ 2 world reactions (grass, embers, squish, props) | |
| P40 | | Music lifts at 75% (low-pass 800 Hz→20 kHz 1.5 s, stem or +2 dB) and resolves | |
| P41 | | Vignette ≤ 25%, grain ≤ 4%, off or halved in reduced motion | |
| P42 | | Results total ≤ 1.8 s, skippable after 0.3 s | |
| P43 | | Next-goal line + bar on win and lose | |
| P44 | | NEW BEST stamp 220 ms + 10–16 particles + chime; mid-run notice once | |
| P45 | | One useful stat besides score | |
| P46 | | 3–5 local trials saved; badge on Title | |
| P47 | | Daily run seeded by date; separate best chip | |
| P48 | | Copy result copies the share line; "Copied" 1.2 s; no network | |
| P49 | | Retry to control ≤ 1.5 s via Enter/Space/R | |
| P50 | | Corrupt storage resets to defaults, 0 errors | |
| P51 | | Silent-button audit complete | |
| P52 | | Stingers duck music 3 dB over 0.4 s, restore 0.6 s | |
| P53 | | Frequent SFX vary by sample or ±4–6% pitch | |
| P54 | | Win, lose, pause, new-best, heartbeat stingers exist and decode | |
| P55 | | Music loop 40–60 s, seam ≤ 50 ms, fades, unlock on first gesture | |
| P56 | | First paint ≤ 300 ms or logo + progress at 1 s; error state has Reload | |
| P57 | | Reduced motion removes shake/FOV/parallax/flicker/sweep, keeps core feedback | |
| P58 | | 500×693 playable, targets ≥ 44 px, pause/mute visible, no overflow | |
| P59 | | Credits: warm line, licenses, AI note, Back focused, one click from Title | |
| P60 | | Copy proofread: 0 placeholders, title ≤ 24 chars, world words consistent | |

## Open gaps

- <unticked items, with one line each and whether they are listed in README Known limits>
