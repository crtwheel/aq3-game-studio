# Game Brief — Clockwork Knight

- **Date:** 2026-12-29
- **Stack:** Canvas 2D (480x270)
- **Genre recipe:** 2. Precision platformer (from playbooks.md)
- **One-sentence identity:** A tiny brass knight climbs twelve single-screen floors of a collapsing clock tower, leaping gears and dashing through clock hands before the tower falls, in a place that feels warm, intricate and perilous.
- **Feeling in three words:** tense, nimble, warm-lit

## Three pillars (a stranger should tell this game apart by these)

1. **One screen, one problem** — every floor is a single 480×270 screen with one clean jump/dash puzzle; shows up in: 12 hand-authored single-screen rooms, exit hatch at the top of each.
2. **Mainspring Dash** — a short invulnerable dash slips through clock hands and clears gaps, and recharges in the air once per jump; shows up in: dash i-frames, air-dash meter on the HUD, afterimage trail.
3. **The tower is collapsing** — a run clock, crumbling gear plates, patrolling saw gears and a 4:00 collapse deadline; shows up in: count-up timer, crumbling platforms, lose state at 4:00, best time saved.

## References and what to take from each

| Reference | Take only this |
| --- | --- |
| Celeste (principles only) | Instant retry after death, coyote time + jump buffer, one-screen rooms |
| Disfigure (principles only) | Readable silhouettes against a dark scene, constant micro-feedback, punchy hit/death reactions |
| Classic clock-tower platformers | Vertical ascent as progress, hazards tied to the theme (gears, hands, bells) |

Never copy characters, logos, music or art from a reference.

## Player and platform

- Who plays it, for how long: anyone with a keyboard or phone; a run takes 1–4 minutes, "one more try" replay.
- Platform and input: desktop browser keyboard + mouse (click = jump), touch on narrow screens (stick + Jump + Dash); gamepad standard mapping.
- Session length and win condition: one run = climb 12 floors to ring the bell; best time and Cog rank saved.

## Scope

- In scope (content list lives in GAME_DESIGN.md): 12 rooms, 3 hazard types (gear saws, clock hands, spikes), moving platforms, crumbling gear plates, 12 optional shards, timer, 4 ranks, 1 music loop, 1 ambience loop, 12 SFX.
- **Non-goals (do not build these):** no combat/enemies with health, no boss fight, no procedural levels, no shop, no meta-progression upgrades, no multiple towers, no world map, no account/network features.
- Parked ideas (never built in this release): see STATE.md

## Success test (one sentence)

A new player understands the goal from the title and how-to cards, clears floor 1 in under 30 seconds, and can explain why they died on every death.
