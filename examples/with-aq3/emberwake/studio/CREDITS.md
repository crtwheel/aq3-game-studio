# Credits and Licenses — Emberwake

## Game

- Design, code, integration and asset preparation: built with the AQ-3 Game Studio skill (Skills for agents), date 2026-12-29, extending the AQ-3 2D starter.
- Engine code (loop, particles, shake, canvas fit, input and audio managers, UI scaffolding): AQ-3 Game Studio starter templates, MIT.

## Generated assets (AI)

| Asset id | What | Made with | Prompt kept in |
| --- | --- | --- | --- |
| `keeper`, `gloomling`, `wisp`, `brute`, `cinder` | Character and pickup sprites | Host image tool (AI-generated), keyed and palette-locked with `scripts/media_prep.py` | `assets/manifest.json` (source + notes) |
| `backdrop`, `keyart` | Snow clearing plate and title key art | Host image tool (AI-generated), cropped, palette-locked and dithered with `scripts/media_prep.py` | `assets/manifest.json` (source + notes) |
| `theme` | 48.9 s music loop (harp, kalimba, 84 BPM D minor) | Host music tool (AI-generated), looped and loudness-normalised with ffmpeg | `studio/AUDIO_SHEET.md` |
| `dawn`, `lose`, `horn`, `slash`, `hit`, `death`, `pickup`, `hurt`, `dash`, `flare` | Sound effects | Host sound tool (AI-generated), loudness-normalised with ffmpeg | `studio/AUDIO_SHEET.md` |
| `fire`, `ui-click`, `ui-back` | Ambience loop and UI clicks | Host sound tool (AI-generated), crossfaded/loudness-normalised with ffmpeg | `studio/AUDIO_SHEET.md` |

Generated images and audio were produced for this project and are not copied from any existing game, brand, person or artist. They are palette-locked and trimmed from raw generator output; no third-party art or sound is included.

## Third-party tools and libraries

| Name | Use | License | Link |
| --- | --- | --- | --- |
| None at runtime | The game ships zero third-party code | — | — |

Build-time helpers only (not shipped to players): Pillow and numpy for `scripts/media_prep.py` (HPND / BSD-3-Clause), ffmpeg for audio normalisation (LGPL/GPL build, used as a tool).

## Fonts

| Font | Where | License |
| --- | --- | --- |
| System serif stack (ui-serif, Georgia, Times New Roman) | Wordmark, headings, canvas banner | System fonts; nothing bundled |
| System UI sans stack (system-ui, Segoe UI, Roboto, Helvetica, Arial) | Body and buttons | System fonts; nothing bundled |
| System monospace stack (ui-monospace, Menlo, Consolas) | Numbers, HUD values, floaters | System fonts; nothing bundled |

## Sound and music

| Cue | Made with | License / note |
| --- | --- | --- |
| `theme` | Host music tool | Generated for this project; 48.9 s seamless loop, MP3 112 kbps |
| `fire` | Host sound tool | Generated for this project; 7.4 s seamless loop, MP3 112 kbps |
| 12 one-shot cues (`ui-click`, `ui-back`, `flare`, `slash`, `hit`, `death`, `pickup`, `hurt`, `dash`, `horn`, `dawn`, `lose`) | Host sound tool | Generated for this project; MP3 128 kbps |

## Code-built

- All gameplay code (`src/main.js`), the flare crescent, ember flame and glow, particles, dash afterimages, telegraphs, banner and title ember drift in `src/main.js` were written for this project.
- UI markup, copy and styles (`src/ui.js`, `styles.css`) were written for Emberwake from the starter scaffolding.
