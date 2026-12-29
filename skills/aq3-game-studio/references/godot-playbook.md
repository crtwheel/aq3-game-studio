# Godot 4 Playbook — native-engine builds and Forge handoff

**Use when:** the user asks for Godot (or a native engine) by name, or a Godot 4 project needs structure, import rules, audio, saving, export or verification. For browser games the default is still [2d-web-playbook.md](2d-web-playbook.md) or [3d-web-playbook.md](3d-web-playbook.md).

**Pairs with:** [SKILL.md](../SKILL.md), [game-feel.md](game-feel.md), [art-direction.md](art-direction.md), [ui-ux.md](ui-ux.md), [audio-direction.md](audio-direction.md), [qa-gates.md](qa-gates.md), [department-map.md](department-map.md).

## 0. Honesty first

A browser game can be played, screenshotted and scripted in this environment. A Godot project may only be **written**, not run, when Godot is not installed. Before promising anything, check:

```bash
godot --version || godot4 --version || echo "NO_GODOT"
```

- If Godot is missing: build the project with the structure below, validate files by inspection and with a GDScript linter if one exists, and list "opened/played in Godot" under **Unverified** in `QA_REPORT.md`. Do not write G1–G2 as PASS for a build you never ran.
- If Godot is installed: run the project headless for errors (`godot --headless --quit --path .`), then play it, and capture screenshots through the engine or the OS. Record the version (4.3, 4.4, …) in `TECHNICAL_PLAN.md`; do not use APIs newer than that version.

## 1. Project skeleton

```
project.godot
icon.svg
autoload/
  game_state.gd      # run state, best scores, save/load, settings
  audio_bus.gd       # buses, sfx pool, music crossfade
  scene_router.gd    # fade transitions, pause handling
scenes/
  main.tscn          # world root; owns HUD + current mode
  ui/title.tscn  ui/hud.tscn  ui/pause.tscn  ui/settings.tscn  ui/results.tscn
  actors/player.tscn  actors/enemy.tscn  actors/pickup.tscn
scripts/             # gameplay scripts not attached to a single reusable scene
assets/
  sprites/  maps/  models/  textures/  audio/  fonts/
  manifest.json      # same registry format as the web starters (source + license per file)
studio/              # brief, design, art bible, technical plan, QA report, state, board
```

- `project.godot` essentials: `config/name`, `run/main_scene="res://scenes/main.tscn"`, `display/window/size/viewport_width=1280`, `viewport_height=720`, `window/stretch/mode="canvas_items"`, `window/stretch/aspect="expand"` (2D) or `"keep"` for exact framing; rendering method `gl_compatibility` for the widest hardware reach unless the game needs Forward+.
- Register autoloads under `[autoload]`: `GameState="*res://autoload/game_state.gd"`, `AudioBus="*res://autoload/audio_bus.gd"`, `SceneRouter="*res://autoload/scene_router.gd"`.
- Every scene has one root script with a clear contract and calls down; siblings never reach into each other's children by long node paths. Use `%UniqueName` (`unique_name_in_owner = true`) for HUD labels.

## 2. Input map

Define actions in `project.godot` under `[input]` (or Project Settings → Input Map) so the whole game reads actions, never raw keys:

| Action | Keyboard | Gamepad | Touch (on-screen) |
|---|---|---|---|
| `move_left/right/up/down` | WASD + arrows | left stick, D-pad | virtual stick (left half) |
| `primary` | Space / J | A (bottom) | large button (right) |
| `secondary` | E / K | X (left) | medium button |
| `dash` | Shift | RB / B | medium button |
| `pause` | Escape / P | Start | small button (top-right) |
| `confirm` / `back` | Enter / Space, Escape | A, B | buttons in DOM-style Control nodes |

`Input.get_vector("move_left", "move_right", "move_up", "move_down")` gives a dead-zoned, normalized vector. Buffer presses in the player script (0.12 s timer) instead of reading `Input.is_action_just_pressed` in `_physics_process` only.

