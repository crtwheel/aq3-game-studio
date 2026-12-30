# Technical Plan — {{TITLE}}

> Decide once, here. No unfilled tokens may remain.

## Stack

- Engine: {{ENGINE}} (AQ-3 2D starter / AQ-3 platformer starter / AQ-3 3D starter / Godot 4 / other: {{ENGINE_OTHER}})
- Logical resolution / camera: {{RESOLUTION}}
- Rendering: {{RENDERING}}
- Build: none (static folder served over HTTP). Run from the game folder: `node <skill-dir>/scripts/studio.mjs serve . --port 3000`, where `<skill-dir>` is the folder that holds `SKILL.md` (or `python3 -m http.server 8080`).
- Runtime dependencies: {{RUNTIME_DEPS}} (none expected; Three.js pinned in `vendor/` for 3D)

## Files and ownership

| File | Owns | Changes planned |
| --- | --- | --- |
| `src/main.js` | state machine, rules, wiring | {{MAIN_CHANGES}} |
| `src/engine.js` | loop, rendering helpers | {{ENGINE_CHANGES}} |
| `src/input.js` | actions from keys, pointer, touch, gamepad | {{INPUT_CHANGES}} |
| `src/audio.js` | buses, music, SFX | {{AUDIO_CHANGES}} |
| `src/ui.js` | DOM screens and HUD | {{UI_CHANGES}} |
| `src/assets.js` | manifest loader | {{ASSET_CHANGES}} |

## Input map

| Action | Keyboard | Pointer | Touch | Gamepad |
| --- | --- | --- | --- | --- |
| {{ACTION_MOVE}} | {{KEY_MOVE}} | — | left stick | left stick |
| {{ACTION_PRIMARY}} | {{KEY_PRIMARY}} | click / tap | action button | A / RB |
| {{ACTION_DASH}} | {{KEY_DASH}} | right click | DASH button | X / LB |
| Pause | Esc / P | pause button | pause button | Start |

## Data and persistence

- Settings key: `aq3.{{SLUG}}.settings.v1` → `{ master, music, sfx, shake, reducedMotion{{EXTRA_SETTING_KEY}} }`
- Save key: `aq3.{{SLUG}}.save.v1` → `{ {{SAVE_FIELDS}} }`
- World constants: arena bounds {{BOUNDS}}; key positions {{KEY_POSITIONS}}

## Test hook

`window.__aq3`: `ready`, `state`, `paused`, `snapshot`, `start()`, `press(action, down)`{{EXTRA_HOOK}}
- Snapshot fields: {{SNAPSHOT_FIELDS}}

## Quality tiers / performance budget

- Target: 60 fps at 1080p; {{FPS_FLOOR}} fps floor on the QA machine.
- Budget: {{PERF_BUDGET}}
- 3D only: draw calls < {{DRAW_CALLS}}, triangles < {{TRIANGLES}}, textures ≤ {{TEXTURES}}

## Risks and fallbacks

| Risk | Fallback |
| --- | --- |
| {{RISK_1}} | {{FALLBACK_1}} |
| {{RISK_2}} | {{FALLBACK_2}} |
