# Known limitations

This file lists what AQ-3 Game Studio does **not** do or what was **not verified** while building this repository. If a claim is not backed here or in a `QA_REPORT.md`, treat it as unverified.

## About the promise itself

- **No skill makes games "perfect" or guarantees AAA.** A skill changes the process: decisions, assets, feedback, checks. A fast or small model still has a ceiling — expect a polished small game, not a 40-hour production. With a strong model and a host that can generate images, audio and (optionally) 3D assets, the ceiling rises; it is still a ceiling.
- **No skill guarantees revenue.** `references/commercial.md` is a decision manual (niche fit, greenlight score, package, wishlists, clips, honest revenue math), not a money machine. Most small games earn little; the manual says so and explains what raises the odds and what does not.
- **"Built from real games" means distilled principles, not training data.** `aaa-craft.md` records public design lessons from Disfigure, Fortnite, Warframe, Hades, Celeste, Vampire Survivors, Balatro, SUPERHOT, Dead Cells and Coffee Talk — timings, structure, feedback rules. No assets, code, names, logos or trade dress from those games are copied or licensed here, and none of those studios or publishers endorses this project.
- **"No quota or time limit" is an instruction to the agent, not a guarantee about your tools.** Image, music and sound generators have daily caps; agent sessions have context limits. The skill's whole point is to make context loss survivable (`STATE.md`, `TASK_BOARD.md`, `check`) and to give fallbacks when a tool is missing or capped.
- **AAA-adjacent techniques need real hardware and real artists.** The 3D starter uses classic stylized low-poly with additive fake bloom, not deferred rendering with post-processing; the 2D pipeline uses 480×270 pixel art, not hand-animated HD-2D. They look intentional; they are not the same thing as a commercial studio pipeline.
- **AI-generated asset licensing varies by jurisdiction.** Every generated asset is labelled in `assets/manifest.json` and `studio/CREDITS.md`. Check your local rules before selling a game built this way.

## What was not verified in this repository

| Area | Status | Detail |
| --- | --- | --- |
| Full human playthrough | Not done | Emberwake was played by scripted input through Night 2 (of 6); Nights 3–6 and a natural dawn are unplayed. Skyshard's 12-shard + beacon win was reached through `__aq3.win()` (grant shards, then the normal beacon finish code); real flight verified single shard pickups, a ring pass and a fall/respawn, not a full route. |
| Balance | Paper-tuned | Brutes (14 HP) in Nights 4–6, the 150 s Skyshard timer and the 55 s / 80 s medal cuts were tuned on paper, not by repeated human runs. |
| Audio by ear | Not heard | Audio contexts, decode counts and source starts were measured programmatically. Loudness balance, loop seams, mix and whether every button "sounds right" were not judged by a person. |
| Physical GPU performance | Not measured | The VM exposes a virtual AMD adapter (ANGLE D3D11). Skyshard ran 16 fps at 1440×900 before adaptive resolution and 45–56 fps after (render scale 0.45); 720×450 ran 59–60 fps. Real GPU behaviour is expected to stay at full scale but was not observed. |
| Browsers | Chromium only | No run in Firefox or Safari (ES modules + import maps + WebGL2). |
| Devices | Desktop + narrow viewport | Touch controls exist in the DOM and the 500×693 layout was screenshotted, but no real touch events, phone, tablet or gamepad were used. |
| WebGL2 fallback | Not triggered | Skyshard has an error panel when WebGL2 is missing; it was code-reviewed, not shown in a browser. |
| Godot 4 playbook | Documentation only | `references/godot-playbook.md` was written from established practice; no Godot project was created or exported here. |
| Specialist skills | Documented, not executed | Agent Sprite Forge, pixelfx and Blender skills were not installed in the build environment. The examples used the host image tool, the host sound tools and code-drawn FX instead, as `department-map.md` instructs when a specialist skill is absent. Forge-specific commands (sprite sheets, Aseprite JSON, pixel FX export, video-to-sprite) were not run. |
| Skill installers on other hosts | Partial | `tools/install.mjs` copies to `~/.agents/skills`, `~/.claude/skills`, `~/.codex/skills` or `~/.grok/skills`; only the copy + `--check` logic was exercised locally. Check your host's own skill format if it differs. |
| `three` add on restricted networks | Not tested | `studio.mjs add three` downloads Three 0.170 from unpkg with a jsDelivr fallback; it worked in the build environment. Offline machines need to copy `vendor/` from the example. |
| Cold test run model | Simulated | Clockwork Knight was built by a subagent restricted to the compact weak-model load order (`SKILL.md`, `weak-model-protocol.md`, `2d-web-playbook.md`, `qa-gates.md`, `playbooks.md` + its scaffold). It was not an actual DeepSeek-, Haiku- or Flash-class model, and no real model was benchmarked. |
| Clockwork Knight full run | Hook-assisted | Floors 5–12 were cleared by scripted real keyboard input in `qa/floors.mjs`; the full 12-floor run, bell ending and results screen were reached with the `__aq3` hook plus the real finish code. No single continuous human run was played or watched. |
| Clockwork Knight audio | Not heard | 14 synthesised cues (loop + one-shots) were decoded and trigger-counted; loudness, loop seams and mix were not judged by a person. |
| Platformer starter | Smoke only | The `Clockwork Tower` scaffold booted in Chromium: title, Play, real move (KeyD ×54), jump (Space), 0 console errors, 59 fps. It was not played to the bell. |
| 2D/3D starter scaffolds after v1.1 edits | Static + boot | Tokenised keys (`aq3.{{SLUG}}.*`), `{{TITLE}}` and the removed `backdrop-filter` were checked with `studio.mjs check --wip` and a browser boot; they were not re-playtested screen by screen. |
| `audio_synth.py` | Decoded only | `--set action` (14 files, 792 KB), `--set all` (20 cues, 844 KB) and `--set platformer` ran and were decoded; loudness and musical quality were not judged by ear. |
| Forge, pixelfx, Blender, `sound` skill | Not installed | Still not executed here. Clockwork Knight and the platformer starter fall back to webp art, code-drawn FX and `audio_synth.py` exactly as the updated department map says. |
| Scorecard 3.6 → 4.0 | Self-scored | Both numbers come from the skill's own scorecard table in the run's `QA_REPORT.md`, filled by the builder agents, not an independent panel. |
| Commercial claims | None tested | No store page was published, no wishlists or sales were collected, and no revenue was earned or measured. Platform fees and market figures in `commercial.md` are approximate. |