## 3. Scene and script conventions

**2D player (`CharacterBody2D`):**

```gdscript
extends CharacterBody2D
@export var speed := 210.0
@export var accel := 2200.0
@export var friction := 2600.0
@export var dash_speed := 620.0
@export var dash_time := 0.18

func _physics_process(delta: float) -> void:
    var dir := Input.get_vector("move_left", "move_right", "move_up", "move_down")
    if dir.length() > 0.1:
        velocity = velocity.move_toward(dir * speed, accel * delta)
    else:
        velocity = velocity.move_toward(Vector2.ZERO, friction * delta)
    move_and_slide()
```

- Camera: `Camera2D` child of the player with `position_smoothing_enabled = true`, `position_smoothing_speed = 6.0`, small drag margins; clamp to level bounds in `_process`; apply shake by offsetting `camera.offset` with trauma². Disable smoothing/shake when the settings' reduced-motion flag is on.
- Hit-stop: `Engine.time_scale = 0.05` for 0.05–0.12 s via a `SceneTreeTimer` with `process_always = true` and ignore time scale, then restore `1.0`. Never leave it non-1 on pause/exit.
- Areas: pickups/hitboxes are `Area2D` on layer 2 with `monitoring` on, connected in `_ready` or in the scene; group enemies in `"enemies"` for `get_tree().get_nodes_in_group("enemies")` queries.
- **3D:** `CharacterBody3D` with `floor_max_angle` and a `SpringArm3D` camera (collision mask on world geometry, spring length 4–6 m, camera lag via manual smoothing); or a vehicle body driven by your own flight math per [3d-web-playbook.md](3d-web-playbook.md) §6 (same constants: turn rate, bank lag, boost). Use `MeshInstance3D` with `StandardMaterial3D` (`vertex_color_use_as_albedo = true`, `roughness = 0.92`) for stylized flat-shaded looks; `WorldEnvironment` with sky + glow enabled and tuned low.
- **Scenes for UI:** `CanvasLayer` per screen; title, pause, settings and results are separate `.tscn` files instanced by `main.tscn`. Pause with `get_tree().paused = true` and set each UI root's `process_mode = PROCESS_MODE_ALWAYS`.
- **State machine:** `enum State { BOOT, TITLE, HOWTO, PLAY, PAUSE, RESULTS }` in `main.gd`; one `set_state(next)` function resets transient nodes, pauses/unpauses, shows the right UI and plays the right music. Rules never load scenes directly; they emit signals and `main.gd` decides.

## 4. Importing Forge and generated assets

| Asset | Source | Godot import settings |
|---|---|---|
| Pixel sprites / sheets | `generate2dsprite` (`export_engine.py --target godot-spriteframes`), gdsprite/PNG | Texture filter **Nearest**, Mipmaps **off**, Compression **Lossless**, fix alpha border on; create `SpriteFrames` from the Aseprite JSON (`AnimatedSprite2D` → SpriteFrames → "Add frames from Sprite Sheet", or a small `@tool`/EditorScript importer). Set `animation.loop_mode` for loops and `speed = fps`; play one-shots with `frame = 0; play("attack")` |
| HD sprites / plates | `generate2dsprite` HD output, generated image plates | Linear filter, Mipmaps on for downscaled HD art, Lossless; `Filter → Mipmaps` only when drawn smaller than source |
| Maps | `generate2dmap` exports: Tiled `.tmx`/`.tscn`, Godot 4 scene, LDtk (import via plugin or convert) | TileSet texture filter Nearest for pixel art; collision from the exported physics layer; verify spawn points and exits exist as nodes |
| 3D models / textures | Blender → glTF 2.0 (`.glb`), Forge `godot-sprite3d` for 2.5D billboards | One material per model; textures ≤ 1024²; `StandardMaterial3D` roughness 0.9, metallic 0; set `Sprite3D.texture_filter = NEAREST` for pixel billboards |
| Audio | generated music/SFX MP3/WAV | Music: `loop = true` on the import (or loop points in WAV), SFX: `loop = false`, mono preferred; enable **Normalize** off and level in the bus |
| Fonts | OFL files from `assets/fonts/` | Import as dynamic font; set fallback; include the license in `CREDITS.md` |

