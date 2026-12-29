**Use when:** you reach M7 (Ship); the user writes `AQ3 SHIP`; the game is ready for other people to see; you need a README, store page, screenshots, capsule art, trailer, credits or a release package.

# Store and release

A finished game still fails if nobody can start it or understand it. Shipping means a stranger can open the folder (or link), play within ten seconds, know the controls, trust what is inside and find the credits. Everything in this manual is small, concrete work. Do it in this order: package → test the package → screenshots → capsule → README/store page → trailer (optional but recommended for showcases) → credits → changelog → publish.

Related: `SKILL.md` (M7, G8), `qa-gates.md` (sign-off rules), `art-direction.md` (capsule art), `audio-direction.md` (trailer audio), `store-and-release.md` references `ui-ux.md` (title screen and onboarding) and `weak-model-protocol.md`.

## 1. Release checklist

Tick every line or write why it does not apply:

- [ ] All QA gates G0–G8 are `PASS` with evidence; `studio.mjs check` prints PASS; no open S1/S2 bug.
- [ ] The game folder runs from a clean path with spaces in the folder name; no absolute paths, no `C:\` or `/Users/` references, no external URLs at runtime.
- [ ] A fresh copy of the packaged folder (not the working directory) boots and plays: start → play → pause → settings → win or lose → restart.
- [ ] Every referenced asset exists inside the package; `assets/manifest.json` is valid and complete; every third-party item appears in `CREDITS.md` with its license text.
- [ ] `README.md` is filled (no angle-bracket placeholders, no `TODO`), with real screenshots, correct controls and honest known limits.
- [ ] Screenshots (at least three desktop + one narrow) and a text-free capsule/key art exist under `docs/` and are referenced from the README.
- [ ] Version is set in one place and matches `CHANGELOG.md`; date is the release date.
- [ ] Trailer (if shipped) is 12–20 s, captioned, under 20 MB, and shows real gameplay only.
- [ ] No analytics, no tracking, no accounts, no network calls at runtime; only local `localStorage` for settings and best scores.
- [ ] License for the game's own code and content is stated; AI-generated and third-party provenance is recorded.
- [ ] `studio/QA_REPORT.md` `Verified / Partial / Unverified` is copied into the release notes or linked from the README.

## 2. Package layout

A browser game ships as one self-contained folder. Zip it for itch.io or copy it to any static host; GitHub Pages can serve it from `/docs` or a `gh-pages` branch.

```text
<game-slug>/
  index.html            entry — relative paths only (./src, ./assets, ./vendor)
  src/                  your modules (main.js, game.js, audio.js, input.js, ui.js …)
  assets/
    manifest.json       every asset: id, path, type, source, license
    art/ audio/ fonts/  local files only
  vendor/               pinned libraries (three.module.min.js + LICENSE) if used
  studio/               GAME_DESIGN.md, ART_BIBLE.md, QA_REPORT.md, STATE.md (optional in zip)
  README.md             how to run, play, controls, credits, limits
  CREDITS.md            third-party credits and licenses
  LICENSE               your game's license (MIT unless told otherwise)
  CHANGELOG.md
```

Rules:
- **Relative paths.** No leading `/assets/...` unless the host is guaranteed at the domain root; `./assets/...` works on Pages subpaths and itch iframes.
- **No runtime downloads.** No CDN scripts, no Google Fonts, no remote images or audio. Fonts are bundled under `assets/fonts/` with their license in `licenses/`.
- **Size budget.** Aim for a first load under 6 MB (warning at 12 MB). Music 96–112 kbps MP3, SFX 96 kbps mono, images WebP/JPEG/PNG as the content needs (no 4 MB PNG screenshots in the playable folder), three.js ~700 KB. Keep `studio/` and raw generation files out of the zip if they push it over budget.
- **Double-click friendliness.** ES modules do not load from `file://` in most browsers. The README gives two ways to run: a local server command and the hosted URL. `node <skill-dir>/scripts/studio.mjs serve <dir>` or `python3 -m http.server 8080` (then open `http://localhost:8080`).
- **One zip per release** (optional): `<game-slug>-v<version>.zip` containing the folder above minus `studio/` raw files; record its size.

## 3. README and store page template

