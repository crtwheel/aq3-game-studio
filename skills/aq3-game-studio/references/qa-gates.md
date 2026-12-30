**Use when:** you reach M6 (QA and polish); the user writes `AQ3 QA` or `AQ3 REVIEW`; before you say "done", "finished" or "AAA"; after any large change; a bug report arrives.

# QA gates and review

QA is not a vibe. It is evidence. You pass a gate only when you ran or saw the evidence and wrote it into `studio/QA_REPORT.md`. `studio.mjs check` reads that file mechanically; the rest of this manual tells you how to produce evidence a player would trust.

Related: `SKILL.md` (Constitution 8 and 10), `pipeline.md` (M6, task cards), `game-feel.md` (feel checklist), `art-direction.md` (art review), `aaa-craft.md` (presentation anchors, three-pass polish protocol, P01–P60 checklist), `commercial.md` (market check, G8 context), `ui-ux.md` (screen and a11y checklists), `2d-web-playbook.md` / `3d-web-playbook.md` (the `window.__aq3` test hook), `weak-model-protocol.md` (small-model loop).

## 1. The QA contract: `studio/QA_REPORT.md`

This file is required and its format is fixed. It must contain:

1. A markdown table whose rows begin with `| G0 ` through `| G8 ` (one row per gate, in order). Each row has the gate name, the status `PASS`, and evidence text of **8 or more characters** — a fact, a file, a number, a command result. Gate names:

   | Row starts with | Gate | Question |
   | --- | --- | --- |
   | `\| G0 ` | Completeness | Do all screens, states and content in the design exist? |
   | `\| G1 ` | Build and boot | Does it load with zero console errors at desktop and narrow size? |
   | `\| G2 ` | Core loop | Did start → play → win or lose → restart work in a scripted playtest? |
   | `\| G3 ` | Art direction | Is the look coherent, distinctive and free of placeholders at game size? |
   | `\| G4 ` | Game feel | Does every input answer in under 100 ms with feedback? |
   | `\| G5 ` | Audio | Is music plus every cue wired, audible, mixed and mutable? |
   | `\| G6 ` | UI/UX and a11y | Readable, keyboard and touch reachable, reduced motion, pause, restart? |
   | `\| G7 ` | Performance | Target fps met, no leak, memory stable over a 60 s run? |
   | `\| G8 ` | Release package | README/store copy, capsule, screenshots, credits, licenses, valid manifest? |

2. The sections `## Verified`, `## Partial`, `## Unverified` and `## Bugs` (lists; say "None" rather than deleting a section).

3. `studio.mjs check` fails when a gate row is missing, its status is not `PASS`, its evidence is shorter than 8 characters, or the Scorecard below averages under 4.0. While gates are still open (or doc tokens are unfilled) run `studio.mjs check . --wip`: open PENDING/FAIL gates and scorecard gaps become warnings, while placeholders, bad manifests, external URLs and tokens in runtime files still fail. The validator only reads the files; it cannot judge whether the evidence is true. That part is on you.

Template (copy it, then replace the evidence):

