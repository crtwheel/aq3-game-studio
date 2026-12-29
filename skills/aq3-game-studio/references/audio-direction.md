**Use when:** the game needs music, ambience, sound effects or voice; you are filling `studio/AUDIO_SHEET.md` (M5); a button or verb is silent; the audio sounds thin, clipped or repetitive; the user asks to make the game sound better.

# Audio direction

Audio is half the game. A silent button, a weightless hit or a 10-second music loop that repeats forever makes a polished game feel unfinished. This manual sets the sound identity, sources every cue, mixes it and wires it so every event in the game answers with sound.

Related: `SKILL.md` (Constitution 6), `playbooks.md` (`AQ3 SOUND`), `game-feel.md` (impact timings), `2d-web-playbook.md` and `3d-web-playbook.md` (where the audio bus lives), `qa-gates.md` (G5 evidence), `store-and-release.md` (credits).

## 1. Audio identity (five minutes, before any generation)

Write these five lines into `studio/AUDIO_SHEET.md` and copy the first line into `studio/ART_BIBLE.md`:

- **Three words for the sound:** e.g. "warm, brittle, nocturnal".
- **Instrument palette:** 3–5 sound sources, e.g. felt piano, music-box celesta, low bowed drone, soft frame drum, fire crackle.
- **Mood reference:** a feeling or setting, never an artist's name: "a lantern-lit cabin in a snowstorm".
- **Mix character:** e.g. "close and dry; one wide pad; no sub-bass".
- **What it is not:** e.g. "not chiptune, not heroic brass, not loud".

Every generated cue must fit this line. If a cue sounds like it belongs to another game, regenerate it instead of forcing it in.

## 2. The cue sheet: `studio/AUDIO_SHEET.md`

Create this file in M1 and keep it current in M5. It is the single source of truth for audio. One row per cue:

```markdown
# Audio Sheet — <Game Title>

Identity: warm, brittle, nocturnal — felt piano, celesta, bowed drone, frame drum, fire crackle.
Music: 1 loop. SFX: 14 cues. Voice: none.

| id | event | file | source | loop | gain | status | notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| music_main | title + gameplay | assets/audio/music-main.mp3 | make_music | yes | 0.40 | wired | 48 s, seamless |
| ui_click | every menu button | assets/audio/ui-click.mp3 | make_sound | no | 0.55 | wired | 90 ms |
| slash | attack release | assets/audio/slash.mp3 | make_sound | no | 0.80 | wired | 2 pitch variants in engine |
```

Rules:
- `source` names the exact tool or fallback: `make_music`, `make_sound`, `make_voiceover`, `procedural (disclosed)`, `supplied by user`.
- `status` moves `planned → generated → wired → verified` (heard in the running game).
- `gain` is the per-cue trim inside its bus (0.3–1.0). Keep it even across similar cues.
- No row may stay `planned` at G5. A missing file is a failed gate.

**Minimum cue set** for any game (add genre cues as needed):

| Area | Cues |
| --- | --- |
| Music | one looping main theme (title + gameplay), 30–50 s |
| UI | click, back/cancel, toggle, error/disabled, pause in, pause out |
| Movement / verb | the signature verb (attack, jump, dash, shoot, cast), footstep or engine loop if it fits |
| Feedback | hit, heavy hit or crit, hurt, death, pickup, heal, power-up full |
| Flow | round/wave start, countdown tick, win jingle, lose sting, new best |
| Ambience | one loop if the world has weather, wind, water or fire |

**Priority when the daily quota is small** (sound tools allow 30 effects and 120 s of music per day per account): music loop first, then (1) signature verb, (2) hit, (3) hurt, (4) pickup, (5) death, (6) ui click, (7) win, (8) lose, (9) wave start, (10) dash/jump, (11) ambience loop, (12) combo/new best, (13) ui back, (14) alt hit. Get pitch and volume variation from the engine, not from extra generations.

## 3. Sourcing cues with the host sound tools

Use the sound tools the host gives you. The names below are the standard ones; if yours differ, use your tool's real schema and record its name in `source`.

| Tool | Good for | Limits to plan around | Prompt rules |
| --- | --- | --- | --- |
| `make_music` | looping theme, menu music | an account can make 120 s of music a day; 3–120 s per call | Genre, mood, instruments, tempo (BPM), era, "loopable, no vocals" (unless lyrics wanted). No artist or song names. |
| `make_sound` | one-shot SFX, ambience loops | an account can make 30 effects a day; 0.5–10 s per call | Describe the sound's body and tail: "short crisp glass chime, one bright ping, quick decay, no reverb". Set `loop: true` for ambience. |
| `make_voiceover` | narrator, announcer, character barks | an account can make 2,000 characters a day | Only when voice fits. Put delivery tags first: `[excited]` or `[whispers]`. No UI text or gameplay callouts. |

