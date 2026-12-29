# AQ-3 Game Studio

**A complete game-studio skill for coding agents.** Give your agent a one-line idea and it runs a real production process — brief, design, art bible, generated assets, starter code, playtest, QA gates, store page — and ends with a finished, verified 2D or 3D browser game.

Built for **every model class**: the skill turns "make me a game" into explicit steps, file contracts and checkable gates, so a small or fast model (DeepSeek Flash, Claude Haiku class and similar) can still ship something polished, and a strong model goes further.

![Emberwake — the 2D example game](docs/media/emberwake-play.webp)

> **Honest limits first.** No skill can guarantee a "perfect" or AAA game. This skill cannot make a weak model equal a senior studio. What it does: it removes the blank page, forces the decisions a real studio makes (identity, palette, feel numbers, cues, gates), hands the agent working starters and tools, makes it outsource art, FX, 3D and audio to specialist skills, and refuses to call the work done until real checks pass. The two examples here are small, finished, polished slices — 2–3 minute runs, one arena or one archipelago — not 40-hour productions. Read [docs/known-limitations.md](docs/known-limitations.md) before you trust any claim.

**No quota or time limit.** The skill tells the agent explicitly: there is no message, token or time budget to rush for, and no prize for finishing early. Speed is not a feature; finished and verified is. (Your host tools still have their own limits — for example, image and music generators have daily caps — and the skill includes fallbacks for when a tool is unavailable.)

---

## What you get

| Piece | What it is |
| --- | --- |
| **The skill** — [`skills/aq3-game-studio/`](skills/aq3-game-studio/SKILL.md) | `SKILL.md` plus 13 reference manuals (~3,150 lines): pipeline, weak-model protocol, department map, art direction, game feel, UI/UX, 2D web, 3D web, Godot 4, audio, QA gates, store & release, shortcuts + 10 genre recipes |
| **Two working starters** — `templates/project-2d`, `templates/project-3d` | Complete games (3,700+ lines each) that boot, play, pause, restart and answer `window.__aq3`. Agents **extend** them instead of writing from zero |
| **Ten studio documents** — `templates/studio/` | GAME_BRIEF, GAME_DESIGN, ART_BIBLE, TECHNICAL_PLAN, AUDIO_SHEET, TASK_BOARD, STATE, QA_REPORT, STORE_PAGE, CREDITS |
| **Studio CLI** — `scripts/studio.mjs` | Zero-dependency Node: `doctor`, `new [--2d\|--3d]`, `add three`, `check`, `serve`, `board` |
| **Asset prep** — `scripts/media_prep.py` | `key` (magenta/green key, despill, premultiplied resize, palette lock) and `plate` (crop, downscale, dither) for generated images |
| **Installer** — `tools/install.mjs` | Copies the skill into an agent's skills folder (`~/.agents/skills`, `~/.claude/skills`, …) and verifies the copy |
| **Examples with AQ-3** | **Emberwake** (2D pixel-art arena survival) and **Skyshard** (3D golden-hour sky-glider collectathon) |
| **Examples without AQ-3** | Single-pass baselines of the same two concepts, built without the skill — the honest comparison |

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
#   3D:  new my-game --3d   then   add three my-game
node skills/aq3-game-studio/scripts/studio.mjs serve my-game --port 3000

# 4. Release gate (fails until the studio docs, manifest and QA gates are real)
node skills/aq3-game-studio/scripts/studio.mjs check my-game
```

Then ask your agent: *"Use the aq3-game-studio skill to build `my-game` into a complete game."* The skill takes over from `studio/STATE.md`.

### The keystroke version

The skill is written so the whole studio runs from short commands. A typical session is four lines to the agent:

```
Use aq3-game-studio. New 2D game "Frostline": a one-button ice-fishing duel, 90-second runs.
Brief, design, art bible, technical plan first. Generate the art and audio, don't greybox the release.
Playtest in the browser, pass every gate with evidence, then write the store page. Take the time it needs.
```

Playbooks in the skill map common requests to pre-written production plans: `shortcuts` (one-line prompt → plan), 10 genre recipes, and a polish pass (`Pass P`).

---

## The studio in one picture

```
M0 Intake → M1 Design → M2 Greybox → M3 Production → M4 Integration & juice → M5 Audio → M6 QA & polish → M7 Ship
```

Every project keeps ten living documents in `studio/`. The agent reads `STATE.md` + `TASK_BOARD.md` on resume, so work survives context loss. Every card is done only when its **Verify** step passed.

**Gates (G0–G8):** Completeness · Build & boot · Core loop · Art direction · Game feel · Audio · UI/UX & a11y · Performance · Release package. Each gate row in `QA_REPORT.md` needs `PASS` plus evidence, and `studio.mjs check` enforces it along with: no unfilled tokens, no placeholder text, no remote URLs at runtime, every referenced asset registered in `assets/manifest.json` with a real source and license.

**Outsourcing by department** ([department-map.md](skills/aq3-game-studio/references/department-map.md)): sprites, maps, animation and key art go to **Agent Sprite Forge** (`generate2dsprite`, `video2dsprite`, `generate2dmap`, `generate2dmedia`, `codeart2d`); VFX to **pixelfx**; 3D props and materials to **Blender** skills; audio to the host's music/SFX tools or the `sound` skill; the host image tool is the always-available fallback. The agent checks what is installed with `studio.mjs doctor` and never blocks on a missing tool.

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
| Emberwake baseline (without) | `/examples/without-aq3/emberwake-baseline/` | [examples/without-aq3](examples/without-aq3/README.md) |
| Skyshard baseline (without) | `/examples/without-aq3/skyshard-baseline/` | [examples/without-aq3](examples/without-aq3/README.md) |

The repo root also serves a small hub page (`index.html`) with links to all four games.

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
  studio/               the ten living documents
  vendor/               pinned Three.js 0.170 for 3D (no CDN at runtime)
  docs/                 screenshots, key art
```

