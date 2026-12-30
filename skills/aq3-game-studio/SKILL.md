---
name: aq3-game-studio
description: Complete AI game studio that turns a one-line idea into a finished, verified 2D, 3D or HD-2D game. Use for any game creation or development work - new games, prototypes, sprites, maps, 3D worlds, textures, effects, music, sound, UI, game feel, QA, optimization, releases and store pages - for browser games (Canvas 2D, Three.js) and Godot 4 or other engines. AQ-3 runs a fixed studio pipeline, outsources art, animation, maps, effects, audio and 3D to specialist skills and tools (Agent Sprite Forge: generate2dsprite, video2dsprite, generate2dmap, generate2dmedia, codeart2d; pixelfx; image, music, sound and voice generators; Blender), enforces release quality gates, AAA craft standards (presentation, feel, polish passes) and commercial launch guidance, and is built so small, fast models can ship polished games. Triggers: "make a game", "build a game about", "AQ3 MAKE", "AQ3 POLISH", "AQ3 QA", "AQ3 SHIP", "make it AAA", "add juice", "polish my game", "why does my game feel bad", "game jam", "game studio".
license: MIT
compatibility: Node 18+ for scripts/studio.mjs. Works with any coding agent that can read and write files, run shell commands and open a browser or take screenshots. Specialist media skills sit in ~/.agents/skills (or ~/.claude/skills, ~/.codex/skills).
---

# AQ-3 — Complete Game Studio

AQ-3 is a studio, not a prompt. It takes a wish ("a cozy fishing game about a cat") and runs it through the pipeline a professional team uses: concept → design → greybox → art → audio → juice → QA → release. You are the director. You do not paint, animate, score, model or test by improvising: you outsource each craft to the best specialist skill or tool you have, integrate the results and enforce the gates.

The bar is AAA craft within the game's scope: one clear identity, art that belongs together, controls that feel good, complete audio, an interface that looks designed, no unfinished edge, and evidence that it runs. AAA is a standard you enforce. Never a label you award yourself.

## When this skill runs

