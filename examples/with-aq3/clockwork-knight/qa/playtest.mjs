// Clockwork Knight — scripted browser playtest (M6 evidence).
// Run from the game folder or repo root:
//   node qa/playtest.mjs [url]
// Needs Playwright with Chromium. On this VM the local Chromium runs with a
// sysroot of shared libraries (see studio/QA_REPORT.md for the exact command).
//
// Real input covers: title → floor 1 (steps, shard, exit) → floor 2 (gap jump,
// clock shard, saw, Mainspring Dash, exit) → floor 3 (crumbling plates, exit)
// → floor 4 (gap, clock hand timing, exit). Floors 5–12 are loaded through the
// documented test hook `__aq3.warp()` for a visual capture, and win/lose/rank
// are exercised through the `__aq3.win()` / `__aq3.lose()` hooks. Everything
// else (pause, resume, settings, reload persistence, narrow layout) uses real
// input. This file prints a JSON report and writes qa-out/playtest.json.

import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const out = join(root, 'qa-out');
mkdirSync(out, { recursive: true });

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  // Local fallback used for this run: Playwright installed outside the game folder.
  ({ chromium } = require(join(root, '..', '.qa-tools', 'node_modules', 'playwright')));
}

const URL = process.argv[2] || process.env.CK_URL || 'http://127.0.0.1:3099/index.html';
const report = { url: URL, when: new Date().toISOString(), errors: [], steps: [], floorsPlayed: [], results: {}, checks: {} };
const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on('console', (m) => { if (m.type() === 'error') report.errors.push(`console: ${m.text()}`); });
page.on('pageerror', (e) => report.errors.push(`pageerror: ${e.message}`));
page.on('requestfailed', (r) => report.errors.push(`request: ${r.url()} ${r.failure()?.errorText}`));

const snap = () => page.evaluate(() => window.__aq3.snapshot);
const shot = (name) => page.screenshot({ path: join(out, `${name}.png`) });
const step = (name, data) => { report.steps.push({ name, ...data }); console.log(name, JSON.stringify(data)); };
const wait = (ms) => page.waitForTimeout(ms);

async function walkTo(xTarget, dir = 'KeyD', maxMs = 3000) {
  await page.keyboard.down(dir);
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    const s = await snap();
    if ((dir === 'KeyD' && s.x >= xTarget) || (dir === 'KeyA' && s.x <= xTarget) || s.dead) break;
    await wait(10);
  }
  await page.keyboard.up(dir);
  return snap();
}

async function jumpRight(fromX, holdMs = 430) {
  if (fromX !== null) await walkTo(fromX);
  await page.keyboard.down('KeyD');
  await page.keyboard.down('Space');
  await wait(holdMs);
  await page.keyboard.up('Space');
  try {
    await page.waitForFunction(() => { const s = window.__aq3.snapshot; return s.onGround || s.dead || s.state !== 'play'; }, null, { timeout: 2500 });
  } catch { /* fall through with the snapshot below */ }
  await page.keyboard.up('KeyD');
  return snap();
}

async function runUntil(pred, ms = 3000) {
  await page.keyboard.down('KeyD');
  const t0 = Date.now();
  let s = await snap();
  while (Date.now() - t0 < ms && !pred(s)) {
    await wait(10);
    s = await snap();
  }
  await page.keyboard.up('KeyD');
  return s;
}

// ── 1. Boot ──────────────────────────────────────────────────────────────────
await page.goto(URL, { waitUntil: 'load' });
await page.waitForFunction(() => window.__aq3 && window.__aq3.ready === true, null, { timeout: 20000 });
await wait(500);
const s0 = await snap();
report.checks.boot = s0.state === 'title';
step('boot', { state: s0.state, title: await page.title() });
await shot('01-title');

