# Changelog

## 1.1.0 — 2026-12-30

Craft, commercial and small-model upgrade, driven by a cold test run of the skill.

### Cold test run (weak-model simulation)
- A builder that read only the compact load order built **Clockwork Knight** from one line: `AQ3 MAKE: a precision platformer about a tiny knight climbing a collapsing clock tower`. First pass: 12 rooms, 3 hazards, 19 assets, 4,652 code lines, 23/23 playtest checks — but an honest 3.6/5 on the skill's scorecard. Full friction log: [docs/small-model-test.md](docs/small-model-test.md).
- After the upgrade, the same game got a second polish pass using the new craft manual: 3.6 → 4.0/5, 35/35 playtest checks, floors 5–12 cleared by real keyboard input, 58–60 fps, `studio.mjs check` PASS with 0 warnings. Published at `examples/with-aq3/clockwork-knight/`. The run was a subagent constrained to the weak-model load path — not an actual DeepSeek/Haiku-class model.

### New manuals (13 → 15 references)
- `references/aaa-craft.md` (697 lines): reference DNA (Disfigure, Fortnite, Warframe, Hades, Celeste, Vampire Survivors, Balatro, SUPERHOT, Dead Cells, Coffee Talk — principles only, no assets or IP), 9 presentation anchors A1–A9, 60-detail catalogue D01–D60 with exact timings, first/last 10 seconds, pacing ramps, the 12 weak-model musts, three-pass polish protocol P1–P3, P01–P60 checklist, `POLISH_LOG.md` template, diagnosis table, 14 copy-paste task cards.
- `references/commercial.md` (547 lines): honest no-guarantee framing, 16-point greenlight score, 8 market-tested niches, commercial package, Steam/itch checklists, wishlists and launch timing, short-form clip engine, cosmetic monetisation, transparent revenue math, `AQ3 SELL` playbook, 14-day calendar, `MARKETING.md` template, legal/AI-disclosure notes.

### Skill changes (from the test's struggle log)
- **Platformer starter:** `studio.mjs new <dir> --platformer` + `templates/project-platformer/` (12 demo rooms, jump/air-dash physics from the game-feel preset, crumble plates, lifts, shards, ranks, results ritual, hints, 14 cues, test hook). "platformer / side view / jump" now routes here instead of a top-down arena. Softened "do not rewrite" to "keep the architecture"; added a starter-selection table and a starter-strings checklist to `2d-web-playbook.md`.
- **CLI v1.1:** `check` is id-aware for manifest-id assets (19 false warnings gone), reads the scorecard from `QA_REPORT.md` (fails below 4.0 or any criterion below 3), warns `POLISH_LOG`/`STARTER_TEXT`, adds `--wip` (open gates, doc tokens and scorecard gaps warn while building) and `--json`; `new` prints the absolute CLI path and uses a starter's own README when present; `doctor` checks for a local Chromium.
- **Templates:** QA_REPORT has a Scorecard table + average line + `--wip` contract; GAME_DESIGN verbs are generic and point at the game-feel presets; commands use `node <skill-dir>/scripts/studio.mjs`; new `POLISH_LOG.md` and `MARKETING.md`; STORE_PAGE gains a commercial check; README lists the new docs.
- **Starters:** storage keys tokenized to `aq3.{{SLUG}}.*`, titles tokenized to `{{TITLE}}`, `backdrop-filter: blur` and the giant stage shadow removed from the 2D starter (measured 32–56 → 54–60 fps in the test run), 3D command text fixed.
- **Audio fallback shipped:** `scripts/audio_synth.py` (numpy + ffmpeg) writes 14–20 original cues with seamless loops (`--set platformer|action|all`, `--out`), labelled "synthesized"; documented in department-map, audio-direction, playbooks and weak-model protocol.
- **game-feel.md:** precision-platformer preset (jump 280 / rise 950 ×0.8 / fall 1350, 50 px up / 96 px across, buffer, coyote, dash, respawn), 20%-margin level-geometry rule, moving-lift collision pitfall, platformer checklist, two symptom rows.
- **qa-gates.md:** browser-QA troubleshooting (hosted preview 403, blocked localhost, Playwright + sysroot libs + fonts), scorecard contract, sign-off requires the three-pass protocol + commercial check; `pipeline.md`, `weak-model-protocol.md`, `playbooks.md` (`AQ3 SELL`, polish rewrite) and `department-map.md` (media_prep flags fixed to positional input `-o`, despill pre-pass, dither note, image/sound caps) updated to match.
- **SKILL.md:** craft + commercial wiring, `AQ3 SELL`, 12 polish musts, fallback list, expanded reference index.

