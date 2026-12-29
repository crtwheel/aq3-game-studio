# Game Design — Skyshard

## 1. Core loop

```
spawn (0, 30, 70) → steer toward a glowing island → dive to gain speed → thread a ring or line up 3 shards
→ boost through the ring line → pull up, grab the high shard → next island → all 12 shards → climb to the beacon light → results
```
- 30-second loop: one island = 3 shards + 1 ring line, about 18–25 s per island with one boost.
- 5-minute arc: a full run is 55–100 s; a failed first run ends at 150 s. The results screen sells the next run.
- Signature mechanic: **ring-refilled boost on a dive-and-climb flight model** — rings refill the whole meter, so the route through the rings is the fast route.

## 2. Verbs (the player's complete vocabulary)

| Verb | Input (keyboard / pointer / touch / gamepad) | Tuning numbers | Answers in under 100 ms with |
| --- | --- | --- | --- |
| Steer | A/D or ←/→; drag left/right half of canvas; touch pad left/right; left stick | turn 1.15 rad/s, input smoothing k = 20, visual bank 0.55 rad | skiff bank, camera swing, FOV steady |
| Climb / dive | W/S or ↑/↓; touch pad up/down; left stick Y | pitch ±0.42 rad, ±45 % speed per unit of sin(pitch) | nose pitch, engine glow, climb/dive speed change |
| Boost | Space, Shift, touch BOOST, gamepad RT/A/RB | 26 u/s vs 16 u/s cruise, tank 1.5 s, regen 0.18/s after 0.45 s | boost whoosh, FOV 58 → 66, longer engine flare, boost bar drain |
| Pause | Esc or P; pause button; gamepad Start | instant, simulation frozen, render continues | pause panel with focus on Resume |

The starter's unused `secondary` action is not bound to any verb; `primary` alias is the same key as boost.

## 3. Enemies, obstacles, pickups

| Name | Role | Telegraphed by | Counter | Health / value | First appears |
| --- | --- | --- | --- | --- | --- |
| Sky shard ×12 | Progress pickup (3 per main island) | cyan glow halo and slow spin; bob 0.3 u | fly within 2.1 u (magnet starts at 5.6 u) | +1 shard; pitch rises with count | From the first island |
| Sky ring ×3 | Route reward and shortcut marker | gold torus r 3.6 + halo, on the lines spawn→Pinewatch, Pinewatch→Mistcrown, Archfall→Lighthouse | cross the ring plane within 2.8 u of the centre | refills boost to 100 %, +1 ring | From the first 10 s |
| Cloud sea / world edge | Soft hazard | clouds sit below y ≈ 5; the compass-like soft bound eases the nose home after r 118 | stay above y 2.5 and inside r 136 | fall: 0.9 s tumble, respawn at nearest anchor, 0.8 s blink | Any time |
| Lighthouse island | Landmark obstacle | rock body slides the skiff around it below y 37; approach from above | climb to y 44–54 and aim for the lantern | locked until 12 shards; entering the light with 12 wins | Visible from spawn |

## 4. Pacing and progression

| Beat | Time / wave | What enters | Purpose |
| --- | --- | --- | --- |
| Teach | 0–35 s | Ring 1 on the spawn→Pinewatch line; 3 low shards around Pinewatch | Learn steer, dive, boost and the pickup feel without risk |
| Twist | 35–85 s | Archfall arch + high shards, Mistcrown at y 40–52, Ring 2 climbing between them | Combine climbing, boost management and ring threading |
| Test | 85–150 s | All 12 shards held → beacon column turns bright gold; final climb to the light above the lighthouse island | Use every verb once more under the clock |

Medals: Gold ≤ 55 s elapsed, Silver ≤ 80 s, Bronze otherwise. A clean first run lands around 65–90 s.

## 5. Screens and states

- [x] Title: live orbiting camera over the world, SKYSHARD wordmark, tagline, best time line, Play / How to play / Settings / Credits
- [x] How to play (3 cards): Goal, Controls, One tip
- [x] HUD (4 clusters): shards n/12 + ring pips + objective hint (top-left), timer (top-right), pause button, boost bar (bottom)
- [x] Pause: Resume, Restart, How to play, Settings, Quit to title, run summary line
- [x] Settings: Master / Music / SFX sliders, Quality (high/balanced/low), Screen shake, Reduced motion, Reset best, Back
- [x] Results: win and lose titles, medal pill, shards, rings, time, best, Play again, Title
- [x] Credits: Three.js, AQ-3, code-built art, AI-generated audio note
- [x] Loading bar and asset-failure toast; WebGL2 fallback panel with Reload

## 6. Win, lose, restart

- Win: hold 12 shards and enter the beacon cylinder (horizontal ≤ 4.6 u, |Δy| ≤ 6 u around the lantern core at (−2.0, 48.8, −86.2)). 1.2 s celebration, then results.
- Lose: the 150 s timer reaches zero → time-up cue, results.
- Restart is one click or key from results and pause: yes
- Saved between sessions: best time + medal, best shard haul, best rings, wins, plays in `aq3.skyshard.save.v1`; settings in `aq3.skyshard.settings.v1`

## 7. First 30 seconds (onboarding)

1. Title shows the live world; Enter or Play starts immediately, so no tutorial gate.
2. HUD hint reads "Gather every shard, then fly into the lighthouse beacon."; the first ring and first three cyan shards sit straight ahead-left.
3. A single toast fires at 6/12 ("Halfway there"), at 12/12 ("beacon is open"), and if you touch the beacon early ("The beacon needs every shard: n / 12").

## 8. Content checklist (tick in QA when present)

- [x] Four shard islands (Pinewatch, Archfall, Mistcrown, Sunward) plus the lighthouse island and four decor islands
- [x] 12 shards, 3 rings, beacon goal with locked → open states, fall/respawn
- [x] Seeded sky rays, drifting cloud sprites, crystal-halo clusters, wing trails, fireworks burst at the finish
- [x] Full screen machine, HUD, toasts, flash, medal, best save
- [x] Audio: theme loop, wind ambience loop, 9 SFX/UI cues (11 cues total including the two loops), every button and event wired
