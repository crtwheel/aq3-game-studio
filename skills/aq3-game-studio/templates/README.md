# {{TITLE}}

{{LOGLINE}}

Built with the **AQ-3 Game Studio** skill ({{STACK}}, scaffolded {{DATE}}).

## Run it

```bash
# <skill-dir> is the folder that holds SKILL.md (for example ~/.agents/skills/aq3-game-studio)
node <skill-dir>/scripts/studio.mjs serve . --port 3000    # then open http://localhost:3000
# or any static server:  python3 -m http.server 8080
```

The game loads nothing from the internet at runtime.

## Controls

| Action | Keyboard / mouse | Touch | Gamepad |
| --- | --- | --- | --- |
| Move / steer | {{CONTROL_MOVE}} | left stick / pad | left stick |
| Main verb (jump / pulse / boost) | {{CONTROL_PRIMARY}} | action button | A / RB |
| Mobility verb (dash / boost) | {{CONTROL_DASH}} | DASH / boost button | X / LB |
| Pause | Esc or P | pause button | Start |

## Studio documents

- `studio/GAME_BRIEF.md`, `GAME_DESIGN.md`, `ART_BIBLE.md`, `TECHNICAL_PLAN.md` — the design
- `studio/AUDIO_SHEET.md` — every cue, source and mix note
- `studio/QA_REPORT.md` — gates G0–G8 with evidence, the scorecard, verified / unverified lists
- `studio/POLISH_LOG.md` — the three polish passes and the P01–P60 checklist (`references/aaa-craft.md`)
- `studio/STORE_PAGE.md`, `studio/MARKETING.md` — release copy and the launch plan (`references/commercial.md`)
- `studio/STATE.md`, `TASK_BOARD.md` — production state
- `assets/manifest.json` — every runtime asset with source and license
- `studio/CREDITS.md` — credits and licenses

## Checks

```bash
node <skill-dir>/scripts/studio.mjs check . --wip   # while building: open gates, doc tokens and scorecard gaps warn
node <skill-dir>/scripts/studio.mjs check .         # release gate: docs, manifest, QA rows, scorecard
```

## Credits

See [studio/CREDITS.md](studio/CREDITS.md).