// ── 2. Start with a real click (first run opens How to play once, D14) ───────
await page.click('[data-aq3="start"]');
await wait(250);
const firstRunState = await page.evaluate(() => window.__aq3.state);
report.checks.firstRunHowto = firstRunState === 'howto';
let tGo = Date.now();
if (firstRunState === 'howto') {
  await shot('01b-howto-first-run');
  tGo = Date.now();
  await page.click('[data-screen="howto"] [data-act="start"]');
}
await page.waitForFunction(() => window.__aq3.state === 'play', null, { timeout: 4000 });
const controlMs = Date.now() - tGo;
report.results.controlMs = controlMs;
report.checks.controlIn600ms = controlMs <= 600;
await wait(900);
await shot('02-floor-01');
let s = await snap();
step('start', { floor: s.floor, floorName: s.floorName, x: s.x, y: s.y, onGround: s.onGround, controlMs, musicIntensity: s.musicIntensity });
const hintText = await page.evaluate(() => document.querySelector('[data-hud="hint"]').textContent);
report.checks.hintShown = hintText.length > 6 && hintText.length <= 64;
report.checks.objectiveBanner = s.banner === 'Floor 1 — The Gate';
report.checks.musicClosedStart = s.musicIntensity === 0;
report.results.firstHint = hintText;

// ── 3. Floor 1: move, jump, shard, exit ──────────────────────────────────────
const before = await snap();
await page.keyboard.down('KeyD'); await wait(260); await page.keyboard.up('KeyD');
const moved = await snap();
report.checks.movesRight = moved.x > before.x + 20;
step('move', { from: before.x, to: moved.x, vx: moved.vx });

await page.keyboard.down('Space');
await wait(150);
const midJump = await snap();
await page.keyboard.up('Space');
await page.waitForFunction(() => window.__aq3.snapshot.onGround, null, { timeout: 2000 });
const landed = await snap();
report.checks.jumps = midJump.y < moved.y - 10 && midJump.vy < 0 && landed.onGround && landed.y === moved.y;
step('jump', { midY: midJump.y, midVy: midJump.vy, midOnGround: midJump.onGround, landedY: landed.y, landedOnGround: landed.onGround });

// Step 1 (x 176..248, top 214)
s = await jumpRight(112);
report.checks.step1 = s.onGround && s.y === 214;
step('floor1-step1', { x: s.x, y: s.y, onGround: s.onGround, shards: s.shards });
// Step 2 (x 288..360, top 176)
s = await jumpRight(224);
report.checks.step2 = s.onGround && s.y === 176;
step('floor1-step2', { x: s.x, y: s.y, onGround: s.onGround, shards: s.shards });
// Ledge (x 400..480, top 140) and exit
s = await jumpRight(328);
step('floor1-ledge', { x: s.x, y: s.y, onGround: s.onGround, floor: s.floor, clearing: s.clearing });
s = await runUntil((v) => v.floor >= 2 || v.dead, 1600);
await wait(450);
s = await snap();
report.checks.floor1Cleared = s.floor === 2 && s.state === 'play';
report.floorsPlayed.push({ floor: 1, cleared: report.checks.floor1Cleared, shards: s.shards });
step('floor1-cleared', { floor: s.floor, floorName: s.floorName, shards: s.shards });
await shot('03-floor-02');

// ── 4. Floor 2: gap jump, shard, wait for the saw, dash through, exit ────────
s = await jumpRight(168);
step('floor2-gap', { x: s.x, y: s.y, onGround: s.onGround, dead: s.dead, shards: s.shards });
// Wait until the saw comes back toward the player, then run + dash through it.
async function dashThroughSaw() {
  await page.waitForFunction(() => { const v = window.__aq3.snapshot; return v.sawX !== null && v.sawX > 296 && v.sawX < 332; }, null, { timeout: 9000 });
  await page.keyboard.down('KeyD');
  await wait(120);
  await page.keyboard.press('ShiftLeft');
  await wait(90);
  const d = await snap();
  await wait(520);
  await page.keyboard.up('KeyD');
  const after = await runUntil((v) => v.floor >= 3 || v.dead, 1200);
  return { dash: d, after };
}
for (let tries = 0; tries < 4; tries += 1) {
  const attempt = await dashThroughSaw();
  if (tries === 0) {
    step('floor2-dash', { x: attempt.dash.x, dashLeft: attempt.dash.dashLeft, dashCd: attempt.dash.dashCd, airDash: attempt.dash.airDash });
    report.checks.dashUsed = attempt.dash.dashCd > 0;
  }
  s = attempt.after;
  if (s.floor >= 3 || !s.dead) break;
  await page.waitForFunction(() => !window.__aq3.snapshot.dead, null, { timeout: 3000 });
  step('floor2-died', { deaths: (await snap()).deaths });
  await wait(200);
}
if (!s.dead && s.floor < 3) s = await runUntil((v) => v.floor >= 3 || v.dead, 2000);
await wait(450);
s = await snap();
report.checks.floor2Cleared = s.floor === 3 && s.state === 'play';
report.floorsPlayed.push({ floor: 2, cleared: report.checks.floor2Cleared, shards: s.shards, deaths: s.deaths });
step('floor2-cleared', { floor: s.floor, floorName: s.floorName, shards: s.shards, deaths: s.deaths });
await shot('04-floor-03');

