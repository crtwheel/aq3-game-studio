# Known limitations

This file lists what AQ-3 Game Studio does **not** do or what was **not verified** while building this repository. If a claim is not backed here or in a `QA_REPORT.md`, treat it as unverified.

## About the promise itself

- **No skill makes games "perfect" or guarantees AAA.** A skill changes the process: decisions, assets, feedback, checks. A fast or small model still has a ceiling — expect a polished small game, not a 40-hour production. With a strong model and a host that can generate images, audio and (optionally) 3D assets, the ceiling rises; it is still a ceiling.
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
- **The skill is long.** `SKILL.md` plus 13 references is ~3,150 lines. Weak models with small context windows should read only `SKILL.md`, `weak-model-protocol.md`, one stack playbook, `qa-gates.md` and `playbooks.md` — the skill says which files to read when.
- **One biome, one loop.** Both examples are focused vertical slices: one arena, one archipelago, one 2–3 minute loop. That is deliberate (finished beats sprawling), but it is not evidence that the method scales to a 10-hour game without more production passes.
