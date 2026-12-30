# Department map — the studio and its outsourcing contracts

**Use when:** you need any craft (art, animation, map, VFX, 3D, audio, voice, UI, QA, trailer); you want to know which specialist skill or tool to call; or a tool is missing and you need the fallback.
**Read this with:** SKILL.md (constitutions), playbooks.md (Asset shortcuts), art-direction.md, audio-direction.md, qa-gates.md.

You are the director. You decide what the game needs, brief the specialist, judge the result at game size, integrate it and record its provenance. You do not paint, model, score or mix by improvising when a specialist skill or tool exists.

## 1. Discover what exists (once per session)

1. `node <skill-dir>/scripts/studio.mjs doctor` — lists installed specialist skills, Node, Python (Pillow, numpy), ffmpeg, git and a local Chromium for browser QA. If browser QA is blocked, use the troubleshooting box in qa-gates.md §3.
2. Look at your own tool list: is there an image generator, a music / sound-effect / voiceover tool, a video editor, a PDF or slides tool, a browser preview, subagents?
3. Record the routes in `studio/STATE.md`, e.g. `Routes: image=host image tool; music/sfx=host sound tools; fx=pixelfx; video=None`.
4. If a specialist skill is listed as installed, read its `SKILL.md` before using it. Do not guess its commands.

**Route order for media assets:**

1. **Host tools** you already have (image generation, sound tools, video editor). First-class route; name it in the report.
2. **Installed specialist skills** (`~/.agents/skills/<name>`): Agent Sprite Forge (`generate2dsprite`, `video2dsprite`, `generate2dmap`, `generate2dmedia`, `codeart2d`), `pixelfx`, `blender-modeling` and related Blender skills.
3. **Fallback ladder** in section 4. Record that you used it.
4. Never claim a route you did not use. Never hotlink generated URLs at runtime: download files into `assets/` first.

## 2. Departments

| Department | Mission | Outputs | Outsourced to | Acceptance |
|---|---|---|---|---|
| Creative direction | One identity, one bar | Brief, pillars, greenlight, final review | you | A stranger can tell this game from another by its pillars |
| Game design | A loop that is fun in greybox | Loop, verbs with numbers, enemies, pacing, progression, balance | playbooks.md recipes | Scripted playtest proves loop, win, lose |
| Art direction | A look that belongs together | ART_BIBLE, palette, key art, style lock | art-direction.md, image tools | Every screenshot matches the bible at game size |
| 2D characters, props, icons | Readable game-size sprites | Hero, enemies, props, pickups, icons | `generate2dsprite` (+`video2dsprite`), host image tool, `codeart2d` only when requested | Silhouette, facing, palette, anchor all pass review |
| 2D maps, plates, parallax | A stage that frames play | Plate, tiles, collision, spawns, exits | `generate2dmap`, host image tool, palette lock | Play area calm, bounds and spawns reachable, no text baked |
| VFX / animation | Every event feels physical | FX sheets or live pixelfx, particles, trails, hit flashes | `pixelfx`, generated FX sheets, procedural motion | Each effect is wired, timed, layered and credited |
| 3D models and worlds | Solid, readable, performant worlds | Meshes, materials, sky, light, environment set pieces | `blender-modeling` (+ materials / workflow skills), code-built geometry | Silhouettes read at play distance; draw-call and frame budgets hold |
| Audio | Every screen and verb has a voice | Music + ambience loops, SFX, UI cues, voice | music / sound-effect / voice tools | Cue sheet complete; silent-button audit clean; mix has headroom |
| Engineering | A build that never embarrasses the game | Loop, states, input, save, audio manager, test hooks | 2d / 3d / godot playbooks, starters (`--2d`, `--platformer`, `--3d`) | Zero console errors; playtest passes; 60 fps target met |
| UI/UX and accessibility | Interface that feels part of the world | Screens, HUD, copy, settings, touch, focus states | ui-ux.md, frontend design skill | Narrow and desktop look intentional; keyboard, touch, reduced motion work |
| Level and encounter design | Pacing that teaches and surprises | Order of enemies/levels, encounter waves, tutorial beats | game-feel.md, recipes | First 30 s teach; difficulty climbs; no unfair deaths |
| QA and playtest | Evidence, not opinions | Gate table, screenshots, perf numbers, bug list | qa-gates.md, scripted browser tests, fresh reviewer | G0–G8 PASS with evidence; validator PASS |
| Performance | Steady frames, low memory | Measured fps, draw calls, memory curve, budgets | 2d/3d playbooks, qa-gates.md | 5 s fps sample and 60 s memory run recorded |
| Release and store | A finish worth sharing | README/store page, capsule, screenshots, trailer, credits | store-and-release.md, video/artifact tools | Package folder runs from a clean server; credits complete |
| Production | Nothing dropped, nothing duplicated | STATE, TASK_BOARD, manifests, delegation briefs, integration | pipeline.md, subagents | Each card verified and recorded; WIP = 1 |

