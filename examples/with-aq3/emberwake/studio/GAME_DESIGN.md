# Game Design — Emberwake

## 1. Core loop

```
NIGHT banner + horn -> shadows rise from the snow rim -> read the tell ->
dash through danger, flare the cluster -> cinders fly to the Keeper ->
warmth up, multiplier up -> last enemy falls -> "Night held" + bonus ->
breather -> next night ... night 6 held -> DAWN BREAKS -> results -> play again
```
- 30-second loop: a wave spawns, the player moves in an arc around the ember, flares every 0.38 s, dashes out of a charge or bolt, sweeps up cinders.
- 5-minute arc: a full run is 6 nights (roughly 1.5–3 minutes) plus title, results and an optional retry.
- Signature mechanic: the flare is a directional crescent that hits every enemy inside it and cuts wisp bolts, and cinders from kills both heal warmth and raise a ×5 combo.

## 2. Verbs (the player's complete vocabulary)

| Verb | Input (keyboard / pointer / touch / gamepad) | Tuning numbers | Answers in under 100 ms with |
| --- | --- | --- | --- |
| Move | WASD / arrows · touch stick · left stick | accel 780, max speed 96 px/s, drag 2.6, friction 11, feet kept inside ellipse rx 176 × ry 44 | soft bob, lantern glow, facing flip |
| Flare | Space / J · left click (aims at cursor for 2.5 s after mouse use) · FLARE button · A / RB | range 40 px, arc 112° (1.95 rad), 2 damage, cooldown 0.38 s, input buffer 0.12 s, swing 0.28 s | flare.mp3 + slash.mp3, additive crescent, sparks, 0.35 trauma shake, 60 ms hit-stop and hit.mp3 on connect |
| Dash | Shift / K / L · right click · DASH button · X / LB | 288 px/s for 0.18 s (3× speed), cooldown 0.9 s, invulnerable for the whole dash | dash.mp3, keeper afterimages, 0.1 trauma shake, dust particles |
| Pause | Esc / P · HUD pause button · Start | pauses simulation, suspends audio | pause panel with Resume focused, stats line |
| Confirm / Back (menus) | Enter, Space, click / Esc, Backspace | — | ui-click.mp3 / ui-back.mp3 on every button |

Buffers: primary and dash presses are buffered for 0.12 s so a press during hit-stop or a cooldown tail is never swallowed.

## 3. Enemies, obstacles, pickups

| Name | Role | Telegraphed by | Counter | Health / value | First appears |
| --- | --- | --- | --- | --- | --- |
| Gloomling | Walker swarm, chases the Keeper, 10 contact damage | Dark rising pool with a violet rim for 0.5 s | One flare; dash through the crowd | 2 HP · 10 score × combo · 70% cinder drop | Night 1 |
| Wisp | Ranged caster, keeps 70–110 px away, fires a teal bolt (6 damage, 55 px/s) every ~2.8 s | Glow swells on the wisp 0.5 s before it fires | One flare (it also cuts the bolt); strafe sideways | 1 HP · 15 score × combo · 50% cinder drop | Night 2 |
| Brute | Heavy charger, 22 contact damage, knockback 230 | Red ground line + pulsing diamond marker for 1.6 s, then a 0.9 s charge at 78 px/s | Dash sideways out of the line, then flare during the 0.8 s recovery | 14 HP · 40 score × combo · always drops 2 cinders | Night 4 |
| Cinder | Pickup dropped by any defeated shadow | Warm bobbing glow; blinks in its last 1.4 s and fades after 9 s | Walk near (38 px magnet, 12 px collect) | +4 warmth (cap 100), +25 × combo score, combo timer +2 s | Night 1 |

All enemies spawn at the ellipse rim and rise for 0.5 s (no damage, no hitbox). Up to 14 stay alive at once; the rest wait in the queue.

## 4. Pacing and progression

| Beat | Time / wave | What enters | Purpose |
| --- | --- | --- | --- |
| Teach | Night 1: 4 Gloomlings | Gloomlings only | Learn move, flare and dash without projectiles |
| Twist | Nights 2–3: +2 then +3 Wisps, more Gloomlings | Wisps and teal bolts | Learn to cut bolts and keep moving |
| Test | Nights 4–6: Brutes join (1, then 2), up to 12 shadows on Night 6 | Brute charges, simultaneous threats | Combine every verb under pressure |

- Spawn interval 0.8 s ± 15%, first spawn after 0.45 s; wave time cap 24 s (remaining queue is dropped, alive enemies must still be defeated).
- Night names: First Chill · Whispers in the Pines · The Long Dark · Heavy Footsteps · A Cold Wind · Last Night.
- Breather 2.5 s between nights: horn, banner, ember pulse, +4 warmth on a held night.

## 5. Screens and states

- [x] Title: key art, wordmark, tagline "Hold the last light until dawn.", best score, Play / How to play / Settings, credit line
- [x] How to play (3 cards): Goal, Controls, One tip
- [x] HUD (4 clusters): warmth bar + value (top-left); Night n/6 with six pips (top-centre); score, combo pill, pause button (top-right); Flare / Dash meters and control hints (bottom)
- [x] Pause: Resume, Restart, How to play, Settings, Quit to title; stats line (Night, Warmth, Score)
- [x] Settings: Master / Music / SFX sliders, Screen shake, Reduced motion, Back
- [x] Results: headline and line for win and lose, Nights, Cinders, Score, Best, New best tag, Play again, Title
- [x] Credits: title foot line, studio/CREDITS.md, manifest source fields
- [x] Loading overlay with progress bar and a readable reload message on failure

## 6. Win, lose, restart

- Win: clear Night 6 → "DAWN BREAKS" (+3 score per remaining warmth) → results "Dawn breaks!"
- Lose: warmth reaches 0 → the ember goes dark → results "The ember goes dark"
- Restart is one click or key from results (Play again / Enter) and pause (Restart)
- Saved between sessions: best score, wins and plays in `aq3.emberwake.save.v1`; settings in `aq3.emberwake.settings.v1`

## 7. First 30 seconds (onboarding)

1. Title key art shows the Keeper, the ember and watching shadows; a single Play button is focused.
2. Night 1 banner names the night; the horn sounds; four violet pools rise at the rim so the first threat is visible before it can touch you.
3. Control hints sit under the arena until all three verbs are used or 8 s pass; the first kill drops a cinder that visibly flies to the Keeper, raising warmth and the combo pill.

## 8. Content checklist (tick in QA when present)

- [x] Six nights with distinct enemy mixes and names
- [x] Three enemy types with tells and three player verbs (move, flare, dash)
- [x] Cinders, magnet pickup, ×5 combo, warmth restoration and low-warmth warning
- [x] Title, how-to, pause, settings, results, loading and failure states
- [x] Audio: music loop, fire ambience, UI cues, every verb, hit, death, pickup, hurt, win, lose
