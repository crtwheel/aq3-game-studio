# Clockwork Knight

![Clockwork Knight title screen — a tiny brass knight in a collapsing clock tower](docs/screenshots/01-title.webp)

**Twelve floors. One winding clock. Climb before the tower falls.**

Clockwork Knight is a precision platformer for the browser, v1.1.0. You are a tiny brass knight climbing a collapsing clock tower, one single-screen floor at a time: jump, dash through gear saws and clock hands, grab optional cyan shards, and touch the clock door on each floor to climb. Ring the bell on floor 12 before 4:00 runs out. Runs offline, needs no account, and installs nothing.

![Gameplay on floor 1 — the Gate, with the goal banner and first hint](docs/screenshots/02-gameplay.webp)

## Why play

- **One screen, one problem.** Every floor is a single 480×270 screen with one clean jump-and-dash puzzle, from the first safe steps to the two-hand bell climb.
- **Mainspring Dash.** A 0.16 s dash that cannot be hurt mid-flight. You get one dash in the air per jump — land to refill it, and dash straight through saws, clock hands and spikes.
- **A run with a finish.** Win and lose land on a results ritual: time and shards count up, a NEW BEST stamp and rank medal pop, and the screen shows your next goal ("Next: Silver cog under 2:15"). Enter skips it; Play again is focused and restarts in under a second.
- **A tower that is collapsing.** A run clock counts up to 4:00, crumbling brass plates fall 0.55 s after you land on them, and every floor hides one optional cyan shard (12 total). Best time and best shard count are saved on this device.

![Mainspring Dash through a gear saw on floor 2](docs/screenshots/03-hero.webp)

## How to play

Climb all 12 floors and touch the bell hatch at the top of floor 12. You die when you touch a hazard or fall out of a floor; the clock rewinds you to the start of that floor in 0.4 s with no time penalty beyond the run clock. If the run clock reaches 4:00, the tower falls. Finish under 1:40 for a Gold cog, under 2:15 for Silver, under 3:00 for Bronze. Tap jump for a short hop, hold it for a full jump.

Your first run opens a three-card **How to play** once. Each early floor then shows one short hint (for example "Space — jump. Hold for height.") until you use that verb. The floors teach in order: steps (1), gap and saw (2), crumbling plates (3), a clock hand (4), a moving gear (5), a lift and saw (6), two hands (7), a long drop (8), a high climb (9), crumbling stairs (10), a mover under a hand (11), and the bell (12).

## Controls

| Action | Keyboard | Mouse / touch | Gamepad |
| --- | --- | --- | --- |
| Move | A / D or ← / → | Left stick (touch) | Left stick / D-pad |
| Jump | Space, W, ↑ or J | Left click, JUMP button | A / RB |
| Dash | Shift or K | Right click, DASH button | X / LB |
| Pause | Esc or P | Pause button (top-right) | Start |

Settings: master, music and SFX volume, screen shake, reduced motion. Best time and shard count are saved in this browser's local storage (`aq3.clockwork-knight.save.v1`, `aq3.clockwork-knight.settings.v1`).

## Screenshots

| | |
| --- | --- |
| ![Title screen with best-run chip](docs/screenshots/01-title.webp) | ![Floor 1 gameplay with hint and HUD](docs/screenshots/02-gameplay.webp) |
| ![Dash through a gear saw](docs/screenshots/03-hero.webp) | ![Floor 9 Escapement with warm light](docs/screenshots/04-escapement.webp) |
| ![Win results with medal, NEW BEST and next goal](docs/screenshots/06-results.webp) | ![Lose results — the tower fell](docs/screenshots/07-lose.webp) |
| ![Floor 12 The Bell](docs/screenshots/08-bell.webp) | ![Narrow touch layout at 500×693](docs/screenshots/05-narrow.webp) |

![Capsule art — Clockwork Knight](docs/capsule.webp)

## Run it locally

```bash
# any static server works; from this game folder:
python3 -m http.server 8080
# open http://localhost:8080
```

There is no build step and there are no runtime network requests. Drop the folder on any static host (GitHub Pages, itch.io HTML game, Netlify, Cloudflare Pages).

## What is in the box (v1.1.0)

- 12 hand-authored single-screen floors with 12 exit hatches and 12 optional shards.
- 3 hazard types (gear saws, rotating clock hands, gear spikes), crumbling gear plates, moving gear platforms and lifts with mounted hubs.
- Full screen set: title (live key art, glint, best chip), first-run How to play, HUD, pause (with control reminder), settings, credits, win and lose results with count-up/NEW BEST/medal/next-goal bar, loading and error states, 280 ms scene wipes.
- 14 local audio files: 38.4 s music loop, 8 s ambience loop, 12 SFX; UI click/back cues on every button; ±3–7 % pitch variation; music ducks under stingers and opens a low-pass from 900 Hz to 20 kHz as you reach floors 9–12; master / music / SFX sliders, screen-shake and reduced-motion toggles persist.
- Canvas 2D at 480×270 logical pixels, nearest-neighbour scaling, fixed 60 Hz simulation. 19 assets in `assets/manifest.json`, about 1.0 MB total; 8 runtime files, ~5,400 code lines.
- Verified: 35/35 scripted checks, 0 console errors, floors 5–12 cleared by scripted real keyboard input (1 attempt each), 58–60 fps gameplay, 60 s soak stable. Full evidence in [studio/QA_REPORT.md](studio/QA_REPORT.md) and [studio/POLISH_LOG.md](studio/POLISH_LOG.md).

## Credits and provenance

Original design, code, rooms and UI written for this project. Key art, tower backdrop, the knight, gear saw and clock door were generated with the host image tool and processed with `media_prep.py`. Music, ambience and sound effects are synthesised in `qa/audio_synth.py` (numpy + ffmpeg) because the host sound tools were unavailable during the run. The clock shard and code effects are drawn in code. No third-party libraries, fonts or samples. Full detail: [CREDITS.md](CREDITS.md), [studio/CREDITS.md](studio/CREDITS.md) and `assets/manifest.json`.

## Known limits

- **Floor proof is scripted, not a full human run.** Floors 1–4 are cleared in one continuous real-input run and floors 5–12 are each cleared with scripted real keyboard input from a fresh floor start (floor 12's bell hatch is reached by real input); no single uninterrupted 12-floor run and no human timing study were recorded. Win and lose flows are also exercised through the test hooks.
- **Audio was not heard by ear.** All 14 files decode, loop, trigger and respond to sliders in a browser probe, and peak levels are ≤ −1.5 dBFS; nobody listened on speakers. The music loop is 38.4 s and is synthesised.
- **One browser environment.** Measured only in headless Chromium on a cloud VM without a GPU (title 56 fps, gameplay 58–60 fps, narrow 60). Firefox, Safari, physical phones/tablets and gamepads were not tested.
- **Polish gaps (honest).** Against the AQ-3 craft checklist the game scores 47/60 (MUST 37/38). Not built: a particle burst and mid-run notice on NEW BEST, multi-layer parallax, local trials/challenges, a daily seeded run and a copy-result line. `studio/POLISH_LOG.md` lists every open item.
- **Scorecard 4.0 / 5** (lowest: Audio 3, Originality 3) — meets the 4.0 sign-off bar; see [studio/QA_REPORT.md](studio/QA_REPORT.md).

## Privacy

No accounts, no cookies, no analytics, no third-party scripts, no network requests at runtime. Settings and best time live only in this browser's local storage and can be cleared with the site data.

## License

MIT for the game code, rooms, UI and original generated content — see [LICENSE](LICENSE). AI-generated art and audio are labelled in `CREDITS.md` and `assets/manifest.json`.
