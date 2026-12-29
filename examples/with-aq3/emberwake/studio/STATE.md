# STATE — Emberwake

- Milestone: M6 QA and polish — build complete, browser QA pending in the parent agent
- Stage: playable build with generated art and audio, full DOM UI and studio docs; `studio.mjs check` fails only on the nine PENDING QA gate rows
- Top task: run browser QA (title, playtest, flare/dash, pause, win, lose, restart, persistence, 1440×900 and 500×693 screenshots), then fill the QA gate rows with real evidence
- Last verified: 2026-12-29 — `node --check` passes for all six modules; `media_prep.py` outputs reviewed at 3× preview (sprites) and 1×/2× (plates); manifest validated by `studio.mjs check` (0 manifest failures); no browser run yet
- Routes: images = host image tool + `scripts/media_prep.py key/plate`; FX = code-drawn glow sprites and particle effects; music = host music tool (1 track); SFX = host sound tool (12 cues + 1 music); 3D = not used; video = not used
- Facts:
  - Logical canvas 480×270, integer scale, DOM screens over canvas
  - Arena ellipse centre (241, 205), rx 176, ry 44; ember at (241, 199); player start (241, 219)
  - Settings key: aq3.emberwake.settings.v1 → { master, music, sfx, shake, reducedMotion }
  - Save key: aq3.emberwake.save.v1 → { best, wins, plays }
  - 21 manifest assets: 7 images, 14 audio files (theme, fire, 12 cues)
  - Music: 48.9 s loop; ambience: 7.4 s loop; all cues loudness-normalised with ffmpeg
- Parked ideas: extra arena (frozen lake), unlockable lantern colours, endless mode after night 6, sprite animation frames for the Brute charge, daily seed
- Known limits: enemies are not animated beyond bobbing, squash on rising and code glow; the Brute walks straight through the ember; no difficulty selector; QA gates are still PENDING until browser evidence exists
- Next: parent browser QA → evidence in QA_REPORT.md → final `studio.mjs check` PASS
