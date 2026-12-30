# Game Feel — The Feel Engineering Manual

**Use when:** building or tuning movement, combat, camera, impacts or pickups; when a tester says "floaty", "stiff", "boring", "unfair" or "cheap"; during M2 greybox and M6 polish.
**Read this with:** SKILL.md, 2d-web-playbook.md, 3d-web-playbook.md, art-direction.md, ui-ux.md, qa-gates.md.

Feel is not a polish pass at the end. It is a small set of engineering rules applied to every verb from the first playable build. This manual gives defaults that work, so a small model does not have to invent them.

## 1. The feedback card

Every player verb gets a card. If a cell is empty on purpose, write "none" and why. A verb with no animation, no VFX and no sound is not finished.

| Verb | Input | Animation | VFX | Audio | Camera / HUD | Timing |
| --- | --- | --- | --- | --- | --- | --- |
| Jump | press within 120 ms of landing | 3-frame crouch, stretch on rise, squash on land | 2–3 dust puffs at take-off and landing | jump blip (rising), land thud | camera lifts 4–8 px then settles, no shake | buffered; apex ≥ 0.2 s |
| Slash | press or click | 60 ms wind-up, 90 ms strike, 160 ms recovery; swing sprite overlaps the hitbox | arc smear in the weapon colour + 3–5 sparks on hit | whoosh on start, hit thump on contact, pitch +4% per combo step | 2–4 px shake on hit, 40–70 ms hit-stop | hitbox active 60–150 ms after input |
| Dash | press | stretch to 1.3× along travel, trail for 0.2 s | 4–6 afterimages + dust burst at start | short airy whoosh | 1 px start shake, no FOV kick in 2D | i-frames start on frame 1 |
| Pickup | touch within magnet radius | chip snaps to player, HUD counter pulses | 4–6 rising sparks at collection | arpeggio note (pitch climbs with combo) | HUD counter scale 1.15 → 1 over 120 ms | ≤ 150 ms from touch to effect |
| Hurt | hit connected | 120 ms white flash, knockback, 0.4 s stun at most | impact burst, red vignette pulse | low thud, music dips 10% for 0.3 s | shake 0.35, freeze 80 ms | i-frames 0.8 s start at once |
| Special / ultimate | press | 0.25 s charge, pose change, release | big burst, screen flash, lingering particles | rising charge, sub drop on release | shake 0.6, brief zoom 1.03, 120–180 ms hit-stop | commit; never eats input |

## 2. Numbers that work

Start with these. Change one value at a time and write the change in `studio/QA_REPORT.md`.

### Input and movement (2D, 60 Hz simulation)

| Parameter | Default | Range | Notes |
| --- | --- | --- | --- |
| Input buffer | 120 ms | 80–160 | a press this long before it is legal still fires |
| Coyote time | 100 ms | 80–120 | late jump still allowed after leaving a ledge |
| Jump buffer | 120 ms | 80–160 | jump pressed just before landing is kept |
| Walk speed | 200 px/s | 160–260 | logical pixels of a 480×270 or 1280×720 canvas |
| Ground acceleration | 2400 px/s² | 1800–3200 | reaches max speed in 0.08–0.12 s |
| Ground friction | 12 /s | 8–16 | stops in 0.1–0.15 s, never slides like ice |
| Air control | 0.6× ground | 0.4–0.8 | lower for precision platformers |
| Dash distance | 3.5× walk speed × 0.18 s | — | burst 2.5–4× speed, fixed distance |
| Dash duration | 0.18 s | 0.15–0.22 | i-frames cover 0.12–0.18 s of it |
| Dash cooldown | 0.45 s | 0.35–0.7 | show a small ring or bar on the HUD |
| Jump apex hold | 0.12 s | 0.08–0.18 | lower gravity while jump is held |
| Fall gravity | 1.4× rise gravity | 1.2–1.8 | the classic "fast fall" feel |

### Precision platformer preset (480×270 logical, 60 Hz)

Use these values for side-view single-screen platformers (the `--platformer` starter ships with them in `CFG`). A full jump rises about 50 px and crosses about 96 px at 150 px/s — enough for steps 28–32 px high and gaps 56–72 px wide with a 20% safety margin.