Prompt recipes:

- **Music:** "Loopable title and gameplay theme for a <genre> about <world>. <Mood>; <tempo> BPM; <instrument 1>, <instrument 2>, <instrument 3>; <key/mode>; steady groove, no vocals, no long intro, ends so it can loop."
- **UI click:** "Very short soft wooden tick, dry, clean transient, no tail." (80–150 ms)
- **Impact:** "Short heavy impact: low thud plus a crisp crack layer, tight tail, dry." (0.25–0.6 s)
- **Pickup:** "Bright two-note glass chime rising, short shimmer tail." (0.4–0.8 s)
- **Win:** "Warm rising four-note resolution on <instruments>, gentle swell, satisfying and calm." (2–4 s)
- **Lose:** "Low descending two-chord fall on <instrument>, soft and final, not scary." (2–3 s)
- **Ambience loop:** use `loop: true`: "Steady gentle rain on leaves with a low wind bed, no birds, no cars, seamless background loop." (6–10 s)

**Always download the returned MP3 into the project.** Tool links are temporary and hotlinking breaks offline play. Then register the file in `assets/manifest.json`:

```bash
mkdir -p assets/audio
curl -L --fail -o assets/audio/raw/music-main.mp3 "<returned-url>"
```

Manifest entry:

```json
{ "id": "music_main", "path": "assets/audio/music-main.mp3", "type": "audio", "source": "make_music", "license": "generated for this project", "prompt": "loopable warm nocturne, 84 BPM, felt piano…" }
```

Keep the raw file under `assets/audio/raw/` only while working, and add `raw/` to `.gitignore` if it is large. Never commit links, keys or provider account details.

### Fallback when no sound tool exists

If the host has no music or sound tools, build small synthesised cues with Web Audio (oscillators, noise buffers, envelopes). Rules: keep them short, quiet and tuned to the art direction; say "procedural audio (no sound tool available)" in the sheet and in the final report; and still give every button and verb a cue. Procedural audio is a legitimate fallback, not a silent game.

## 4. Post-processing with ffmpeg

Check what you got before using it:

```bash
ffprobe -v error -show_entries format=duration,bit_rate -of default=nw=1 assets/audio/slash-raw.mp3
ffmpeg -hide_banner -i assets/audio/slash-raw.mp3 -af volumedetect -f null - 2>&1 | grep -E "max_volume|mean_volume"
```

**Trim and tidy a one-shot** (fast seek before `-i`, then fade the edges):

```bash
ffmpeg -y -ss 0.05 -to 0.75 -i raw.mp3 -af "afade=t=in:d=0.005,afade=t=out:st=0.6:d=0.12" -ac 1 -c:a libmp3lame -b:a 96k assets/audio/slash.mp3
```

**Set a peak level** on a one-shot (read `max_volume`, then add the difference; target −1.5 dBFS for hits, −6 dBFS for UI ticks):

```bash
# max_volume is −7.2 dB → add +5.7 dB to reach −1.5 dBFS
ffmpeg -y -i raw.mp3 -af "volume=5.7dB" -ac 1 -c:a libmp3lame -b:a 96k assets/audio/slash.mp3
```

**Music level:** target about −16 LUFS integrated, true peak ≤ −1.5 dBTP (it runs through the music bus gain in the engine, so leave headroom):

```bash
ffmpeg -y -i raw-music.mp3 -af "loudnorm=I=-16:TP=-1.5:LRA=11" -ar 44100 -c:a libmp3lame -b:a 112k assets/audio/music-main.mp3
```

**Seamless loop from non-looping music:** crossfade the end into the start. `[body]` is the track after the first 2 s, `[head]` is the first 2 s; the output is 2 s shorter and ends inside the original opening:

```bash
ffmpeg -y -i loose.mp3 -filter_complex \
  "[0:a]asplit=2[a][b];[a]atrim=0:2,asetpts=PTS-STARTPTS[head];[b]atrim=2,asetpts=PTS-STARTPTS[body];[body][head]acrossfade=d=2:c1=tri:c2=tri[out]" \
  -map "[out]" -ar 44100 -c:a libmp3lame -b:a 112k assets/audio/music-main.mp3
```

Use `d=1.5` for tight loops and `d=2`–`3` for ambient music, always shorter than the track. Listen to the seam by playing the file on loop twice; if the tempo drifts at the join, regenerate the music instead.

