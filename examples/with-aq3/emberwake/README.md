# Emberwake

Hold the last ember through six nights of shadow creatures — flare, dash and feed the fire until dawn.

Built with the **AQ-3 Game Studio** skill (Canvas 2D pixel art, 480×270, scaffolded 2026-12-29 from the AQ-3 2D starter and extended).

![Emberwake key art](docs/keyart.webp)

## Run it

```bash
node scripts/studio.mjs serve . --port 3000     # from the game folder, then open http://localhost:3000
```

Any static file server works (serve over HTTP, not `file://`). The game loads nothing from the internet at runtime.

## How to play

You are the Lantern Keeper, defending the Last Ember in a snowbound ring of standing stones. Each night, shadows rise from the snow rim. Hold six nights with your warmth above zero and dawn breaks.

- **Flare** sweeps a 112° crescent of lantern fire (40 px reach). It hits every shadow inside the arc and cuts teal Wisp bolts.
- **Dash** is a short burst (0.18 s, 0.9 s cooldown) that makes you invulnerable while it lasts.
- **Cinders** dropped by fallen shadows fly to you: +4 warmth and +25 × combo score. Chain them within 2 s to build up to ×5.
- **Watches:** Gloomlings walk at you, Wisps keep their distance and fire bolts, Brutes draw a red line on the snow before charging.

## Controls

| Action | Keyboard / mouse | Touch | Gamepad |
| --- | --- | --- | --- |
| Move / steer | WASD or arrow keys | left stick zone | left stick / d-pad |
| Primary | Space, J or left click (flare) | FLARE | A / RB |
| Dash / boost | Shift, K, L or right click (dash) | DASH | X / LB |
| Pause | Esc or P | Pause button (top-right) | Start |

Menus: Enter or Space confirms, Esc backs out. Settings hold Master / Music / SFX sliders, Screen shake and Reduced motion.

## What is in the folder

- `index.html`, `styles.css`, `src/` — the game (ES modules, no build step, no dependencies)
- `assets/` — key art, backdrop, five sprites and 14 audio files, every one registered with source and license in `assets/manifest.json`
- `studio/` — [GAME_BRIEF](studio/GAME_BRIEF.md), [GAME_DESIGN](studio/GAME_DESIGN.md), [ART_BIBLE](studio/ART_BIBLE.md), [TECHNICAL_PLAN](studio/TECHNICAL_PLAN.md), [AUDIO_SHEET](studio/AUDIO_SHEET.md), [QA_REPORT](studio/QA_REPORT.md), [STATE](studio/STATE.md), [TASK_BOARD](studio/TASK_BOARD.md), [STORE_PAGE](studio/STORE_PAGE.md), [CREDITS](studio/CREDITS.md)
- `docs/` — screenshots and key art

## Checks

```bash
node skills/aq3-game-studio/scripts/studio.mjs check examples/with-aq3/emberwake
```

The check enforces studio docs, manifest integrity (every referenced asset listed with source and license), no unfilled tokens, no placeholder text, no external runtime URLs, and a QA report where gates G0–G8 are PASS with evidence. See `studio/QA_REPORT.md` for the current status of each gate.

## Credits

Design, code and asset preparation in this folder were produced with the AQ-3 Game Studio skill. All images, music and sound are AI-generated for this project (see `assets/manifest.json` and [studio/CREDITS.md](studio/CREDITS.md)). The starter architecture (engine, input, audio and asset managers) comes from AQ-3 Game Studio, MIT License.
