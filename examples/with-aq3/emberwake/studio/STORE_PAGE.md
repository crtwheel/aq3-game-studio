# Store Page — Emberwake

## Logline

Hold the last ember through six nights of shadow creatures — flare, dash and feed the fire until dawn.

## What you do

You are the Lantern Keeper, alone in a snowbound ring of standing stones with one small fire. Each night, Gloomlings, Wisps and horned Brutes rise out of the dark. Read their tells, flare a crescent of lantern fire through the nearest cluster, dash out of danger, and sweep up cinders to keep your warmth and your score multiplier alive. Six nights, one dawn, about two minutes a run.

## Three pillars

- **One warm light in a cold ring** — one amber fire, six nights of indigo snow and aurora, and a single Keeper with a lantern.
- **Read, dash, flare** — wisp bolts can be cut by your flare, brute charges are drawn on the snow before they land, and a dash carries you through harm.
- **Every fallen shadow feeds the fire** — cinders fly to you, restore warmth and raise a ×5 multiplier; staying close to danger is how you climb the best-score table.

## How to play

1. Press Play and watch the snow rim: dark pools with a glowing ring mark where the next shadow rises.
2. Flare with Space, J or a click; hold still to aim with your facing, or click a direction to send the crescent there.
3. Dash with Shift, K or right click — you cannot be hurt during the short burst. Collect cinders, survive six nights, reach dawn.

## Controls

| Action | Keyboard / mouse | Touch | Gamepad |
| --- | --- | --- | --- |
| Move / steer | WASD or arrow keys | left stick zone | left stick / d-pad |
| Primary | Space, J or left click | FLARE button | A / RB |
| Dash / boost | Shift, K, L or right click | DASH button | X / LB |
| Pause | Esc or P | Pause button (top-right) | Start |

## Features

- Six hand-tuned nights with three enemy types, each with its own tell and counter.
- A 112° lantern flare that hits every shadow in the arc and cuts teal wisp bolts.
- Cinders, warmth restoration, a ×5 combo multiplier and a best score saved between visits.
- Full title, how-to, pause, settings (three volume sliders, screen shake, reduced motion) and results screens, all keyboard- and screen-reader-friendly.
- Touch controls on phones and tablets; runs offline from any static file server with no install, account or network calls.

## Screenshots

| File | Shows |
| --- | --- |
| `docs/shot-title.webp` | Title: key art, wordmark, Play |
| `docs/shot-play.webp` | A night in progress: Keeper, flare, shadows, HUD |
| `docs/shot-hero.webp` | Scoring moment: flare kill, cinders and floaters |
| `docs/shot-results.webp` | Results with score, cinders, nights and best |
| `docs/shot-narrow.webp` | Narrow / touch layout at 500×693 |

## Run it

```bash
node scripts/studio.mjs serve . --port 3000   # then open http://localhost:3000
```
(Or any static file server from this folder; it must be HTTP, not `file://`.)

## Built with

AQ-3 Game Studio (2D starter, extended) — see `studio/CREDITS.md` for every source, tool and license. All art, music and sound are AI-generated for this project and labelled in `assets/manifest.json`.

## Known limits

- Two to three minutes of content per run; no endless mode or difficulty options yet.
- Enemies move and flash but use single-frame sprites rather than frame-by-frame animation.
- Touch play, audio balance and performance still need completion of the browser QA pass (see `studio/QA_REPORT.md`).
