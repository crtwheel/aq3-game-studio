# Store Page — {{TITLE}}

> Fill every blank field in M7. Use the top half as the README and the itch.io / store description. For price, wishlists, clips and launch timing, follow commercial.md and fill `studio/MARKETING.md`.

## Commercial check (commercial.md §2)

- Greenlight score: <n>/16 (hook 1 line, thumbnail, proven genre, clip moment, scope, asset risk, price fit, keywords)
- Route and price band: <free web / itch pay-what-you-want / Steam $2.99–$9.99> · planned price: <$X.XX>
- Peak clip moment (10 s): <what a vertical video shows>
- Store tags (15–20 real tags): <tag, tag, …>

## Logline

{{LOGLINE}} (under 160 characters, present tense, one hook.)

## What you do

{{WHAT_YOU_DO}} (two or three sentences: the loop, the pressure, the feeling.)

## Three pillars

- **{{PILLAR_TITLE_1}}** — {{PILLAR_TEXT_1}}
- **{{PILLAR_TITLE_2}}** — {{PILLAR_TEXT_2}}
- **{{PILLAR_TITLE_3}}** — {{PILLAR_TEXT_3}}

## How to play

1. {{HOWTO_1}}
2. {{HOWTO_2}}
3. {{HOWTO_3}}

## Controls

| Action | Keyboard / mouse | Touch | Gamepad |
| --- | --- | --- | --- |
| Move / steer | {{CONTROL_MOVE}} | left stick / pad | left stick |
| Main verb | {{CONTROL_PRIMARY}} | action button | A / RB |
| Mobility verb | {{CONTROL_DASH}} | DASH / boost button | X / LB |
| Pause | Esc or P | pause button | Start |

## Features

- {{FEATURE_1}}
- {{FEATURE_2}}
- {{FEATURE_3}}
- {{FEATURE_4}}
- Runs in a desktop or mobile browser; no install, no account, no network calls at runtime.

## Screenshots

| File | Shows |
| --- | --- |
| `docs/screenshots/01-title.webp` | Title and key art |
| `docs/screenshots/02-gameplay.webp` | Core loop and HUD |
| `docs/screenshots/03-hero.webp` | Signature moment |
| `docs/screenshots/04-results.webp` | Results and best score |
| `docs/screenshots/05-narrow.webp` | Narrow / touch layout |

## Run it

```bash
# <skill-dir> is the folder that holds SKILL.md
node <skill-dir>/scripts/studio.mjs serve . --port 3000   # then open http://localhost:3000
```
(Or any static file server from this folder.)

## Built with

{{BUILT_WITH}} — see CREDITS.md for every source and license. AI-generated art and audio are labelled there.

## Known limits

- {{KNOWN_LIMIT_1}}
- {{KNOWN_LIMIT_2}}
