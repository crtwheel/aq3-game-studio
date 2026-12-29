# Credits and Licenses — Skyshard

## Game

- Design, code, integration: built by an AI agent (Freebuff) with the AQ-3 Game Studio skill, extending the AQ-3 3D starter; date 2026-12-29.
- License of this game's original code and documents: MIT (see the repository LICENSE).

## Generated assets (AI)

| Asset id | What | Made with | Prompt / note kept in |
| --- | --- | --- | --- |
| `music_theme` | Theme loop, 53.9 s | host sound tool (music) | `assets/manifest.json` |
| `amb_wind` | Wind ambience loop, 9.2 s | host sound tool (sound) | `assets/manifest.json` |
| `shard`, `ring`, `boost`, `fall`, `respawn`, `finish`, `timeup`, `ui_click`, `ui_back` | 9 sound effects | host sound tool (sound), ffmpeg loudness + encode | `assets/manifest.json` |

The audio was generated for this project from text prompts and is not copied from any existing game, brand, recording or composer.

## Code-built visuals

- Sky dome shader, islands, lighthouse, ruined arch, pines, rocks, crystals, skiff, shards, rings, sky rays, clouds, trails, bursts, beams and light column are built from code in `src/` (the starter's geometry builder plus this game's additions). No external images, models, fonts or textures are used at runtime.
- Key art `docs/keyart-960.png` is an AI-generated illustration (host image tool) used in documentation only, not loaded by the game.

## Third-party tools and libraries

| Name | Use | License | Link |
| --- | --- | --- | --- |
| Three.js 0.170 | 3D renderer | MIT | https://threejs.org |
| AQ-3 Game Studio (starter templates) | architecture, UI system, test hook | MIT | https://github.com/crtwheel/aq3-game-studio |

Three.js license text ships at `vendor/THREE-LICENSE.txt`; the pinned build is recorded in `vendor/THREE-VERSION.txt`.

## Fonts

| Font | Where | License |
| --- | --- | --- |
| Palatino / Book Antiqua / Georgia stack (`--font-display`) | UI wordmark, headings | system fonts, nothing bundled |
| System sans stack `ui-sans-serif, system-ui, Segoe UI, Roboto` (`--font-ui`) | body, HUD, buttons | system fonts, nothing bundled |

## Sound and music

| Cue | Made with | License / note |
| --- | --- | --- |
| `music_theme` | host sound tool | Generated for this project (project original) |
| `amb_wind` | host sound tool | Generated for this project (project original) |
| 9 SFX / UI cues | host sound tool | Generated for this project (project original) |
