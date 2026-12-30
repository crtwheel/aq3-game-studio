# Audio Sheet — Clockwork Knight

## Identity

- Three words for the sound: **ticking, bright, warm-metal**
- Instruments / texture: music-box celesta, soft low pad, brass ticks, glass chimes, gentle bell tones
- Music BPM and mood: 100 BPM, A minor — playful but tense clockwork waltz-like pulse, 16 bars

**Source note (M5):** The host `make_music` call was refused ("Not enough of today's music allowance is left…" at 45 s, then unavailable at 15 s) and every `make_sound` call returned "This sound cannot be made right now" / rate-limit errors. Per the fallback ladder in `department-map.md` ("procedural Web Audio loop, named synthesized"), all cues were synthesised locally with numpy in `qa/audio_synth.py` and encoded with ffmpeg. Every row below is labelled **synthesized**.

## Cues

| id | Event / use | Seconds | Loop | Source | File | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `music_main` | Title + gameplay loop | 38.4 | yes | synthesized: qa/audio_synth.py (music box, celesta, pad, ticking percussion, 100 BPM) | `assets/audio/music-main.mp3` | verified (decoded + looping, probe) |
| `amb_loop` | Play ambience: clock tick-tock, gear rumble, window wind | 8.0 | yes | synthesized: qa/audio_synth.py | `assets/audio/amb-loop.mp3` | verified (decoded + looping, probe) |
| `ui_click` | Every button | 0.13 | no | synthesized: qa/audio_synth.py | `assets/audio/ui-click.mp3` | wired |
| `ui_back` | Back / close panels (synth fallback) | 0.16 | no | synthesized: qa/audio_synth.py | `assets/audio/ui-back.mp3` | wired |
| `jump` | Jump take-off (pitch 1.08 on coyote jumps) | 0.29 | no | synthesized: qa/audio_synth.py | `assets/audio/jump.mp3` | verified (probe count) |
| `land` | Landing (softer under 320 px/s, quieter under 200 px/s) | 0.26 | no | synthesized: qa/audio_synth.py | `assets/audio/land.mp3` | wired |
| `dash` | Mainspring Dash start | 0.34 | no | synthesized: qa/audio_synth.py | `assets/audio/dash.mp3` | verified (probe count) |
| `shard` | Cyan shard collected | 0.78 | no | synthesized: qa/audio_synth.py | `assets/audio/shard.mp3` | wired |
| `death` | Hazard or fall → clock rewinds | 0.99 | no | synthesized: qa/audio_synth.py | `assets/audio/death.mp3` | wired |
| `creak` | Crumbling plate starts shaking | 0.39 | no | synthesized: qa/audio_synth.py | `assets/audio/creak.mp3` | wired |
| `crumble` | Crumbling plate breaks loose | 0.63 | no | synthesized: qa/audio_synth.py | `assets/audio/crumble.mp3` | wired |
| `respawn` | Respawn ring (synth only, no file) | 0.18 | no | starter synth in src/audio.js | — | wired (synth fallback) |
| `clear` | Floor cleared → exit hatch | 1.04 | no | synthesized: qa/audio_synth.py | `assets/audio/clear.mp3` | wired |
| `win` | Bell rung → results | 2.64 | no | synthesized: qa/audio_synth.py | `assets/audio/win.mp3` | wired |
| `lose` | Run clock reaches 4:00 → results | 2.43 | no | synthesized: qa/audio_synth.py | `assets/audio/lose.mp3` | wired |

All 14 files are registered in `assets/manifest.json` with source and license. `respawn` intentionally uses the built-in synth (no file).

## Mix and wiring

- Buses: master → music bus (music + ambience, through a low-pass) and SFX bus. Slider taper `v²`. Defaults master 0.8, music 0.6, SFX 0.8; stored in `aq3.clockwork-knight.settings.v1`.
- Dynamic music (v1.1.0): `setMusicIntensity()` runs the music bus through a low-pass that sits at 900 Hz on floors 1–8 and opens to 20 kHz over ~1.5 s from floor 9 (capture: 19,618 Hz on floor 9; title/results open). `duckMusic()` dips the music −3 dB over 0.4 s and restores over 0.6 s on win/lose stingers; the pause cue plays before the context suspends.
- Cue alias: `click → ui_click`, `back → ui_back` (the two UI MP3s were previously bypassed by synth fallbacks). Frequent SFX vary ±3–7 % in pitch (jump, dash, land, shard, clear); new-best plays `clear` + `shard` at +25 % / +50 % pitch plus a synth tick ladder during the count-up.
- Peaks (ffmpeg volumedetect): music main −1.5 dBFS max / −14.1 dB mean; ambience −3.5 dB max; jump −4.9 dB; shard −4.6 dB; win −3.5 dB. All ≤ −1 dBFS.
- Audio unlocks on the first gesture: before the gesture 0 AudioContexts exist; clicking Play creates one in `running` state, decodes all 14 buffers and starts music + ambience (probe log `qa-out/audio-probe.log`).
- Pause calls `audio.suspend()` (freezes the context, including ambience); resume calls `audio.resume()`. Hiding the tab pauses the game and suspends audio.
- Missing cue → `audio.sfx()` returns false and the engine falls back to a starter synth blip; the game never breaks on a missing sound.
- Loops: synthesised with wrapped tails so the end joins the start; MP3 112 kbps (music/ambience) and 96 kbps mono (SFX). Total audio 758 KB.

## Silent-button audit

Heard = verified in the browser probe (buffer decoded and a source started for the event). Nobody listened by ear; that is listed under G5 evidence and Unverified.

- [x] Title buttons (Play, How to play, Settings, Credits) → `ui_click` via the delegated button handler (`CUE_ALIAS`)
- [x] Pause buttons → `ui_click`; Pause key/Esc → `ui_back` (pitch 0.8) before the context suspends; Back/Quit/Title buttons → `ui_back`
- [x] Settings sliders/toggles → `ui_click` on toggle and slider preview ticks
- [x] Results buttons (Play again, Title) → `ui_click`/`ui_back`; count-up ticks use the `tick` synth; new best → `clear` + `shard` chime at 760 ms
- [x] Every verb: jump → `jump` (probe counted), dash → `dash` (probe counted), move → footstep dust has no sound (intentionally silent; the knight is small and quiet)
- [x] Hazard death / fall → `death`; respawn → `respawn` synth
- [x] Crumbling plate → `creak` then `crumble`
- [x] Shard → `shard` (+180 ms fly-in)
- [x] Floor cleared → `clear`; win → `win`; lose → `lose`; new best → chime + medal pop on results; pause → `ui_back`
- [x] Music and ambience play and loop cleanly (probe: 2 long looping sources started after unlock)
- [x] Master slider at 0 silences everything (master gain 0); settings persist (playtest)