| Parameter | Default | Notes |
| --- | --- | --- |
| Run speed | 150 px/s | ground accel 1400 px/s² (full speed in ~0.1 s), friction 12 /s |
| Air control | 0.7× ground | air drag 1.1 /s; never let air speed exceed 1.5× run speed |
| Jump velocity | 280 px/s | applied on press |
| Rise gravity | 950 px/s² | ×0.8 while jump is held (variable height, up to 0.22 s hold) |
| Fall gravity | 1350 px/s² | max fall speed 380 px/s |
| Early release cut | −140 px/s on vy | a tap gives a hop of ~12 px |
| Jump height | ≈ 50 px full, ≈ 12 px tap | measure min y in a scripted jump |
| Airtime | ≈ 0.59 s at full jump | horizontal reach ≈ 96 px at 150 px/s |
| Jump buffer | 120 ms | a press this long before landing still jumps |
| Coyote time | 100 ms | late jump after leaving a ledge |
| Dash | 320 px/s × 0.16 s | one air dash per jump, refilled on landing, cooldown 0.35 s, i-frames 0.16 s + 0.06 s grace |
| Crumble platform | 0.55 s shake before it falls | shake + colour flash + creak sound, then 2.5 s respawn |
| Respawn | 0.4 s | i-frames 0.8 s on return; no time penalty beyond the run clock |
| Hitboxes | hazard 80% / player 70% of the drawn sprite | lethal edges stay readable |

**Level geometry rule — no frame-perfect jumps.** Every required jump must be possible from a standing start with at least 20% margin: max gap ≤ 0.8 × horizontal reach (≤ 76 px), max step ≤ 0.8 × jump height (≤ 40 px). Crumble plates are 68–76 px wide; lifts 60 px or wider. Never require the dash on the critical path unless the room is a "test" room and the dash was taught at least two rooms earlier. When a lift rises under the player, resolve X collision only for surfaces below the feet (a 1 px rise is not a wall) — this bug is easy to ship and only appears on moving-platform rooms. Verify every room with a scripted real-input run (load the room, then press the real keys through it); a room that only loads is not proven.

### Combat, feedback and camera

| Parameter | Default | Range | Notes |
| --- | --- | --- | --- |
| Light hit-stop | 50 ms | 35–70 | pause simulation and animation, not audio |
| Medium hit-stop | 85 ms | 70–110 | heavy attacks, kills |
| Heavy hit-stop | 150 ms | 110–200 | finishers only; never on rapid multi-hits or UI |
| Screen shake | trauma 0.2 / 0.45 / 0.8 | — | light / heavy / special; offset = 12 px × trauma² |
| Shake decay | 1.6 /s | 1.2–2.0 | trauma falls to zero in ≤ 0.6 s |
| Shake rotation | 0.5–1.5° | — | cap; off under reduced motion |
| Hit flash | 70 ms | 60–90 | white or warm tint via additive overlay, not a full-screen strobe |
| Hurt invulnerability | 0.8 s | 0.6–1.0 | blink the sprite at 12 Hz, not 30 Hz |
| Knockback | 220–340 px/s | — | decays over 0.15–0.25 s; enemies stop at walls |
| Attack cooldown | 0.28–0.36 s | — | shorter than the animation feels better than longer |
| Combo window | 2.0 s | 1.5–2.5 | HUD meter drains over the window |
| Pickup magnet radius | 64 px | 48–90 | pulls in over 0.12–0.18 s |
| Spawn telegraph | 0.45 s normal, 0.9 s heavy | — | ground mark + smoke before a threat appears |
| Enemy wind-up | 0.35–0.6 s | — | must be visible for the full wind-up |
| Death pause | 0.35 s | 0.25–0.5 | small slow-mo, then results screen |
| Screen transition | 0.2 s | 0.15–0.25 | fade or slide; skippable |
| Button press | 80 ms scale 0.97 | — | plus click sound |
| Camera follow | k = 7 /s | 5–10 | exponential: `cam += (target - cam) * (1 - exp(-k*dt))` |
| Camera lookahead | 0.15 s | 0.1–0.25 | lead the player in the direction of motion, capped 24–48 px |
| Camera deadzone | 24 px | 16–40 | camera holds still for small movements |

### 3D flight and driving (units: metres, seconds)

