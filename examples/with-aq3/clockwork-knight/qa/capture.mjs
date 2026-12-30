// Clockwork Knight — final screenshot capture for Pass P round 2.
// Run from the game folder:
//   node qa/capture.mjs [url]
// Writes PNG masters into qa-out/final/ (converted to docs/screenshots/*.webp
// after the run) and title/reduced-motion proof frames into qa-out/.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const out = join(root, 'qa-out');
const fin = join(out, 'final');
mkdirSync(fin, { recursive: true });

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  ({ chromium } = require(join(root, '..', '.qa-tools', 'node_modules', 'playwright')));
}

const URL = process.argv[2] || process.env.CK_URL || 'http://127.0.0.1:3099/index.html';
const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const errors = [];
const watch = (p) => {
  p.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  p.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  p.on('requestfailed', (r) => errors.push(`request: ${r.url()} ${r.failure()?.errorText}`));
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const hash = (buf) => createHash('sha1').update(buf).digest('hex').slice(0, 12);
const report = { url: URL, when: new Date().toISOString() };

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
watch(page);
const snap = () => page.evaluate(() => window.__aq3.snapshot);
const shot = (name, p = page) => p.screenshot({ path: join(fin, `${name}.png`) });

const tNav = Date.now();
await page.goto(URL, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__aq3 && window.__aq3.ready === true, null, { timeout: 20000 });
report.readyWallMs = Date.now() - tNav;
report.readyPerfNowMs = await page.evaluate(() => Math.round(performance.now()));
await wait(900);
// A1/A2 proof: two title frames 1 s apart must differ (live drift + dust + glint)
const titleA = await page.screenshot({ path: join(out, 'polish-after-title.png') });
await wait(1000);
const titleB = await page.screenshot({ path: join(fin, '01-title.png') });
report.titleFramesDiffer = hash(titleA) !== hash(titleB);
report.titleFrameHashes = [hash(titleA), hash(titleB)];

await page.click('[data-aq3="start"]');
await wait(350);
await shot('00-howto');
await page.click('[data-screen="howto"] [data-act="start"]');
await page.waitForFunction(() => window.__aq3.state === 'play', null, { timeout: 4000 });
await wait(1100);
await shot('02-gameplay');
report.startHint = await page.evaluate(() => document.querySelector('[data-hud="hint"]').textContent);

// Hero moment: Mainspring Dash through the saw on floor 2 (same input path as the playtest).
await page.evaluate(() => window.__aq3.warp(2));
await wait(300);
await page.keyboard.down('KeyD');
await page.waitForFunction(() => window.__aq3.snapshot.x >= 166, null, { timeout: 2000, polling: 16 });
await page.keyboard.down('Space'); await wait(430); await page.keyboard.up('Space');
await page.waitForFunction(() => { const v = window.__aq3.snapshot; return v.onGround || v.dead; }, null, { timeout: 2500, polling: 16 });
await page.keyboard.up('KeyD');
await page.waitForFunction(() => { const v = window.__aq3.snapshot; return v.sawX !== null && v.sawX > 296 && v.sawX < 332; }, null, { timeout: 9000 });
await page.keyboard.down('KeyD'); await wait(120);
await page.keyboard.press('ShiftLeft'); await wait(90);
await shot('03-hero');
report.hero = await snap().then((s) => ({ floor: s.floor, x: s.x, dashCd: s.dashCd, dead: s.dead }));
await wait(480); await page.keyboard.up('KeyD');

// Escapement (floor 9), Mainspring (floor 11) and The Bell (floor 12): mounted hubs + late light.
await page.evaluate(() => window.__aq3.warp(9));
await wait(750);
await shot('04-escapement');
report.escapement = await snap().then((s) => ({ floor: s.floor, musicIntensity: s.musicIntensity, musicCutoff: s.musicCutoff }));
await page.evaluate(() => window.__aq3.warp(11));
await wait(520);
await shot('08-mainspring');
await page.evaluate(() => window.__aq3.warp(12));
await wait(520);
await shot('09-bell');

// Win: beat, count-up, settled results ritual.
await page.evaluate(() => window.__aq3.win());
await wait(260);
await shot('06a-win-beat');
await page.waitForFunction(() => window.__aq3.state === 'results', null, { timeout: 4000 });
await wait(120);
await page.screenshot({ path: join(out, 'polish-after-results-counting.png') });
await wait(620);
await page.screenshot({ path: join(out, 'polish-after-results-stamp.png') });
await page.waitForFunction(() => window.__aq3.snapshot.resultsAnimating === false, null, { timeout: 3000 });
await wait(120);
await shot('06-results-win');
report.winResults = await page.evaluate(() => ({
  time: document.querySelector('[data-bind="resultTime"]').textContent,
  shards: document.querySelector('[data-bind="resultShards"]').textContent,
  rank: document.querySelector('[data-bind="resultRank"]').textContent,
  best: document.querySelector('[data-bind="resultBest"]').textContent,
  next: document.querySelector('[data-bind="nextGoal"]').textContent,
  bar: document.querySelector('[data-bind="nextGoalBar"]').style.width,
  newBestShown: !document.querySelector('[data-bind="newBest"]').hidden,
  focus: document.activeElement ? document.activeElement.textContent : 'NONE',
}));

// Lose: half-time beat, red vignette, results with next goal (skip via Enter after 0.3 s).
await page.evaluate(() => window.__aq3.start());
await wait(150);
await page.evaluate(() => window.__aq3.warp(7));
await wait(300);
await page.evaluate(() => window.__aq3.lose());
await wait(340);
await shot('07a-lose-beat');
await page.waitForFunction(() => window.__aq3.state === 'results', null, { timeout: 4000 });
await wait(360);
await page.keyboard.press('Enter'); // skip the ritual (first Enter after 0.3 s)
await wait(160);
await shot('07-results-lose');
report.loseResults = await page.evaluate(() => ({
  time: document.querySelector('[data-bind="resultTime"]').textContent,
  rank: document.querySelector('[data-bind="resultRank"]').textContent,
  next: document.querySelector('[data-bind="nextGoal"]').textContent,
  newBestHidden: document.querySelector('[data-bind="newBest"]').hidden,
  focus: document.activeElement ? document.activeElement.textContent : 'NONE',
}));

// Back to title with a best run on the chip (D11).
await page.keyboard.press('Enter');
await page.waitForFunction(() => window.__aq3.state === 'play', null, { timeout: 4000 });
await wait(700);
await page.screenshot({ path: join(fin, '10-hud-arrival.png') });
await page.keyboard.press('Escape');
await wait(260);
await shot('11-pause');
await page.click('[data-screen="pause"] [data-act="quit"]');
await page.waitForFunction(() => window.__aq3.state === 'title', null, { timeout: 4000 });
await wait(900);
const bestChip = await page.evaluate(() => document.querySelector('[data-bind="best"]').textContent);
await shot('01b-title-best');
report.titleBestChip = bestChip;
await page.close();

// Narrow / touch layout at 500×693.
const touchCtx = await browser.newContext({ viewport: { width: 500, height: 693 }, hasTouch: true, isMobile: true });
const tp = await touchCtx.newPage();
watch(tp);
await tp.goto(URL, { waitUntil: 'load' });
await tp.waitForFunction(() => window.__aq3 && window.__aq3.ready === true, null, { timeout: 20000 });
await wait(500);
await tp.tap('[data-aq3="start"]');
await wait(300);
if ((await tp.evaluate(() => window.__aq3.state)) === 'howto') await tp.tap('[data-screen="howto"] [data-act="start"]');
await tp.waitForFunction(() => window.__aq3.state === 'play', null, { timeout: 4000 });
await wait(1200);
await shot('05-narrow', tp);
report.narrow = await tp.evaluate(() => ({
  overflowX: document.documentElement.scrollWidth > window.innerWidth,
  overflowY: document.documentElement.scrollHeight > window.innerHeight,
  jump: (() => { const r = document.querySelector('[data-touch="primary"]').getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; })(),
  focus: document.activeElement ? document.activeElement.tagName : 'NONE',
}));
await touchCtx.close();

// Reduced motion: prefers-reduced-motion at load → no glint, static title, playable.
const rmCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const rp = await rmCtx.newPage();
watch(rp);
await rp.goto(URL, { waitUntil: 'load' });
await rp.waitForFunction(() => window.__aq3 && window.__aq3.ready === true, null, { timeout: 20000 });
await wait(700);
await rp.screenshot({ path: join(out, 'final-reduced-title.png') });
report.reducedTitle = await rp.evaluate(() => {
  const glint = document.querySelector('.title-glint');
  const cs = glint ? getComputedStyle(glint) : null;
  return {
    htmlClass: document.documentElement.classList.contains('reduced-motion'),
    glintDisplay: cs ? cs.display : 'missing',
    glintAnimation: cs ? cs.animationName : 'missing',
  };
});
await rp.click('[data-aq3="start"]');
await wait(300);
if ((await rp.evaluate(() => window.__aq3.state)) === 'howto') await rp.click('[data-screen="howto"] [data-act="start"]');
await rp.waitForFunction(() => window.__aq3.state === 'play', null, { timeout: 4000 });
await wait(1000);
await rp.screenshot({ path: join(out, 'final-reduced-play.png') });
report.reducedPlay = await rp.evaluate(() => ({ state: window.__aq3.state, classOn: document.documentElement.classList.contains('reduced-motion') }));
await rmCtx.close();

report.errors = errors;
writeFileSync(join(out, 'capture.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();
process.exit(errors.length ? 1 : 0);