Keep one `assets/manifest.json` (same format as the web starters: `id, path, type, source, license`) and reference every file. When the Forge skill cannot run here (no image route, no Python deps), say so, use the fallback ladder in [department-map.md](department-map.md), and never present a grey box as finished art.

## 5. Audio buses

Create buses `Music`, `SFX`, `UI` routed into `Master` (Project → Audio → Bus Layout; stored in `default_bus_layout.tres`). `AudioBus` autoload:

```gdscript
extends Node
var _players: Array[AudioStreamPlayer] = []
var _music: AudioStreamPlayer

func _ready() -> void:
    _music = AudioStreamPlayer.new(); _music.bus = "Music"; add_child(_music)
    for i in 12:
        var p := AudioStreamPlayer.new(); p.bus = "SFX"; add_child(p); _players.append(p)

func play_sfx(stream: AudioStream, pitch: float = 1.0, volume_db: float = 0.0) -> void:
    for p in _players:
        if not p.playing:
            p.stream = stream; p.pitch_scale = pitch; p.volume_db = volume_db; p.play(); return

func play_music(stream: AudioStream, fade: float = 0.6) -> void:
    if _music.stream == stream and _music.playing: return
    var tw := create_tween()
    if _music.playing: tw.tween_property(_music, "volume_db", -50.0, fade); tw.tween_callback(_music.stop)
    _music.stream = stream; _music.volume_db = -50.0; _music.play()
    tw.tween_property(_music, "volume_db", -6.0, fade)
```

- Settings sliders map to `AudioServer.set_bus_volume_db(AudioServer.get_bus_index("Music"), linear_to_db(v))` and `set_bus_mute`; persist in `GameState`.
- UI buttons call `AudioBus.play_sfx(preload("res://assets/audio/ui_click.ogg"))`; wire hover/confirm/back too. A silent button is a G5 failure.
- Mix targets: Master peaks ≤ −1 dBFS; music bus around −8 to −12 dB; SFX −6 dB with ±2 dB variation; no clip at sum. Pause menu ducks Music and SFX by ~6 dB or pauses the tree with `AudioServer` stream paused.

## 6. Save, settings and accessibility

```gdscript
# autoload/game_state.gd
extends Node
const SAVE_PATH := "user://save.json"
var data := { "version": 1, "best": 0, "settings": { "master": 0.9, "music": 0.6, "sfx": 0.8, "shake": true, "reduced_motion": false } }

func load_game() -> void:
    if not FileAccess.file_exists(SAVE_PATH): return
    var parsed = JSON.parse_string(FileAccess.get_file_as_string(SAVE_PATH))
    if parsed is Dictionary and int(parsed.get("version", 0)) == 1:
        data.best = int(parsed.get("best", 0))
        data.settings.merge(parsed.get("settings", {}), true)

func save_game() -> void:
    var f := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
    if f: f.store_string(JSON.stringify(data))
```

- Call `load_game()` in `_ready()` and `save_game()` when results appear and when settings change — not every frame.
- Remap/rebind UI must update the InputMap and display the live binding; at minimum show the current scheme and support keyboard + gamepad navigation (focus neighbours set on every UI screen, `grab_focus()` on open).
- Accessibility: settings for screen shake, reduced motion (no shake/FOV kick/rapid flashes), larger HUD text, hold-vs-toggle for actions, colour-blind-safe cues (shape + sound + colour), subtitle/caption label for any voice or important sound cue.
- Window: start at 1280×720 windowed or resizable, keep 16:9 and safe margins; test at 1024×600 and 1920×1080.

## 7. Export and handoff

- Install export templates for the exact Godot version (`Editor → Manage Export Templates`) — without them export fails. Presets (`export_presets.cfg`) for `Windows Desktop` and `Web` cover most requests; add macOS/Linux only when asked.
- Headless verification and export (when Godot is installed):