```markdown
# QA Report — <Game Title>

Version: 1.0.0 · Date: <YYYY-MM-DD> · Engine: browser, Canvas 2D, 480×270 logical
Playtest: qa/playtest.mjs against http://localhost:3000 — 0 errors, 60 fps (1440×900), 60 fps (500×693)

## Gate results

| Gate | Status | Evidence |
| --- | --- | --- |
| G0 Completeness | PASS | All 7 screens from GAME_DESIGN exist; 3 enemy types + boss; scope list checked 2026-01-01 |
| G1 Build and boot | PASS | 0 console errors; qa-out/01-title.png, 04-narrow.png |
| G2 Core loop | PASS | Scripted run: start→3 kills→pause→resume→game over→restart→win; qa-out/playtest.json |
| G3 Art direction | PASS | Backdrop, keeper, 3 shades, UI share ART_BIBLE palette; screenshots reviewed at 1× and 2× |
| G4 Game feel | PASS | Slash 90 ms cooldown, hit-stop 70 ms, dash 0.18 s i-frames; feel checklist 12/12 |
| G5 Audio | PASS | 1 music loop + 14 cues verified; silent-button audit 18/18; peaks −1.4 dBFS |
| G6 UI/UX and a11y | PASS | Keyboard+touch tested; reduced motion + shake toggles work; 04-narrow.png at 500×693 |
| G7 Performance | PASS | 60 fps avg over 10 s at 1440×900; heap 41→44 MB over 60 s; no leaked listeners |
| G8 Release package | PASS | studio.mjs check PASS; README, CREDITS, capsule, 4 screenshots, manifest 21 assets |

## Verified
- Played in cloud Chromium 158 at 1440×900 and 500×693 (keyboard, mouse, touch emulation).

## Partial
- Performance measured on desktop GPU only; no low-end phone test.

## Unverified
- Safari and Firefox were not run.
- Audio loudness was checked from peaks, not by ear on external speakers.

## Bugs
- S3: Pause overlay can keep a pickup chime playing for 80 ms if paused on the same frame. Fix scheduled.
```

Keep evidence concrete: counts, filenames, measured numbers, dates. "Looks good" is not evidence.

## 2. Gate checklists

Mark a gate PASS only when every line is true. Evidence goes in the table, not in your head.

**G0 Completeness**
- Every screen and state listed in `GAME_DESIGN.md` (title, how to play, HUD, pause, settings, win, lose, credits, loading/error) exists and is reachable.
- Every verb, enemy, pickup, level and rule in the design is implemented or explicitly cut in the design and in `STATE.md`.
- No hidden "coming soon" text, dead buttons, disabled menus with no explanation, or empty tabs.

**G1 Build and boot**
- Fresh load at 1440×900 and 500×693: zero console errors, zero unhandled promise rejections, zero failed asset requests (check the network log).
- No external network requests at runtime (fonts, scripts, images, audio are all local).
- Title screen appears without user interaction beyond the unlock gesture; boot/loading state resolves within a few seconds on a normal connection.
- Screenshots `01-title.png` and `04-narrow.png` exist and are readable.

**G2 Core loop**
- The scripted playtest (section 3) runs start → move → act → pause → resume → lose or win → restart with zero errors.
- Winning and losing both work and both lead to a restart that resets the run state (score, timers, enemies, meters — not the best score).
- Persistence: best score or settings survive a reload; corrupted storage does not crash the game (`try/catch` around `localStorage`).
- Rapid clicking, holding keys during transitions and pausing mid-action do not break state or duplicate entities.

**G3 Art direction**
- Screenshots at real game size (not zoomed in a code editor): first impression in 3 seconds says what the game is.
- Every visible asset matches `ART_BIBLE.md` (palette, line or edge rule, light direction, UI style). No mixels, no default engine materials, no unstyled system buttons.
- No placeholders: no flat debug boxes, "lorem", "TODO", "image", broken images, default fonts mixed with styled ones, browser focus rings on custom buttons without a designed focus style.
- Presentation anchors A1, A2 and A8 exist (designed wordmark, live title, store-ready key art) and the aaa-craft.md checklist score is recorded (MUST items done or gaps listed under Known limits).
- UI overlays sit on the game palette and stay readable over the busiest gameplay frame.

**G4 Game feel**
- Every input produces a visible or audible reaction on the same frame or the next (well under 100 ms).
- Feel checklist from `game-feel.md` is ticked: input buffer, coyote time or forgiveness, hit-stop or shake on impact, feedback for hit/hurt/pickup, no unfair deaths.
- Tuning numbers are recorded in `TECHNICAL_PLAN.md` or the design (speed, cooldowns, i-frames, shake cap).
- The 12 weak-model musts (aaa-craft.md §6.1) are done or listed under Known limits; the results ritual, scene wipes and UI sounds were verified in the three-pass protocol (`POLISH_LOG.md`).
- Controls are listed in the how-to-play screen and match the real bindings.

