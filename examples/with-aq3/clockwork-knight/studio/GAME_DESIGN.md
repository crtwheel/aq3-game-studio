# Game Design — Clockwork Knight

## 1. Core loop

```
title → play (floor 1…12) → touch exit hatch → next floor → … → bell (win) → results → play again
              ↓ hazard / pit                      ↓ 4:00 elapsed
        die → respawn 0.4 s at floor start     tower collapses (lose) → results
```
- 30-second loop: read one screen, time a jump, dash through a hazard or across a gap, grab the shard, reach the hatch.
- 5-minute arc: a full climb of 12 floors with a rising idea curve (jump → dash → crumble → hands → movers → combinations) ending at the bell.
- Signature mechanic (the one thing to remember): **Mainspring Dash** — 0.16 s invulnerable dash, usable in the air once per jump, recharges on landing.

## 2. Verbs (the player's complete vocabulary)

| Verb | Input (keyboard / pointer / touch / gamepad) | Tuning numbers | Answers in under 100 ms with |
| --- | --- | --- | --- |
| Move | A/D or ←/→ / on-screen stick / left stick | max speed 150 px/s, ground accel 1400 px/s², ground friction 14/s, air control 70 %, air drag 1.1/s | 3-frame lean, dust puffs on skid, footstep ticks |
| Jump | Space, W, ↑ or J / click or tap / JUMP button / A | jump velocity 280 px/s, rise gravity 950 px/s² (×0.8 while held), fall gravity 1350 px/s², max fall 380 px/s, release cut −140 px/s, buffer 120 ms, coyote 100 ms | squash/stretch, dust puffs, jump blip (±pitch) |
| Dash | Shift or K / right click / DASH button / X | 0.16 s at 320 px/s (51 px), i-frames 0.16 s + 0.06 s grace, ground cooldown 0.35 s, one air dash per airtime | stretch to 1.3×, 6 afterimages, trail, whoosh, small shake kick |
| Respawn (automatic) | — | 0.4 s after death, floor resets to start, collected shards stay collected | death burst, bell toll, 0.12 s screen dim, respawn ring |

Defaults used from game-feel.md: buffer 120 ms, coyote 100 ms, dash 0.16–0.18 s, death pause 0.35–0.4 s, screen transition 0.2 s, hit flash 70 ms.

## 3. Hazards, platforms, pickups

| Name | Role | Telegraphed by | Counter | Health / value | First appears |
| --- | --- | --- | --- | --- | --- |
| Gear saw | Patrolling red-toothed gear that kills on touch | Visible patrol path, red tooth glow, low growl hum region | Jump over it, or dash through with i-frames | lethal (radius 9 px) | Floor 2 |
| Clock hand | Rotating arm around a brass hub | Hub glint, large sweep, ticking rise | Time the sweep, or dash through | lethal (arm 5 px + player 4 px) | Floor 4 |
| Gear spikes | Static jagged red-hot teeth on a ledge | Red tips, dark base | Jump over / never touch | lethal (strip AABB) | Floor 6 |
| Crumbling gear plate | Brass platform that falls 0.55 s after you stand on it | Shake + tick for 0.55 s, cracks | Keep moving; respawns after 2.5 s | — | Floor 3 |
| Moving gear platform | Brass platform patrolling or lifting | Visible track, gear teeth under it | Ride it, jump off at the end | — | Floor 5 |
| Clock shard | Optional collectible, one per floor (12 total) | Cyan pulse, slow spin, soft hum | Touch it (pickup radius 18 px, then a 180 ms fly-in to the knight) | +1 shard, no score penalty | Floor 1 |
| Exit hatch | Clock-door at the top of each floor | Amber clock face glow, sparkle ring | Touch it | next floor / win | Floor 1 |

## 4. Pacing and progression

