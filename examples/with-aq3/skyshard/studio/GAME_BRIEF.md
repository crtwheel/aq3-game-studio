# Game Brief — Skyshard

- **Date:** 2026-12-29
- **Stack:** Three.js 0.170 (WebGL2), no bundler
- **Genre recipe:** Collectathon glider + time attack (playbooks.md, 3D arcade flight)
- **One-sentence identity:** A one-tank-of-boost flight where you dive, boost and pull up around floating islands to gather twelve sky shards and light the lighthouse before a 150-second sunset, in a place that feels warm, airy and a little urgent.
- **Feeling in three words:** golden, breezy, purposeful

## Three pillars (a stranger should tell this game apart by these)

1. **One readable landmark** — shows up in: the lighthouse sits at the far end of the map with a vertical light column and two sweeping beams; it is visible from spawn, dims when locked, and burns gold once all twelve shards are held.
2. **Boost is a route decision** — shows up in: a 1.5 s boost tank refilled by threading three sky rings or by waiting; climbing costs speed and diving returns it, so the fast line is dive → boost → pull up.
3. **Falling is a beat, not a fail screen** — shows up in: dipping into the cloud sea or leaving the map tumbles the skiff, plays a fall cue and returns you to the nearest island in about 1.7 s while the clock keeps running.

## References and what to take from each

| Reference | Take only this |
| --- | --- |
| Arcade glider games (pilotwings-like flight feel) | automatic forward flight, bank-into-turn, horizon that stays readable |
| Sunset-sky collectathons | the "one landmark you always steer by" and ring lines that suggest a route |

Never copy characters, logos, music or art from a reference.

## Player and platform

- Who plays it, for how long: anyone with a keyboard or touch screen; 2–4 minute sessions, one more run after the results screen.
- Platform and input: desktop browser keyboard + mouse drag, touch on narrow screens (d-pad + boost button), gamepad; WebGL2 required.
- Session length and win condition: 150 s limit; collect 12 shards, then enter the lighthouse beacon. Medals: Gold ≤ 55 s elapsed, Silver ≤ 80 s, Bronze otherwise.

## Scope

- In scope: 4 shard islands + 1 lighthouse island + 4 decor islands, 12 shards, 3 rings, 1 beacon goal, fall/respawn, medals, best time, 11 audio cues, full screen machine.
- **Non-goals (do not build these):** enemies or damage, multiple levels, online leaderboards, procedural world seeds, physics beyond the flight model, external art assets.
- Parked ideas (never built in this release): see STATE.md

## Success test (one sentence)

A first-time player reads the HUD objective, finishes a run in 60–90 s, understands why the medal was bronze or silver, and presses Play again without help.
