# Without AQ-3 — one-shot baselines

These two folders are the **control group** for the comparison in this repo. Each game was written in one pass, without the AQ-3 studio skill, without the starter architecture, without studio documents, without generated art or audio, and without QA gates. They are not sabotaged: they are the quick, plausible version a capable model writes when asked for "a small game" in a single request.

| | With AQ-3 (see `../with-aq3/`) | Without AQ-3 (this folder) |
| --- | --- | --- |
| Source | Extends a tested starter (`src/` modules, DOM UI, input layer, audio buses) | One HTML file with inline CSS and JS |
| Art | Generated key art + keyed, palette-locked sprites, or stylized Three.js world | Flat code-drawn shapes only |
| Audio | Generated music + full cue set (every verb, hit, pickup, UI, win, lose) | None, or a few synthesized WebAudio blips |
| Screens | Title, how-to, pause, settings, results, credits | Title and results only |
| Input | Keyboard, mouse, touch controls, gamepad | Keyboard (and pointer flare in Emberwake) |
| Persistence | Versioned save + settings keys | One best-score key |
| Verification | `studio/QA_REPORT.md` gates G0–G8 with evidence, test hook `window.__aq3` | No QA report; tiny `window.__baseline` hook for a smoke test |
| Files | Game folder with studio docs, manifest, licenses | 1 HTML file (+ vendored Three.js for the 3D one) |

## What is in here

| Folder | Game | Concept | Size |
| --- | --- | --- | --- |
| `emberwake-baseline/` | Emberwake (baseline) | Canvas 2D arena survival: hold off cold shapes for 4 nights | `index.html`, 614 lines (531 of JS), 28 KB |
| `skyshard-baseline/` | Skyshard (baseline) | Three.js glider: gather 8 shards around 3 flat islands in 60 s | `index.html`, 394 lines (318 of JS) + `vendor/` (Three.js r170, MIT) |

### Emberwake (baseline)

- Move with WASD / arrows inside the snow ellipse. `Space` / `J` / click = flare circle (kills enemies within 38 px, 0.4 s cooldown). `Shift` / `L` = dash.
- 4 waves (5, 8, 11, 14 enemies). Clearing night 4 shows "Dawn breaks — you win". Warmth 100, contact damage 10, cinders heal 4; at 0 warmth the ember goes out.
- Best score in `localStorage` under `baseline.emberwake.best`. Synth blips for flare, dash, kill, pickup, hurt, wave, win and lose.

### Skyshard (baseline)

- `A` / `D` or arrows steer, `W` / `S` climb and dive, `Space` = boost (1 s, 1.5 s cooldown). The glider always moves forward at 15 units/s.
- 8 shards float around 3 flat cylindrical islands with a box lighthouse on the last one. Collect all 8 within 60 s to win; at 0 s "Time's up".
- Best time left in `localStorage` under `baseline.skyshard.best`. No audio, no rings, no touch controls, no pause.

## Run them

```bash
python3 -m http.server 8080 --directory examples/without-aq3
# then open http://localhost:8080/emberwake-baseline/ or /skyshard-baseline/
```

Any static file server works. `skyshard-baseline` loads Three.js from `vendor/three.module.min.js` (MIT, license text beside it) and needs HTTP because ES modules do not load from `file://`.

## Honest limits

- Both baselines were syntax-checked (`node --check`) and served over HTTP, and their game logic was reviewed; they were not opened in a browser by the author of this folder. The parent's comparison pass records screenshots and fixes anything it finds there.
- Line counts are higher than a minimal demo because the HTML, CSS, DOM screens and draw code live in the same file.
- They are small, complete games, not AAA products. Neither folder is a template to copy; use `skills/aq3-game-studio` and `examples/with-aq3/` for that.