Copy this into `README.md` (and reuse the top half as the itch.io / store description). Replace every `<angle-bracket phrase>`; `studio.mjs check` fails on leftover `{{tokens}}` and placeholders.

```markdown
# <Game Title>

![<Game Title> — <short scene description>](docs/screenshots/01-title.webp)

**<One-line logline: the hero, the verb, the twist. Under 15 words.>**

<Game Title> is a <genre> for the browser. <Two sentences: what you do, what makes it feel good, how a run ends.> Runs offline, needs no account, and installs nothing.

**[Play in the browser](<url>)** · [How to play](#how-to-play) · [Controls](#controls) · [Credits](#credits)

## Why play

- **<Pillar 1 — the signature mechanic.>** <One sentence with a concrete detail.>
- **<Pillar 2 — the world or art.>** <One sentence.>
- **<Pillar 3 — the feel, audio or replay hook.>** <One sentence.>

## How to play

<Three to five short sentences: objective, main verb, main threat or rule, what ends the run, one tip a new player needs.>

## Controls

| Action | Keyboard | Mouse / touch | Gamepad |
| --- | --- | --- | --- |
| Move | WASD / arrow keys | Drag left side of screen | Left stick |
| <Signature verb> | <key> | Tap / click | <button> |
| <Second verb> | <key> | On-screen button | <button> |
| Pause | Esc or P | Pause button | Start |

Settings: master, music and SFX volume, <reduced motion / screen shake>, mute. Best scores are saved on this device.

## Screenshots

| | |
| --- | --- |
| ![Title screen](docs/screenshots/01-title.webp) | ![Core loop](docs/screenshots/02-gameplay.webp) |
| ![Hero moment](docs/screenshots/03-hero.webp) | ![Menus and settings](docs/screenshots/04-ui.webp) |

## Run it locally

```bash
# any static server works; from the game folder:
python3 -m http.server 8080
# open http://localhost:8080
```

Or drop the folder on any static host (GitHub Pages, itch.io HTML game, Netlify, Cloudflare Pages). No build step, no external requests.

## What is in the box

- <Feature bullet: systems, content counts — e.g. "3 enemy types, 5 nights, 2 endings".>
- <Feature bullet: accessibility and options.>
- <Feature bullet: audio and art pipeline, one line each.>
- <Technical facts: engine, logical resolution, file count and size, tested browsers.>

## Credits and provenance

<Art, animation, VFX, maps, 3D, music, SFX, fonts, libraries — one line each with tool and license. Link to CREDITS.md.>

## Known limits

- <Honest limits: what was not tested, what is deliberately small, browser or device gaps.>

## License

<MIT (or your choice) for the game code and original content. Third-party items keep their own licenses; see CREDITS.md.>
```

Copy rules:
- Lead with the hook, not the feature list. The first two lines must make a stranger want to click Play.
- Controls table matches the real bindings. Test each row.
- Feature bullets are outcomes ("one more night" tension) backed by facts (waves, enemies, modes). No buzzwords: no "revolutionary", "immersive", "next-gen", "AAA".
- Known limits are honest; they build trust and they are required by G8.
- One README, one source of truth: if the store page and README differ on controls or features, fix one.

## 4. Screenshots

Take them after the last visual change, from the packaged build, at 1440×900 (or 1600×900) and 500×693 for the narrow shot. Never zoom a screenshot; no browser chrome, no cursor over the HUD unless the cursor is part of the action, no debug overlays or FPS counters, no console, no placeholder text.

| Shot | When | Must show |
| --- | --- | --- |
| 01 Title | On the title screen after it settles | Logo/title, capsule art, Start and one secondary action; first-impression strength |
| 02 Core loop | Mid-run, typical action | Player, objective, one threat, HUD readable |
| 03 Hero moment | Peak of the signature verb | The most exciting frame the game can produce (combo, burst, ring pass, near miss) |
| 04 UI or world | Pause/settings or a second biome/moment | Designed UI style and/or variety and depth |
| 05 Narrow | 500×693 in play | Touch controls and layout holding together |

Compress to WebP (quality 80–86) at 1280–1600 px wide, each under about 300 KB; keep the PNG masters outside the repo if they are heavy. Store under `docs/screenshots/NN-name.webp`. Write descriptive alt text that says what is happening, not "screenshot".

