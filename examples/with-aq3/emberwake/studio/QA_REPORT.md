# QA Report — Emberwake

- Version: 0.1.0 · Date: 2026-12-29 · Stack: Canvas 2D (480x270)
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

- Static syntax: `node --check` passes for `src/main.js`, `src/engine.js`, `src/input.js`, `src/assets.js`, `src/audio.js`, `src/ui.js`.
- Asset preparation: all seven images produced by `scripts/media_prep.py` (`key` for five sprites, `plate` for backdrop and key art) and reviewed at 3× sprite preview and 1×/2× plates; palettes match ART_BIBLE.md.
- Audio preparation: four loops (theme 48.9 s, fire 7.4 s) built with a numpy equal-power crossfade and checked with ffprobe; all 12 one-shot cues loudness-normalised and checked with ffprobe; no zero-length files.
- Manifest and docs: `studio.mjs check` reports 0 TOKEN, DOCS, MANIFEST, UNREGISTERED, PLACEHOLDER and EXTERNAL_URL failures; 21 manifest assets; the only remaining failures are the nine PENDING QA gate rows. UNUSED_ASSET warnings are expected because runtime code loads assets by id through `assets.js`.
- Code review of state transitions (title → howto/settings → play → pause/settings/howto → results → play/title), visibility pause, input clearing on state changes, and `win()` / `lose()` routing through `beginFinish()`.

## Partial

- Balance of nights 4–6 (Brute charges plus Wisp bolts) is tuned on paper only: 14 HP Brutes, 2.5 s breathers, +4 warmth per held night and per cinder; it needs a real playthrough to confirm a fair first-time win rate.

## Unverified

- No browser run has been done by the author of this build: rendering, the title key art overlay, HUD at 1440×900 and 500×693, console errors, frame rate and memory were not observed.
- Audio was not heard: buffer decode, loop seams, relative loudness and the silent-button audit still need an ear check in a browser.
- Touch stick, Flare / Dash buttons and gamepad input have not been exercised.
- Win and lose results screens, best-score persistence, settings persistence across reload, and the `win()` / `lose()` hooks have not been exercised in a browser.

## Bugs

| ID | Severity (S1–S4) | What | Status |
| --- | --- | --- | --- |
| BUG-01 | S3 | Mouse aim is active for 2.5 s after any pointer movement on the canvas; a keyboard player who brushes the mouse may flare toward the cursor once | open (by design; check feel in QA) |

## Test runs

| When | What ran | Result | Evidence file |
| --- | --- | --- | --- |
| 2026-12-29 | `node --check src/*.js` | pass (6 files) | terminal output |
| 2026-12-29 | `studio.mjs check examples/with-aq3/emberwake` | expected fail: 9 QA_GATE rows PENDING, 0 other failures, 21 UNUSED_ASSET warnings | terminal output |
| 2026-12-29 | ffprobe on all 14 audio files | pass: durations 0.5–53.9 s, no empty files | terminal output |
| 2026-12-29 | Browser playtest (title, play, flare/dash, pause, win, lose, restart, narrow, fps) | not run yet — parent QA | pending |
