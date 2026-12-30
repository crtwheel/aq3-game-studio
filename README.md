# AQ-3 Game Studio

**A complete game-studio skill for coding agents.** Give your agent a one-line idea and it runs a real production process — brief, design, art bible, generated or synthesised assets, starter code, playtest, polish passes, QA gates, store page, launch plan — and ends with a finished, verified 2D or 3D browser game.

Built for **every model class**: the skill turns "make me a game" into explicit steps, file contracts and checkable gates, so a small or fast model (DeepSeek Flash, Claude Haiku class and similar) can still ship something polished, and a strong model goes further.

![Emberwake — the 2D example game](docs/media/emberwake-play.webp)

> **Honest limits first.** No skill can guarantee a "perfect" or AAA game, and none can guarantee revenue. This skill cannot make a weak model equal a senior studio. What it does: it removes the blank page, forces the decisions a real studio makes (identity, palette, feel numbers, cues, craft details, gates), hands the agent working starters and tools, makes it outsource art, FX, 3D and audio to specialist skills, adds a three-pass polish protocol and a commercial manual, and refuses to call the work done until real checks pass. The three with-AQ-3 examples here are small, finished, polished slices — 2–3 minute runs, one arena, one archipelago or one tower — not 40-hour productions. Read [docs/known-limitations.md](docs/known-limitations.md) before you trust any claim.

**No quota or time limit.** The skill tells the agent explicitly: there is no message, token or time budget to rush for, and no prize for finishing early. Speed is not a feature; finished and verified is. (Your host tools still have their own limits — for example, image and music generators have daily caps — and the skill includes fallbacks for when a tool is unavailable.)

**New in 1.1:** craft, commercial and small-model upgrade, driven by a cold test run. See [CHANGELOG.md](CHANGELOG.md) and the test write-up below.

---

## What you get

| Piece | What it is |
| --- | --- |
| **The skill** — [`skills/aq3-game-studio/`](skills/aq3-game-studio/SKILL.md) | `SKILL.md` plus 15 reference manuals (~4,500 lines): pipeline, weak-model protocol, department map, art direction, **AAA craft** ([`aaa-craft.md`](skills/aq3-game-studio/references/aaa-craft.md)), game feel, UI/UX, 2D web, 3D web, Godot 4, audio, QA gates, store & release, shortcuts + 10 genre recipes, **commercial** ([`commercial.md`](skills/aq3-game-studio/references/commercial.md)) |
| **Three working starters** — `templates/project-2d`, `templates/project-3d`, `templates/project-platformer` | Complete games that boot, play, pause, restart and answer `window.__aq3`: Star Gather (top-down 2D), Sun Skiff (Three.js 3D) and Clockwork Tower (precision platformer, 12 rooms, tuned jump + air dash). Agents **extend** them instead of writing from zero |
| **Twelve studio documents** — `templates/studio/` | GAME_BRIEF, GAME_DESIGN, ART_BIBLE, TECHNICAL_PLAN, AUDIO_SHEET, TASK_BOARD, STATE, QA_REPORT (with scorecard), STORE_PAGE, CREDITS, POLISH_LOG, MARKETING |
| **Studio CLI** — `scripts/studio.mjs` | Zero-dependency Node: `doctor`, `new [--2d\|--3d\|--platformer]`, `add three`, `check [--wip] [--json]`, `serve`, `board` |
| **Asset prep** — `scripts/media_prep.py` | `key` (magenta/green key, despill, premultiplied resize, palette lock) and `plate` (crop, downscale, dither) for generated images |
| **Audio fallback** — `scripts/audio_synth.py` | Numpy + ffmpeg synthesiser that writes 14–20 original, seamless-loop cues when music/SFX tools are capped or missing (`--set platformer\|action\|all`) |
| **Installer** — `tools/install.mjs` | Copies the skill into an agent's skills folder (`~/.agents/skills`, `~/.claude/skills`, …) and verifies the copy |
| **Examples with AQ-3** | **Emberwake** (2D pixel-art arena survival), **Skyshard** (3D golden-hour sky-glider collectathon) and **Clockwork Knight** (2D precision platformer built in the cold small-model test run) |
| **Examples without AQ-3** | Single-pass baselines of the first two concepts, built without the skill — the honest comparison |

---

## Quick start

