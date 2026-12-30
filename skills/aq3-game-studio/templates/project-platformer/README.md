# {{TITLE}}

A side-view precision platformer starter for the browser ({{STACK}}, scaffolded {{DATE}}). It is a complete, playable demo: twelve single-screen rooms of a collapsing clock tower — jump, dash through hazards, collect optional shards, ring the bell. Keep the demo theme or retheme it, then author your own rooms.

## Run it

```bash
python3 -m http.server 8080                                # from this folder, then open http://localhost:8080
node <skill-dir>/scripts/studio.mjs serve . --port 3000    # <skill-dir> = the folder that holds SKILL.md
```

Any static file server works. The game loads nothing from the internet at runtime.

## Controls

| Action | Keyboard / mouse | Touch | Gamepad |
| --- | --- | --- | --- |
| Move | A / D or ← / → | left stick | left stick / D-pad |
| Jump (tap = hop, hold = full jump) | Space, W, ↑ or J; left click | JUMP button | A / RB |
| Dash (one in the air, i-frames) | Shift or K; right click | DASH button | X / LB |
| Pause | Esc or P | pause button | Start |

## What is in the starter

- Canvas 2D at 480×270 logical pixels, nearest-neighbour scaling, fixed 60 Hz simulation; no framework, no build step.
- 12 single-screen demo rooms in `ROOMS` (`src/main.js`): steps, gaps, gear saws, crumbling plates, rotating clock hands, moving lifts, spikes, 12 optional shards, 12 exit doors and a bell finale; 4 ranks on a 4:00 run clock.
- Presentation: first-run How to play (shown once), per-room hints, floor banners, HUD, results ritual (count-up, best compare, medal, next goal), 280 ms wipes, title drift and glint, ambient dust, screen shake (trauma², off under reduced motion), pause, settings, credits, loading and error screens.
- Audio: 14 local cues (38.4 s music loop, 8 s ambience loop, 12 SFX) with master/music/SFX sliders, pause ducking and a low-pass lift from room 9. All demo audio is synthesised; sources are in `assets/manifest.json`.
- Input: keyboard, pointer, touch (stick + JUMP/DASH buttons) and gamepad; settings and best time persist in `localStorage` under `aq3.{{SLUG}}.*`.
- Test hook: `window.__aq3` — `ready`, `state`, `paused`, `snapshot`, `start()`, `press(action, down)`, `warp(room, {x, y})`, `win()`, `lose()`; the start button has `data-aq3="start"`.
- 19 demo assets in `assets/manifest.json` (5 images + 14 audio, about 1 MB), each with a source and license.

## Extend it, do not rewrite it

Keep the architecture: boot, fixed-step loop (`src/engine.js`), input actions (`src/input.js`), assets loader (`src/assets.js`), audio buses (`src/audio.js`), DOM screens (`src/ui.js`) and the `window.__aq3` hook. Read `references/2d-web-playbook.md` §0 in the skill for the file map.

Add or change rooms in `ROOMS` in `src/main.js` — each room lists its name, platforms, hazards, crumble plates, movers, shard and exit position. Keep jumps fair: a full jump rises about 50 px and crosses about 96 px, so leave at least 20 % margin on every gap and ledge.

## What to replace (demo theme)

The demo theme is a clock tower with a tiny knight. Replace it or keep it, but never ship leftover "starter" text:

- Title: `{{TITLE}}` is filled from `studio.mjs new --title`; change it in `index.html`, `src/main.js` (`TITLE`) and `src/ui.js` if you retheme.
- Copy: the title tagline, the How to play cards, the hint lines (`HINTS` in `src/main.js`), the credits cards (`src/ui.js`) and the results lines.
- Rooms: names, geometry and hazards in `ROOMS`.
- Art and audio: the 19 demo assets and their manifest entries; regenerate or replace them, and update the credits.
- Meta: `<meta name="description">`, the stage `aria-label` and the boot title in `index.html`.

## Studio documents and checks

`studio/` holds the brief, design, art bible, technical plan, audio sheet, QA report, state, task board, polish log, store page and credits. Fill them as you build.

```bash
node <skill-dir>/scripts/studio.mjs check . --wip   # while building: open gates warn, real errors fail
node <skill-dir>/scripts/studio.mjs check .         # release: every gate PASS, scorecard >= 4.0
```

## Credits

Demo assets and their sources: `assets/manifest.json`. Replace this with your own credits before release.