| Parameter | Default | Range | Notes |
| --- | --- | --- | --- |
| Cruise speed | 18 m/s | 14–24 | world scaled so a crossing takes 15–25 s |
| Boost speed | 1.55× cruise | 1.35–1.8 | drains a visible meter; refills in ~3 s |
| Turn rate | 1.5 rad/s | 1.1–2.0 | lowered 30% at top boost so speed feels heavy |
| Bank roll | 0.55 rad at full turn | 0.35–0.7 | lerp k = 8 /s, the single biggest feel win |
| Pitch rate | 1.0 rad/s | 0.8–1.3 | climb costs speed, dive gains speed |
| Camera follow | position k = 4–6 /s, look-at target k = 8–10 /s | — | never hard-parent the camera to the craft |
| FOV | 60° cruise → 70° boost | +6–10° | ease in 0.25 s, out in 0.5 s; off under reduced motion |
| Fall/out-of-bounds | below `fogFloor` | — | fade, respawn at last safe point in ≤ 1.2 s |
| Collectible reach | 2.2 m (about 2× craft width) | — | magnet radius 5 m for nearby shards |
| Ring / gate pass | 1.2× visual radius | — | generous hit test, visible flash + chime |
| Light shake | trauma 0.12 (boost) / 0.3 (bump) | — | 0 under reduced motion |
| DPR cap | 1.5 | 1–2 | "Low quality" setting uses 1.0 and fewer particles |

## 3. Easing reference

| Action | Curve | Duration |
| --- | --- | --- |
| Menu / panel in | ease-out-cubic | 180–220 ms |
| Menu / panel out | ease-in-cubic | 120–160 ms |
| Button press and release | ease-out-quad | 80 ms |
| Pickup fly-in | ease-out-cubic or ease-out-back | 150–220 ms |
| Damage recoil | ease-out-quart | 120–180 ms |
| Hit-stop resume | linear simulation, no easing | 1 frame |
| Camera and UI counters | exponential smoothing `1 - exp(-k*dt)` | k = 8–14 |
| Particle fade | ease-out-quad on alpha and size | lifetime |
| Wave banner | ease-out-back in, hold 1.2 s, ease-in-quad out | 0.25 s / 0.25 s |

Easing formulas: quad `1-(1-t)²`, cubic `1-(1-t)³`, quart `1-(1-t)⁴`, back `1+c3*(t-1)³+c1*(t-1)²` (c1 = 1.70158). Keep an `ease` object in the engine module and use names, not magic numbers.

## 4. Camera rules

- Follow with exponential smoothing, not a fixed lerp that changes feel with frame rate.
- Lookahead: lead the player by 0.15 s of velocity, capped. Mark edges of the arena; never show empty void beyond 15% of the screen.
- Shake is trauma-based: add trauma on events (cap at 1), decay every frame, offset = `maxOffset * trauma * trauma`, with a deterministic directional noise (sin/cos of time × seeds), never pure random jitter.
- Shake, FOV kick, zoom punch and full-screen flashes all turn off or drop to 20% under **Reduced motion** (setting and `prefers-reduced-motion`).
- Never shake during precise aiming or wall-jump chains; never move the camera with the player's attack animation.
- Camera must show the next threat: in arenas, keep enemies visible at the spawn edge for at least 0.6 s before they can hurt the player.
- 3D: keep the craft in the lower-centre third; look ahead along velocity; add speed through FOV and streaks, not through raw camera distance changes.

## 5. Animation principles, quickly

| Principle | Use it for | Default |
| --- | --- | --- |
| Anticipation | every heavy action | 60–150 ms opposite motion before the strike |
| Squash and stretch | jumps, landings, hits | 1.15–1.3× stretch on rise, 0.8–0.9× squash on land |
| Follow-through | cloaks, antennas, tails, trails | secondary motion lags 80–150 ms behind the body |
| Smear / stretch frame | fast slashes and dashes | 1–2 frames, weapon colour, additive |
| Ease in / out | all UI and camera | ease-out on entrance, ease-in on exit |
| Recovery | attacks, hops | party returns to neutral in 0.1–0.2 s after the hitbox ends |
| Idle life | title screen, standing actors | ±1–2 px bob at 0.5–1 Hz, random blink every 2–5 s |
| Impact frame | kills, specials | 1–2 frames of hit flash + shrink or pause |

If sprites are animated procedurally (bob, lean, squash, rotate, trail), limit lean to 6–10° and scale changes to ±8–12%; exaggerate only at impacts. Generated sprite animations or pixelfx effects follow the same timing rules.

## 6. Reading danger

