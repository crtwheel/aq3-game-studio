# QA Report — {{TITLE}}

- Version: 0.1.0 · Date: {{DATE}} · Stack: {{STACK}}
- Validator: run `node scripts/studio.mjs check .` and paste the summary line under G8.

> Contract: every gate row below begins with `| G0 ` … `| G8 ` and must read `PASS` with evidence of 8+ characters before release. While a gate is open, leave it `PENDING`; if it fails, write `FAIL` and describe the bug. `studio.mjs check` fails on missing rows, non-PASS statuses or short evidence. Never write PASS without evidence you actually collected.

## Gate results

| Gate | Status | Evidence |
| --- | --- | --- |
| G0 Completeness | PENDING | |
| G1 Build and boot | PENDING | |
| G2 Core loop | PENDING | |
| G3 Art direction | PENDING | |
| G4 Game feel | PENDING | |
| G5 Audio | PENDING | |
| G6 UI/UX and a11y | PENDING | |
| G7 Performance | PENDING | |
| G8 Release package | PENDING | |

### Gate notes (what evidence goes where)

- **G0 Completeness:** every screen, verb, enemy and state in GAME_DESIGN exists; links to the content checklist.
- **G1 Build and boot:** zero console/page errors; title screenshot at 1440×900 and 500×693.
- **G2 Core loop:** scripted playtest output: start → move → act → pause → resume → win → lose → restart.
- **G3 Art direction:** screenshots reviewed against ART_BIBLE at game size; no placeholder shapes or text.
- **G4 Game feel:** feedback card for every verb; buffer, hit-stop, shake, i-frames values verified.
- **G5 Audio:** cue sheet complete; every button and event audible; sliders and mute verified.
- **G6 UI/UX and a11y:** keyboard focus, touch targets, reduced motion, pause, restart, narrow layout.
- **G7 Performance:** measured fps over 5 s and heap over a 60 s run (and draw calls for 3D).
- **G8 Release package:** `studio.mjs check` PASS after the final edit; README, credits, licenses, manifest valid.

## Verified

- {{VERIFIED_ITEM}}

## Partial

- {{PARTIAL_ITEM}}

## Unverified

- {{UNVERIFIED_ITEM}}

## Bugs

| ID | Severity (S1–S4) | What | Status |
| --- | --- | --- | --- |
| {{BUG_ID}} | {{BUG_SEVERITY}} | {{BUG_TEXT}} | open |

## Test runs

| When | What ran | Result | Evidence file |
| --- | --- | --- | --- |
| {{RUN_DATE}} | {{RUN_NAME}} | {{RUN_RESULT}} | {{RUN_EVIDENCE}} |
