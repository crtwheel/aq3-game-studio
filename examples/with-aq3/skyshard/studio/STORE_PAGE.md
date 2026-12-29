# Store Page — Skyshard

## Logline

Gather the falling sky: ride a manta skiff between floating islands, thread golden rings and light the lighthouse beacon before night falls.

## What you do

You pilot a small sky-skiff over a cloud sea at golden hour. Twelve sky shards hang around four islands. Three glowing sky rings refill your boost. When the last shard is in hand, the lighthouse on the far island opens its beacon: climb into the light to finish. A 150-second clock counts down the sunset, and your elapsed time decides your medal.

## Three pillars

- **One readable landmark** — the lighthouse is visible from spawn. It is dim while locked, then burns gold with a tall light column and sweeping beams once every shard is collected.
- **Boost is a route decision** — the tank lasts 1.5 s; climbing costs speed and diving returns it. The fast line is dive, boost through a ring, pull up into a high shard.
- **Falling is a beat, not a fail screen** — dip into the cloud sea or leave the map and you tumble back to the nearest island in a moment while the clock keeps running.

## How to play

1. Steer toward the cyan shards around each island. Dive to pick up speed, boost to cross gaps.
2. Fly through the three golden sky rings to refill your boost.
3. With all twelve shards held, the beacon opens. Climb into the lighthouse light before the timer reaches zero.

## Controls

| Action | Keyboard / mouse | Touch | Gamepad |
| --- | --- | --- | --- |
| Steer | A / D or ← / →; drag left/right half of the canvas | pad left / right | left stick |
| Climb / dive | W / S or ↑ / ↓ | pad up / down | left stick |
| Boost | Space or Shift | BOOST button | RT / RB / A |
| Pause | Esc or P | pause button | Start |

## Features

- One hand-built golden-hour archipelago: four shard islands, a lighthouse island, four distant islands, drifting clouds and circling sky rays — all rendered live in the browser.
- Twelve shards, three boost rings, a locked-to-open beacon goal, fall-and-respawn with no lost lives, and Gold / Silver / Bronze medals (≤ 55 s, ≤ 80 s, otherwise).
- Full screen flow: title, how-to-play, pause, settings (three volume sliders, three quality tiers, screen shake, reduced motion), results with best time, credits.
- A 54-second theme, a wind ambience loop and nine sound effects — 11 AI-generated cues in total — with live volume sliders and a mute control.
- Save data for best time, medal, shard haul and rings stays in the browser; nothing is sent anywhere. No install, no account, no network requests at runtime.

## Screenshots

| File | Shows |
| --- | --- |
| `docs/shot-title.png` | Title: live orbiting camera, SKYSHARD wordmark and menu |
| `docs/shot-play.png` | Early run: skiff, ring, shards, HUD with hint |
| `docs/shot-hero.png` | Lighthouse island and beacon with the open light column |
| `docs/shot-results.png` | Results with medal and best time |
| `docs/shot-narrow.png` | Narrow / touch layout at 500×693 |
| `docs/keyart-960.png` | Key art (documentation only) |

Screenshots are captured by the QA pass and listed in QA_REPORT.md.

## Run it

```bash
node scripts/studio.mjs serve . --port 3000   # then open http://localhost:3000
```
(Or any static file server from this folder. Opening `index.html` via `file://` does not work for ES modules.)

## Built with

Three.js 0.170 (MIT, vendored) and the AQ-3 Game Studio 3D starter. All world art is built from code; audio is AI-generated for this project. See CREDITS.md for every source and license.

## Known limits

- Single map, single mode; a run lasts about a minute and there are no unlockables yet.
- Desktop and recent mobile browsers with WebGL2 only. No WebGL1 fallback. Touch play and gamepad play are implemented but not yet verified on hardware.
- Synthesized music and sound effects are short loops; they repeat between runs.
