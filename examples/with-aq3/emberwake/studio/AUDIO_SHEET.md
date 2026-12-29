# Audio Sheet — Emberwake

## Identity

- Three words for the sound: warm, hushed, storybook
- Instruments / texture: plucked harp and kalimba, soft pads, crackling fire, wooden UI clicks, tiny glass bells
- Music BPM and mood: 84 BPM, cozy dark-fantasy in D minor; the fire ambience sits underneath at about half the music level

## Cues

| id | Event / use | Seconds | Loop | Source (tool + prompt idea) | File | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `theme` | Title, play, pause and results music | 48.9 | yes | Music tool: cozy dark fantasy, harp and kalimba, 84 BPM D minor, calm with a hopeful lift | `assets/audio/theme.mp3` | wired |
| `fire` | Ember fire ambience under the music | 7.4 | yes | Sound tool: loopable campfire crackle, gentle | `assets/audio/fire-loop.mp3` | wired |
| `ui-click` | Every menu button | 0.5 | no | Sound tool: short soft wooden UI click | `assets/audio/ui-click.mp3` | wired |
| `ui-back` | Back, Title, Quit to title | 0.5 | no | Sound tool: lower muted cancel click | `assets/audio/ui-back.mp3` | wired |
| `flare` | Flare cast accent | 1.5 | no | Sound tool: warm burst of lantern flame | `assets/audio/flare.mp3` | wired |
| `slash` | Flare swing whoosh | 0.5 | no | Sound tool: swift warm slash whoosh | `assets/audio/slash.mp3` | wired |
| `hit` | Flare connects or cuts a bolt | 0.5 | no | Sound tool: punchy soft impact | `assets/audio/hit.mp3` | wired |
| `death` | Shadow creature defeated (pitch varies by type) | 0.84 | no | Sound tool: airy dark puff dissolving | `assets/audio/death.mp3` | wired |
| `pickup` | Cinder collected (pitch rises with combo) | 0.62 | no | Sound tool: bright warm chime | `assets/audio/pickup.mp3` | wired |
| `hurt` | Keeper loses warmth | 0.72 | no | Sound tool: dull muted thud | `assets/audio/hurt.mp3` | wired |
| `dash` | Dash start | 0.5 | no | Sound tool: short cloth-and-air whoosh | `assets/audio/dash.mp3` | wired |
| `horn` | Night banner start; soft pitched warning when a Brute begins charging | 2.04 | no | Sound tool: low distant war horn | `assets/audio/horn.mp3` | wired |
| `dawn` | Win sting when night 6 is held | 3.02 | no | Sound tool: harp glissando, choir hum and bell, hopeful dawn | `assets/audio/dawn.mp3` | wired |
| `lose` | Warmth reaches zero | 2.52 | no | Sound tool: low descending game-over sting | `assets/audio/lose.mp3` | wired |

The how-to copy names "One tip", not a cue. Every runtime sound is listed above and registered in `assets/manifest.json`.

## Mix and wiring

- Bus targets: master 0.8, music 0.6, SFX 0.8 in settings; internal curves square the slider value. Music bus carries `theme` (gain 1.0) and `fire` ambience (gain 0.5).
- All cues were loudness-normalised with ffmpeg before delivery: music I=-16, ambience I=-22, SFX I=-16 to -19, UI clicks I=-23; MP3 112–128 kbps; loops crossfaded to be seamless (48.9 s theme, 7.4 s fire).
- Sliders: Master, Music, SFX (0–100 %, persisted in `aq3.emberwake.settings.v1`); master 0 mutes everything.
- Pause suspends the whole AudioContext; resume and visibility return re-enable it. Music never starts before a user gesture.
- If an audio file is missing, `audio.sfx()` returns false and a small synth blip covers the cue; loops stay silent. No cue repeats more than about 8 times per second (cinder pickups are gated by combo pitch).

## Silent-button audit (wired in code; to be ticked by ear in browser QA)

- [ ] Title buttons (Play, How to play, Settings) · [ ] Pause buttons · [ ] Settings sliders/back · [ ] Results buttons
- [ ] Every verb (flare, dash) · [ ] Hit · [ ] Enemy death · [ ] Pickup · [ ] Damage · [ ] Bolt cut
- [ ] Win (dawn) · [ ] Lose · [ ] Night horn · [ ] Music and fire ambience play and loop cleanly · [ ] Mute silences everything
