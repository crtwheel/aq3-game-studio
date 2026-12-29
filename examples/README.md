# Examples

Four small, finished games: two built **with** the AQ-3 Game Studio skill and two **without** it (one-pass baselines of the same concepts). Comparison and numbers: [../docs/with-vs-without.md](../docs/with-vs-without.md).

| Game | Stack | Path | What to look at |
| --- | --- | --- | --- |
| **Emberwake** | Canvas 2D, 480×270 pixel art | [`with-aq3/emberwake/`](with-aq3/emberwake/README.md) | 6-night arena survival; AI key art + keyed sprites + 32-colour dithered backdrop; 14 generated audio cues; full screen set; `studio.mjs check` PASS |
| **Skyshard** | Three.js 0.170, WebGL2 | [`with-aq3/skyshard/`](with-aq3/skyshard/README.md) | Golden-hour sky-glider collectathon; 12 shards, 3 boost rings, lighthouse beacon, fall/respawn, medals; adaptive resolution; 11 generated audio cues; `studio.mjs check` PASS |
| Emberwake baseline | Canvas 2D, one file | [`without-aq3/emberwake-baseline/`](without-aq3/emberwake-baseline/index.html) | The same loop as a single-pass build: flat shapes, synth beeps, 2 screens, no docs |
| Skyshard baseline | Three.js 0.170, one file | [`without-aq3/skyshard-baseline/`](without-aq3/skyshard-baseline/index.html) | The same idea as a single-pass build: primitive islands, 8 shards, no audio, no rings or beacon goal |

## Run them

Everything is static and runs offline; no build step, no network calls at runtime.

```bash
# from the repository root
python3 -m http.server 3000
# then open http://localhost:3000/examples/with-aq3/emberwake/
#           http://localhost:3000/examples/with-aq3/skyshard/
#           http://localhost:3000/examples/without-aq3/emberwake-baseline/
#           http://localhost:3000/examples/without-aq3/skyshard-baseline/
```

Or from inside a game folder: `node ../../../skills/aq3-game-studio/scripts/studio.mjs serve . --port 3000`.

Opening `index.html` straight from disk (`file://`) does not work for Skyshard because ES modules need HTTP.

## Controls

| Game | Move / steer | Primary | Dash / boost | Pause |
| --- | --- | --- | --- | --- |
| Emberwake | WASD / arrows / left stick | Space, J, click, PULSE | Shift, K, right click, DASH | Esc or P |
| Skyshard | A/D or ←/→ steer, W/S climb/dive | — | Space or Shift (BOOST) | Esc or P |
| Baselines | WASD·arrows / A/D·arrows + W/S | Space / click (Emberwake only) | Shift (Emberwake), Space (Skyshard) | — |

Touch controls appear on narrow screens in both with-AQ-3 games.

## What each with-AQ-3 example folder contains

- `index.html`, `styles.css`, `src/` — the game (six modules, extended from the matching starter)
- `assets/` — generated sprites, audio and `manifest.json` (every file with source + license)
- `studio/` — GAME_BRIEF, GAME_DESIGN, ART_BIBLE, TECHNICAL_PLAN, AUDIO_SHEET, TASK_BOARD, STATE, QA_REPORT, STORE_PAGE, CREDITS
- `docs/` — screenshots and key art
- `README.md` — player-facing readme

Both pass the release gate:

```bash
node skills/aq3-game-studio/scripts/studio.mjs check examples/with-aq3/emberwake   # PASS — 0 failures
node skills/aq3-game-studio/scripts/studio.mjs check examples/with-aq3/skyshard    # PASS — 0 failures
```