## 3. Specialist skills — quick contracts

### Agent Sprite Forge (MIT) — https://github.com/0x0funky/agent-sprite-forge

Five sibling skills installed together (`generate2dsprite`, `video2dsprite`, `generate2dmap`, `generate2dmedia`, `codeart2d`). Install: clone the repo, `python tools/install_skills.py --apply --host agents` (targets `~/.agents/skills`); needs Python 3.10+, numpy, Pillow, scipy (resvg-py and ffmpeg for some paths).

| Need | Skill | What it does |
|---|---|---|
| Character, creature, prop, icon, FX stills; sheets; pixel looks | `generate2dsprite` | Plans the asset, generates a master with the image route, keys and slices sheets, exports Aseprite JSON / Godot SpriteFrames / Sprite3D, runs numeric QC |
| Character animation clips | `video2dsprite` | One image-to-video clip per action from the approved master, or painted key drawings without a video model; packaged clips |
| Maps, tiles, prop packs, parallax, HD-2D plates, living maps | `generate2dmap` | Plans the scene, generates plate and props, validates collision and reachability, exports Tiled / Godot 4 / LDtk, playable HTML previews |
| Only the image or video call / route check / keys / spend | `generate2dmedia` | `route_media.py` (API keys when configured, else local CLIs), `forge_doctor.py` |
| Code-drawn art | `codeart2d` | Explicit-only or when the image route prints `no-route`; disclose as code-drawn |

Rules: read the installed `SKILL.md` before calling; keep outputs inside the project; report the route (API or local CLI) it actually used; if `codeart2d` runs, say "code-drawn, no image model". For AQ-3's small games, call the skill's own scripts as documented — do not re-implement them. Credit Agent Sprite Forge (MIT) in `CREDITS.md` when its pipeline produced assets.

### pixelfx (MIT) — https://github.com/patch-gg/pixelfx

244 ready pixel-art effects and 12 chained moves in `src/fx/<category>/<name>.js`, with no dependencies, plus `tools/render.mjs` to preview and export sheets. Install: `git clone https://github.com/patch-gg/pixelfx ~/.agents/skills/pixelfx`, copy `skills/pixelfx/SKILL.md` to `~/.agents/skills/pixelfx/SKILL.md`.

```bash
node tools/list.mjs slash            # search effects
node tools/render.mjs fire/torch     # contact sheet in records/…/contact.png — look at it
node tools/render.mjs melee/sword-slash --sheet   # sheet PNG + Aseprite JSON for any engine
```

In a JS canvas game, copy `src/core` plus the effect files you need (or `npm i github:patch-gg/pixelfx`) and use `createFrame`, `createFx`, `createAct`, `composite`. Keep the palette from your ART_BIBLE by passing `{ "palette": [...] }`. Credit "pixel effects by pixelfx (MIT)" in `CREDITS.md`. Effects are pixel art: use them whole (nearest scaling) or not at all.