**G5 Audio**
- `studio/AUDIO_SHEET.md` exists and every row is `wired` or `verified`; every audio file is local and registered.
- Music loops through play; every button and every verb has a cue; win, lose, restart and pause have cues.
- Master/music/SFX sliders and mute work and persist; audio unlocks on the first gesture; nothing plays before unlock.
- Peaks ≤ −1 dBFS; no obvious clipping when many cues overlap; pause ducks or stops audio.
- Silent-button audit in `audio-direction.md` is ticked.

**G6 UI/UX and a11y**
- Keyboard-only path: start the game, play, pause, change a setting, restart — all without a mouse.
- Pointer and touch paths work (touch emulation at 500×693): targets ≥ 44×44 px, no hover-only controls, nothing cut off by the safe area.
- Settings include master/music/SFX volume, mute, reduced motion (or shake off) and any offered extras; all persist.
- Text contrast meets 4.5:1 for body and 3:1 for large text; text stays readable on the narrow view; no text overflow.
- Pause works with the listed key and with a visible button; restart is always reachable after win or lose.
- `prefers-reduced-motion` or the in-game toggle disables shake and non-essential motion; essential feedback still reads.
- Canvas has an accessible name or the page has a text alternative for the core state; buttons are real `<button>` elements with labels.

**G7 Performance**
- Measure fps over 3–5 s in gameplay at 1440×900: 60 fps target (accept 55+ average on the test machine; record the number and machine).
- A 60 s soak run (movement + actions) shows bounded memory and no growing entity, particle or listener count.
- Resize the window and reload: no duplicated loops, listeners or canvases; WebGL context is restored or the error state explains it.
- Asset weight: first load under about 6 MB (warn at 12 MB); no single image over 1.5 MB without a reason.

**G8 Release package**
- `studio.mjs check` prints PASS for every hard check.
- `README.md` (or store page) has the game's real title, logline, how to play, controls, features, screenshots, credits, provenance and known limits.
- `CREDITS.md` lists every third-party asset, library and font with license; `licenses/` holds the license texts actually required.
- Capsule or key art exists without baked-in text errors, plus 3–5 screenshots at desktop size and at least one narrow shot.
- `CHANGELOG.md` has the release entry; version in the README matches the changelog.

## 3. Scripted browser playtest

Every game exposes a tiny read-only test hook while running (the starters include it; see `2d-web-playbook.md` and `3d-web-playbook.md`):

```js
window.__aq3 = {
  ready: true,
  state: () => ({ screen, paused, score, best, hp, playerX, playerY, enemies, fps }),
};
```

Run the same script through Playwright (`npm i -D playwright && npx playwright install chromium`) or through the host's browser tool if it has one. Save as `qa/playtest.mjs`:

```js
// node qa/playtest.mjs http://localhost:3000
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

const url = process.argv[2] || 'http://localhost:3000';
const out = 'qa-out';
mkdirSync(out, { recursive: true });
const errors = [];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('requestfailed', (r) => errors.push(`request: ${r.url()} ${r.failure()?.errorText}`));

await page.goto(url, { waitUntil: 'load' });
await page.waitForFunction(() => window.__aq3?.ready === true, null, { timeout: 20000 });
await page.screenshot({ path: `${out}/01-title.png` });

// Start: starter button first, otherwise the keyboard.
const start = page.locator('[data-aq3="start"], button:has-text("Start"), button:has-text("Play")').first();
if (await start.count()) await start.click(); else await page.keyboard.press('Enter');
await page.waitForTimeout(500);

// Move: hold two directions, then act with pointer and keyboard.
await page.keyboard.down('KeyD'); await page.waitForTimeout(500);
await page.keyboard.down('KeyW'); await page.waitForTimeout(500);
await page.keyboard.up('KeyD'); await page.keyboard.up('KeyW');
await page.mouse.click(900, 450);
await page.keyboard.press('Space');
await page.waitForTimeout(500);
await page.screenshot({ path: `${out}/02-playing.png` });
const playing = await page.evaluate(() => window.__aq3.state);

// Pause, read paused state, resume (Escape in the starter; change if needed).
await page.keyboard.press('Escape'); await page.waitForTimeout(300);
const paused = await page.evaluate(() => window.__aq3.state);
await page.screenshot({ path: `${out}/03-pause.png` });
await page.keyboard.press('Escape'); await page.waitForTimeout(300);

// Frame rate over 3 s of gameplay.
const fps = await page.evaluate(() => new Promise((resolve) => {
  let frames = 0; const t0 = performance.now();
  const tick = (now) => { frames++; if (now - t0 >= 3000) resolve(Math.round((frames * 1000) / (now - t0))); else requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}));

// Narrow layout.
await page.setViewportSize({ width: 500, height: 693 });
await page.waitForTimeout(600);
await page.screenshot({ path: `${out}/04-narrow.png` });
const narrow = await page.evaluate(() => window.__aq3.state);
const savedKeys = await page.evaluate(() => Object.keys(localStorage));

const report = { playing, paused, narrow, fps, savedKeys, errors };
writeFileSync(`${out}/playtest.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();
if (errors.length > 0) process.exit(1);
```

Then finish the loop by hand or with a second script: lose once (stand still or use a `lose()` hook), screenshot the lose screen, restart, win once (use a `win()` hook or actually play), screenshot the win screen, restart again, reload the page and confirm best score and settings persisted. Record those results in the G2 evidence. If a game has no `lose` or `win` hook, play to the real end state instead.

If Playwright is not installed and the host has a browser tool, perform the same steps through it (open, screenshot, press keys, click, evaluate `window.__aq3.state`, resize) and paste the returned values into the QA report. Never write "playtest passed" without a recorded result.

**Browser QA troubleshooting (read this if the browser will not start).** A bare cloud VM often has no Chromium and no system libraries (libnss3, libglib, libatk, libgbm…), only `apt-get` without sudo. In this order:

1. Use the host's browser tool or preview if you have one (serve the game over HTTP: `node <skill-dir>/scripts/studio.mjs serve . --port 3000 --host 0.0.0.0`).
2. Hosted preview links may return 403 "Preview unavailable" until the host shows the dev server again; `http://127.0.0.1` may be blocked inside a hosted browser. Do not burn an hour on a blocked preview: tell the user the preview is blocked, or move to step 3.
3. Install Playwright locally (`npm i playwright@1.49.1` in a sibling folder such as `.qa-tools/`, never inside the shipped game) and run `npx playwright install chromium`. If Chromium fails to start, run `ldd <chromium binary> | grep "not found"`. Without sudo: `apt-get update -o Dir::State::lists=<private dir>`, resolve dependencies with `apt-cache depends --recurse`, then `apt-get download` + `dpkg-deb -x` each package into a private `sysroot/` and launch with `LD_LIBRARY_PATH=<sysroot>/usr/lib/x86_64-linux-gnu:…`. If screenshots show **no text**, there are no fonts: point `FONTCONFIG_FILE` at a small config that maps `sans-serif`/`system-ui`/`monospace` to DejaVu or Liberation in the sysroot.
4. Record the exact launch command in the QA report so the next pass can re-run it.
5. Only if no browser path exists after all of the above: mark G1/G2/G6/G7 as open (`PENDING`) with the exact reason, write what was checked statically (syntax, `check --wip`, manifest, served files), and say "browser verification blocked" in the report. Never invent screenshots or evidence.

`studio.mjs doctor` reports whether a local Chromium was found.

## 4. Manual test matrix

Run every row relevant to the game's inputs; log the result and one piece of evidence:

| Case | Steps | Expected |
| --- | --- | --- |
| Keyboard only | Tab to Start, Enter; play; pause; change volume; restart | Full path works, focus visible, no mouse needed |
| Mouse only | Click every button and menu item; play with mouse verbs | No dead click targets; cursor changes with the game style |
| Touch (emulate at 500×693) | Virtual stick and action buttons; pause; settings sliders | No stuck keys, no page scroll or zoom on drag, targets ≥ 44 px |
| Gamepad (only if offered) | Connect, move, act, pause | Standard mapping, deadzone, no double input |
| Mute and volumes | Set each slider to 0 and back; mute on; reload | Silence at 0; values persist; no audio leak after mute |
| Rapid input | Mash attack, pause and restart 20 times | No duplicated entities, NaN score, stuck state or console error |
| Hold through transition | Hold movement when winning or dying and when restarting | Restart begins clean; no stuck movement |
| Tab hidden and shown 10 s | Switch tabs during play, return | No giant timestep jump, no burst of spawns, audio resumes cleanly |
| Resize | 1440×900 → 800×1000 → 500×693 → back | Layout adapts, no scrollbars, canvas stays sharp and centered |
| Refresh | Reload mid-run and after a best score | Best score and settings persist; interrupted run does not corrupt state |
| Corrupt storage | Set the storage value to `{` and reload | Fresh start with defaults; no crash |

## 5. Art review protocol

1. Look at the screenshots at real display size, not zoomed into the pixels and not in a code editor.
2. First impression (3 seconds): can you name the genre, the hero's goal and the mood without reading text? If not, the art direction is not doing its job.
3. Compare with `ART_BIBLE.md`: palette, light, shape language, edge rule, UI style. Any asset that does not belong is a bug.
4. Squint test: does the player character or main gameplay object stand out from the background? Do projectiles and danger read on the busiest frame?
5. Check UI on top of gameplay: contrast, panel style, button states, typography (at most two families, consistent scale).
6. Scan for unfinished edges: placeholder boxes, unstyled native selects, broken icons, lorem text, mixed pixel sizes, misaligned text, cut-off buttons, browser default scrollbars, default blue links.
7. Write down every finding with its screenshot name, then fix the top ones and take new screenshots.

## 6. The AQ-3 scorecard

Score 1–5 after the gates pass. **Release threshold: no criterion below 3, average at least 4.0.** Anything below is a bug; add it to `## Bugs` and fix it or list it as a known limit. Write the scores as a `## Scorecard` table plus an `**Average: N.N / 5**` line in `studio/QA_REPORT.md` (the template has both); `studio.mjs check` reads them — a missing scorecard is a warning, an average under 4.0 or any score under 3 is a failure.

| Criterion | 1 — Reject | 3 — Shippable | 5 — Memorable |
| --- | --- | --- | --- |
| First impression | Unclear, broken or ugly at first sight | Reads as a game, coherent title screen | Instantly striking identity; you want to press Start |
| Art direction | Mixed styles, placeholders, default look | Consistent palette and assets, some generic spots | Every asset belongs to one world; strong silhouettes and lighting |
| Game feel | Floaty, laggy, silent, unfair | Responsive, readable feedback, some juice | Every verb feels tuned: weight, sound, hit-stop, camera all in sync |
| Audio | Silent or one looping sample, clipping | Music + cues exist, mix is balanced | Sound design carries mood and feedback; varied, never fatiguing |
| UI/UX | Unstyled, confusing, dead ends | Clean screens, clear controls, pause/restart work | UI looks designed for this game; effortless on first try |
| Content and pacing | One flat state, no escalation | Clear loop with ramp, win and lose | Deliberate beats, surprises, balanced difficulty curve |
| Originality | Copies a known game or filler theme | The chosen theme is visible in a few places | A specific world and twist you remember and describe to a friend |
| Accessibility | Mouse-only, tiny text, no pause or settings | Keyboard + touch, settings, readable contrast | Reduced motion, remapping or full a11y options; no player left out |
| Technical | Console errors, broken states, slow | Zero errors, stable 60 fps, persistent settings | Polished resize, context handling, performance headroom measured |
| Polish and finish | TODO text, placeholders, unfinished screens | No visible loose ends | Every transition, hover, camera, and edge case is intentional |

Record the scores with one sentence of evidence each in the QA report or in the `AQ3 REVIEW` reply.

## 7. Independent reviewer prompt

For `AQ3 REVIEW` or before release, run a separate reviewer (a fresh subagent or a new pass) with this prompt:

```text
You are the independent reviewer for "<Game Title>". You did not build it. Be blunt: polite reviews hide bugs.
Inputs: the running game at <url or folder>, screenshots in qa-out/, studio/GAME_DESIGN.md, studio/ART_BIBLE.md, studio/QA_REPORT.md.
1. Play it for three minutes, or inspect every screenshot at real size if you cannot run it. Do not read code first.
2. Score the ten AQ-3 criteria from qa-gates.md (1–5), with one sentence of evidence per score. No score without evidence.
3. List the ten fixes that would most improve the player's experience, ranked by player impact. For each: area, what is wrong, why it matters, the concrete fix (file or system), effort S/M/L.
4. Call out every generic or unfinished element: placeholder art, default styling, missing audio, dead buttons, unclear text, unfair difficulty.
5. State what you could not verify.
Do not praise, pad, or repeat the design back. Do not add scope unless something promised in the design is missing.
```

Act on the top fixes, then re-run the affected gates. A review that finds nothing is a failed review; look again.

## 8. Bug severity and sign-off

| Severity | Definition | Examples | Release rule |
| --- | --- | --- | --- |
| S1 Blocker | Cannot play or data is lost | Crash on start, black screen, soft-lock, no restart | Zero open |
| S2 Major | Core loop breaks or a gate fails | Win screen missing, audio silent, broken touch controls, unplayable frame rate | Zero open |
| S3 Minor | Noticeable but playable | Wrong cue on restart, text overlap at one width, best score not saved | Fix or list as known limit |
| S4 Polish | Small delight gaps | Chime could be brighter, shadow offset | Fix if cheap; otherwise backlog |

Sign-off rules for `AQ3 SHIP`:
- All nine gate rows are `PASS` with real evidence, and `studio.mjs check` prints PASS (it also reads the scorecard).
- Scorecard average ≥ 4.0, no criterion below 3.
- Zero open S1/S2 bugs; S3 bugs are fixed or listed under known limits in the README.
- The three-pass polish protocol in aaa-craft.md ran after the first time all gates passed (at minimum two recorded passes), with a row, the Measurements table and the P01–P60 checklist in `studio/POLISH_LOG.md`; MUST items are done or listed under Known limits.
- The commercial check (commercial.md §2) and the release files named there (`studio/STORE_PAGE.md`, `studio/MARKETING.md`) are filled, or the report says plainly why the game is free / not for sale.
- `Verified`, `Partial` and `Unverified` are honest and specific.

## 9. End-of-pass report format

```text
AQ-3 QA — <Game Title> v<version>
Gates: G0–G8 PASS/FAIL in one line, with the failing gate first if any.
Playtest: <command or tool> — errors: 0, fps: <n> at 1440×900, <n> at 500×693, state: <screen, score>.
Scorecard: <average>/5 — lowest: <criterion> <score> (<reason>).
Fixed this pass: <top 3 changes>.
Open bugs: <S1/S2/S3 counts, one line each>.
Verified: <what you ran or saw>.
Partial / Unverified: <what you could not check and why>.
Next top task: <one line>.
```

## Done when

- [ ] `studio/QA_REPORT.md` has the G0–G8 table with status `PASS` and evidence of 8+ characters on every row, plus `## Verified`, `## Partial`, `## Unverified`, `## Bugs`.
- [ ] A scripted playtest ran against the running build with zero console/request errors, and its JSON output or transcript is saved (`qa-out/playtest.json`).
- [ ] Pause, resume, lose, win, restart, reload persistence, rapid input and resize were all exercised and recorded.
- [ ] Screenshots at 1440×900 and 500×693 were taken after the last change and reviewed against `ART_BIBLE.md`.
- [ ] The scorecard is filled with evidence in QA_REPORT.md; average ≥ 4.0 and nothing below 3 (or the gap is a listed known limit).
- [ ] `studio/POLISH_LOG.md` has the three pass rows, the Measurements table and the P01–P60 checklist (MUST items done or listed under Known limits).
- [ ] `studio.mjs check` prints PASS, and no S1/S2 bug is open.
- [ ] The end-of-pass report lists what is verified, partial and unverified.