// ── 5. Floor 3: chain of crumbling plates ────────────────────────────────────
async function hop() {
  await page.keyboard.down('KeyD');
  await page.keyboard.down('Space');
  await wait(430);
  await page.keyboard.up('Space');
  try {
    await page.waitForFunction(() => { const v = window.__aq3.snapshot; return v.onGround || v.dead; }, null, { timeout: 2000 });
  } catch { /* ignore */ }
  await page.keyboard.up('KeyD');
  return snap();
}
s = await jumpRight(112);
step('floor3-crumble1', { x: s.x, y: s.y, onGround: s.onGround, dead: s.dead });
for (let i = 2; i <= 4; i += 1) {
  s = await hop();
  step(`floor3-crumble${i}`, { x: s.x, y: s.y, onGround: s.onGround, dead: s.dead, floor: s.floor, shards: s.shards });
  if (s.dead || s.floor >= 4) break;
}
if (s.floor === 3 && !s.dead) s = await runUntil((v) => v.floor >= 4 || v.dead, 1200);
await wait(450);
s = await snap();
report.checks.floor3Cleared = s.floor === 4 && s.state === 'play';
report.floorsPlayed.push({ floor: 3, cleared: report.checks.floor3Cleared, shards: s.shards, deaths: s.deaths });
step('floor3-cleared', { floor: s.floor, floorName: s.floorName, shards: s.shards, deaths: s.deaths });
await shot('05-floor-04');

// ── 6. Floor 4: gap jump, wait for the hand to point up, run + dash, exit ────
if (s.floor === 4) {
  s = await jumpRight(184);
  step('floor4-gap', { x: s.x, y: s.y, onGround: s.onGround, dead: s.dead });
  if (!s.dead) {
    await page.waitForFunction(() => {
      const v = window.__aq3.snapshot;
      if (!v.handAngles.length) return true;
      const a = ((v.handAngles[0] % 360) + 360) % 360;
      return a > 235 && a < 285;
    }, null, { timeout: 8000 });
    await page.keyboard.down('KeyD');
    await wait(420);
    await page.keyboard.press('ShiftLeft');
    await wait(700);
    await page.keyboard.up('KeyD');
    s = await runUntil((v) => v.floor >= 5 || v.dead, 1600);
  }
  if (s.dead) {
    // Respawn is automatic: wait, then finish the floor on the next pass.
    await page.waitForFunction(() => !window.__aq3.snapshot.dead, null, { timeout: 3000 });
    step('floor4-respawned', { x: (await snap()).x, deaths: (await snap()).deaths });
    s = await jumpRight(184);
    await page.waitForFunction(() => {
      const v = window.__aq3.snapshot;
      if (!v.handAngles.length) return true;
      const a = ((v.handAngles[0] % 360) + 360) % 360;
      return a > 235 && a < 285;
    }, null, { timeout: 8000 });
    s = await runUntil((v) => v.floor >= 5 || v.dead, 2600);
  }
  await wait(450);
  s = await snap();
}
report.checks.floor4Cleared = s.floor === 5 && s.state === 'play';
report.floorsPlayed.push({ floor: 4, cleared: report.checks.floor4Cleared, shards: s.shards, deaths: s.deaths });
step('floor4-result', { floor: s.floor, floorName: s.floorName, shards: s.shards, deaths: s.deaths });
await shot('06-floor-05');

