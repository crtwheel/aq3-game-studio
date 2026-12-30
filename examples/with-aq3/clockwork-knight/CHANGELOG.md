# Changelog — Clockwork Knight

## [1.1.0] — 2026-12-30

### Added
- Results ritual: time and shard count-up (700 ms), NEW BEST stamp with ring pulse and chime (760 ms), rank medal pop, next-goal line and progress bar for wins and losses; Enter/Space or a backdrop click skips after 0.3 s; Play again is focused when the ritual lands (total 1.15 s).
- First-run How to play opens once (saved as `seenHowto`); one short contextual hint per floor 1–6 (`HINTS`) until the verb is used; floor-1 banner sub-line "Climb 12 floors · ring the bell".
- Win and lose beats: on-screen banner, flash / red vignette, half-time lose beat, music duck −3 dB, floor-clear zoom punch (1.03) under the 260 ms clear freeze.
- Scene wipes (280 ms, 170 ms on retry), 140 ms overlay exit fades, HUD stagger-in (180 ms), pause cue, button hover lift and press scale, title primary pulse, title glint sweep and slow key-art drift, version in the footer.
- Music opens a low-pass from 900 Hz to 20 kHz over ~1.5 s from floor 9 (`setMusicIntensity`); `ui_click` / `ui_back` MP3s now play through `CUE_ALIAS`; ±3–7 % pitch variation on jump, dash, land, shard, clear.
- Shard pickup fly-in (180 ms), larger pickup radius (18 px), ambient dust in play, idle breathing bob, static film grain at 3.8 % peak, warmer light and brighter embers on floors 9–12, mounted clock-hand hubs (rod + ceiling/platform bracket).
- QA: `qa/floors.mjs` (floors 5–12 real-input clears), `qa/capture.mjs` (final screenshots + proof frames), expanded `qa/playtest.mjs` (35 checks), `studio/POLISH_LOG.md`.

### Changed
- Playtest flow starts with the first-run How to play (Play → How to play → Play); results checks read the settled state after the count-up.
- Credits copy now states that music and SFX were synthesised with numpy + ffmpeg (not the host sound tools).
- Narrow HUD pause button 40 → 44 px; title Settings button given a dark backing for contrast over the clock face; Pause screen lists the real controls.

### Fixed
- Floating clock-hand hubs (old B-04) now hang from a rod and bracket.
- Hand-tip glow and other pulses now hold still under Reduced motion.
- Floors 5–12 proven with real keyboard input (old B-05): floor 12 reaches the bell hatch and triggers the win without hooks.

### Known limits
- Floors 1–4 cleared in one continuous real-input run; floors 5–12 each cleared from a fresh floor start (no single uninterrupted 12-floor run or human timing study); win/lose also exercised via hooks.
- Audio is synthesized and was verified decoded/playing by probe and peaks, not listened to by ear; music loop is 38.4 s.
- Tested only in headless Chromium (software rendering) at 1440×900 and 500×693; no hardware GPU, Firefox, Safari, physical touch device or gamepad test.
- Craft checklist 47/60, MUST 37/38 — not built: NEW BEST particle burst and mid-run notice (P44), multi-layer parallax, local trials, daily seed, copy-result line.
- Scorecard 4.0/5 (lowest: Audio 3, Originality 3) — meets the skill's 4.0 bar; see `studio/QA_REPORT.md`.

## [1.0.0] — 2026-12-29

### Added
- Twelve single-screen floors (The Gate, First Teeth, Crumbling Landing, Pendulum, Gear Works, Crossfire, Clock Hands, The Long Fall, Escapement, Collapse, Mainspring, The Bell) with exit hatches and one optional cyan shard per floor.
- Mainspring Dash: 0.16 s invulnerable dash, one air dash per jump, 0.35 s ground cooldown, afterimages and trail.
- Hazards and platforms: patrolling gear saws, rotating clock hands, gear spikes, crumbling brass plates (0.55 s delay, 2.5 s respawn) and moving gear platforms/lifts.
- 4:00 run clock with lose state at 4:00, Gold / Silver / Bronze / Brass cog ranks, best time and best shard count saved in local storage.
- Screens: title (key art), how to play (3 cards), HUD, pause, settings (master/music/SFX volume, screen shake, reduced motion), credits, win and lose results, loading and error states.
- Touch controls (dynamic stick, JUMP 82 px, DASH 62 px), keyboard controls and standard gamepad mapping.
- 5 generated image assets, 14 synthesized audio files (38.4 s music loop, 8 s ambience loop, 12 SFX), 19 assets registered in `assets/manifest.json`.
- QA tooling: `qa/playtest.mjs` (23 checks), `qa/audio_synth.py`, `qa-out/` evidence, capsule (`docs/capsule.webp`), WebP screenshots.

### Changed (during the build)
- Starter retuned from top-down arena to side-view platformer: ground acceleration 2400 → 1400 px/s², air control 65 % → 70 %, air drag 0.35 → 1.1 /s (air steering and shorter hops became controllable).
- Crumbling platforms widened to 68–72 px on floors 3 and 10; lift on floor 6 widened to 60 px; floor 9 now starts on the lift; floor 10 ledge moved to match the widened plates.
- Hero got a warm additive rim glow so the 17×28 sprite reads on the dark plate.
- Removed `backdrop-filter: blur` from HUD clusters/modal panels and the large canvas drop shadow: software-rendered fps rose from 32–56 to 54–60 across title, gameplay and narrow layouts.

### Fixed
- Vertical lift rising under the player pushed the hero sideways (X collision treated the 1 px rise as a wall); X resolution now ignores surfaces at or just above the feet.
- Starter save/settings keys (`aq3.starter2d.*`) did not match the documented `aq3.<slug>.*` contract; now `aq3.clockwork-knight.*`.

### Known limits
- Floors 5–12 and win/lose states were verified through the test hook (`__aq3.warp`, `__aq3.win`, `__aq3.lose`), not a complete human run; floors 1–4 were cleared with real keyboard input.
- Audio is synthesized and was verified decoded/playing by probe and peaks, not listened to by ear.
- Tested only in headless Chromium (software rendering) at 1440×900 and 500×693; no hardware GPU, Firefox, Safari, physical touch device or gamepad test.
- Scorecard average 3.6/5 in `studio/QA_REPORT.md` — below the skill's 4.0 sign-off bar; release candidate.
