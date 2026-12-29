# Playbooks — the one-keystroke commands

**Use when:** the user writes any `AQ3 …` shortcut, or any plain request to make, fix, polish, review or ship a game, or you do not know what to do next.
**Read this with:** SKILL.md (rules), pipeline.md (task loop), game-feel.md, art-direction.md, qa-gates.md, department-map.md.

A playbook is a fixed path. Run it without asking for confirmation. Update `studio/STATE.md` and `studio/TASK_BOARD.md` as you go, and end every pass with the report from SKILL.md.

## Trigger map

| What the user writes | Playbook |
|---|---|
| `AQ3 MAKE: <idea>`, "make a game about …", "build me a …", "game jam: …" | [MAKE](#aq3-make--full-studio) |
| `AQ3 PITCH: <idea>`, "give me game ideas", "is this a good game idea?" | [PITCH](#aq3-pitch) |
| `AQ3 SPRITE: <who> [actions]`, "make a character", "sprite sheet", "animate this sprite" | [SPRITE](#asset-shortcuts) |
| `AQ3 MAP: <place>`, "make a level / map / background" | [MAP](#asset-shortcuts) |
| `AQ3 FX: <effect>`, "add an explosion / slash / pickup sparkle" | [FX](#asset-shortcuts) |
| `AQ3 SOUND: <mood>`, "make music / sound effects for my game" | [SOUND](#asset-shortcuts) |
| `AQ3 POLISH`, "polish it", "make it feel better", "why does my game feel bad", "add juice" | [POLISH](#aq3-polish--pass-p) |
| `AQ3 REVIEW`, "be honest about my game", "rate my game" | [REVIEW](#aq3-review) |
| `AQ3 QA`, "test my game", "is it ready?" | [QA](#aq3-qa) |
| `AQ3 SHIP`, "publish it", "write the store page" | [SHIP](#aq3-ship) |
| `AQ3 FIX: <bug>`, "the jump is broken", "it crashes when …" | [FIX](#aq3-fix) |
| `AQ3 RESUME`, a new session on an unfinished game | [RESUME](#aq3-resume) |
| "add <feature> to my game", "make level 2" | Mini-make: brief lines → build → verify → record |

**Route words:** if the user says "2D", "pixel art", "platformer", "top-down", "side view" → 2D starter. If they say "3D", "fly", "drive", "island", "world", "race", "explore" → 3D starter. Otherwise pick the recipe that fits the idea; when two fit, pick the one that can be finished smaller and polished deeper.

---

## AQ3 MAKE — full studio

**Input:** an idea in one line or more. **Output:** a finished, verified, playable game with `studio/` documents, assets, audio, QA evidence and release package.

### Kickoff (do this first, in one message)

1. Pick a title (1–2 words, memorable) and a genre recipe below. Default stack: browser, 2D starter for 2D ideas, 3D starter (Three.js) for 3D ideas.
2. Say one line to the user: "Building **<Title>** as a <recipe> on <stack>. I will run M0 → M7. Polish takes passes; I will not stop at 'it runs'." Then work — do not wait for permission.
3. Scaffold: `node <skill-dir>/scripts/studio.mjs new <folder> --2d|--3d --title "<Title>"`. Run `node <skill-dir>/scripts/studio.mjs doctor` once. If specialist skills are missing, use the fallback ladder in department-map.md.

### The seven milestones

Each milestone ends with evidence and an updated `STATE.md`. Work one task card at a time.

| Step | Do | Exit when |
|---|---|---|
| **M0 Brief** | Fill `studio/GAME_BRIEF.md`: identity sentence, 3 pillars, recipe, 2–3 references (what to take from each), platform, non-goals. | Brief has no `{{tokens}}`; a stranger could tell two games apart by the pillars. |
| **M1 Design** | Fill `GAME_DESIGN.md` (loop, verbs table, enemies/obstacles, progression, screens, content list, win/lose, tuning numbers), `ART_BIBLE.md` (palette hexes, look recipe, light, UI style, asset list with sizes), `TECHNICAL_PLAN.md` (stack, resolution, files, test plan), `TASK_BOARD.md` (M2–M7 cards, each ≤ 30 minutes). | Every screen and verb has a number or a concrete rule; asset list has sizes. |
| **M2 Greybox** | Implement the core loop in the starter with the designed verbs and feel numbers. No finished art yet. Add `window.__aq3` hooks. Play it with a scripted browser test. | Start → play → win/lose → restart works; zero console errors; the loop is worth polishing. |
| **M3 Production** | Make assets in this order: key art or main plate → approve → character and enemy sprites → keying/cleanup/palette lock → FX → pickups/UI bits. Register each in `assets/manifest.json` with source, license, route. View every asset at game size on the real background. Reject and regenerate weak ones (max 2 retries, then fallback route). | Every asset in the brief exists, is keyed, matches the palette, and is registered. |
| **M4 Integration & juice** | Replace greybox art, wire FX to events, add particles, light overlay, camera feel, HUD, title, how-to, pause, settings, results. Take a first-impression screenshot and judge it against ART_BIBLE. | Screenshot looks like one coherent game; every screen in the design exists. |
| **M5 Audio** | Fill `studio/AUDIO_SHEET.md`. Generate music (one loop) and 8–12 SFX through sound tools, download them into `assets/audio/`, process loops and loudness, wire buses and sliders, run the silent-button audit. | Every cue is loaded, audible, mixed and mutable. |
| **M6 QA & polish** | Run the gates in qa-gates.md. Run the scripted playtest and the 60 s performance run. Fix every bug found. Run **Pass P** at least twice after the first all-pass; keep before/after screenshots. `studio.mjs check` must print PASS. | All gates PASS in `QA_REPORT.md`, validator PASS, two polish passes done. |
| **M7 Ship** | Write the game README/store page, capture screenshots, build the capsule from key art + HTML title, fill credits and licenses, write the changelog, verify the folder runs from a clean static server. | `studio.mjs check` PASS after the final edit; release folder plays from a fresh server. |

### Default asset budget (small team, high finish)

- **2D:** 1 painted or pixel backdrop; 1 hero sprite; 3–4 enemy/prop sprites; 1 pickup; 6–10 VFX (pixelfx or generated sheets); 1 music loop (40–60 s); 1 ambience loop; 8–12 SFX.
- **3D:** 1 key art for title and capsule; 1 music loop; 1 ambience loop; 8–10 SFX; world built from code and stylized materials; 0–2 generated textures.
- Keep total runtime downloads under 8 MB (web). Compress images to WebP/PNG-8, audio to 96–128 kbps MP3.
- More assets do not make it AAA. One asset that is right beats five that are nearly right.

### Stop rules

- Do not ask "shall I continue?" between milestones. Continue.
- Do not start M3 before M2 plays; do not start M6 before M5 has audio.
- If a step blocks you twice, take the fallback ladder, record it, continue.

---

## Genre recipes

Pick one. A recipe is a proven, finishable shape of game — use its loop, content counts and juice, then apply the user's theme and your art direction. Counts are the minimum for a complete small game.

**1. Arena survival (2D, top-down)** — *"Protect the hearth while the dark closes in."*
- Loop: move and aim, slash, dash, collect drops, spend a special meter, survive 5 waves, reach dawn.
- Content: 3 enemy types + 1 elite (wave 3+), 5 waves, 1 arena, warm objective with a health pool.
- Juice: hit-stop on hits, knockback, embers and light flashes, wave horn, slow sunrise win.
- Assets: arena plate, hero, 3–4 enemies, pickup, fire, slash/hit/flare FX. Controls: WASD/arrows, mouse or auto-aim, Space/J slash, Shift dash, E special.

**2. Precision platformer (2D, side view)** — *"Tight jumps, instant retry."*
- Loop: run, jump, dash through 12–16 single-screen rooms; optional shards; timer and best time.
- Content: 3 hazard types, moving platforms, 12–16 rooms with a rising idea curve, one finale room.
- Juice: squash and stretch, dust puffs, dash trail, 0.4 s respawn, soft camera lead.
- Assets: tileset or 3 backdrop slabs, hero, hazards, shards, 6 FX. Controls: arrows/WASD, Space jump (coyote + buffer), Shift dash.

**3. Cozy catch / garden (2D, any view)** — *"Cast, wait, react. Make the pond a little richer."*
- Loop: cast or plant, time a reaction, catch a type, earn coins, buy one upgrade, fill a journal.
- Content: 1 place with a mood shift (day to dusk), 6–8 catch/plant types with rarity, 3 upgrades, journal, no harsh fail state.
- Juice: ripples, splash rings, catch card reveal, warm chime, soft music.
- Assets: backdrop, hero/prop, 6–8 catch icons, splash FX, journal UI. Controls: pointer or single action key.

**4. Endless runner (2D, side or 3-lane)** — *"One more run."*
- Loop: jump/slide or switch lanes, survive rising speed, collect coins, beat your best distance.
- Content: 3 obstacle patterns, 2 pickups, speed curve with 3 stages, medal marks.
- Juice: speed lines, near-miss sparkle, combo callouts, trail. Assets: parallax layers (3), runner, obstacles, 5 FX. Controls: Space/click (one-button) or 3-lane arrows.

**5. Top-down mini-adventure (2D)** — *"A small place worth exploring."*
- Loop: explore one map, talk to 1–2 characters, find a key, fight enemies, beat a 2-phase guardian.
- Content: 1 map with 4–6 zones, 2 enemy types, guardian with 2 attacks, key/door, 4–6 dialogue lines, save progress.
- Juice: footsteps, grass rustle, torch flicker, boss intro card, victory fanfare.
- Assets: map plate + collision, hero, 2 enemies, guardian, key/door, props, FX. Controls: WASD/arrows, Space interact/attack, Esc pause.

**6. Tower defense (2D, top-down)** — *"Place, upgrade, hold the line."*
- Loop: place 3 tower types along one path, earn coins, upgrade, survive 10 waves on one map.
- Content: 3 towers × 3 levels, 3 enemy types, 10 waves with a boss wave, speed toggle, sell/undo.
- Juice: muzzle flashes, impact bursts, coin pops, wave banner. Assets: path map, 3 towers, 3 enemies, projectiles, 5 FX. Controls: pointer build/select, keys 1–3, Space start wave, F fast-forward.

**7. Puzzle box (2D, grid)** — *"Think, then pop."*
- Loop: 15–20 handcrafted levels of one rule (push, slide, merge, rotate), undo, restart, star rating by moves.
- Content: 1 core rule, 3 twist elements introduced one per act, 5 levels each, level select, undo history.
- Juice: snap animation, chain sparkle, gentle rising chimes, soft board glow.
- Assets: tiles, pieces, backdrop, 5 FX. Controls: pointer/tap and arrows; undo on U/Z.

**8. Rhythm tapper (2D)** — *"Hit the notes on the beat."*
- Loop: tap notes on 3–4 lanes to one generated song (60–90 s), accuracy windows, combo, rank at the end.
- Content: 1–2 charts authored from the song's beat grid, 3 accuracy windows, results with accuracy and grade.
- Juice: lane glow on hit, hit rings, combo pops, beat pulse, count-in. Assets: backdrop, notes, hit FX, 1–2 songs. Controls: D/F/J/K or arrows, touch pads.

**9. Glider collectathon (3D)** — *"Ride the sunset, gather the light."*
- Loop: steer, climb and dive, boost through rings, collect 20–25 shards across 5–7 floating islands, reach the beacon for a time and rank.
- Content: 5–7 islands with distinct silhouettes and landmarks, shard trail that guides the nose, 3–5 rings, beacon goal, 3 medal times, free restart.
- Juice: bank and FOV kick on boost, ribbon trails, speed lines, pickup arpeggio, ring shimmer, soft respawn puff.
- Assets: key art, 1 music loop, 1 wind ambience loop, 8 SFX, world from code. Controls: A/D or arrows steer, W/S climb/dive, Space/Shift boost, touch stick + boost, Esc pause. Architecture: [3d-web-playbook.md](3d-web-playbook.md).

**10. Time-trial hover racer (3D)** — *"Clean lines, faster every lap."*
- Loop: drive a looping track of checkpoints for 3 laps, hit boost pads, beat bronze/silver/gold times.
- Content: 1 track built from spline or modules, 3 laps, 3 boost pads, 5 checkpoints, wrong-way detection, best time and ghost split.
- Juice: drift sparks, engine pitch, speed streaks, lap banner, finish slow-motion. Assets: key art, 1 music loop, engine/wind loops, 8 SFX. Controls: A/D steer, W accelerate (auto preferred), S brake, Space boost, R reset.

---

## AQ3 PITCH

1. Restate the idea in one sentence; name the feeling (3 adjectives).
2. Give three genuinely different directions (different verbs or perspectives, not palette swaps). For each: fantasy, core loop, signature moment, estimated content list, main risk.
3. Pick a recommendation using: finishable in one production pass, strongest signature mechanic, clearest art direction, weakest dependence on tech you cannot verify.
4. Write the recommendation's one-page pitch (identity sentence, 3 pillars, loop, content, art direction, non-goals) and stop. Ask for greenlight only here.

---

## Asset shortcuts

All asset work follows the route order and fallback ladder in [department-map.md](department-map.md). Register every kept asset in `assets/manifest.json` right away and view it at game size on the real background before accepting it.

### AQ3 SPRITE: `<who> [actions]`
1. Spec: name, kind (hero / enemy / prop / pickup / icon), view and facing, display height in the game, style lock from ART_BIBLE, action list, loop or one-shot.
2. Route: Forge `generate2dsprite` (`master_still.py generate/approve`, then `video2dsprite` for clips) when installed; else host image tool with a flat magenta background; then key, trim, despill, resize, quantize to the game palette (see the AQ-3 showcase pipeline).
3. Review at game size on the real background over both light and dark. Reject: mangled silhouette, mixed perspective, palette drift, halo fringes, stray text.
4. Wire it: sprite draw with anchor at feet, hit flash, idle motion. For actions without clips, use procedural motion (bob, lean, squash) and FX; never ship a T-posed sticker.

### AQ3 MAP: `<place>`
1. Decide view and logical size, walkable area, collision shapes, spawn points, exits, landmarks.
2. Route: Forge `generate2dmap` when installed; else generate a plate at 16:9 (no characters, no text, calm center playfield), then palette-lock and resize to the logical resolution.
3. Author collision and bounds by hand in data. Check every spawn and exit is reachable; the plate is decoration, not collision.
4. Run the map test: walk the bounds and every spawn in a scripted playtest.

### AQ3 FX: `<effect>`
1. Name the event and timing: e.g. "slash on press, 0.18 s, follows aim".
2. Route: search [pixelfx](https://github.com/patch-gg/pixelfx) with `node tools/list.mjs <words>` and use `createFx`/`createAct` in canvas games, or render sheets with `node tools/render.mjs <id> --sheet | --gif`; or generate a 2×2 FX sheet and key it. Credit pixelfx (MIT) in `CREDITS.md`.
3. Wire to the event, draw in the right layer (behind characters for ground rings, in front for slashes), respect reduced motion, cap particle counts.

### AQ3 SOUND: `<mood>`
1. Fill the cue sheet: id, event, seconds, loop?, gain. Keep the essentials: 1 music loop, 1 ambience loop, UI click/back, every verb, hit, enemy death, pickup, win, lose.
2. Generate with the sound tools (`make_music`, `make_sound`, `make_voiceover`). Download the MP3s into `assets/audio/` — never hotlink. Watch account limits (music 120 s/day, SFX 30/day).
3. Process: trim silence, normalize peaks to −1 dBFS, make loops seamless with a short crossfade, keep 96–128 kbps.
4. Wire buses (master/music/sfx), volumes, mute, pause/resume, and run the silent-button audit in [audio-direction.md](audio-direction.md).

---

## AQ3 POLISH — Pass P

**Input:** a playable game. **Output:** a measurably better game, before/after screenshots, updated scores. Run all seven passes in order; do not add features.

| Pass | Look for | Fix examples |
|---|---|---|
| **P1 Feel** | Latency, buffers, hit-stop, knockback, i-frames, camera, dash feel, unfair deaths | Add 120 ms input buffer and coyote; add 60–90 ms hit-stop; knockback 6–10 px; 0.8 s i-frames; ease the camera |
| **P2 Readability** | Silhouettes, telegraphs ≥ 350 ms, danger contrast, clutter near HUD | Lighter enemies on dark ground, outline or glow, delay attacks, shrink particles covering the hero |
| **P3 Art** | Palette drift, mixed pixel densities, mismatched perspective, seams, blurry art at game size | Re-key or re-quantize, redraw in the same edge rule, align anchors, darken HUD backing |
| **P4 UI** | Hierarchy, copy, focus, touch targets, narrow layout, generic panels | One font pair, shorter labels, real buttons with focus rings, stack HUD on narrow screens |
| **P5 Audio** | Silent buttons, clipping, masking, repetition, abrupt loop | Add UI ticks, normalize, music −6 dB under SFX, pitch variation ±6%, crossfade loops |
| **P6 Edges** | First 30 s, pause/resume, restart, settings persistence, resize, refresh, rapid clicks, tab switch | Teach in 3 cards, persist settings, guard double clicks, pause audio on blur |
| **P7 Perf** | FPS drops, frame spikes, memory growth over 60 s, DPR too high | Pool objects, cap particles, DPR ≤ 2, stop loops when hidden, avoid per-frame allocation |

**Rules:** score each area 1–5 before and after (anchors in qa-gates.md). Fix the top 10 by player impact. Re-run the playtest after fixes. Repeat until no area scores below 4. Record before/after screenshots in `docs/` or `studio/`. Keep every change reversible.

---

## AQ3 REVIEW

1. Play or inspect the build and capture the title, core loop and results screenshots.
2. Score the 10 criteria with the rubric in [qa-gates.md](qa-gates.md): first impression, art direction, game feel, audio, UI/UX, content and pacing, originality, accessibility, technical, polish.
3. Be specific and kind: name the evidence for each score. No praise padding, no vague "looks good".
4. List the **top 10 fixes ranked by player impact**, each with a concrete change and which gate it moves.
5. Stop. Fix things only if the user asks (or if the shortcut was POLISH).

---

## AQ3 QA

1. Run `node <skill-dir>/scripts/studio.mjs check <project>`; it verifies the docs, manifest, no-placeholder rules and the QA_REPORT gate table. Fix failures before anything else.
2. Run the scripted browser playtest and the manual matrix in [qa-gates.md](qa-gates.md). Record actual output.
3. Measure fps over 5 s and heap over a 60 s run. Record numbers.
4. Fill `studio/QA_REPORT.md`: every gate row `PASS` with evidence, plus Verified / Partial / Unverified / Bugs lists.
5. If any gate fails: fix the first failure, re-run. Report honestly; never edit a gate to PASS without evidence.

---

## AQ3 SHIP

1. `studio.mjs check` is PASS; run the release checklist in [store-and-release.md](store-and-release.md).
2. Write the game README/store page from the template; include the logline, pillars, how to play, controls table, screenshots, credits and known limits.
3. Capture screenshots: title, core loop, hero moment, results, narrow view. Build a capsule from key art with HTML title text (never bake text into generated art).
4. Fill `studio/CREDITS.md` and the manifest: every font, library, effect and generated asset with source and license.
5. Test the folder from a clean static server (no absolute paths, no external requests). Record the final `studio.mjs check` output in QA_REPORT.

---

## AQ3 FIX

1. **Reproduce** with the smallest script or click path; capture console/page errors.
2. **Isolate** the cause: read only the files on the failing path; state the cause in one line.
3. **Fix** the cause, not the symptom. If tests exist, run the focused test.
4. **Verify**: replay the path, run `studio.mjs check`, check for regressions in the related loop.
5. Record the bug and fix in `QA_REPORT.md` → Bugs.

---

## AQ3 RESUME

1. Read `studio/STATE.md`, then `studio/TASK_BOARD.md`. Open the top unchecked task.
2. Read only the files that task names; run the verify step to confirm the project still builds and runs.
3. Continue with the pipeline from that task. Do not restart, do not re-plan from zero.

---

## Intake: an existing game with no `studio/`

Inspect before writing anything: entry file, engine/stack, run command, screens, core loop, assets, obvious bugs. Then create `studio/` from the templates (copied by `studio.mjs new`, or made by hand) and fill in 10 minutes: identity sentence, loop, verbs, screens, art direction, tech plan, gate checklist. Run the baseline playtest and screenshot, then start at the earliest failing milestone. Fix bugs before new content. Never replace a working architecture without a written reason in `TECHNICAL_PLAN.md`.

---

**Done when:** the requested playbook ran to its stop point, files are updated, evidence exists (screenshots, validator or playtest output), and the end-of-pass report is written.