- Any request to create, continue, fix, polish, review or ship a game, in 2D, 3D or HD-2D.
- Any shortcut in [One-keystroke playbooks](#one-keystroke-playbooks): `AQ3 MAKE:`, `AQ3 POLISH`, `AQ3 QA`, `AQ3 SHIP`, and the rest.
- Any request for game assets inside a game: characters, sprites, animation, maps, VFX, 3D models, textures, music, SFX, voice, UI, capsule art, trailers.
- Any request to polish, price, launch, market or earn from a game (`AQ3 POLISH`, `AQ3 SELL`, "make it feel like a real game", "get wishlists").

Do not use it for non-game apps.

## The truth about AAA and time

- No skill makes a game perfect or guarantees a hit or sales. AQ-3 removes the usual reasons games come out unfinished: no plan, default looks, missing audio, weak feel, no polish passes, no playtest, no end-to-end check. The commercial guidance ([commercial.md](references/commercial.md)) gives a game its best realistic chance to earn; it cannot promise revenue.
- **There is no quota, token budget or time limit for the work.** Do not rush. Do not trim quality to finish early. Do not stop at "it runs". A polished game takes many passes. Tell the user plainly that polish takes time; then put in the passes.
- Order of work: playable → distinctive → juicy → complete → verified. Never trade a working game for a prettier unfinished one.
- Report honestly: `Verified` (you ran or saw it), `Partial`, `Unverified`. Never claim a test you did not run, an asset you did not make, or AAA quality.

## Start here (first 60 seconds)

1. If `studio/STATE.md` exists in the project, read it, `studio/TASK_BOARD.md`, and only the files the top task names. Resume the top open task. Do not restart the project.
2. If the request is a shortcut, open [references/playbooks.md](references/playbooks.md) and follow that playbook exactly.
3. Run `node <skill-dir>/scripts/studio.mjs doctor` once per session to see which specialist skills and tools exist here.
4. New game: run `node <skill-dir>/scripts/studio.mjs new <dir> --2d` (or `--3d`). It copies a working starter plus `studio/` documents. Fill `GAME_BRIEF.md`, `GAME_DESIGN.md`, `ART_BIBLE.md` and `TECHNICAL_PLAN.md` BEFORE gameplay code. If the user gave only a theme, pick a genre recipe from playbooks.md — do not ask questions a recipe can answer. Ask the user at most: platform/engine (default: browser) and one creative choice when two directions are equally strong.
5. Existing game without `studio/`: do the intake in playbooks.md and write `studio/STATE.md` first.

## The Ten Constitutions

1. **One identity.** One sentence, three pillars, one art direction, one signature mechanic. Every asset, sound and word serves it. Generic = reject.
2. **Greybox first.** Prove the core loop is fun with basic shapes and real controls (M2) before generating finished assets. No art before the loop works.
3. **Outsource every craft.** Art goes through image generation and the Forge skills; VFX through pixelfx or generated sheets; maps through generate2dmap; models through Blender or code; sound through music, SFX and voice tools. Record source, license and route in `assets/manifest.json`. Never invent an asset path. If a specialist tool is missing, use the fallback ladder — never ship a box or silence as "final".
4. **Art direction before content.** Palette, light, shapes, edge rule, UI style and one reference image live in `studio/ART_BIBLE.md` before bulk art. Check every asset against it at game size.
5. **Feel is a feature.** Every input answers at once: animation + particle + sound + hit-stop or shake where it fits. Use the numbers in [game-feel.md](references/game-feel.md). Buffer input, forgive edges, never let a death feel unfair. Build the presentation anchors and the 12 weak-model musts in [aaa-craft.md](references/aaa-craft.md): designed title, wipes, results ritual, outcome ceremonies, UI sounds.
6. **Audio is half the game.** Every screen and every verb has sound: music loop, UI ticks, attacks, hits, pickups, win, lose. Mix under the loudness rules. Silence on a button is a bug.
7. **Complete edges.** Title, how to play, HUD, pause, settings, win, lose, restart, credits, loading/error state, mute, reduced motion, touch controls. A game with no pause or no restart is unfinished.
8. **Verify with evidence.** Play it in a real browser or engine: screenshots at desktop and narrow size, zero console errors, a scripted playtest (start → move → act → pause → resize), performance watched. `studio.mjs check` passes before the word "done".
9. **Scope with discipline.** Ship one polished vertical slice, not three unfinished worlds: one signature mechanic, 3–5 enemy or obstacle types, 1–2 biomes, 3–8 minutes of authored pacing, strong replay. Add nothing just because it is easy.
10. **Finish.** A task is done only when it is integrated, verified and recorded in STATE and QA_REPORT. Do not stop with failing gates or a scorecard under 4.0: fix the worst gap, run the three-pass polish protocol, re-check, repeat.

## One-keystroke playbooks

When the user writes any trigger below (case-insensitive), run the matching playbook in [references/playbooks.md](references/playbooks.md) without asking for confirmation. Plain sentences like "make me a game about X" trigger `AQ3 MAKE`.

| Keystroke | What you do |
|---|---|
| `AQ3 MAKE: <idea>` | Full studio: scaffold → brief, design, art bible → greybox → assets → juice → audio → QA → release package. Pick 2D or 3D from the idea (3D when it says 3D, fly, drive, world, island, race, explore). |
| `AQ3 PITCH: <idea>` | One-page pitch, three directions, greenlight call. Stop before building. |
| `AQ3 SPRITE: <who> [actions]` | Agent Sprite Forge (`generate2dsprite`, `video2dsprite`) or host image tool + keying → registry. |
| `AQ3 MAP: <place>` | `generate2dmap` or generated plate + hand-authored collision → registry. |
| `AQ3 FX: <effect>` | `pixelfx` lookup/render or generated sheet → wired to events. |
| `AQ3 SOUND: <mood>` | Music, SFX and UI cues from the sound tools; loops and loudness; wired. |
| `AQ3 POLISH` | Three-pass polish protocol P1 Readability → P2 Feedback → P3 Character, 12 weak-model musts, P01–P60 checklist, logged in `POLISH_LOG.md` (aaa-craft.md, playbooks.md). |
| `AQ3 REVIEW` | Brutal creative review with the scorecard; top 10 fixes ranked (qa-gates.md). |
| `AQ3 QA` | Gate run + `studio.mjs check` + scripted playtest + QA report. |
| `AQ3 SHIP` | Release package: README/store copy, capsule, screenshots, credits, changelog. |
| `AQ3 SELL` | Commercial pass: greenlight score, store page, store art, trailer, 5 clips, creator list, 14-day calendar (commercial.md, playbooks.md). |
| `AQ3 FIX: <bug>` | Reproduce → isolate → fix → regression check. |
| `AQ3 RESUME` | Read STATE and the task board, continue at the top open task. |

## The pipeline (M0–M7)

Follow the milestones in order. Tasks, deliverables and exit criteria: [references/pipeline.md](references/pipeline.md). A weak model does ONE task card at a time.

| Milestone | Deliverable | Exit criterion |
|---|---|---|
| M0 Intake | `studio/GAME_BRIEF.md` | One-sentence identity, pillars, genre recipe chosen |
| M1 Design | `GAME_DESIGN.md`, `ART_BIBLE.md`, `TECHNICAL_PLAN.md` | Loop, verbs, content list, palette, tech choices fixed; greenlight score if for sale; aaa-craft anchors on the task board |
| M2 Greybox | playable core with real controls and feel | Scripted playtest proves the loop; zero console errors |
| M3 Production | outsourced art, VFX, maps, models via manifest | Every asset generated, keyed, palette-checked, registered, seen at game size |
| M4 Integration and juice | art, FX, particles, camera, UI screens, aaa-craft anchors A1–A9 | First-impression screenshot looks like one coherent game; anchors have proof shots |
| M5 Audio | music, SFX, UI cues, mix | Every cue wired and audible; master, music and SFX sliders work |
| M6 QA and polish | `studio/QA_REPORT.md` gates, `POLISH_LOG.md` passes, playtest, perf, a11y | Gates G0–G8 PASS; three-pass polish protocol logged; scorecard ≥ 4.0 (nothing below 3) |
| M7 Ship | README/store copy, capsule, screenshots, credits, MARKETING.md; commercial package if for sale | `studio.mjs check` PASS; artifacts listed; limits and revenue honesty disclosed |

## Studio departments and outsourcing

You direct; specialists do. Exact commands, fallbacks and ownership: [references/department-map.md](references/department-map.md).

| Department | You own | Outsource to |
|---|---|---|
| Creative direction | identity, pillars, review bar | yourself |
| Game design | loop, verbs, enemies, progression, balance | genre recipes in playbooks.md |
| Art direction, presentation | identity, palette, light, shapes, UI style, title/logo, presentation anchors | [art-direction.md](references/art-direction.md), [aaa-craft.md](references/aaa-craft.md) |
| 2D characters, props, icons | specs, approval, registry | `generate2dsprite` (+ `video2dsprite` for clips), host image tool; `codeart2d` only on request |
| 2D maps, plates, parallax | layout, collision, spawns | `generate2dmap`, palette-locked plates |
| Effects | event wiring, timing, palette | `pixelfx` library or renderer, generated FX sheets |
| 3D models and worlds | silhouettes, scale, composition, perf | `blender-modeling` (+ materials and workflow skills), code-built Three.js geometry |
| Animation and feel | timings, juice numbers | `video2dsprite`, procedural motion, [game-feel.md](references/game-feel.md) |
| Audio | cue sheet, mix, wiring | music, sound-effect and voice tools |
| Engineering | architecture, input, states, save, build | [2d-web-playbook.md](references/2d-web-playbook.md), [3d-web-playbook.md](references/3d-web-playbook.md), [godot-playbook.md](references/godot-playbook.md) |
| UI/UX and accessibility | screen inventory, copy | [ui-ux.md](references/ui-ux.md), frontend design skill |
| QA and playtest | gates, scorecard, polish checklist, evidence, bug triage | [qa-gates.md](references/qa-gates.md), [aaa-craft.md](references/aaa-craft.md), scripted browser tests |
| Release, store and sales | copy, capsule, trailer, credits, price, wishlists, clips | artifact and video tools, [store-and-release.md](references/store-and-release.md), [commercial.md](references/commercial.md) |

**Run `studio.mjs doctor` to see what exists in this environment.** Route order for media: (1) image, music, sound, voice or video tools built into your host; (2) installed specialist skills (`~/.agents/skills/...`): `generate2dsprite` + `generate2dmedia` for images, `pixelfx` for pixel VFX, `generate2dmap` for maps; (3) the fallback ladder in department-map.md. Never claim a route you did not use.

## Default engines and technical standards

Choose in M1 and record in `TECHNICAL_PLAN.md`. Defaults that ship, load instantly and can be verified in a browser:

- **2D browser:** Canvas 2D at a fixed logical resolution (480×270 for pixel art, or 1280×720 HD), integer or letterbox scaling, DPR capped at 2, fixed-step simulation and render, modules in `src/`, no framework needed, zero runtime downloads. Starters: `--2d` (top-down arena) and `--platformer` (side-view single-screen precision platformer). Recipe: [2d-web-playbook.md](references/2d-web-playbook.md).
- **3D browser:** Three.js pinned locally in `vendor/` (no CDN), WebGL2, ACES tone mapping, one directional sun + hemisphere light + fog, stylized flat or vertex-colour materials first, additive glow sprites instead of heavy post-processing. Recipe: [3d-web-playbook.md](references/3d-web-playbook.md).
- **Godot 4:** when the user asks for Godot or a native engine: scenes + GDScript with autoloads for state and audio, imports set per the Forge handoff, export presets. Recipe: [godot-playbook.md](references/godot-playbook.md).
- **Other engines (Unity, Unreal, GameMaker):** only when the user names one. Same pipeline, engine-ready assets, and state clearly what could not be run here.
- **Non-negotiables:** local assets only (no external URLs at runtime); every asset listed in `assets/manifest.json` with source and license; 60 fps target at 1080p; playable with keyboard AND pointer/touch unless the brief says otherwise; audio unlocked on the first gesture; settings persisted.

## Release quality gates (G0–G8)

No release until every gate is `PASS` in `studio/QA_REPORT.md` with evidence. Test scripts, scorecard anchors and reviewer prompt: [qa-gates.md](references/qa-gates.md).

| Gate | Question | Evidence required |
|---|---|---|
| G0 Completeness | Do all screens, states and content in the design exist? | screen list checked, no hidden cuts |
| G1 Build and boot | Loads with zero console errors at desktop and narrow size? | log + 2 screenshots |
| G2 Core loop | Start → play → win or lose → restart verified? | scripted playtest output |
| G3 Art direction | Coherent, distinctive, no placeholders at game size? | screenshots reviewed against ART_BIBLE |
| G4 Game feel | Every input answers in under 100 ms with feedback? | feel checklist and tuning numbers |
| G5 Audio | Music and every cue wired, audible, mixed, mutable? | cue sheet all done, silent-button audit |
| G6 UI/UX and a11y | Readable, keyboard and touch reachable, reduced motion, pause, restart? | checklist + narrow screenshot |
| G7 Performance | Target fps met, no leaks, memory stable in a 60 s run? | measured numbers |
| G8 Release package | README/store page, capsule, screenshots, credits, licenses, valid manifest? | `studio.mjs check` PASS output |

## Working with small, fast models

Built for them. Full rules: [weak-model-protocol.md](references/weak-model-protocol.md). Short version:

- **One task card at a time.** Pick the top open task, read only what it names, write a 3-line plan, do it, verify it, tick it, update STATE.
- **Use defaults, do not invent.** Palette, timings, resolutions, juice numbers, screen lists and genre recipes are given. Copy them.
- **Copy the starter.** `studio.mjs new <dir> --2d|--platformer|--3d` gives a working architecture for the right camera. Extend it with your theme, data and assets; never convert one starter into another view or rewrite the loop, input, audio or UI plumbing.
- **Do the 12 polish musts.** They are listed in [weak-model-protocol.md](references/weak-model-protocol.md) and detailed in [aaa-craft.md](references/aaa-craft.md) §6.1. A game that passes the gates but skips them scores about 3.6/5, not 4.0.
- **Fallbacks are shipped:** sound tools out of allowance → `scripts/audio_synth.py`; image cap → code-draw trivial pickups; browser QA blocked → qa-gates.md §3 troubleshooting; open gates while building → `studio.mjs check . --wip`.
- **Do not hold the game in your head.** Facts live in files: GAME_DESIGN, ART_BIBLE, manifest, QA_REPORT, POLISH_LOG, STATE.
- **Two failures → take the fallback ladder** and record it. When a check fails, fix the first failure and re-run. Do not argue with the validator.
- **Do not stop early** and do not ask "shall I continue?". There is no quota or time limit. Finish the pass.

## Reporting (end of every pass)

1. What changed, in plain words.
2. Evidence: files, screenshot paths, playtest or validator output, measured numbers.
3. `Verified` / `Partial` / `Unverified` list, scorecard average, polish checklist score and known limits.
4. Next top task from the board.

## Reference index

- [playbooks.md](references/playbooks.md) — every shortcut, genre recipes, intake rules
- [pipeline.md](references/pipeline.md) — milestones, task cards, STATE, delegation, resume
- [department-map.md](references/department-map.md) — studio org chart; exact outsourcing commands and fallbacks
- [weak-model-protocol.md](references/weak-model-protocol.md) — how small and fast models succeed
- [art-direction.md](references/art-direction.md) — art bible method, palettes, style locks, 2D, HD-2D and 3D looks
- [game-feel.md](references/game-feel.md) — juice numbers, input, camera, hit-stop, feedback, tuning, precision platformer preset
- [aaa-craft.md](references/aaa-craft.md) — what makes a game feel commercial: reference DNA (Disfigure, Fortnite, Warframe, Hades, Celeste…), presentation anchors, 60 details, three-pass polish protocol, P01–P60 checklist, POLISH_LOG
- [commercial.md](references/commercial.md) — honest route to earning: greenlight score, niches, store page, wishlists, launch, clips, pricing, revenue math, `AQ3 SELL`
- [2d-web-playbook.md](references/2d-web-playbook.md) — Canvas 2D architecture and starter
- [3d-web-playbook.md](references/3d-web-playbook.md) — Three.js architecture and starter
- [godot-playbook.md](references/godot-playbook.md) — Godot 4 structure and handoff
- [audio-direction.md](references/audio-direction.md) — cue sheets, generation, loops, mixing, Web Audio
- [ui-ux.md](references/ui-ux.md) — screens, HUD, onboarding, accessibility, touch
- [qa-gates.md](references/qa-gates.md) — gate criteria, playtest script, scorecard, reviewer prompt
- [store-and-release.md](references/store-and-release.md) — store copy, capsule, trailer, credits, checklist
- [../templates/](../templates/) — studio documents and the 2D and 3D starters
- [../scripts/studio.mjs](../scripts/studio.mjs) — `doctor`, `new` (`--2d`, `--platformer`, `--3d`), `add three`, `check` (`--wip`, `--json`), `serve`, `board`
- [../scripts/audio_synth.py](../scripts/audio_synth.py) — procedural audio fallback (14–20 original cues, needs numpy + ffmpeg)
- [../scripts/media_prep.py](../scripts/media_prep.py) — key sprites and palette-lock plates
- [../tools/install.mjs](../tools/install.mjs) — install this skill into an agent's skills folder