Both starters answer `window.__aq3` (`ready`, `state`, `paused`, `snapshot`, `start()`, `press(action, down)`, plus `teleport`/`win`/`lose` in 3D-derived games) so QA can drive the real game. Storage keys follow `aq3.<slug>.save.v1` and `aq3.<slug>.settings.v1`.

---

## What was verified, and what was not

Everything below happened in this repo's build environment (cloud VM, Chromium, WebGL2 through a virtual AMD GPU).

**Verified**
- `studio.mjs`: `doctor`, `new --2d`, `new --3d`, `add three`, `serve`, `check`, `board`; negative test — a fresh project fails `check` with 18 actionable failures until docs, tokens and gates are filled.
- Both examples pass `studio.mjs check`: **Emberwake — PASS, 0 failures** (21 by-id warnings); **Skyshard — PASS, 0 failures** (11 by-id warnings).
- Browser playtests with zero console/page errors for Emberwake, Skyshard, both baselines and both starters at 1440×900 and 500×693.
- Emberwake: real input path (Enter/click → play, move, flare, dash, pause, settings toggle, lose, win, restart), bot run that clears Night 1 and reaches Night 2, audio probe (14/14 buffers decoded, sources started), 60 fps.
- Skyshard: real input path (click → play, steer, boost, real shard pickup, real ring pass, fall + respawn, early-beacon hint, win, lose, restart), audio probe (11/11 buffers decoded, sources started), draw calls 13–66, triangles 7.5k–9.4k, 16 fps → 56 fps after adaptive resolution at 1440×900 in the VM.
- Asset pipeline: `media_prep.py key` and `plate` produced all game sprites, backdrop and key art; ffmpeg built 25 audio files (4 loops crossfaded, 21 one-shots loudness-normalised — see AUDIO_SHEET in each game).

**Not verified**
- Audio was never *heard* by a human: decode and source-start counts were measured, not loudness, loop seams or mix.
- No human completed a full Emberwake six-night run or a full Skyshard 12-shard + beacon run: win states were reached through `__aq3.win()` (real finish code path) and lose states through real damage / timer zero; individual rules were exercised with real input.
- Physical-GPU performance, Firefox, Safari, real touch devices and gamepads were not tested. Godot is a documented playbook only — no Godot project was built.
- Agent Sprite Forge, pixelfx and Blender skills were not installed in this environment. The examples used the host image/sound tools and code-drawn FX, exactly as the department map prescribes when Forge is absent. The Forge/pixelfx routes are documented, not executed here.

More in [docs/known-limitations.md](docs/known-limitations.md).

---

## Repository layout

```
skills/aq3-game-studio/      the skill: SKILL.md, references/ (13), templates/ (2 starters + 10 studio docs), scripts/ (studio.mjs, media_prep.py)
tools/install.mjs            install / verify the skill in an agent's skills folder
examples/with-aq3/           emberwake/ (2D), skyshard/ (3D) — complete studio projects
examples/without-aq3/        emberwake-baseline/, skyshard-baseline/ — one-pass baselines
docs/                        with-vs-without.md, known-limitations.md, media/
index.html                   local showcase hub
```

## Credits and licenses

- Code, skill text and examples: MIT (c) 2026 crt (crtwheel) — see [LICENSE](LICENSE).
- Three.js 0.170 (MIT) is vendored in `examples/with-aq3/skyshard/vendor/` and `examples/without-aq3/skyshard-baseline/vendor/`; license texts included.
- All example sprites, key art, music and sound effects are AI-generated for this repository with the host image and sound tools; prompts and sources are recorded per asset in each game's `assets/manifest.json` and `studio/CREDITS.md`.
- Specialist skills referenced by name (Agent Sprite Forge, pixelfx, Blender skills) are separate projects under their own licenses; no code from them is bundled here.