**Size budget:** 96–112 kbps MP3 for music and ambience, 96 kbps mono for SFX. A game's full audio should stay under about 2.5 MB. Delete unused raw files before release.

## 5. Mixing and mastering targets

| Bus | Default slider | Bus trim in engine | Content target | Notes |
| --- | --- | --- | --- | --- |
| master | 0.90 | curve `v²` | summed peak ≤ −1 dBFS | optional `DynamicsCompressor` limiter (−2 dB threshold, 4:1, fast attack) before destination |
| music | 0.65 → gain ≈ 0.40 | ≤ 0.5 | −16 LUFS, TP −1.5 dBTP | duck it 30–40 % under voice or key moments, 0.15 s ramp |
| sfx | 0.85 → gain ≈ 0.70 | ≤ 0.85 | one-shots peak −3 to −1 dBFS | hits and verbs carry the game; pickups softer |
| ui | 0.70 → gain ≈ 0.55 | ≤ 0.65 | −6 dBFS peak | short, dry, never louder than a hit |

Rules that prevent the usual problems:
- **Start low, leave headroom.** Ten simultaneous hit sounds at 0.8 clip. Cap polyphony: at most 3 voices of the same cue inside 30 ms and 16 voices in total; drop new voices when the cap is reached.
- **Vary repeats.** Random pitch ±1–2 semitones (up to ±5 for footsteps or pickups) and gain ±1.5 dB. Never play the same loud one-shot three times in a row at the same pitch.
- **No machine-gun overlap on rapid input.** A 30–50 ms per-cue cooldown stops clicks and slashes from stacking into noise.
- **UI sounds are dry and quiet.** If the click is the loudest thing on the title screen, turn it down.
- **Pause:** ramp music and ambience to 0.2–0.3 over 0.12 s while paused; stop one-shots; restore on resume. Never let a pickup chime fire from a paused simulation.
- **Mute:** the master slider at 0 or a mute toggle must silence everything and persist. Tab hidden → suspend or duck audio; tab visible → restore.
- **Unlock:** browsers block audio until a gesture. Create the `AudioContext` at boot (it starts suspended), then call `resume()` on the first `pointerdown`/`keydown`/`touchstart`. Show "Tap to begin" on the title screen; the first tap is also the unlock.

## 6. Web Audio implementation

Two ways to play a cue: `AudioBufferSourceNode` from `decodeAudioData` (sample-accurate, easy pitch/pan, best for SFX and looping music) or `HTMLAudioElement` (simple for long tracks, harder to mix and to re-trigger quickly). Default: decode everything into buffers for one bus graph:

```js
// src/audio.js — one bus tree for music, sfx and ui.
export class GameAudio {
  constructor() {
    this.ctx = null;
    this.buffers = new Map();
    this.buses = {};
    this.volumes = { master: 0.9, music: 0.65, sfx: 0.85, ui: 0.7 };
    this.last = new Map(); // cue -> time it last started
    this.musicSource = null;
  }

  ensure() {
    if (this.ctx) return this.ctx;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.master = this.ctx.createGain();
    this.master.connect(this.ctx.destination);
    for (const name of ['music', 'sfx', 'ui']) {
      const g = this.ctx.createGain();
      g.connect(this.master);
      this.buses[name] = g;
    }
    this.applyVolumes();
    return this.ctx;
  }

  async unlock() {
    const ctx = this.ensure();
    if (ctx.state !== 'running') await ctx.resume();
  }

  async load(map) { // { id: 'assets/audio/name.mp3', ... }
    const ctx = this.ensure();
    await Promise.all(Object.entries(map).map(async ([id, url]) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`audio ${url}: ${res.status}`);
      this.buffers.set(id, await ctx.decodeAudioData(await res.arrayBuffer()));
    }));
  }

  applyVolumes() {
    if (!this.ctx) return;
    const c = (v) => v * v; // perceptual taper: slider 0.5 ≈ 0.25 gain
    const v = this.volumes;
    this.master.gain.value = c(v.master);
    this.buses.music.gain.value = c(v.music) * 0.5;
    this.buses.sfx.gain.value = c(v.sfx) * 0.85;
    this.buses.ui.gain.value = c(v.ui) * 0.65;
  }

  setVolume(bus, value01) {
    this.volumes[bus] = Math.max(0, Math.min(1, value01));
    this.applyVolumes();
    try { localStorage.setItem(this.storageKey, JSON.stringify(this.volumes)); } catch {} // storageKey = 'aq3.<slug>.settings.v1'
  }

  play(id, { bus = 'sfx', gain = 1, semitones = 0, cooldown = 0.03 } = {}) {
    const buf = this.buffers.get(id);
    if (!buf || !this.ctx) return;
    const now = this.ctx.currentTime;
    if (now - (this.last.get(id) ?? -1) < cooldown) return;
    this.last.set(id, now);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = 2 ** (semitones / 12);
    const g = this.ctx.createGain();
    g.gain.value = gain;
    src.connect(g).connect(this.buses[bus]);
    src.start();
  }

  playMusic(id, gain = 1) {
    const buf = this.buffers.get(id);
    if (!buf || !this.ctx) return;
    this.stopMusic(0.2);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const g = this.ctx.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(gain, this.ctx.currentTime + 0.5);
    src.connect(g).connect(this.buses.music);
    src.start();
    this.musicSource = { src, g };
  }

  stopMusic(fade = 0.4) {
    const m = this.musicSource;
    if (!m) return;
    this.musicSource = null;
    const t = this.ctx.currentTime;
    m.g.gain.cancelScheduledValues(t);
    m.g.gain.setValueAtTime(m.g.gain.value, t);
    m.g.gain.linearRampToValueAtTime(0, t + fade);
    m.src.stop(t + fade + 0.05);
  }
}
```

