# Store Page — Clockwork Knight

Version 1.1.0 · 2026-12-30

## Logline

Twelve floors. One winding clock. Climb before the tower falls.

## What you do

You are a tiny brass knight climbing a collapsing clock tower, one single-screen floor at a time. Jump gears and crumbling plates, dash straight through spinning saws and sweeping clock hands, and touch the clock door on each floor to climb. Ring the bell on floor 12 before the 4:00 run clock runs out — and pick up the cyan shard hiding on every floor.

## Three pillars

- **One screen, one problem** — twelve hand-authored single-screen floors, each with one clean jump-and-dash puzzle and a rising idea curve.
- **Mainspring Dash** — a 0.16 s invulnerable dash with one air charge per jump; dash through danger, land to refill it, chase the fastest time.
- **A tower that is collapsing** — a merciless run clock, crumbling brass plates, moving gear lifts and four cog ranks from Brass to Gold.

## How to play

1. Move with A/D or the arrow keys, jump with Space (tap for a hop, hold for a full jump) and dash with Shift.
2. Touch the glowing clock door at the top of each floor to climb. Hazards and falls rewind you to the floor start in 0.4 s.
3. Finish under 1:40 for Gold, 2:15 for Silver, 3:00 for Bronze. Collect optional cyan shards; best time and shard count are saved.

## Controls

| Action | Keyboard / mouse | Touch | Gamepad |
| --- | --- | --- | --- |
| Move / steer | A/D or ←/→ | left stick / pad | left stick / D-pad |
| Primary (jump) | Space, W, ↑, J or left click | JUMP button | A / RB |
| Dash | Shift, K or right click | DASH button | X / LB |
| Pause | Esc / P | pause button | Start |

## Features

- 12 single-screen floors with 12 shards, 12 exit hatches and a bell finale, each cleared by scripted real keyboard input.
- 3 hazard types (gear saws, rotating clock hands, gear spikes), crumbling gear plates and moving lifts.
- A results ritual: time and shards count up, NEW BEST stamp, rank medal and a next-goal bar; Enter skips it, Play again restarts in a blink.
- First-run How to play once, then one short hint per early floor until you use that move.
- 14 local audio files: a 38 s music-box theme that opens up as you near the bell, a clock-tower ambience loop and 12 sound effects.
- Touch controls, reduced motion, screen-shake toggle, volume sliders; runs offline in a desktop or mobile browser; no install, no account, no network calls at runtime.

## Screenshots

| File | Shows |
| --- | --- |
| `docs/screenshots/01-title.webp` | Title and key art |
| `docs/screenshots/02-gameplay.webp` | Floor 1 with the floor banner and HUD |
| `docs/screenshots/03-hero.webp` | Mainspring Dash through a gear saw on floor 2 |
| `docs/screenshots/04-escapement.webp` | Floor 9 — Escapement |
| `docs/screenshots/06-results.webp` | Win results: medal, NEW BEST, next goal |
| `docs/screenshots/07-lose.webp` | Lose results: the tower fell |
| `docs/screenshots/08-bell.webp` | Floor 12 — The Bell |
| `docs/screenshots/05-narrow.webp` | Narrow / touch layout at 500×693 |
| `docs/capsule.webp` | Capsule art with title lettering |

## Run it

```bash
python3 -m http.server 8080   # from this folder, then open http://localhost:8080
```

(Or any static file server from this folder; or `node <skill-dir>/scripts/studio.mjs serve <game-dir> --port 3000`.)

## Built with

Canvas 2D (no libraries), host image tool (key art, plate, sprites), `media_prep.py` keying/palette lock, and numpy/ffmpeg synthesized audio (`qa/audio_synth.py`) — see `CREDITS.md` for every source and license. AI-generated art and audio are labelled there.

## Known limits

- Floors 1–4 were cleared in one continuous scripted real-input run; floors 5–12 were each cleared with scripted real keyboard input from a fresh floor start, and floor 12's bell was reached by real input. No single uninterrupted 12-floor run or human timing study was recorded.
- Audio is synthesized and verified by probe and peaks, not by ear; the music loop is 38.4 s.
- Tested only in headless Chromium on Linux (software rendering) at 1440×900 and 500×693 (title 56 fps, gameplay 58–60 fps); no hardware GPU, Firefox, Safari, physical touch or gamepad test.
- Craft checklist 47/60, MUST 37/38 — not built: NEW BEST particle burst and mid-run notice, parallax, trials, daily seed, share line (`studio/POLISH_LOG.md`).
- Scorecard 4.0/5 (lowest: Audio 3, Originality 3) — meets the AQ-3 4.0 sign-off bar; see `studio/QA_REPORT.md`.