Capture recipe: use the host browser tool or Playwright `page.screenshot({ path })`; for the hero moment, drive the game into the state first (take several shots, keep the best). For a title screen with a pointer cursor, move the pointer out of the capture or hide it.

## 5. Capsule and key art

Key art sells the fantasy before a single frame runs. Generate it with the host image tool (or `generate2dmedia` when installed), following `art-direction.md`.

Prompt recipe:

> "Key art for a <genre> called nothing (no text): <hero and verb in one clear action>, <world and two landmark details>, <time of day and lighting>, <palette in 3–4 colors>, strong focal point in the <left/right> third, generous negative space at the top for the title, painterly stylized <2D / 3D> look, crisp silhouettes, cinematic composition, no text, no letters, no logo, no watermark, no UI, no frame."

Checks before accepting:
- **No text** in the generated image. Letters from image models are almost always broken. Add the title as HTML/canvas type over the art where there is negative space; the title screen and README hero share the same composition.
- Matches the in-game palette and hero design. If the hero looks different in-game, the art lies; align the in-game hero or regenerate.
- No copyrighted character, logo or lookalike, and no real person's likeness.
- Readable at small sizes: 16:9 at 1280×720 for README/itch cover; 2:3 portrait at 600×900 optional for phone-focused store cards; 1920×1080 master saved under `docs/media/` (WebP/JPEG under 600 KB).
- Register the image in `assets/manifest.json` with source, prompt and date if the game itself uses it on the title screen.

## 6. Trailer (12–20 seconds)

No trailer is better than a boring one. If you make one, hit these beats:

| Time | Beat | Notes |
| --- | --- | --- |
| 0.0–1.5 s | Cold open: the signature verb at its best | No logo first; show the game working immediately |
| 1.5–4.5 s | Title card over key art | Title + one-line logline; 2 s maximum |
| 4.5–8 s | Gameplay beat 1: the core loop | Clean real gameplay, no menus |
| 8–12 s | Gameplay beat 2: escalation or variety | Second enemy/biome/mechanic |
| 12–15 s | Climax + win or lose sting | The most intense moment, with its sound |
| 15–18 s | Title, "Play free in your browser", URL | Hold at least 2.5 s so it reads; no cut to black |

How:
- Capture at 1600×900 or 1920×1080, 60 fps if the tool allows; use the host's recording/artifact video tools or Playwright `recordVideo`.
- Script the run: drive the game through `window.__aq3` or real input so the beats land on time; keep each clip short and stable.
- Edit with the video editor tool or ffmpeg; put the music loop underneath with a hit at the climax; keep SFX on the actions.
- Captions for every line of voice or on-screen text; the trailer must work muted (most people watch muted first).
- Export MP4 (H.264, yuv420p, AAC 128 kbps, 1080p or 720p) under 20 MB plus an optional GIF/WebM short loop for the README. Store under `docs/media/trailer.mp4` and link it in the README.
- No fake gameplay, no cinematic that the game cannot do, no unlicensed music.

## 7. Publishing

| Route | Steps | Good for |
| --- | --- | --- |
| GitHub Pages | Put the packaged game in `docs/` (or push the folder to a `gh-pages` branch), enable Pages for that folder in repository settings, wait for the URL, open it in a private window and play once | Free, versioned, links with the repo README |
| itch.io | Create a project, kind "HTML", upload the zip (`index.html` at the root of the zip), set the viewport 1280×720 and "fullscreen button", write the page copy, upload screenshots and capsule, mark "mobile friendly" only if touch was tested, publish as draft first and test the embed | Game audience, browsing, donations |
| Static host (Netlify, Cloudflare Pages, Freebuff sites… ) | Drag the folder or connect the repo; set no build command; test the live URL in a private window | Quick public link |
| Local folder | Zip and attach to a release; players run `python3 -m http.server` | Offline distribution, jams |

Always test the **live URL** (not just localhost) in a private window: first load, audio unlock, start, one action, pause, restart, narrow view. Note the tested URL and date in the QA report. If publishing needs credentials or an account you do not have, prepare the package and give the exact steps instead of pretending it is live.

## 8. Versioning and changelog

- Version `MAJOR.MINOR.PATCH`: `1.0.0` for the first public release; bump `PATCH` for fixes, `MINOR` for content or features, `MAJOR` for redesigns.
- Keep `CHANGELOG.md` in Keep-a-Changelog style:

```markdown
# Changelog

## [1.0.0] — <YYYY-MM-DD>
### Added
- <player-facing additions: content, screens, settings>
### Changed
- <balance, art, audio changes worth mentioning>
### Fixed
- <bugs fixed after the last playtest>
### Known limits
- <one line each; keep in sync with the README>
```

- Tag the release commit with `v<version>` when the repository supports tags. The README version, changelog entry and build date must match.

## 9. Credits and licensing

Write `CREDITS.md` next to the README. Every third-party item gets one row with source and license; copy license texts into `licenses/` where the license requires it (OFL fonts, MIT libraries, pixelfx notice, CC0 assets).

| Item | Example | Credit line and license |
| --- | --- | --- |
| Game code and original content | your game | `© <year> <author> — MIT` (or the chosen license) |
| Key art, sprites, textures, maps | generated via image tool / Forge skills (`generate2dsprite`, `generate2dmap`) | "Art generated for this project with <tool> on <date>" + license/terms line; never claim a human artist |
| Pixel VFX | pixelfx library or rendered sheets | "Pixel effects by pixelfx (MIT), https://github.com/patch-gg/pixelfx" + copy its CREDITS/NOTICE into `licenses/` |
| 3D library | Three.js | "Three.js (MIT), https://threejs.org" + `vendor/three.LICENSE` |
| Fonts | e.g. OFL fonts under `assets/fonts/` | Font name, copyright line, SIL Open Font License 1.1; include the OFL text in `licenses/` |
| Music, SFX, voice | generated with the host sound tools (`make_music`, `make_sound`, `make_voiceover`) | "Generated for this project with <tool> on <date>"; provider terms apply |
| Libraries/tools | Agent Sprite Forge, pixelfx, Vite, Three.js | name, MIT, link |
| Sound or sample packs | only if license allows redistribution | exact license and link; if unsure, replace the asset |

Rules: no asset without a known license ships; no "unknown source"; no ripped sprites, music, fonts or logos; do not prompt for a living artist's style by name, a copyrighted character, or a real person's likeness. AI-generated content is disclosed as generated; the prompt, date and tool are recorded in the manifest.

## 10. Privacy

State it plainly in the README: no accounts, no cookies, no analytics, no third-party scripts, no network requests at runtime; settings and best scores live only in this browser's local storage and can be cleared by clearing site data. If a footer credit link opens an external site, make it a normal user-clicked link, never an automatic request.

## 11. Postmortem (after release, 15 minutes)

Write `docs/POSTMORTEM.md` (or a section in STATE):

```markdown
# Postmortem — <Game Title> v<version>
Shipped: <date> · Playable at: <url> · Size: <MB> · Files: <n>
## What shipped
<three lines: the game, its best feature, its evidence>
## What worked
<three bullets with the reason — e.g. "palette-locked plates kept all art coherent">
## What failed or took too long
<three bullets, honest, no blame>
## Top five lessons for the next game
<numbered, each one sentence and actionable>
## Next version candidates (not promised)
<three bullets>
## Verified / Partial / Unverified at release
<copy from QA_REPORT.md>
```

## Done when

- [ ] A clean copy of the packaged folder runs with zero external requests and plays start → pause → restart on a fresh port.
- [ ] `README.md` is filled with title, logline, pillars, how to play, real controls table, screenshots, local-run steps, credits, known limits and license — no placeholders.
- [ ] Three or more desktop screenshots and one narrow screenshot are saved as compressed WebP under `docs/screenshots/` and referenced from the README.
- [ ] Text-free capsule/key art exists and matches the in-game palette and hero; the title is added as type, not generated letters.
- [ ] Trailer (if shipped) is 12–20 s, captioned, under 20 MB and shows real gameplay; otherwise say "no trailer" and why.
- [ ] `CREDITS.md` and `licenses/` cover every font, library, effect pack, generated asset and sound source.
- [ ] `CHANGELOG.md` has this version, the version matches the README, and the release is tagged when the host supports it.
- [ ] The live URL (if published) was tested in a private window and recorded; `studio/QA_REPORT.md` `Verified / Partial / Unverified` is honest and linked from the README.
- [ ] Privacy line is present: no tracking, no accounts, local storage only.
