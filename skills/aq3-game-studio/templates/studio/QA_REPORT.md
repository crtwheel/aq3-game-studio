# QA Report — {{TITLE}}

- Version: 0.1.0 · Date: {{DATE}} · Stack: {{STACK}}
- Validator: run `node <skill-dir>/scripts/studio.mjs check .` from the game folder and paste the summary line under G8. `<skill-dir>` is the folder that holds `SKILL.md` (for example `~/.agents/skills/aq3-game-studio`).

> Contract: every gate row below begins with `| G0 ` … `| G8 ` and must read `PASS` with evidence of 8+ characters before release. While a gate is open, leave it `PENDING`; if it fails, write `FAIL` and describe the bug. Never write PASS without evidence you actually collected.
>
> While the game is still being built, run `studio.mjs check . --wip`. In that mode open `PENDING`/`FAIL` gates, unfilled doc tokens and a scorecard below the bar are warnings, not failures; runtime-file tokens, manifest errors and placeholders still fail. Without `--wip`, `check` fails on missing rows, non-PASS statuses, short evidence, a scorecard average below 4.0 or any criterion below 3.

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
- **G3 Art direction:** screenshots reviewed against ART_BIBLE at game size; no placeholder shapes or text; polish checklist score (aaa-craft.md).
- **G4 Game feel:** feedback card for every verb; buffer, hit-stop, shake, i-frames values verified; polish checklist score.
- **G5 Audio:** cue sheet complete; every button and event audible; sliders and mute verified.
- **G6 UI/UX and a11y:** keyboard focus, touch targets, reduced motion, pause, restart, narrow layout.
- **G7 Performance:** measured fps over 5 s and heap over a 60 s run (and draw calls for 3D).
- **G8 Release package:** `studio.mjs check` PASS after the final edit; README, credits, licenses, manifest valid.

## Scorecard (qa-gates.md §6)

Score 1–5 after the gates pass. Release threshold: average ≥ 4.0 and no criterion below 3. The validator reads the `Average: N.N / 5` line and any score below 3 in this table. One sentence or file of evidence per row.

| Criterion | Score (1–5) | Evidence |
| --- | --- | --- |
| First impression | | |
| Art direction | | |
| Game feel | | |
| Audio | | |
| UI/UX | | |
| Content and pacing | | |
| Originality | | |
| Accessibility | | |
| Technical | | |
| Polish and finish | | |

**Average: 0.0 / 5** — lowest: <criterion>.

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

## Polish

- Three-pass polish protocol (P1 Readability, P2 Feedback, P3 Character), measurements and the P01–P60 checklist: `studio/POLISH_LOG.md` (manual: `references/aaa-craft.md`).
- Passes done: <n> · checklist: <done>/60 · MUST: <done>/43 · open gaps: <none / list>.

## Test runs

| When | What ran | Result | Evidence file |
| --- | --- | --- | --- |
| {{RUN_DATE}} | {{RUN_NAME}} | {{RUN_RESULT}} | {{RUN_EVIDENCE}} |