```bash
git clone https://github.com/crtwheel/aq3-game-studio
cd aq3-game-studio

# 1. Put the skill where your agent looks for skills
node tools/install.mjs                       # auto-detects ~/.agents/skills, ~/.claude/skills, …

# 2. Check what this machine can do (tools + specialist skills)
node skills/aq3-game-studio/scripts/studio.mjs doctor

# 3. Scaffold a game from a starter and run it
node skills/aq3-game-studio/scripts/studio.mjs new my-game --2d --title "My Game"
#   3D:          new my-game --3d   then   add three my-game
#   platformer:  new my-game --platformer
node skills/aq3-game-studio/scripts/studio.mjs serve my-game --port 3000

# 4. Release gate (fails until the studio docs, manifest and QA gates are real)
node skills/aq3-game-studio/scripts/studio.mjs check my-game
#   while building: --wip turns open gates, doc tokens and scorecard gaps into warnings
node skills/aq3-game-studio/scripts/studio.mjs check my-game --wip
```

Then ask your agent: *"Use the aq3-game-studio skill to build `my-game` into a complete game."* The skill takes over from `studio/STATE.md`.

### The keystroke version

The skill is written so the whole studio runs from short commands. A typical session is four lines to the agent:

```
Use aq3-game-studio. New 2D game "Frostline": a one-button ice-fishing duel, 90-second runs.
Brief, design, art bible, technical plan first. Generate the art and audio, don't greybox the release.
Playtest in the browser, pass every gate with evidence, then write the store page. Take the time it needs.
```

Playbooks in the skill map common requests to pre-written production plans: `shortcuts` (one-line prompt → plan), 10 genre recipes, a three-pass polish protocol (`Pass P` with `aaa-craft.md`), and `AQ3 SELL` (greenlight score, store page, launch plan with `commercial.md`). Finish a build with `AQ3 POLISH`, then `AQ3 SELL`.

---

## The studio in one picture

```
M0 Intake → M1 Design → M2 Greybox → M3 Production → M4 Integration & juice → M5 Audio → M6 QA & polish → M7 Ship
```

Every project keeps twelve living documents in `studio/`. The agent reads `STATE.md` + `TASK_BOARD.md` on resume, so work survives context loss. Every card is done only when its **Verify** step passed.

**Gates (G0–G8):** Completeness · Build & boot · Core loop · Art direction · Game feel · Audio · UI/UX & a11y · Performance · Release package. Each gate row in `QA_REPORT.md` needs `PASS` plus evidence, and `studio.mjs check` enforces it along with: no unfilled tokens, no placeholder text, no remote URLs at runtime, every referenced asset registered in `assets/manifest.json` with a real source and license. `check` also reads the polish **scorecard** from `QA_REPORT.md` and fails below 4.0/5 or any criterion below 3; `--wip` is the building-time mode.

**Outsourcing by department** ([department-map.md](skills/aq3-game-studio/references/department-map.md)): sprites, maps, animation and key art go to **Agent Sprite Forge** (`generate2dsprite`, `video2dsprite`, `generate2dmap`, `generate2dmedia`, `codeart2d`); VFX to **pixelfx**; 3D props and materials to **Blender** skills; audio to the host's music/SFX tools or the `sound` skill, with `scripts/audio_synth.py` as the shipped fallback; the host image tool is the always-available fallback. The agent checks what is installed with `studio.mjs doctor` and never blocks on a missing tool.

---

## With AQ-3 vs without AQ-3

Same two concepts, same day, same browser. The "with" games were built by agents using this skill (starter first, then generated art/audio, then browser QA). The "without" games are honest single-pass builds: one HTML file, code-drawn shapes, synthesized beeps, no design documents, no gates. Full write-up: [docs/with-vs-without.md](docs/with-vs-without.md).

