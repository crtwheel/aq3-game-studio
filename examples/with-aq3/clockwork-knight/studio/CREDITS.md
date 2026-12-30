# Credits and Licenses — Clockwork Knight

## Game

- Design, code, integration: built by an AI coding agent in a small-model test run of the AQ-3 Game Studio skill, 2026-12-29. No human author is claimed.
- Engine, platformer physics, rooms, UI, particles and test hook: original code written for this project (`src/`, `index.html`, `styles.css`).
- License: MIT for the project code and original content (see `LICENSE`).

## Generated assets (AI image tool)

| Asset id | What | Made with | Processing | Prompt kept in |
| --- | --- | --- | --- | --- |
| `keyart_bg` | Title screen key art | host image tool (`generate_image`), 2026-12-29 | `media_prep.py plate --width 480 --height 270 --colors 64` | assets/manifest.json |
| `tower_plate` | Gameplay backdrop plate | host image tool (`generate_image`), 2026-12-29 | `media_prep.py plate --width 480 --height 270 --colors 40` | assets/manifest.json |
| `knight` | Hero sprite | host image tool (`generate_image`), 2026-12-29 | magenta-spill cleanup, then `media_prep.py key --height 28 --colors 22` | assets/manifest.json |
| `gear_saw` | Saw hazard sprite | host image tool (`generate_image`), 2026-12-29 | `media_prep.py key --height 22 --colors 16` | assets/manifest.json |
| `clock_door` | Exit hatch sprite | host image tool (`generate_image`), 2026-12-29 | `media_prep.py key --height 34 --colors 18` | assets/manifest.json |

The image tool's limit was reached on the sixth request (the clock shard), so the shard and all code effects are drawn in code. Generated images were produced for this project and are not copied from any existing game, brand, person or artist.

## Sound and music (synthesized)

| Cues | Made with | License / note |
| --- | --- | --- |
| `music_main`, `amb_loop` | `qa/audio_synth.py` (numpy additive/FM synthesis, ffmpeg MP3 encode) | Generated for this project. Host `make_music` and `make_sound` were rate-limited / out of allowance during the run. |
| `ui_click`, `ui_back`, `jump`, `land`, `dash`, `shard`, `death`, `creak`, `crumble`, `clear`, `win`, `lose` | `qa/audio_synth.py` | Generated for this project. |

## Release art

- `docs/capsule.webp` — rendered from `docs/capsule.html` over `docs/capsule-bg.png` (a 960×540 plate of the generated key art); the title is HTML text, not generated letters.
- `docs/screenshots/*.webp` — captured from the running build in headless Chromium.

## Third-party tools and libraries

| Name | Use | License | Link |
| --- | --- | --- | --- |
| None in the shipped game | The game has no runtime dependencies | — | — |

Build and QA tools used outside the game folder: Node 24, Python 3.12 with Pillow and numpy, ffmpeg (encode MP3), Playwright 1.49.1 with Chromium 131 for QA only. `media_prep.py` from the AQ-3 Game Studio skill (MIT) processed images.

## Fonts

| Font | Where | License |
| --- | --- | --- |
| System serif stack (`ui-serif, Georgia, 'Times New Roman', serif`) | Title, headings | System fonts, nothing bundled or fetched |
| System sans stack (`system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`) | Body, buttons | System fonts, nothing bundled or fetched |
| System mono stack (`ui-monospace, Menlo, Consolas, monospace`) | Numbers, kbd chips | System fonts, nothing bundled or fetched |

## Code-built

- All gameplay code, level data (12 rooms), hazards, crumble/mover logic, particles, rings, floaters, banner, capsule HTML and UI in `src/`, `index.html`, `styles.css` were written for this project.
- The cyan clock shard pickup, brass beam platforms, clock-hand hazards, spikes, gear hubs and light glows are drawn at runtime with Canvas 2D.
