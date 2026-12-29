# Audio Sheet — {{TITLE}}

> Cue sheet contract: every runtime sound is a row. `file` is relative to the game folder and must be registered in `assets/manifest.json` before release. Status: planned → file → wired → verified.

## Identity

- Three words for the sound: {{SOUND_WORDS}}
- Instruments / texture: {{INSTRUMENTS}}
- Music BPM and mood: {{MUSIC_MOOD}}

## Cues

| id | Event / use | Seconds | Loop | Source (tool + prompt idea) | File | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `music_main` | Title + gameplay loop | {{MUSIC_LEN}} | yes | music tool: {{MUSIC_PROMPT}} | `assets/audio/{{MUSIC_FILE}}` | planned |
| `amb_loop` | Background ambience | {{AMB_LEN}} | yes | sound tool: {{AMB_PROMPT}} | `assets/audio/{{AMB_FILE}}` | planned |
| `ui_click` | Every button | 0.3–0.5 | no | sound tool: soft click | `assets/audio/ui-click.mp3` | planned |
| `ui_back` | Back / close dialogs | 0.3–0.5 | no | sound tool: soft lower click | `assets/audio/ui-back.mp3` | planned |
| `primary` | Primary verb | {{PRIMARY_LEN}} | no | sound tool: {{PRIMARY_PROMPT}} | `assets/audio/{{PRIMARY_FILE}}` | planned |
| `hit` | Hit lands | 0.3–0.5 | no | sound tool: punchy impact | `assets/audio/hit.mp3` | planned |
| `dash` | Dash / boost | 0.4–0.6 | no | sound tool: short whoosh | `assets/audio/dash.mp3` | planned |
| `pickup` | Collectible | 0.5–0.7 | no | sound tool: bright chime | `assets/audio/pickup.mp3` | planned |
| `hurt` | Player / objective damaged | 0.5–0.8 | no | sound tool: dull thud | `assets/audio/hurt.mp3` | planned |
| `death` | Enemy defeated / fail state | 0.5–1.0 | no | sound tool: {{DEATH_PROMPT}} | `assets/audio/death.mp3` | planned |
| `win` | Win / results reveal | 2–3 | no | sound tool: warm rising sting | `assets/audio/win.mp3` | planned |
| `lose` | Lose / results reveal | 2–3 | no | sound tool: low descending sting | `assets/audio/lose.mp3` | planned |

Add rows for every extra verb, wave, alert or ambience you build. Remove rows only if the game truly has no such event, and say why in QA_REPORT.

## Mix and wiring

- Bus targets: master 0.9, music 0.35–0.5, SFX 0.65–0.85, ambience 0.3–0.45 (starting point; tune by ear).
- Peak ceiling ≤ −1 dBFS; music sits under SFX; no cue repeats more than 3× per second without pitch variation.
- Sliders: Master, Music, SFX (0–1, persisted). Mute = master 0. Pause drops music/ambience gain; visibilitychange suspends the context.
- Loops: processed seamless (crossfade), MP3 96–128 kbps.

## Silent-button audit (tick when each is heard)

- [ ] Title buttons (Play, How to play, Settings) · [ ] Pause buttons · [ ] Settings sliders/back · [ ] Results buttons
- [ ] Every verb (move hint not needed; primary, dash, special) · [ ] Hit · [ ] Enemy death · [ ] Pickup · [ ] Damage
- [ ] Win · [ ] Lose · [ ] Wave/beat alerts · [ ] Music and ambience play and loop cleanly · [ ] Mute silences everything