| | **Emberwake** (with AQ-3) | Emberwake baseline (without) | **Skyshard** (with AQ-3) | Skyshard baseline (without) |
| --- | --- | --- | --- | --- |
| Concept | Hold the Last Ember through 6 nights | Same | Gather 12 sky-shards, thread 3 rings, light the beacon in 150 s | Gather 8 shards in 60 s |
| Code | 4,769 lines, 6 modules + stylesheet | 614 lines, 1 file | 4,661 lines, 6 modules + stylesheet | 394 lines, 1 file |
| Look | AI-generated key art, keyed pixel sprites (keeper, 3 enemies, cinder), 32-colour dithered backdrop, canvas FX | Flat circles and triangles on a snow ellipse | Procedural golden-hour world: sky dome, 5 islands, lighthouse with rotating beams, cloud sea, sky rays | Flat cylinders, boxes and cones under a violet fog |
| Audio | 14 generated cues: 48.9 s theme, fire ambience, 12 SFX | WebAudio beeps | 11 generated cues: 53.9 s theme, wind ambience, 9 SFX | None |
| Screens | Title, how-to, play, pause, settings, results (win + lose), credits | Title + results | Title, how-to, play, pause, settings, results, error fallback, credits | Title + results |
| Persistence | Best score, settings | Best score | Best time, medals, settings (quality, volumes) | None |
| Touch | Stick + Flare + Dash buttons | None | Steer pad + Boost, narrow layout | None |
| QA | 9 gates PASS with evidence, playtest logs, screenshots, 60 fps | Not gated | 9 gates PASS with evidence, playtest logs, screenshots, 45–60 fps via adaptive resolution | Not gated |
| Runtime verified here | Zero console errors; win/lose/restart/settings/persistence; audio decoded and triggered | Zero console errors; play, score, restart | Zero console errors; steer/boost, real shard + ring, fall/respawn, beacon hint, win/lose/restart; audio decoded and triggered | Zero console errors; steer, boost, timer |

<p align="center">
  <img src="docs/media/emberwake-title.webp" width="49%" alt="Emberwake title screen">
  <img src="docs/media/skyshard-title.webp" width="49%" alt="Skyshard title screen">
</p>
<p align="center">
  <img src="docs/media/baseline-emberwake.webp" width="49%" alt="Emberwake baseline: flat shapes">
  <img src="docs/media/baseline-skyshard.webp" width="49%" alt="Skyshard baseline: flat islands">
</p>

**What the comparison actually shows.** The skill does not write better code by magic — the baseline files are smaller but not broken. The difference is everything around the loop: the player gets a title, a how-to, settings, touch controls, real art and music, readable feedback and a reason to replay; the repo gets documents, a manifest with licenses, a test hook and gate evidence. That is the gap between "a prototype the model produced" and "a game you can ship".

### Run the examples

```bash
# from the repo root
python3 -m http.server 3000          # or: node skills/aq3-game-studio/scripts/studio.mjs serve . --port 3000
```

| Game | URL on `http://localhost:3000` | Source |
| --- | --- | --- |
| Emberwake (2D, with AQ-3) | `/examples/with-aq3/emberwake/` | [examples/with-aq3/emberwake](examples/with-aq3/emberwake/README.md) |
| Skyshard (3D, with AQ-3) | `/examples/with-aq3/skyshard/` | [examples/with-aq3/skyshard](examples/with-aq3/skyshard/README.md) |
| Clockwork Knight (2D platformer, with AQ-3) | `/examples/with-aq3/clockwork-knight/` | [examples/with-aq3/clockwork-knight](examples/with-aq3/clockwork-knight/README.md) |
| Emberwake baseline (without) | `/examples/without-aq3/emberwake-baseline/` | [examples/without-aq3](examples/without-aq3/README.md) |
| Skyshard baseline (without) | `/examples/without-aq3/skyshard-baseline/` | [examples/without-aq3](examples/without-aq3/README.md) |

The repo root also serves a small hub page (`index.html`) with links to all five games.

---

## AAA craft, commercial honesty, and the cold test run

v1.0 could finish a working, documented game. The cold test run showed where a small model stops: it was correct but plain. v1.1 adds the two manuals that were missing, plus the fixes the test exposed.

**`aaa-craft.md` — what makes it feel like a real game.** Distilled design principles from Disfigure, Fortnite, Warframe, Hades, Celeste, Vampire Survivors, Balatro, SUPERHOT, Dead Cells and Coffee Talk (principles only — no assets, names or IP). Nine presentation anchors (A1–A9), sixty timed details (D01–D60), the first and last ten seconds, pacing ramps, a three-pass polish protocol (P1–P3) with a P01–P60 checklist, twelve musts for weak models, a diagnosis table and fourteen copy-paste task cards. Every game now keeps a `studio/POLISH_LOG.md` and a scorecard in `QA_REPORT.md`.

**`commercial.md` — can it make money?** The honest answer first: no skill guarantees revenue. The manual gives a 16-point greenlight score, eight market-tested small-game niches, the store package, wishlist and launch timing, a short-form clip engine, cosmetic-first monetisation, revenue math you can check yourself, the `AQ3 SELL` playbook, a 14-day launch calendar and a `MARKETING.md` template.