| Beat | Time / floor | What enters | Purpose |
| --- | --- | --- | --- |
| Teach | Floors 1–3 | Jump, gap + saw, crumbling plates | Learn move, jump, dash safely |
| Twist | Floors 4–8 | Rotating hands, moving gear, lift, spikes, combinations | Combine verbs under pressure |
| Test | Floors 9–12 | Lift + hand, crumble stairs, mover + hand, bell climb | Finale that checks everything taught |

Room list (all single-screen 480×270, numbered bottom to top):

| Floor | Name | Teaches / tests | Exit |
| --- | --- | --- | --- |
| 1 | The Gate | Move, jump, steps | Top-right ledge |
| 2 | First Teeth | Gap jump, patrolling saw, dash through | Right floor |
| 3 | Crumbling Landing | Three crumbling plates | Right ledge |
| 4 | Pendulum | Rotating clock hand + gap | Right floor |
| 5 | Gear Works | Horizontal moving gear platform | Right floor |
| 6 | Crossfire | Vertical lift, spikes, high platform | High right platform |
| 7 | Clock Hands | Two hands, safe middle, run and time | Right floor |
| 8 | The Long Fall | Crumble → mover → crumble, saw above | Right floor |
| 9 | Escapement | Lift, three high platforms, one hand | Top-right platform |
| 10 | Collapse | Four crumbling steps, saw above | Top-right ledge |
| 11 | Mainspring | Mover + hand + crumble | Right ledge |
| 12 | The Bell | Step, crumble, mover, top ledge with two hands, bell | Bell at top |

## 5. Screens and states

- [x] Title: key art, title, tagline, Play, How to play, Settings, Credits, best time
- [x] How to play (max 3 cards): Goal, Controls, One tip
- [x] HUD (max 4 clusters): floor + shard pips (left), elapsed time (centre), shards + pause (right), dash meter + hint (bottom)
- [x] Pause: Resume, Restart, How to play, Settings, Quit to title
- [x] Settings: Master / Music / SFX sliders, Screen shake, Reduced motion, Back
- [x] Results: win and lose text, count-up time and shards, rank medal, NEW BEST stamp, best, next-goal bar, Play again (focused), Title; Enter skips after 0.3 s
- [x] Credits: tools, assets, licenses, Back
- [x] Loading and asset-failure message

## 6. Win, lose, restart

- Win: touch the bell hatch on floor 12 (the clock face at the top of the tower).
- Lose: the run clock reaches 4:00 (240 s) — the tower collapses.
- Restart is one click or key from results and pause: yes
- Saved between sessions: best time (lowest seconds) and best shard count in `aq3.clockwork-knight.save.v1`; settings in `aq3.clockwork-knight.settings.v1`

## 7. First 30 seconds (onboarding)

1. Title hook ("Climb the clock tower before it falls."), a single amber **Play** button and the best-run chip once set.
2. The first Play opens a three-card **How to play** once (saved as `seenHowto`); its Play button starts the climb.
3. Floor 1 has no hazards and shows the goal banner "Climb 12 floors · ring the bell" plus one hint ("Space — jump. Hold for height.", 6 s, hidden once jump is used). Floors 2–6 show one hint each (dash, crumble, hands, gear, lift+saw).

## 8. Content checklist (tick in QA when present)

- [x] 12 rooms with 12 exit hatches and 12 shards
- [x] 3 hazard types: gear saws, clock hands, gear spikes
- [x] Crumbling gear plates and moving gear platforms
- [x] Title, how-to, HUD, pause, settings, results, credits, loading, error screens
- [x] Audio: music loop, ambience, UI cues, jump, land, dash, death, shard, clear, win, lose, new best

## 9. Rank and results

| Rank | Condition |
| --- | --- |
| Gold cog | Win in under 1:40 |
| Silver cog | Win in under 2:15 |
| Bronze cog | Win in under 3:00 |
| Brass cog | Win at all |
| Tower fell | Lose at 4:00 |

Shards are shown as "Shards 7 / 12" with an "All shards!" tag when complete; they never block the win.