Wiring rules:
- Call `audio.ensure()` at boot, start loading, show progress on the boot/title screen. Do not start gameplay before `load()` resolves (or guard missing buffers).
- Unlock on the first gesture (`window.addEventListener('pointerdown', () => audio.unlock(), { once: true })` plus `keydown` and `touchstart`).
- Hook cues to **events, not frames**: `on('player-hit')`, `on('enemy-died')`, `on('pickup')`, `on('screen:pause')`. Gameplay code emits; one audio listener plays. This keeps mute, volume and cooldown logic in one place.
- Put the cue names in constants so the sheet and the code match (`SFX.hit`, `SFX.slash`, `MUSIC.main`).
- If you use `make_voiceover`, show captions (an on-screen subtitle line or an `<track>` on the media element) and keep the lines in `studio/AUDIO_SHEET.md`.

## 7. Silent-button audit (evidence for G5)

Walk every screen and every control; tick only what you heard in the running game:

| Control / event | Cue | Heard? |
| --- | --- | --- |
| Title: Start, How to play, Settings, Credits | ui_click | |
| Every settings slider and toggle (mute, reduced motion, shake) | ui_click / toggle | |
| Back / close on every panel | ui_back | |
| Signature verb (attack, jump, dash, shoot) | verb cue | |
| Hit on target, heavy hit, target dies | hit / kill cue | |
| Player hurt, player dies | hurt / death | |
| Pickup, heal, meter full | pickup / power-up | |
| Round or wave start, countdown | start cue | |
| Win screen, lose screen, restart, new best | win / lose / ui_click | |
| Music starts on title, loops through play, ducks on pause | music_main | |

If a row has no cue, either add one or record why it is intentionally silent (for example "no footstep sounds; the character floats"). Silence on a button is a bug.

## 8. Credits and licensing

- Generated music, effects and voice: record tool, date and a short prompt in `AUDIO_SHEET.md` / `assets/manifest.json`; license line "generated for this project" (subject to the provider's terms). Do not claim authorship of a human composer.
- Bundled instruments or sample packs: include their license file under `licenses/` and name them in `CREDITS.md`.
- Fonts (OFL) and libraries (pixelfx MIT, Three.js MIT, Agent Sprite Forge MIT) belong in `CREDITS.md` with links; see `store-and-release.md`.
- Never use a copyrighted melody, recognizable theme or celebrity voice prompt.

## Done when

- [ ] `studio/AUDIO_SHEET.md` has the identity lines, and every row is `wired` or `verified` (no `planned`, no missing file).
- [ ] `assets/audio/` holds local files only; every cue is registered in `assets/manifest.json` with source, license and route.
- [ ] One music loop plays from title through gameplay, loops without an audible click, and ducks or pauses cleanly.
- [ ] Every button, verb, hit, hurt, pickup, win and lose event plays a cue (silent-button audit ticked).
- [ ] Master, music, SFX and UI sliders work, silence at zero, persist across reload, and the audio unlocks on the first gesture.
- [ ] Mix peaks stay at or below −1 dBFS with no clipping when ten cues fire together; polyphony and cooldowns are in place.
- [ ] Fallback synthesis (if used) is disclosed in the sheet and in the report.
- [ ] Credits and licenses are listed in `CREDITS.md`.