### Blender skills (`blender-modeling`, materials, workflow)

Use when a 3D game needs real modelled set pieces the code-built starter cannot give (a hero vehicle, a landmark statue, a boss). Model at game scale, keep triangle counts modest, export glTF/GLB with baked or flat materials, import into `vendor`-free local assets, and screenshot in-engine. Blender must be installed to run these skills; if it is not, build stylized geometry in Three.js code and record the fallback.

### Sound tools (`make_music`, `make_sound`, `make_voiceover`)

Host tools that return MP3 links. Account limits: music 120 seconds per day, 30 sound effects per day, 2,000 voiceover characters per day. Limits are shared across sessions and may already be spent: call `make_sound` one at a time (batching trips a per-minute limit) and try one short `make_music` call first. Always download into `assets/audio/` and register each file. Prompt with genre, mood, instruments and tempo — never an artist or song name.

**If the tools refuse twice or the allowance is gone, run the shipped fallback from the game folder:**

```bash
python3 <skill-dir>/scripts/audio_synth.py --set platformer --out assets/audio    # or --set action | all
```

It needs only numpy and ffmpeg and writes 14–20 original cues with seamless loops (music 38.4 s, ambience 8 s, 12–18 SFX). Label every file `synthesized: scripts/audio_synth.py` in the manifest, AUDIO_SHEET and CREDITS, then wire the cues. Never leave M5 silent. Details and processing commands: [audio-direction.md](audio-direction.md).

### Video, document and design tools

Use the host's video editor, PDF, slides or design tools for trailers, store sheets, press kits or a printable one-page manual. If none exists, use ffmpeg on captured frames and screenshots and say what you used.

### Subagents

For parallel production work (independent modules, asset batches, an independent review), follow the delegation rules and brief template in [pipeline.md](pipeline.md). Give each agent non-overlapping files and observable acceptance checks.

## 4. Fallback ladder by asset class

| Need | Route 1 | Route 2 | Route 3 | Last resort (disclose) |
|---|---|---|---|---|
| 2D hero, enemy, prop, icon | `generate2dsprite` | host image tool → flat magenta key → key tool → palette lock | crop a character-free region? No — regenerate | hand-coded canvas vector art, named "code-drawn" |
| Character motion | `video2dsprite` clips | `generate2dsprite` painted motion | procedural motion (bob, lean, squash, turn, blink) on the still | state the limit in QA_REPORT |
| 2D map, plate, parallax | `generate2dmap` | host image tool plate (no characters, no text) → resize + palette lock | split generated plate into parallax layers | code-drawn tiles |
| VFX | pixelfx library or act | generated 2×2 sheet → key → sheet player | procedural particles + light flashes | none needed |
| 3D model or set piece | `blender-modeling` | code-built geometry (starter helpers) | CC0 asset with recorded license and URL | primitive shapes are greybox, not final |
| Texture | host image tool (tileable, no text) | procedural CanvasTexture | vertex colours and shading only | never bake words into textures |
| Music | `make_music` | CC0 / licensed track recorded in manifest | `scripts/audio_synth.py --set platformer|action|all --out assets/audio` (numpy + ffmpeg) | procedural Web Audio loop, named "synthesized" |
| SFX | `make_sound` | CC0 / licensed sound recorded in manifest | same `scripts/audio_synth.py` (12–18 cues, seam-wrapped) | procedural Web Audio synth, named "synthesized" |
| Voice | `make_voiceover` | on-screen text only | — | — |
| Trailer | host video editor | ffmpeg from captured frames + music | — | — |

**Two strikes rule:** if a route fails twice on the same asset, move down one rung, record the new route in STATE and manifest, and continue. Never leave the asset slot empty.

