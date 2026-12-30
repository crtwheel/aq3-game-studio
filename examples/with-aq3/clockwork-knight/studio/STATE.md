# STATE — Clockwork Knight

- Milestone: M7 Ship complete — v1.1.0; Pass P rounds 1–3 done; scorecard 4.0/5, validator PASS
- Stage: finished small game (release), all 12 floors cleared by scripted real input; evidence current 2026-12-30
- Top task: none blocking. Next (optional): P44 NEW BEST particle burst + mid-run notice; trials/daily seed; parallax; hardware GPU + Firefox/Safari pass
- Last verified: 2026-12-30 — playtest 35/35 (0 errors, 59 ms to control, 19 ms retry), floors 5–12 real-input clears 1 attempt each (`qa-out/floors.json`), fps title 56 / floors 58–60 / narrow 60, soak 60 fps + heap 4.3→3.2 MB, audio probe 14 decoded, capture 0 errors + reduced-motion proof, `studio.mjs check` PASS 0 failures
- Routes: images=host generate_image + media_prep.py; fx=procedural code FX (pixelfx not installed); music/sfx=synthesized via qa/audio_synth.py (host sound tools unavailable); video=none; browser=local headless Chromium 131 via Playwright + sysroot libs in `../.qa-tools` (preview links were unavailable to the subagent)
- Facts:
  - Logical 480×270 canvas, 12 rooms in ROOMS (src/main.js), player box 10×18, run limit 240 s, pickup radius 18
  - Settings key `aq3.clockwork-knight.settings.v1`; save key `aq3.clockwork-knight.save.v1` → { bestTime, bestShards, wins, runs, seenHowto }
  - Tuning: speed 150, accel 1400, airMul 0.7, airDrag 1.1, jump 280, rise 950 (×0.8 while held), fall 1350, cut −140, buffer 0.12, coyote 0.10, dash 320×0.16 s, cd 0.35, grace 0.06, crumble 0.55/2.5, respawn 0.4, i-frames 0.8
  - Results ritual (`src/ui.js`): count-up 700 ms, stamp 760 ms, done 1150 ms; skip accepted after 0.3 s via Enter/Space or backdrop click; Play again focused at settle
  - Hints: `HINTS` floors 1–6, 6 s each, hide when the verb is used; first run opens How to play once (`seenHowto`)
  - Audio: `CUE_ALIAS` click→ui_click, back→ui_back; `setMusicIntensity` low-pass 900 Hz→20 kHz from floor 9; `duckMusic` −3 dB 0.4 s / back 0.6 s; ±3–7 % pitch variation; pause cue then suspend after 160 ms
  - Render: title drift/zoom + glint; late-floor (9–12) warm tint; grain 14/255×0.7 in play only; 1.03 zoom punch during 260 ms clear freeze; mounted hand hubs
  - Assets: 19 in manifest (5 images + 14 audio), ≈ 0.97 MB; runtime 8 files, 5,385 code lines
  - Test hook: `window.__aq3` → ready, state, paused, snapshot (floor, shards, time, x, y, onGround, airDash, dashCd, sawX, handAngles, movers, musicIntensity, resultsAnimating, retryMs, banner …), start, press, warp(floor,{x,y}), win, lose, skipResults
- Parked ideas: wall-jump, boss floor, time-trial ghosts, trials/challenges, daily seed, share line, parallax plate layers
- Known limits: scripted floor clears (no single continuous 12-floor human run or timing study); audio unheard by ear (synthesised, 38.4 s loop); headless Chromium software rendering only (no GPU/Firefox/Safari/physical touch/gamepad); checklist 47/60 with P44 (NEW BEST particles / mid-run notice) and five SHOULD/NICE gaps open
- Next: optional polish backlog above; otherwise ship