### Examples and docs
- Added `examples/with-aq3/clockwork-knight/` (the test game, v1.1.0) and `docs/small-model-test.md` (raw struggle log + after-pass notes).
- Hub (`index.html`) and README updated; `docs/known-limitations.md` extended.

### Not verified
- Audio by ear; hardware GPU, Firefox, Safari, physical touch/gamepad; a single continuous 12-floor human run of Clockwork Knight; the platformer starter was smoke-tested (boot, real move + jump, 0 console errors) but not played to its bell. The weak-model run used a subagent limited to the compact load order, not an actual small model. Revenue is never guaranteed.

## 1.0.0 — 2026-12-29

First public release of **AQ-3 Game Studio**, a complete game-development skill for coding agents.

### Skill (`skills/aq3-game-studio/`)
- `SKILL.md` — constitutions, milestone pipeline M0–M7, gates G0–G8, weak-model section, reference index, "no quota, no time limit" rule.
- 13 reference manuals: pipeline, weak-model protocol, department map (outsourcing to Agent Sprite Forge, pixelfx, Blender skills, host tools), art direction, game feel, UI/UX, 2D web playbook, 3D web playbook, Godot 4 playbook, audio direction, QA gates, store & release, shortcuts + 10 genre recipes + Pass P polish.
- Two working starters: `templates/project-2d` (Star Gather, Canvas 2D 480×270) and `templates/project-3d` (Sun Skiff, Three.js 0.170), each with fixed-step loop, input (keyboard, pointer, touch, gamepad), asset loader, Web Audio manager, DOM screen system, `window.__aq3` test hook, `aq3.<slug>.*` persistence and 3,700+ lines.
- Ten studio document templates with `{{TOKEN}}` fill-ins and a QA gate table contract.
- `scripts/studio.mjs` — zero-dependency CLI: `doctor`, `new [--2d|--3d]`, `add three`, `check`, `serve`, `board`.
- `scripts/media_prep.py` — `key` (flat-background keying, despill, premultiplied resize, palette lock) and `plate` (crop, downscale, dither).
- `createAdaptiveScale` in the 3D engine — dynamic render-scale 0.45–1.0, used by Skyshard (16 fps → 56 fps at 1440×900 on a virtual GPU).

### Tools
- `tools/install.mjs` — install the skill into `~/.agents/skills`, `~/.claude/skills`, `~/.codex/skills` or `~/.grok/skills`; `--check` verifies an installed copy.

### Examples
- **Emberwake** (2D, with AQ-3): 6-night arena survival, 4,769 lines, 7 generated images (key art, backdrop, 5 keyed sprites), 14 generated audio cues, full screen set, `studio.mjs check` PASS.
- **Skyshard** (3D, with AQ-3): sky-glider collectathon with 12 shards, 3 rings, lighthouse beacon, fall/respawn, medals, 4,661 lines, 11 generated audio cues, adaptive resolution, `studio.mjs check` PASS.
- **Emberwake baseline** and **Skyshard baseline** (without AQ-3): one-pass single-file versions for comparison.
- Screenshots in `docs/media/` and in each example's `docs/`; comparison in `docs/with-vs-without.md`; limits in `docs/known-limitations.md`.

### Fixed during QA
- Emberwake audio: added a second loop channel for the fire ambience; flare renamed in the touch bar.
- Skyshard: wing trails shortened so they no longer fill the camera; adaptive resolution added after the first 1440×900 fps measurement.
- Studio templates: removed literal `{{...}}` prose so the token check only flags real unfilled fields; aligned QA hook docs with the starters' `state` getter and `aq3.<slug>.settings.v1` storage keys.

### Known issues
See [docs/known-limitations.md](docs/known-limitations.md). Audio was verified programmatically (decode + trigger), not by ear; full human playthroughs of both examples are still open.
