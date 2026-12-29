# With AQ-3 vs without AQ-3

This is the honest comparison the repository is built around: two game concepts, each built twice — once with the AQ-3 Game Studio skill and once as a plain single-pass prompt without it.

## Method

| | With AQ-3 | Without AQ-3 |
| --- | --- | --- |
| Input | Same one-line concept + "use aq3-game-studio" | Same concept, one request, no skill, no starter |
| Process | Scaffold from the starter → fill brief, design, art bible, technical plan → generate and process assets → extend the game → fill audio sheet → browser QA → gates | Write one HTML file from scratch, keep it in one pass |
| Assets | Host image tool (key art, backdrop, 5 sprites) processed with `media_prep.py`; host sound tool (theme, ambience, 11–13 SFX) processed with ffmpeg | Code-drawn shapes; WebAudio synth beeps (Emberwake) or no audio (Skyshard) |
| Verification | Playwright runs against the real game, audio probe, fps probe, `studio.mjs check`, screenshots | Same browser smoke test (start, move, act, zero console errors) |
| Authors | Agents extending the AQ-3 starters, then reviewed and QA'd | Agent in a single pass |

Both sides were tested in the same cloud Chromium at 1440×900 and 500×693. Neither side was hand-tuned after the build to flatter the result.

## Measured results

| Metric | Emberwake (with) | Emberwake baseline (without) | Skyshard (with) | Skyshard baseline (without) |
| --- | --- | --- | --- | --- |
| Source files | 8 runtime files, 6 modules | 1 file | 8 runtime files, 6 modules + vendored Three 0.170 | 1 file + vendored Three 0.170 |
| Runtime code lines | 4,769 | 614 | 4,661 | 394 |
| Generated assets in manifest | 21 (7 images, 14 audio) | 0 | 11 (audio) | 0 |
| Asset weight | 1,176 KB | 0 | 1,043 KB | 0 |
| Screens | title, how-to, play, pause, settings, results (win/lose), credits line | title, results | title, how-to, play, pause, settings, results, error fallback, credits | title, results |
| Verbs | move, flare (buffered, cooldown, hit-stop), dash (i-frames), cinder pickup, pause | move, flare, dash | steer, climb/dive, boost (meter), rings, fall/respawn, beacon, medals | steer, climb/dive, boost (cooldown) |
| Enemy / world variety | 2 walkers, 1 ranged kiter, 1 charging brute, 6 scripted nights | 1 chaser type, 4 flat waves | 4 shard islands + lighthouse island + 4 decor islands, clouds, sky rays, rings, beacon beams | 3 cylinders, 1 box lighthouse, 8 octahedra |
| Audio cues | 14 (theme, ambience, 12 SFX), decoded + triggered | synth only | 11 (theme, ambience, 9 SFX), decoded + triggered | none |
| Settings persisted | volumes, shake, reduced motion | none | volumes, quality tier, shake, reduced motion | none |
| Touch controls | stick + 2 buttons | none | steer pad + boost | none |
| Test hook | `__aq3` with snapshot, hooks for win/lose | `__baseline` minimal | `__aq3` with snapshot, teleport, win/lose | `__baseline` minimal |
| QA documents | 10 studio docs, 9 gates PASS with evidence | none | 10 studio docs, 9 gates PASS with evidence | none |
| Console/page errors in QA | 0 | 0 | 0 | 0 |
| Frame rate (VM, 1440×900) | 60 fps | not measured | 45 fps title / 56 fps play at scale 0.45 (was 16 before adaptive resolution) | not measured |
| Full-run win with real input | not completed by a human (hook path + real rules verified) | bot cleared all 4 waves in a Node harness | not completed by a human (hook path + real rules verified) | not completed |

## What changed, and why

**1. The first 30 seconds exist.** Both with-AQ-3 games open on a designed title with key art or a live camera orbit, one clear primary button, a how-to with three cards, and a best score. The baselines open on a panel over flat shapes with a Play button and one line of controls. That is the single largest perceived-quality gap, and it comes from the mandatory scenes list in the design document, not from the model being smarter.

**2. Feedback is designed, not accidental.** A flare in Emberwake has a crescent arc, sparks, hit-stop, a number floater, a sound, camera shake and a buffered input; a shard in Skyshard bursts, bangs, shakes the camera, pitches the chime up with count and moves the HUD. The baselines kill an enemy by deleting a shape. The skill's game-feel numbers (buffer 120 ms, hit-stop 60–90 ms, i-frames 0.8 s, shake decay) are copied into the starter and the design doc before any code is written.

**3. The art is real.** Emberwake's backdrop, key art and five sprites were generated, keyed (magenta → alpha with despill), resized premultiplied, trimmed and palette-locked to 10–48 colours; Skyshard builds a composed golden-hour world with a landmark (the lighthouse) visible from spawn. The baselines use unstyled primitives — the honest default when nobody asks for an art bible.

**4. Audio is a department, not an afterthought.** Each with-AQ-3 game has a looping theme, an ambience bed, UI clicks and a cue for every verb and outcome, all loudness-normalised, loop-crossfaded and listed in `AUDIO_SHEET.md`. The agents *had* to fill the sheet; that is why the sounds exist.

**5. The work is checkable.** The with-AQ-3 projects ship a manifest with source and license per asset, ten studio documents, nine gate rows with evidence, screenshots and this QA trail. The baselines ship a file. When the model is small or the session is long, checkable work is what keeps quality from silently collapsing.

**6. Performance was engineered.** Skyshard's first browser measurement in the VM was 16 fps at 1440×900 — a full-screen sky shader at 1.3 M pixels on a virtual GPU. The fix was a real technique, not a cheat: adaptive resolution inside the engine (`createAdaptiveScale`), which lowers the render scale under load and raises it back above ~71 fps. Result: 45 fps title, 56 fps play, and 59–60 fps at 720×450 with full-scale rendering. On real GPU hardware the scale stays at 1.0. That loop — measure, diagnose, fix, re-measure, write the number in QA — is the skill's G7 gate in action.

## What did not differ

- **Correctness.** Neither baseline had a runtime error. Modern models write working small games in one pass; the skill's advantage is not "it works at all".
- **Speed of a first draft.** A one-shot baseline is faster to produce. AQ-3 spends its time on documents, asset generation, QA and polish; it is not trying to win a speed contest.

## Cost and caveats

- AQ-3 consumes more of everything: more agent turns, more context, more generated assets. The skill deliberately trades that for quality and says so.
- The with-AQ-3 examples were built by agents with a parent reviewer running browser QA; the baselines were not refined after the first pass. That is the intended meaning of "with the studio" vs "without it".
- The baselines run in one file with no external tools, so they are a fair picture of "just ask the model for the game" — not a picture of what the same model could do with more prompting and no skill.
- Full six-night / 12-shard runs were not played to completion by a human on either with-AQ-3 example. Each rule was exercised, the win path was reached through the test hook, and the limits are listed in [known-limitations.md](known-limitations.md).

## Try it yourself

```bash
python3 -m http.server 3000    # from the repo root
# /examples/with-aq3/emberwake/            vs  /examples/without-aq3/emberwake-baseline/
# /examples/with-aq3/skyshard/             vs  /examples/without-aq3/skyshard-baseline/
```

Then scaffold your own with `node skills/aq3-game-studio/scripts/studio.mjs new my-game --2d`.
