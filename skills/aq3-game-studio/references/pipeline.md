# Pipeline — milestones, task cards, state and delegation

**Use when:** running any production, resuming work, splitting a big wish into tasks, or delegating to subagents.
**Read this with:** SKILL.md (rules), playbooks.md (commands), weak-model-protocol.md (small models), qa-gates.md (release gates).

The pipeline exists so that nobody — human or model — has to keep the whole game in their head. The game's facts live in files. You move one task card at a time from left to right, verify it, and write down what happened.

## 1. The files in a game project

```
<game>/
  index.html               entry (starter)
  src/                     engine, game, audio, input, assets, ui (starter modules)
  assets/
    manifest.json          every runtime asset: id, path, type, source, license, notes
    audio/ img/ ...        the assets themselves
  vendor/                  pinned libraries (three.module.min.js for 3D)
  studio/
    GAME_BRIEF.md          identity sentence, pillars, recipe, references, non-goals
    GAME_DESIGN.md         loop, verbs, enemies, progression, screens, content, numbers
    ART_BIBLE.md           palette, look recipe, light, shapes, UI style, asset list
    TECHNICAL_PLAN.md      stack, resolution, file map, save keys, test hooks
    AUDIO_SHEET.md         cue sheet: id, event, file, source, loop, gain
    TASK_BOARD.md          ordered task cards (M2 → M7)
    STATE.md               current milestone, last verified build, top task, facts, limits
    QA_REPORT.md           gate table G0–G8, Scorecard, Verified / Partial / Unverified, bugs
    POLISH_LOG.md          three polish passes (P1–P3), measurements, P01–P60 checklist
    STORE_PAGE.md          release copy + commercial check (M7)
    MARKETING.md           tags, clip scripts, creator outreach, metrics (M7 / AQ3 SELL)
    CREDITS.md             sources, licenses, provenance
  README.md                how to play and run
```

Rules: `assets/manifest.json` is the only truth about assets. If a file is not in the manifest, it does not exist for the game. If an asset is in the manifest, the file exists and has a source and license. `studio/QA_REPORT.md` is the only truth about release readiness.

## 2. Milestones

| Milestone | Goal | Key tasks | Exit gate |
|---|---|---|---|
| **M0 Intake** | Know what you are making and why | title, recipe, identity sentence, pillars, references, platform, non-goals; `studio.mjs doctor`; scaffold | Brief complete; stack chosen |
| **M1 Design** | Decide everything before building | loop; verbs table with numbers; enemy/obstacle table; progression and pacing; screen list; content list; win/lose; ART_BIBLE; TECHNICAL_PLAN; TASK_BOARD | A developer could build from the docs without asking a question |
| **M2 Greybox** | A playable core that is already fun | starter runs; movement and primary verb; one enemy/obstacle; win/lose; restart; pause; test hook; feel numbers | Scripted playtest passes; zero console errors; first-impression test on greybox is "I want another go" |
| **M3 Production** | Replace greybox with finished, outsourced art | key art/plate; sprites; keying and palette lock; FX; pickups; manifest entries; reviews at game size | Every briefed asset exists and is registered; no placeholder shapes left on screen |
| **M4 Integration** | Make it look and feel like one game | art wired; FX on events; particles; light overlay; camera; HUD; title; how-to; pause; settings; results; narrow layout; aaa-craft presentation anchors A1–A9 and the 12 weak-model musts (§6.1) | All screens exist; title-to-gameplay screenshot matches ART_BIBLE; anchors have proof screenshots |
| **M5 Audio** | Give it a voice | cue sheet; music and ambience loops; SFX; UI cues; buses and sliders; mute; loop seams; silent-button audit | Every cue wired and audible; audio settings persist |
| **M6 QA & polish** | Find and kill every unfinished edge | gates G0–G8; scripted playtest; manual matrix; perf run; accessibility; the three-pass polish protocol and P01–P60 checklist (aaa-craft.md); POLISH_LOG.md; scorecard; validator | Every gate PASS with evidence; scorecard average ≥ 4.0 with nothing below 3; validator PASS; no bug above severity 2 |
| **M7 Ship** | Make it presentable | README/store page; commercial check (commercial.md) + MARKETING.md; screenshots; capsule; credits; licenses; changelog; clean-server test | Validator PASS after final edit; release package complete; revenue limits stated honestly |

Do not skip forward: art before a fun greybox wastes assets; audio before screens exist hides missing cues; release checks before polish only certify an unfinished game.

## 3. Task cards

Every board item is one card, small enough for one focused pass (≤ 30 minutes of work) and owned by one agent.

```
### T-12 · Add dash with i-frames and trail
- Owner: gameplay
- Read: src/game.js (player update), game-feel.md (dash numbers), ART_BIBLE (accent colour)
- Do: Shift/right-click triggers 0.18 s dash at 3.2× speed, 0.9 s cooldown, i-frames 0.16 s,
  spawn 6 afterimage sprites, screen shake 0.12, sound sfx_dash, touch button DASH.
- Avoid: changing movement speed; touching HUD; adding new assets beyond the trail sprite.
- Verify: scripted move+press Shift → x displacement ≥ 48 px in 0.2 s; cooldown blocks second dash;
  screenshot shows trail; no console errors.
- Done: [ ] code  [ ] wired  [ ] verified  [ ] STATE updated
```

Card rules: one owner, one outcome, named files, named verification. If a card cannot be verified by a command, a screenshot or a direct look, rewrite it until it can. Split cards that touch more than 3 files or take more than a few passes.