```bash
godot --headless --quit --path .                         # import + parse; read errors/warnings
godot --headless --path . --export-release "Windows Desktop" build/windows/Aq3Game.exe
godot --headless --path . --export-release "Web" build/web/index.html
```

- Deliver a `build/` folder (or note where it is), the exact Godot version, the export preset names used, and the licenses of the engine and assets. Godot is MIT — credit "Made with Godot" in the credits.
- Web export needs COOP/COEP headers for threads; if the host cannot set headers, disable thread support in the preset or state the hosting requirement.

## 8. Verification checklist

- [ ] `godot --headless --quit --path .` prints no script errors (record the output). If Godot is not installed, mark the build **Unverified** and say so.
- [ ] Played start → howto → play → pause → settings → win/lose → restart with keyboard, gamepad and touch (emulate touch via `emulate_touch_from_mouse` or test device).
- [ ] Every action in the input map works; no hard-coded key reads remain (`grep` for `KEY_` / `is_action` consistency).
- [ ] Audio: music loops gaplessly, every cue plays through the pool, sliders mute/mix, no clipping at sum.
- [ ] Save file written to `user://`; best score and settings survive restart; corrupt save does not crash.
- [ ] Pause actually pauses the tree, UI still responds, hit-stop time scale never stays altered.
- [ ] Imports: pixel art Nearest + Lossless, Forge SpriteFrames play at the right fps, map exits/collisions match the painted art.
- [ ] Frame time measured (editor Debugger → Monitors, or a frame-time label) on the target hardware; note the number.
- [ ] `assets/manifest.json` covers every shipped file; credits list every source and license.
- [ ] `studio/QA_REPORT.md` written with `Verified` / `Partial` / `Unverified` and the Godot version.

## 9. Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| "Class not found" / parse errors after moving files | broken `res://` paths or stale `.godot` cache | keep references relative to `res://`; delete `.godot/` and re-open when imports break, or run `--headless --import` |
| Pixel art blurry | import filter Linear/Mipmaps | Nearest + Mipmaps off + Lossless |
| Player stuck to walls or slides down slopes | `CharacterBody2D` floor/wall settings and collider shape | use a capsule/rounded collider, set `floor_max_angle`, resolve per axis; don't embed colliders in tile layers |
| Pause menu unclickable | tree paused and UI processes too | `process_mode = PROCESS_MODE_ALWAYS` on UI roots and SceneRouter |
| Softlock after hit-stop | `Engine.time_scale` left small | one helper sets and restores it; also restore at pause/exit |
| Loop clicks on repeat | MP3 encoder delay / wrong loop import | use WAV/OGG for loops, enable Loop on the stream, test the seam by ear |
| Web export black screen on host | SharedArrayBuffer headers (COOP/COEP) missing | disable threads or configure headers; test on the real host |
| Save lost between runs | written to `res://` or never flushed | write to `user://`; call `save_game()` after changes |
| Forge clip plays wrong speed | SpriteFrames `speed` not set from JSON fps | build SpriteFrames from the exported Aseprite JSON and use its fps + loop flags |
| "It works" but nobody ran it | no Godot in the environment and no disclosure | mark G1–G2 Unverified, state what is needed to finish verification |

## Done when

- [ ] Every screen in the design exists as a scene and is reachable; the state machine owns transitions.
- [ ] Input actions, autoloads, assets and manifest follow the structure above; no hard-coded keys or external URLs.
- [ ] Audio buses, save/settings, accessibility options and pause work as specified.
- [ ] Forge/generated assets are imported with the correct filter/loop settings and credited.
- [ ] Either the project ran in Godot with recorded evidence (headless log, screenshots, playtest), or the unverified parts are listed plainly in `QA_REPORT.md`.
- [ ] Export presets exist and, where Godot is installed, a build was produced and launched.
- [ ] `studio/QA_REPORT.md` gates reflect only what was actually verified; `assets/manifest.json` is complete.
