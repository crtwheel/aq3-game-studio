# Game Design — {{TITLE}}

> The design is decisions with numbers. Every verb, enemy, screen and timer has one. No unfilled tokens may remain; delete rows your design does not have.

## 1. Core loop

```
{{LOOP_DIAGRAM}}
```
- 30-second loop: {{LOOP_30S}}
- 5-minute arc: {{ARC_5MIN}}
- Signature mechanic (the one thing to remember): {{SIGNATURE_MECHANIC}}

## 2. Verbs (the player's complete vocabulary)

Name the verbs in this game's own words (jump, dash, slash, pulse, cast, build…); do not keep words that do not apply.

| Verb | Input (keyboard / pointer / touch / gamepad) | Tuning numbers | Answers in under 100 ms with |
| --- | --- | --- | --- |
| Move | {{MOVE_INPUT}} | {{MOVE_NUMBERS}} | {{MOVE_FEEDBACK}} |
| Main verb | {{PRIMARY_INPUT}} | {{PRIMARY_NUMBERS}} | {{PRIMARY_FEEDBACK}} |
| Mobility verb | {{DASH_INPUT}} | {{DASH_NUMBERS}} | {{DASH_FEEDBACK}} |
| Extra verb (optional) | {{SPECIAL_INPUT}} | {{SPECIAL_NUMBERS}} | {{SPECIAL_FEEDBACK}} |

Copy the tuning numbers from game-feel.md: precision platformer → the "Precision platformer preset" (jump 280 / rise 950 ×0.8 while held / fall 1350, buffer 120 ms, coyote 100 ms, dash 320×0.16 s, respawn 0.4 s); top-down action → walk/dash/attack table; 3D → flight and driving table. A verb with no animation, VFX, sound and camera or HUD response is not finished (feedback card, game-feel.md §1).

## 3. Enemies, obstacles, pickups

| Name | Role | Telegraphed by | Counter | Health / value | First appears |
| --- | --- | --- | --- | --- | --- |
| {{ENEMY_1}} | {{ENEMY_1_ROLE}} | {{ENEMY_1_TELL}} | {{ENEMY_1_COUNTER}} | {{ENEMY_1_STATS}} | {{ENEMY_1_WHEN}} |
| {{ENEMY_2}} | {{ENEMY_2_ROLE}} | {{ENEMY_2_TELL}} | {{ENEMY_2_COUNTER}} | {{ENEMY_2_STATS}} | {{ENEMY_2_WHEN}} |
| {{ENEMY_3}} | {{ENEMY_3_ROLE}} | {{ENEMY_3_TELL}} | {{ENEMY_3_COUNTER}} | {{ENEMY_3_STATS}} | {{ENEMY_3_WHEN}} |
| {{PICKUP_1}} | {{PICKUP_1_ROLE}} | {{PICKUP_1_LOOK}} | — | {{PICKUP_1_VALUE}} | {{PICKUP_1_WHEN}} |

## 4. Pacing and progression

| Beat | Time / wave / floor | What enters | Purpose |
| --- | --- | --- | --- |
| Teach | {{BEAT_1_TIME}} | {{BEAT_1_CONTENT}} | Learn the signature verb safely |
| Twist | {{BEAT_2_TIME}} | {{BEAT_2_CONTENT}} | Combine verbs under pressure |
| Test | {{BEAT_3_TIME}} | {{BEAT_3_CONTENT}} | Finale that checks everything taught |

What changes at 25 / 50 / 75% of the run (count, speed, lighting, music): {{RAMP_25_50_75}}. First 10 seconds beat: {{FIRST_10S}}.

## 5. Screens and states

- [ ] Title: {{TITLE_SCREEN}}
- [ ] How to play (max 3 cards): {{HOWTO_SCREEN}}
- [ ] HUD (max 4 clusters): {{HUD}}
- [ ] Pause: Resume, Restart, How to play, Settings, Quit to title
- [ ] Settings: Master / Music / SFX sliders, Screen shake, Reduced motion, {{EXTRA_SETTING}}
- [ ] Results: win and lose text, stats, best, next goal, Play again, Title
- [ ] Credits: {{CREDITS_SCREEN}}
- [ ] Loading and asset-failure message

## 6. Win, lose, restart

- Win: {{WIN_CONDITION}}
- Lose: {{LOSE_CONDITION}}
- Restart is one click or key from results and pause: yes
- Saved between sessions: best score {{BEST_RULE}} in `aq3.{{SLUG}}.save.v1`; settings in `aq3.{{SLUG}}.settings.v1`

## 7. First 30 seconds (onboarding)

1. {{ONBOARD_1}}
2. {{ONBOARD_2}}
3. {{ONBOARD_3}}

## 8. Content checklist (tick in QA when present)

- [ ] {{CONTENT_1}}
- [ ] {{CONTENT_2}}
- [ ] {{CONTENT_3}}
- [ ] {{CONTENT_4}}
- [ ] Audio: music loop, ambience, UI cues, every verb, hit, death, pickup, win, lose
