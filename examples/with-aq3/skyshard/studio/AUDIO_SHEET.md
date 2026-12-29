# Audio Sheet — Skyshard

## Identity

- Three words for the sound: airy, golden, buoyant
- Instruments / texture: warm synth pads, glassy bells and chimes, breathy wind noise, soft wooden UI clicks
- Music BPM and mood: 104 BPM, D major pentatonic, uplifting and calm with a light lift

## Cues (11 files, all registered in `assets/manifest.json`)

| id | Event / use | Seconds | Loop | Source (tool + prompt idea) | File | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `music_theme` | Title and gameplay theme | 53.9 | yes | host sound tool: "uplifting airy synth pads, D major pentatonic, 104 BPM, sunlit and hopeful, seamless loop" | `assets/audio/theme.mp3` | wired |
| `amb_wind` | High-altitude wind ambience | 9.2 | yes | host sound tool: "high altitude gentle wind, soft airy breeze with faint distant chimes, calm seamless background ambience" | `assets/audio/wind-loop.mp3` | wired |
| `shard` | Shard collected (pitch +4.5 % per shard) | 0.72 | no | host sound tool: "bright crystalline chime sparkle, glass shard pickup, quick shimmering bell arpeggio" | `assets/audio/shard.mp3` | wired |
| `ring` | Sky ring passed; also beacon-open chime at pitch 0.72 | 1.03 | no | host sound tool: "airy magical ring pass whoosh with resonant glassy hum swelling then fading" | `assets/audio/ring.mp3` | wired |
| `boost` | Boost engages (edge only, not per frame) | 1.32 | no | host sound tool: "swift airy jet boost whoosh for a glider, rising wind rush with bright shimmer" | `assets/audio/boost.mp3` | wired |
| `fall` | Skiff drops into the cloud sea or leaves the map | 1.22 | no | host sound tool: "soft descending airy whoosh with a low hollow thump, falling into clouds" | `assets/audio/fall.mp3` | wired |
| `respawn` | Updraft respawn at the nearest anchor | 0.91 | no | host sound tool: "light magical upward sparkle whoosh, gentle chime rising" | `assets/audio/respawn.mp3` | wired |
| `finish` | Beacon lit (start of the 1.2 s finish beat) | 2.59 | no | host sound tool: "radiant airy victory flourish, rising synth chimes and warm pad swell" | `assets/audio/finish.mp3` | wired |
| `timeup` | 150 s timer reaches zero | 2.42 | no | host sound tool: "soft wistful descending glass chimes with fading warm pad, gentle time-up sting" | `assets/audio/timeup.mp3` | wired |
| `ui_click` | Forward buttons, Play, sliders' reset, start | 0.50 | no | host sound tool: "short soft wooden UI button click with a tiny glassy tick" | `assets/audio/ui-click.mp3` | wired |
| `ui_back` | Back, Quit, Title buttons | 0.50 | no | host sound tool: "soft lower-pitched UI cancel click, muted wooden thunk" | `assets/audio/ui-back.mp3` | wired |

All cues were made with the host sound tool for this project (project original), then processed with ffmpeg: loudness-normalised (themes −16 LUFS, loops −22, SFX −16 to −23, UI clicks −23, peak ≤ −1.5 dBFS) and encoded at 112 kbps (loops) or 128 kbps (SFX). Loops were made seamless in Python with an equal-power crossfade (theme 1.2 s, wind 0.8 s) plus a 2 ms edge fade. Only the processed files ship; the raw generations stayed in the repo's ignored `.work/raw/audio/` folder during production.

## Mix and wiring

- Buses: master × 0.9; music bus = slider × 0.55, carrying the theme and (at 0.55 source gain) the wind loop; SFX bus = slider × 0.85. Volumes use the Music slider for both loops; SFX slider covers shard, ring, boost, fall, respawn, finish, time-up and UI clicks.
- Ducking: pause, results and the settings/howto overlays do not change SFX; `setDucked(true)` on pause and results drops the music bus to 55 % (theme and wind together). Title and play share the theme (no restart on Play).
- Unlock: AudioContext is created on the first key or pointer gesture (canvas, buttons, or any UI button handler calls `audio.unlock()`), then queued theme and ambience start; every cue is a silent no-op before unlock or if the buffer is missing.
- Polyphony: 12 voices; boost fires only on the rising edge; shard pitch rises 4.5 % per pickup (1.00 → 1.50).
- Loops: MP3 112 kbps; SFX 128 kbps; peaks ≤ −1.5 dBFS.

## Silent-button audit (tick in QA when each is heard)

- [ ] Title buttons (Play, How to play, Settings, Credits) · [ ] Pause buttons · [ ] Settings Back / Reset best · [ ] Results Play again / Title
- [ ] Boost (edge) · [ ] Shard pickup with rising pitch · [ ] Ring pass · [ ] Early-beacon nudge (toast only, no cue) · [ ] Fall · [ ] Respawn · [ ] Beacon finish · [ ] Time-up · [ ] Theme and ambience loop cleanly · [ ] Sliders live-apply and Master 0 mutes everything
