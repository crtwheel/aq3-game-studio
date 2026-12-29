# Skyshard

Gather the falling sky: ride a manta skiff between floating islands, thread golden rings and light the lighthouse beacon before night falls.

Built with the **AQ-3 Game Studio** skill (Three.js 0.170 / WebGL2, scaffolded 2026-12-29) by extending the AQ-3 3D starter. This is the flagship 3D "with AQ-3" example.

![Skyshard key art](docs/keyart-960.png)

## Run it

```bash
node scripts/studio.mjs serve . --port 3000     # from the game folder, then open http://localhost:3000
```

Any static file server works. `file://` does not run ES modules. The game loads nothing from the internet at runtime; Three.js is pinned in `vendor/`.

## How to play

1. Gather all **12 sky shards** around the four islands (3 each: Pinewatch, Archfall, Mistcrown, Sunward).
2. Thread the **3 golden sky rings** to refill your boost — they sit on the lines spawn → Pinewatch, Pinewatch → Mistcrown and Archfall → Lighthouse.
3. With every shard held, the **lighthouse beacon** opens: fly into the gold light column on the far island before the 150-second timer reaches zero.

Medals on a finish: **Gold ≤ 55 s**, **Silver ≤ 80 s**, else Bronze. Dive to gain speed, climb to reach high shards, boost across gaps. Dipping into the cloud sea or leaving the map tumbles you back to the nearest island in about 1.7 s — the clock keeps running.

## Controls

| Action | Keyboard / mouse | Touch | Gamepad |
| --- | --- | --- | --- |
| Steer | A / D or ← / →, or drag the left / right half of the canvas | pad left / right | left stick |
| Climb / dive | W / S or ↑ / ↓ | pad up / down | left stick |
| Boost | Space or Shift | BOOST button | RT / RB / A |
| Pause | Esc or P | pause button | Start |

## Studio documents

- `studio/GAME_BRIEF.md`, `GAME_DESIGN.md`, `ART_BIBLE.md`, `TECHNICAL_PLAN.md` — the design, the numbers and the world layout table
- `studio/AUDIO_SHEET.md` — all 11 cues, prompts, processing and mix notes
- `studio/QA_REPORT.md` — gates G0–G8 with evidence, verified / partial / unverified lists
- `studio/STATE.md`, `TASK_BOARD.md` — production state and checklist
- `assets/manifest.json` — every runtime audio file with source and license
- `studio/CREDITS.md` — credits and licenses

## Project layout

```
index.html            screens, HUD, touch controls, import map
styles.css            golden-hour UI theme
src/main.js           CONFIG, world, lighthouse, shards, rings, flight, fall/respawn, beacon, medals
src/engine.js         renderer + tiers, loop, glow/cloud textures, geometry builder
src/input.js          actions from keyboard, pointer drag, touch, gamepad
src/audio.js          buses, theme + ambience loops, SFX pool
src/ui.js             screens, HUD, toast, flash, medal, focus + aria-live
src/assets.js         manifest loader
assets/audio/*.mp3    11 generated cues (theme, wind loop, 9 SFX/UI)
vendor/               three.module.min.js 0.170 + licenses
studio/               design, audio, QA and credits documents
```

## Checks

```bash
node scripts/studio.mjs check .        # release gate: docs, manifest, no placeholders, QA rows
```

## Credits

Three.js 0.170 (MIT, vendored) and the AQ-3 Game Studio starter. All world art is built from code; the 11 audio cues are AI-generated for this project. See [studio/CREDITS.md](studio/CREDITS.md).