- Four channels for every threat: colour, shape, motion, sound. At least three must be present for a lethal attack.
- Telegraphs: normal attacks wind up 0.35–0.6 s; heavy attacks 0.8–1.2 s with a longer sound cue. The damage happens when the animation hits, not before.
- Hitboxes are smaller than the sprite (about 70–85% of the visual body); hurtboxes of players are smaller still (about 60–75%).
- Projectiles use the accent colour and a bright core; pickups use a gentle pulse and never move toward the player. Never make a pickup share a projectile's colour and size.
- Off-screen threats get an edge arrow, a sound cue or a ground mark. Nothing dangerous spawns on top of the player; keep 80 px clear around them.
- Damage numbers and hit flashes are for the attacker's feedback; scale them up for critical hits, never show more than 6 numbers at once.

## 7. Fairness and difficulty

- The first 30 seconds are safe: teach the main verb, let the player succeed, then escalate. Time-to-first-fun target is under 45 seconds.
- Introduce one new enemy or mechanic at a time, alone, in a safe state. Combine only after it was seen twice.
- Wave pacing: 20–40 s of rising pressure, then 5–10 s of breather; every third wave is a spike with a clear announce.
- Restart is instant: one key or one click; restart time under 1.5 s (no logo, no unskippable animation).
- Deaths must feel caused: the player can name the mistake. If testers say "that was unfair", add 0.2 s of telegraph, shrink the hitbox, add i-frames or remove the spawn.
- Keep the failure state recoverable: a hit at 1 HP, a short invulnerability, a dropped combo grace of 0.5 s before it resets.
- Difficulty ramp by performance: prefer fixed authored waves with a rising count; add a light dynamic assist only if tested (enemy speed −10% after two quick deaths, never disclosed as hidden punishment).

## 8. Tuning workflow

1. Put every feel constant in one exported object (`TUNING` in `src/config.js`). No magic numbers inside gameplay code.
2. Play with the keyboard and the pointer. Run the scripted playtest from qa-gates.md for regressions.
3. Use a 3-line tuning log in `studio/QA_REPORT.md`: value changed, why, observed result.
4. Measure a few observable numbers, not opinions: time from button press to first visible reaction (< 100 ms), time-to-first-fun (< 45 s), deaths per minute in wave 1 (target 0–1 for new players), hit rate with the main attack (target 55–75%), restart time (< 1.5 s), fps (target 60, never below 45).
5. Change one parameter at a time, by 15–25%, never by 3×. Revert if it does not improve the measured or described feel.
6. Watch someone else play without instructions for 60 seconds. Every question they ask becomes a UI or onboarding fix.

## 9. Symptom to fix

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Jump feels floaty | rise slow, fall same, no squash | rise gravity 1.4× fall gravity, add apex hold 0.1 s, squash on land |
| Inputs are "eaten" | actions only checked on press, no buffer | buffer 120 ms, allow next action during recovery at 70% of animation |
| Attacks feel weak | no pause or reaction on contact | add 40–90 ms hit-stop, 70 ms flash, knockback, heavier hit sound, 2–4 px shake |
| Attacks feel sluggish | slow wind-up, long recovery | wind-up ≤ 80 ms for light attacks, let dash cancel recovery after the hitbox ends |
| Movement feels slippery | low friction or high acceleration time | friction 12 /s, stop in 0.12 s, add facing snap |
| Player loses the character | same value as background | raise actor values, add rim light and soft shadow disc, calm the plate |
| Pickups are unsatisfying | instant disappear | magnet 64 px, fly-in 0.15 s, sparks, rising note, HUD tick and pulse |
| Hits feel unfair | instant damage | telegraph 0.4 s, wind-up readable, hitbox 75% of sprite, spawn distance ≥ 120 px |
| Camera is nauseating | big shake, FOV kick on every action | trauma cap 0.5, no rotation, FOV kick only on boost, respect reduced motion |
| Boss is a bullet sponge | too much HP, no visible progress | show a segmented health bar, add stagger states, lower HP 20% per pass |
| Game is boring by minute 2 | one verb, no decisions | add one risk/reward choice (deposit embers vs heal), combo multiplier, one new enemy |
| Difficulty spikes at wave 3 | spawn count jumps | smooth counts per wave, cap simultaneous elites, add a breather wave |
| Sprites look stiff | linear motion, no anticipation | ease curves, 60–150 ms wind-up, secondary bob and trails |
| Death is confusing | no moment of cause | 0.35 s death pause, clear impact flash, show "what hit you" in results |
| Dodge roll spammed forever | no cost, full i-frames | cooldown 0.45 s, i-frames 0.14 s of 0.18 s roll, recovery vulnerable |
| UI feels laggy | delayed state updates | update HUD on the same frame as the event, 120 ms tween at most |
| Platformer jump feels floaty or too short | gravity/jump guessed per game, no fall ratio | copy the Precision platformer preset; rise 950, fall 1350, hold ×0.8, measure 50 px up / 96 px across |
| Player is pushed or ejected by a rising lift | X collision treats the lift's 1 px rise as a wall | while standing on a mover, skip X resolution for surfaces at or just above the feet |
| Room needs frame-perfect jumps | gaps/steps at the limit of the jump arc | widen plates to 68–76 px, keep gaps ≤ 76 px and steps ≤ 40 px (20% margin), keep air drag 1.1 |
| Frame drops in busy waves | allocations per frame | object pools for bullets/particles, cap particles at 300, pre-render sprites |

