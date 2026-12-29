# Game Brief — Emberwake

- **Date:** 2026-12-29
- **Stack:** Canvas 2D (480x270 pixel art, DOM screens over the canvas)
- **Genre recipe:** Arena Survival (playbooks.md, recipe 1) with a wave-defence shape
- **One-sentence identity:** A 2-minute night watch where a hooded Lantern Keeper flares and dashes around the Last Ember while six nights of shadow creatures try to put the fire out.
- **Feeling in three words:** warm, tense, steady

## Three pillars (a stranger should tell this game apart by these)

1. **One warm light in a cold ring** — one glowing ember and one small keeper against indigo snow, aurora and standing stones. Shows up in: backdrop plate, key art, the additive ember glow, the warm-only player palette and the cold teal wisp accents.
2. **Read, dash, flare** — every threat has a tell (wisp charge glow, brute ground telegraph and pulsing marker) answered by a dash with invulnerability frames and a 112° lantern flare that also cuts bolts. Shows up in: GAME_DESIGN verbs and enemies, the flare arc, dash afterimages, hit-stop and the how-to cards.
3. **Every fallen shadow feeds the fire** — cinders restore warmth and raise a ×5 multiplier, so fighting close to danger pays. Shows up in: cinder drops, magnet pickup, combo pill and score maths.

## References and what to take from each

| Reference | Take only this |
| --- | --- |
| Classic top-down arena survival games | The loop of circling a central point, wave breathers and a readable enemy roster |
| Cozy dark-fantasy illustration (campfire scenes, aurora nights) | Palette and mood: indigo night, snow blue, single amber light source |
| Arcade score-attack games | One-screen readability, combo multiplier, "one more run" results with a saved best |

Never copy characters, logos, music or art from a reference.

## Player and platform

- Who plays it, for how long: anyone with 5 minutes; a run lasts 1.5–3 minutes
- Platform and input: desktop browser with keyboard + mouse; touch stick and Flare / Dash buttons on narrow screens; standard gamepad
- Session length and win condition: hold six nights (each capped at 24 s plus a 2.5 s breather) with warmth above zero

## Scope

- In scope: one arena, one player verb set (move, flare, dash), three enemy types, cinders and combo, six hand-tuned nights, title / how-to / pause / settings / results, 7 images and 13 audio cues, full studio docs and manifest
- **Non-goals (do not build these):** multiple arenas, upgrades or shops, difficulty selector, online leaderboards, sprite animation frames beyond bob/afterimages, multiple languages
- Parked ideas (never built in this release): see STATE.md

## Success test (one sentence)

A first-time player understands the goal from the title and how-to, lands their first flare kill within 15 seconds of pressing Play, and finishes a run (win or lose) in under three minutes with zero console errors.