### The cold test run: Clockwork Knight

One line — `AQ3 MAKE: a precision platformer about a tiny knight climbing a collapsing clock tower` — given to a builder limited to the weak-model load order (it read only `SKILL.md`, `weak-model-protocol.md`, `2d-web-playbook.md`, `qa-gates.md`, `playbooks.md` and the starter it scaffolded, not the other references or the CLI source). It was a subagent simulation, not an actual Haiku- or Flash-class model.

- **First pass (v1.0 skill):** 12 rooms, 3 hazards, 19 assets, 4,652 code lines, 23/23 playtest checks, zero console errors — and an honest **3.6/5** on the scorecard. Correct, complete, a bit plain; the builder wrote the platformer loop from scratch because the skill had no platformer starter.
- **Second pass (v1.1 craft manual):** the same game, one Pass P round against `aaa-craft.md`, reached **4.0/5** — 35/35 playtest checks, floors 5–12 cleared by real keyboard input, 58–60 fps, `studio.mjs check` PASS with 0 warnings. The published copy in [examples/with-aq3/clockwork-knight/](examples/with-aq3/clockwork-knight/README.md) is this version.
- **Where it struggled:** fourteen logged frictions (S-01 … S-14) — no platformer starter, hard-coded starter strings and storage keys, `check` warnings that were false (by-id assets) or arrived too early (token/gate noise while building), a `backdrop-filter` blur that cost ~25 fps, doc command typos, a wrong flag in the media-prep docs, no audio when sound tools were capped, no browser-QA fallback advice, and no guide for "what makes it feel good". Each one drove a fix in v1.1. Raw log: [docs/small-model-test.md](docs/small-model-test.md).

---

## Inside a game folder

```
my-game/
  index.html            entry: canvas + #ui overlay + module src/main.js
  styles.css            UI theme, responsive rules, reduced-motion
  src/main.js           rules, scenes, wiring (the file you extend)
  src/engine.js         fixed-step loop, camera, particles, shake, adaptive resolution (3D)
  src/input.js          actions from keyboard, mouse, touch, gamepad
  src/assets.js         manifest loader; missing files never crash the game
  src/audio.js          buses, unlock on gesture, music/ambience loops, SFX pool
  src/ui.js             DOM screens: title, howto, pause, settings, results
  assets/manifest.json  every runtime file with id, type, source, license
  studio/               the twelve living documents (including POLISH_LOG, MARKETING)
  vendor/               pinned Three.js 0.170 for 3D (no CDN at runtime)
  docs/                 screenshots, key art
```

All three starters answer `window.__aq3` (`ready`, `state`, `paused`, `snapshot`, `start()`, `press(action, down)`); the 3D starter also exposes `teleport`/`win`/`lose`, and the platformer starter adds `warp(floor)`, `win()`, `lose()` and `skipResults()` so QA can drive the real game. Storage keys follow `aq3.<slug>.save.v1` and `aq3.<slug>.settings.v1`; titles come from `{{TITLE}}` at scaffold time.

---

## What was verified, and what was not

Everything below happened in this repo's build environment (cloud VM, Chromium, WebGL2 through a virtual AMD GPU).

**Verified in v1.0**
- `studio.mjs`: `doctor`, `new --2d`, `new --3d`, `add three`, `serve`, `check`, `board`; negative test — an unfilled project fails `check` with actionable failures until docs, tokens and gates are filled.
- Emberwake and Skyshard pass `studio.mjs check`: **PASS, 0 failures** (v1.1 adds only warnings: `QA_SCORECARD` and `POLISH_LOG`, because these two v1.0 games have no scorecard or polish log).
- Browser playtests with zero console/page errors for Emberwake, Skyshard, both baselines and both v1.0 starters at 1440×900 and 500×693.
- Emberwake: real input path (Enter/click → play, move, flare, dash, pause, settings toggle, lose, win, restart), bot run that clears Night 1 and reaches Night 2, audio probe (14/14 buffers decoded, sources started), 60 fps.
- Skyshard: real input path (click → play, steer, boost, real shard pickup, real ring pass, fall + respawn, early-beacon hint, win, lose, restart), audio probe (11/11 buffers decoded, sources started), draw calls 13–66, triangles 7.5k–9.4k, 16 fps → 56 fps after adaptive resolution at 1440×900 in the VM.
- Asset pipeline: `media_prep.py key` and `plate` produced all game sprites, backdrop and key art; ffmpeg built 25 audio files (4 loops crossfaded, 21 one-shots loudness-normalised — see AUDIO_SHEET in each game).