## 10. Checklists

### 2D action and arcade

- [ ] Walk reaches full speed in ≤ 0.12 s; stops in ≤ 0.15 s with no slide.
- [ ] Main attack can be buffered during dash and recovery; input buffer works.
- [ ] Every hit has flash + sparks + sound + knockback + 40–90 ms hit-stop.
- [ ] Every kill has a 0.15–0.3 s death reaction before the sprite disappears; pickups drop and fly in.
- [ ] Enemy telegraphs are visible for ≥ 0.35 s; hitboxes are smaller than sprites.
- [ ] Combo multiplier, combo break grace and HUD feedback exist and persist across waves.
- [ ] Dash i-frames and cooldown are tuned; the HUD shows when dash is ready.
- [ ] Shake uses trauma², caps at 12 px, and is disabled under reduced motion.
- [ ] Player can die, restart and be back in control in under 1.5 s.
- [ ] Wave 1 is survived by a first-time player with zero or one death.

### Precision platformer

- [ ] Full jump ≈ 50 px up / ≈ 96 px across; a tap gives ≈ 12 px; both measured in a scripted run.
- [ ] Jump buffer 120 ms and coyote 100 ms work from real key presses.
- [ ] Every required gap ≤ 76 px and every required step ≤ 40 px (20% margin); no frame-perfect jump exists.
- [ ] Air dash: one per jump, refilled on landing, i-frames pass a hazard, HUD shows when it is ready.
- [ ] Crumbling platforms shake, flash and creak for 0.55 s before falling; they reset on respawn.
- [ ] Moving platforms never push or eject the player when they rise (skip X collision for surfaces at the feet).
- [ ] Death → respawn → control in ≤ 0.6 s; hitboxes are 80% (hazard) and 70% (player).
- [ ] Every room was cleared by a scripted real-input run, not only loaded with a warp.

### 3D flight, driving and platforming

- [ ] Craft banks into turns; camera lags smoothly behind and looks ahead of velocity.
- [ ] Boost reads through FOV, trails, particles and sound, not only a speed number.
- [ ] Collectible magnet radius is clearly larger than the craft width; passes count near misses.
- [ ] Out-of-bounds recovery takes ≤ 1.2 s and never loses more than 5 s of progress.
- [ ] Sky, fog and lighting make depth readable; far islands fade, near islands stay crisp.
- [ ] Reduced motion removes FOV kick and camera shake; quality toggle lowers DPR and particles.
- [ ] Frame time measured over 60 s stays within budget; draw calls under 150.
- [ ] Controls are shown on the first run and in Pause; keyboard and touch both work.

## 11. Done when

- [ ] Every player verb and every enemy attack has a completed feedback card.
- [ ] Platformers: the Precision platformer preset is in `CFG`, jump height and reach were measured, and every room was cleared by a scripted real-input run.
- [ ] All feel constants live in `TUNING`; no magic numbers in gameplay files.
- [ ] The scripted playtest passes after the last tuning change; reaction latency is under 100 ms.
- [ ] The symptom table was checked against a real playtest; the top three issues were fixed and retested.
- [ ] Shake, FOV kick and flashes respect Reduced motion and the 3-flashes-per-second limit.
- [ ] Restart time, time-to-first-fun and wave-1 deaths were measured and recorded in `studio/QA_REPORT.md`.
