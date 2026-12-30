# Credits and Licenses — Clockwork Knight

- **Design, code, rooms and UI:** original work written for this project by an AI coding agent (AQ-3 Game Studio small-model test run, 2026-12-29). No human author is claimed. MIT license — see [LICENSE](LICENSE).
- **Art (generated with the host image tool, 2026-12-29):** title key art, gameplay backdrop plate, knight sprite, gear-saw sprite and clock-door sprite, processed with `media_prep.py` (`key` / `plate`). Prompts, routes and processing are recorded in `assets/manifest.json`. The clock shard and code effects are drawn in code (the image tool's limit was reached on the sixth request).
- **Audio (synthesized):** one 38.4 s music loop, one 8 s ambience loop and 12 sound effects, all generated locally by `qa/audio_synth.py` (numpy synthesis + ffmpeg) because the host sound tools were rate-limited and out of daily music allowance during the run. Every row is labelled "synthesized" in `studio/AUDIO_SHEET.md` and `assets/manifest.json`.
- **Fonts:** system stacks only (serif, sans, mono); nothing bundled or fetched.
- **Third-party runtime libraries:** none. Build/QA tools (Node, Python, Pillow, numpy, ffmpeg, Playwright/Chromium, AQ-3 `media_prep.py`) are not part of the game.
- **Release art:** `docs/capsule.webp` rendered from `docs/capsule.html` over `docs/capsule-bg.png`; gameplay screenshots captured from the running build.

Full provenance table: [studio/CREDITS.md](studio/CREDITS.md) and [assets/manifest.json](assets/manifest.json).