**Verified in v1.1**
- `studio.mjs new` for `--2d`, `--3d` and `--platformer`: all three scaffolds pass `check --wip --json` with 0 failures; plain `check` fails on the unfilled doc tokens and open gates until the studio docs are filled. Keys are `aq3.<slug>.*`, titles are set from `--title`. Emberwake and Skyshard still pass `check` (0 failures).
- `audio_synth.py`: `--set action` wrote 14 cues (792 KB), `--set all` wrote 20 cues (844 KB); every file decodes with ffprobe.
- Clockwork Knight (published copy): `studio.mjs check` PASS, 0 failures, 0 warnings; first pass scored 3.6/5, post-polish scorecard 4.0/5; 35/35 playtest checks, 58–60 fps; floors 5–12 cleared by real keyboard input; zero console errors; the full 12-floor run and bell ending were reached through the `__aq3` hook plus the real finish code.
- Platformer starter (`Clockwork Tower` scaffold): boots in Chromium, title → Play, real move (KeyD ×54 → x = 112) and jump (Space), 0 console errors, 59 fps; the two scaffolded 2D/3D starters boot with 0 console errors after the token/CSS edits.
- Hub (`index.html`) and the Clockwork Knight example load with zero console errors.

**Not verified**
- Audio was never *heard* by a human: decode and source-start counts were measured, not loudness, loop seams or mix. This covers Emberwake, Skyshard, Clockwork Knight (14 synthesised cues) and the platformer starter.
- No human completed a full Emberwake six-night run, a full Skyshard 12-shard + beacon run, or one continuous Clockwork Knight 12-floor run. Win states were reached through `__aq3.win()` / the level hook (real finish code path), and individual rules were exercised with real input.
- Physical-GPU performance, Firefox, Safari, real touch devices and gamepads were not tested. Godot is a documented playbook only — no Godot project was built.
- Agent Sprite Forge, pixelfx, Blender skills and the `sound` skill were not installed in this environment. The examples used the host image/sound tools, `audio_synth.py` and code-drawn FX, exactly as the department map prescribes when Forge is absent. The Forge/pixelfx routes are documented, not executed here.
- The cold test run was a subagent limited to the compact load order, not a real DeepSeek/Haiku-class model; the 3.6 and 4.0 scores are the skill's own scorecard, self-scored by the builder.
- No store page was published and no revenue was earned or measured. The commercial manual is advice, not a proven money machine.

More in [docs/known-limitations.md](docs/known-limitations.md).

---

## Repository layout

```
skills/aq3-game-studio/      the skill: SKILL.md, references/ (15), templates/ (3 starters + 12 studio docs), scripts/ (studio.mjs, media_prep.py, audio_synth.py)
tools/install.mjs            install / verify the skill in an agent's skills folder
examples/with-aq3/           emberwake/ (2D), skyshard/ (3D), clockwork-knight/ (2D platformer, cold test run) — complete studio projects
examples/without-aq3/        emberwake-baseline/, skyshard-baseline/ — one-pass baselines
docs/                        with-vs-without.md, small-model-test.md, known-limitations.md, media/
index.html                   local showcase hub
```

## Credits and licenses

- Code, skill text and examples: MIT (c) 2026 crt (crtwheel) — see [LICENSE](LICENSE).
- Three.js 0.170 (MIT) is vendored in `examples/with-aq3/skyshard/vendor/` and `examples/without-aq3/skyshard-baseline/vendor/`; license texts included.
- All example sprites, key art, music and sound effects are AI-generated or synthesised for this repository with the host image and sound tools and `audio_synth.py`; prompts and sources are recorded per asset in each game's `assets/manifest.json` and `studio/CREDITS.md`.
- Specialist skills referenced by name (Agent Sprite Forge, pixelfx, Blender skills) are separate projects under their own licenses; no code from them is bundled here.
- `aaa-craft.md` and `commercial.md` cite real games and platforms by name for commentary and teaching only; no assets, code, logos or trade dress from them are included, and none of those studios or publishers endorses this project.
