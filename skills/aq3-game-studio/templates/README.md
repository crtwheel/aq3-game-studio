# {{TITLE}}

{{LOGLINE}}

Built with the **AQ-3 Game Studio** skill ({{STACK}}, scaffolded {{DATE}}).

## Run it

```bash
node scripts/studio.mjs serve . --port 3000     # from the game folder, then open http://localhost:3000
```

Any static file server works. The game loads nothing from the internet at runtime.

## Controls

| Action | Keyboard / mouse | Touch | Gamepad |
| --- | --- | --- | --- |
| Move / steer | {{CONTROL_MOVE}} | left stick / pad | left stick |
| Primary | {{CONTROL_PRIMARY}} | PULSE / action | A / RB |
| Dash / boost | {{CONTROL_DASH}} | DASH / boost | X / LB |
| Pause | Esc or P | pause button | Start |

## Studio documents

- `studio/GAME_BRIEF.md`, `GAME_DESIGN.md`, `ART_BIBLE.md`, `TECHNICAL_PLAN.md` — the design
- `studio/AUDIO_SHEET.md` — every cue, source and mix note
- `studio/QA_REPORT.md` — gates G0–G8 with evidence, verified / unverified lists
- `studio/STATE.md`, `TASK_BOARD.md` — production state
- `assets/manifest.json` — every runtime asset with source and license
- `studio/CREDITS.md` — credits and licenses

## Checks

```bash
node scripts/studio.mjs check .        # release gate: docs, manifest, no placeholders, QA rows
```

## Credits

See [studio/CREDITS.md](studio/CREDITS.md).