## 4. The session loop

```
1. READ     studio/STATE.md  →  top task in TASK_BOARD.md  →  files it names
2. PLAN     three lines: what changes, what proves it, what could break
3. BUILD    make the smallest complete change for the card
4. VERIFY   run the card's verify step; screenshot if visual; check console
5. RECORD   tick the card, update STATE (facts only), note limits in QA_REPORT if relevant
6. NEXT     if the milestone exit is met, start the next milestone's first card; else next card
```

- **WIP = 1.** One card in progress. Do not start a second card "while waiting".
- **Verify before recording.** A card is not done because code was written. If verification fails, fix and re-verify; if it fails twice for the same reason, switch to the fallback ladder and say so in STATE.
- **Keep moving.** Do not ask the user for permission mid-pipeline. Ask only when a missing decision changes the product and the docs give no default.
- **No rush.** There is no quota or time limit. If a pass needs 20 cards, it needs 20 cards.

## 5. STATE.md — the memory that survives

Keep it under 40 lines. Facts, not a diary.

```
# STATE — Emberwake
Milestone: M4 Integration (in progress)
Stage: playable — title, play, pause, game over; art integrated; audio pending
Top task: T-19 (wire wave horn + dawn music)
Last verified: 2026-12-29 — scripted playtest PASS, 0 console errors, 58 fps avg
Facts:
- Logical 480x270 canvas, integer scale; UI is DOM over canvas
- Ember at (241, 201); arena ellipse centre (241, 203) rx 182 ry 52
- Settings key aq3.<slug>.settings.v1; save key aq3.<slug>.save.v1 (e.g. aq3.emberwake.save.v1)
- Audio: 14 cues; sfx_dash and ember-horn still missing files
Known limits:
- Brute pathing walks straight through the fire ring (acceptable, reads as charge)
Next: M5 audio, then M6 gates
```

Update it at the end of every card batch, before context can be lost. On resume, STATE + TASK_BOARD are read first and are enough to continue.

## 6. Context hygiene

- Read only the files the current card names. Do not read the whole project to "get oriented" after M1.
- One reference at a time: the card says which manual applies.
- Do not paste long files into notes; cite paths and line numbers.
- When a fact matters for later cards (coordinates, keys, colours, timings), write it to STATE or the design docs, not only into chat.
- If the context feels full, finish the card, update STATE, and continue from STATE.

## 7. Delegation (subagents and specialist skills)

You are the director. Delegate work that is independent, file-separated and clearly specifiable; do the integration yourself.

**Delegate when:** assets can be generated in parallel; a self-contained module (audio manager, level data, settings UI) has a fixed interface; an independent review or playtest is needed; research for references is parallel.

**Do not delegate when:** the change touches the same file as your own work; the task is the core loop design; the interface is not yet decided; a short card is faster to do than to brief.

**Brief template (every delegation):**

```
You own: <exact files>. Do not touch: <other files/departments>.
Read first: <paths — just what is needed>.
Goal: <one sentence>. Identity lock: <the game's style in 2–3 lines>.
Do: <numbered concrete steps>.
Acceptance: <commands, numbers, screenshots — observable checks>.
Report: files changed, evidence, anything unverified.
```

- Give each agent **one** clear deliverable and non-overlapping file ownership. Never two writers on one file.
- Parallelize generation and independent modules; keep integration and final verification in your own hands.
- Check every report against the acceptance criteria. Do not accept "done" without evidence. If an agent's output is weak, fix it yourself or re-brief with a tighter spec.
- Use a fresh agent (no knowledge of your reasoning) for `AQ3 REVIEW` / QA when available: it finds what the author misses.
- Integrate incrementally: one delegation at a time into a running build; run the playtest after each merge.

## 8. Failure handling

| Situation | Action |
|---|---|
| A specialist skill or tool is missing | Check `studio.mjs doctor`; install if allowed and quick, otherwise take the fallback ladder in department-map.md and record it |
| A tool fails twice | Fallback route; do not retry the same call a third time |
| A verify step fails | Fix the first failure only; re-run; do not "fix" multiple things at once |
| Art looks wrong at game size | Regenerate once with a tighter prompt, or switch route; never ship it as "good enough" |
| Time or context is short | Update STATE, leave the board tidy; the next pass resumes exactly here |
| Scope starts growing | Put the idea in STATE under "Parked ideas"; do not build it in this release |

## 9. Definition of done (project)

- Every screen, verb, enemy and state in GAME_DESIGN exists and is reachable.
- Every asset is registered with source and license; no placeholder shape or lorem text ships.
- Every cue in AUDIO_SHEET is wired; every button has feedback.
- G0–G8 are PASS in QA_REPORT with real evidence; the scorecard average is ≥ 4.0 with no criterion below 3; `studio.mjs check` prints PASS.
- `studio/POLISH_LOG.md` records the three polish passes, the measurements and the P01–P60 checklist; unticked MUST items are listed under Known limits.
- The commercial check and release files (STORE_PAGE.md, MARKETING.md) are filled or the report says why the game is not for sale.
- The end-of-pass report lists Verified, Partial and Unverified items honestly.
- A fresh static server serves the folder, and the game runs from title to results without a console error.

**Done when:** the current milestone's exit gate is met with evidence, STATE and TASK_BOARD reflect reality, and the top open card is clear enough for another agent to pick up.