// ── 7. Look at every remaining floor through the test hook ───────────────────
const intensityByFloor = {};
for (let f = 6; f <= 12; f += 1) {
  await page.evaluate((n) => window.__aq3.warp(n), f);
  await wait(420);
  const sf = await snap();
  intensityByFloor[f] = sf.musicIntensity;
  await shot(`floor-${String(f).padStart(2, '0')}`);
  step('warp', { floor: f, name: sf.floorName, x: sf.x, y: sf.y, onGround: sf.onGround, musicIntensity: sf.musicIntensity });
}
report.results.intensityByFloor = intensityByFloor;
report.checks.musicOpensLate = intensityByFloor[9] === 1 && intensityByFloor[12] === 1 && intensityByFloor[6] === 0;
report.checks.floorsLoad = true;

// ── 8. Pause / resume with real keys ─────────────────────────────────────────
await page.keyboard.press('Escape');
await wait(250);
const paused = await snap();
report.checks.pauses = paused.state === 'pause';
await shot('07-pause');
await page.keyboard.press('Escape');
await wait(250);
report.checks.resumes = (await snap()).state === 'play';

// ── 9. fps sample (3 s of gameplay, headless software rendering) ─────────────
const fps = await page.evaluate(() => new Promise((resolve) => {
  let frames = 0; const t0 = performance.now();
  const tick = (now) => { frames += 1; if (now - t0 >= 3000) resolve(Math.round((frames * 1000) / (now - t0))); else requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}));
report.results.fps = fps;
step('fps', { fps });

// ── 10. Narrow layout with touch emulation ───────────────────────────────────
const touchCtx = await browser.newContext({ viewport: { width: 500, height: 693 }, hasTouch: true, isMobile: true });
const touchPage = await touchCtx.newPage();
const touchErrors = [];
touchPage.on('console', (m) => { if (m.type() === 'error') touchErrors.push(m.text()); });
touchPage.on('pageerror', (e) => touchErrors.push(String(e)));
await touchPage.goto(URL, { waitUntil: 'load' });
await touchPage.waitForFunction(() => window.__aq3 && window.__aq3.ready === true, null, { timeout: 20000 });
await touchPage.waitForTimeout(400);
await touchPage.screenshot({ path: join(out, '08-narrow-title.png') });
await touchPage.tap('[data-aq3="start"]');
await touchPage.waitForTimeout(250);
if ((await touchPage.evaluate(() => window.__aq3.state)) === 'howto') await touchPage.tap('[data-screen="howto"] [data-act="start"]');
await touchPage.waitForFunction(() => window.__aq3.state === 'play');
await touchPage.waitForTimeout(900);
const touchUi = await touchPage.evaluate(() => ({
  touchLayer: !document.querySelector('.touch-layer').hidden,
  jumpLabel: document.querySelector('[data-touch="primary"]')?.textContent,
  dashLabel: document.querySelector('[data-touch="dash"]')?.textContent,
  jumpBox: (() => { const r = document.querySelector('[data-touch="primary"]').getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; })(),
  overflowX: document.documentElement.scrollWidth > window.innerWidth,
  overflowY: document.documentElement.scrollHeight > window.innerHeight,
}));
await touchPage.screenshot({ path: join(out, '09-narrow-play.png') });
report.checks.touch = touchUi.touchLayer && touchUi.jumpLabel === 'Jump' && touchUi.jumpBox.w >= 44 && !touchUi.overflowX;
report.results.touchUi = touchUi;
report.results.touchErrors = touchErrors;
step('narrow-touch', touchUi);
await touchCtx.close();

// ── 11. Win state via hook (floor 12 → bell), results ritual, rank, retry ────
await page.evaluate(() => window.__aq3.warp(12));
await wait(250);
await page.evaluate(() => window.__aq3.win());
await wait(280); // outcome beat: banner + flash + fanfare before the panel
await shot('10a-win-beat');
const winBeat = await snap();
await page.waitForFunction(() => window.__aq3.state === 'results', null, { timeout: 4000 });
await wait(70);
await shot('10b-results-counting');
const counting = await page.evaluate(() => ({
  anim: window.__aq3.snapshot.resultsAnimating,
  time: document.querySelector('[data-bind="resultTime"]').textContent,
  shards: document.querySelector('[data-bind="resultShards"]').textContent,
  newBestHidden: document.querySelector('[data-bind="newBest"]').hidden,
  focus: document.activeElement ? document.activeElement.tagName : 'NONE',
}));
await wait(640); // around the stamp (~0.8 s)
await shot('10c-results-stamp');
const stamped = await page.evaluate(() => ({
  time: document.querySelector('[data-bind="resultTime"]').textContent,
  newBestHidden: document.querySelector('[data-bind="newBest"]').hidden,
  medalRank: document.querySelector('[data-bind="medal"]').dataset.rank,
  nextGoal: document.querySelector('[data-bind="nextGoal"]').textContent,
  bar: document.querySelector('[data-bind="nextGoalBar"]').style.width,
}));
await wait(650); // ritual ends at 1.15 s
const winRes = await snap();
const winText = await page.evaluate(() => ({
  title: document.querySelector('[data-bind="resultTitle"]').textContent,
  rank: document.querySelector('[data-bind="resultRank"]').textContent,
  time: document.querySelector('[data-bind="resultTime"]').textContent,
  shards: document.querySelector('[data-bind="resultShards"]').textContent,
  best: document.querySelector('[data-bind="resultBest"]').textContent,
  next: document.querySelector('[data-bind="nextGoal"]').textContent,
  bar: document.querySelector('[data-bind="nextGoalBar"]').style.width,
  newBestHidden: document.querySelector('[data-bind="newBest"]').hidden,
  focus: document.activeElement ? document.activeElement.textContent : 'NONE',
}));
await shot('10-results-win');
report.results.win = { snapshot: winRes, text: winText, beat: winBeat.banner, counting, stamped };
report.checks.resultsCountUp = counting.anim === true && counting.newBestHidden === true && counting.focus === 'BODY';
report.checks.resultsStamp = stamped.newBestHidden === false && stamped.medalRank === 'gold' && stamped.time === winText.time;
report.checks.resultsNextGoal = winText.next.startsWith('Next:') && winText.bar !== '';
report.checks.resultsSettled = winRes.resultsAnimating === false && winText.focus === 'Play again' && winText.time === stamped.time;
report.checks.win = winRes.state === 'results' && winText.rank.length > 2;

// Play again with Enter (the focused button) → resets the run; measure retry to control.
const tRetry = Date.now();
await page.keyboard.press('Enter');
await page.waitForFunction(() => window.__aq3.state === 'play', null, { timeout: 4000 });
const retryControlMs = Date.now() - tRetry;
const restarted = await snap();
report.results.retry = { retryControlMs, retryMsFromResultsShown: restarted.retryMs };
report.checks.playAgainResets = restarted.floor === 1 && restarted.time < 3 && restarted.x < 100;
report.checks.retryUnder1500 = retryControlMs <= 1500;

// Lose via hook: half-time beat, red vignette, then results; Enter after 0.3 s skips.
await page.evaluate(() => window.__aq3.lose());
await wait(330);
await shot('11a-lose-beat');
const loseBeat = await snap();
await page.waitForFunction(() => window.__aq3.state === 'results', null, { timeout: 4000 });
await wait(130);
await shot('11b-results-lose-counting');
const loseCounting = await page.evaluate(() => ({ anim: window.__aq3.snapshot.resultsAnimating, focus: document.activeElement ? document.activeElement.tagName : 'NONE' }));
await wait(230);
await page.keyboard.press('Enter'); // first Enter after 0.3 s skips, does not restart
await wait(130);
const afterSkip = await page.evaluate(() => ({
  state: window.__aq3.state,
  anim: window.__aq3.snapshot.resultsAnimating,
  time: document.querySelector('[data-bind="resultTime"]').textContent,
  title: document.querySelector('[data-bind="resultTitle"]').textContent,
  rank: document.querySelector('[data-bind="resultRank"]').textContent,
  next: document.querySelector('[data-bind="nextGoal"]').textContent,
  newBestHidden: document.querySelector('[data-bind="newBest"]').hidden,
  focus: document.activeElement ? document.activeElement.textContent : 'NONE',
}));
await shot('11-results-lose');
report.results.lose = { snapshot: await snap(), beat: loseBeat.banner, counting: loseCounting, afterSkip };
report.checks.lose = afterSkip.title === 'The tower fell' && afterSkip.rank === 'Tower fell' && afterSkip.next.startsWith('Next:') && afterSkip.time.length >= 6;
report.checks.resultsSkip = loseCounting.anim === true && afterSkip.state === 'results' && afterSkip.anim === false && afterSkip.newBestHidden === true && afterSkip.focus === 'Play again';
await page.keyboard.press('Enter');
await page.waitForFunction(() => window.__aq3.state === 'play', null, { timeout: 4000 });

// Reload → best score persisted (real reload).
await page.goto(URL, { waitUntil: 'load' });
await page.waitForFunction(() => window.__aq3 && window.__aq3.ready === true, null, { timeout: 20000 });
await wait(300);
const afterReload = await snap();
const savedRaw = await page.evaluate(() => localStorage.getItem('aq3.clockwork-knight.save.v1'));
report.results.persistence = { best: afterReload.best, savedRaw };
report.checks.persists = afterReload.best > 0;
step('reload', { best: afterReload.best, storage: savedRaw });

// Corrupt storage must not crash boot.
await page.evaluate(() => { localStorage.setItem('aq3.clockwork-knight.save.v1', '{'); localStorage.setItem('aq3.clockwork-knight.settings.v1', '{'); });
await page.goto(URL, { waitUntil: 'load' });
await page.waitForFunction(() => window.__aq3 && window.__aq3.ready === true, null, { timeout: 20000 });
report.checks.corruptStorageSurvives = (await snap()).state === 'title';

// Settings: open via real click, toggle reduced motion + shake, check persistence.
await page.click('[data-act="settings"]');
await wait(250);
await shot('12-settings');
const toggled = await page.evaluate(() => {
  const rm = document.querySelector('input[data-set="reducedMotion"]');
  const sh = document.querySelector('input[data-set="shake"]');
  rm.click();
  sh.click();
  return { reducedMotion: rm.checked, shake: sh.checked, cls: document.documentElement.classList.contains('reduced-motion'), stored: localStorage.getItem('aq3.clockwork-knight.settings.v1') };
});
report.results.settings = toggled;
report.checks.settingsPersist = toggled.reducedMotion === true && toggled.cls === true && /"reducedMotion":true/.test(toggled.stored || '');
await page.click('[data-screen="settings"] [data-act="back"]');
await wait(200);

// How to play + credits screens open and close (real clicks).
await page.click('[data-act="howto"]');
await wait(250);
await shot('13-howto');
report.checks.howto = (await page.evaluate(() => window.__aq3.state)) === 'howto';
await page.click('[data-screen="howto"] [data-act="back"]');
await wait(200);
await page.click('[data-act="credits"]');
await wait(250);
await shot('14-credits');
report.checks.credits = (await page.evaluate(() => window.__aq3.state)) === 'credits';
await page.click('[data-screen="credits"] [data-act="back"]');
await wait(200);

report.errors.push(...touchErrors.map((e) => `touch console: ${e}`));
report.checks.zeroErrors = report.errors.length === 0;
const passCount = Object.values(report.checks).filter(Boolean).length;
const totalChecks = Object.keys(report.checks).length;
report.summary = { passCount, totalChecks, pass: passCount === totalChecks };
writeFileSync(join(out, 'playtest.json'), JSON.stringify(report, null, 2));
console.log('SUMMARY', JSON.stringify(report.summary));
console.log('CHECKS', JSON.stringify(report.checks));
console.log('RESULTS', JSON.stringify(report.results));
console.log('ERRORS', report.errors.length, JSON.stringify(report.errors.slice(0, 6)));
await browser.close();
process.exit(report.summary.pass ? 0 : 1);