**Host tool limits are real.** Image generators can cap images per session (5–6 is common). Budget the most valuable images first — plate, key art, hero, main hazard, pickup — and draw trivial pickups and simple FX in code, disclosed in the manifest. Sound allowances are shared across sessions and may already be spent (see the audio fallback above). When a refusal comes, take the fallback ladder at once; do not spend ten turns retrying.

## 5. The colour-key pipeline (host image tool → game sprite)

Use this when you generate sprites with a host image tool instead of `generate2dsprite`:

1. **Prompt:** single subject, view and pose, "flat solid pure magenta background (#FF00FF) everywhere around the figure, no ground, no cast shadow, no text, no watermark, crisp pixel clusters", plus the style line from ART_BIBLE.
2. **Key and finish:** the key tool takes a positional input and `-o`; it removes the magenta background, despills edges, trims, resizes (premultiplied) to its display height, thresholds alpha and quantizes to a small palette:
   `python <skill-dir>/scripts/media_prep.py key raw.png -o assets/img/keeper.png --height 46 --colors 24`
   Add `--soft` for glows and flames. Use `--height` = the sprite's real size in the logical game resolution. If pink pixels survive in the plume or highlights (magenta blended into the subject), run a 15-line Pillow pre-pass first: replace pixels with R > 140 and B > 0.72·G by pure `#FF00FF`, save, then key again.
3. **Plate:** `python <skill-dir>/scripts/media_prep.py plate raw.png -o assets/img/arena.png --width 480 --height 270 --colors 40`
   `--dither` is only for smooth painted plates; at 32 colours on a busy AI painting it produced 1-px speckle, so use 40 colours and skip `--dither` when in doubt. Other flags: `--anchor center|top|left`, `--preview sheet.png`.
4. **Review at game size** on the real background (preview sheet on an indigo/dark panel), never at 4× zoom in isolation. Reject: magenta fringe, holes inside the body, chopped limbs, mixed perspective, palette drift, baked text.
5. **Register** in `assets/manifest.json` with the raw prompt and the processing you applied.

## 6. The asset manifest contract

`assets/manifest.json` — every runtime asset, one entry each:

```json
{
  "project": "Emberwake",
  "assets": [
    {
      "id": "bg_arena",
      "path": "assets/img/arena.png",
      "type": "image",
      "source": "generated:host-image-tool, 2026-12-29; palette-locked with media_prep.py plate",
      "license": "AI-generated for this project",
      "prompt": "2D pixel art game background, snowbound forest clearing ...",
      "notes": "480x270, 32 colours, dither"
    }
  ]
}
```

- `id`: short, unique, used by code and the cue sheet.
- `path`: relative to the game folder; the file must exist and be non-empty.
- `type`: `image`, `audio`, `font`, `model`, `data`, `effect`, `other`.
- `source`: how it was made — skill script name, host tool, "code-built in src/x.js", CC0 URL. Not "unknown".
- `license`: "AI-generated for this project", "CC0", "OFL-1.1", "MIT (pixelfx)", etc. Never leave it blank.
- Quote every asset. `studio.mjs check` fails on missing files, missing source/license, duplicate ids, referenced-but-unlisted paths and unlisted-but-referenced files.

## 7. Provenance, licensing and ethics

- Do not generate or copy characters, logos, music or art that belong to a specific existing game, brand, person or artist. Prompt for original designs; use references only for transferable principles (light, composition, palette).
- AI outputs are governed by the provider's terms. Generated audio limits are per account per day; spend them on the cues that matter.
- Fonts go into `assets/fonts/` with their license text (OFL) in `licenses/`. Libraries that ship with the game (Three.js, pixelfx) keep their MIT licence text in `licenses/` or `CREDITS.md`.
- `studio/CREDITS.md` lists every third-party skill, library, font, sound and generated asset with its source. The game's README repeats the key credits.
- Say plainly in the report which assets are AI-generated, which are code-built, and which came from a specialist library.

**Done when:** every craft in the game has a named owner and a recorded route, every asset is in the manifest with source and license, and no department's work was silently dropped.