## Known cosmetic issues in the examples

- **Emberwake BUG-01 (S4):** mouse aim stays active for a short window after pointer movement, so a keyboard player who brushes the mouse may flare toward the cursor once.
- **Emberwake BUG-02 (S4):** the results sub-line says "0 shadows fell" when a win is triggered through the `win()` hook with no kills.
- **Skyshard BUG-01 (S4):** a sky-ray silhouette can cross a corner of the screen during the results orbit.
- **Skyshard BUG-02 (S4):** after editing `engine.js` while testing, a cached old module against a new `main.js` shows a stuck "Warming the sky…" boot; a hard reload fixes it. This is dev caching, not a gameplay bug.
- **Starter teams:** the 2D starter's test run showed title, play, movement and pause working; its remaining screens (settings, results, win path) were not individually exercised in the browser before it was extended into Emberwake.

## Design limits of the skill

- **Web-first.** The starters target browser games (Canvas 2D and Three.js). Godot has a playbook, not a starter or a CLI check.
- **`check` is static.** It verifies documents, tokens, manifest integrity, asset registration, placeholder text, remote URLs and QA rows. It cannot tell whether the game is fun or whether the PASS evidence is true — that is honour-based and reviewed by the agent's own QA report.
- **Generated assets are a lottery.** Prompts in the art bible and keying tools raise the hit rate; they do not remove the need to look at every asset at game size and regenerate the bad ones. Budget for that (Pass P in `playbooks.md`).
- **The skill is long.** `SKILL.md` plus 15 references is ~4,500 lines. Weak models with small context windows should read only `SKILL.md`, `weak-model-protocol.md`, one stack playbook, `qa-gates.md` and `playbooks.md` — the skill says which files to read when. `aaa-craft.md` is read at Pass P, `commercial.md` at ship time.
- **One biome, one loop.** All three with-AQ-3 examples are focused vertical slices: one arena, one archipelago, one tower, each a 2–3 minute loop. That is deliberate (finished beats sprawling), but it is not evidence that the method scales to a 10-hour game without more production passes.

## Limits of the v1.1 additions

- **Craft manual is a checklist, not talent.** `aaa-craft.md` gives timings, anchors and pass orders that a weak model can follow. One Pass P round moved Clockwork Knight from 3.6 to 4.0/5; its weakest axes stayed Audio (3) and Originality (3). Expect two to three rounds on a real project, and expect a strong model to get more from the manual than a weak one.
- **Commercial manual was written offline.** The web was not available to its author, so platform fees, revenue-share percentages, market sizes and timing advice are general knowledge and approximations. Verify current numbers on the store's own pages before you rely on them.
- **`check --wip` is a building aid, not a release pass.** It turns open gates, doc tokens and scorecard gaps into warnings. A release still needs plain `check` to pass with a real scorecard of 4.0+.
- **The scorecard is self-assessed.** `check` reads the average and rows from `QA_REPORT.md`; it cannot tell whether the scores are honest. Read the polish log and look at the screenshots.
- **The published Clockwork Knight copy is trimmed.** Its `qa-out/` keeps JSON and text logs only; 23 MB of PNG proof frames stayed in the run workspace. The polished webp screenshots are in `docs/screenshots/`.
- **`audio_synth.py` is a fallback, not a composer.** It makes clean, loop-safe chiptune-style cues from fixed patterns. It does not replace a real music model for theme identity; its output is labelled "synthesized" in the manifest.
