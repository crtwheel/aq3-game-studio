// Clockwork Knight — floors 5–12 completion proof (Pass P round 2).
// Run from the game folder or repo root:
//   node qa/floors.mjs [5 6 7 8 9 10 11 12]
// Needs Playwright + Chromium (same local setup as qa/playtest.mjs).
//
// Every floor is entered fresh with `__aq3.start()` (resets the run clock) and
// `__aq3.warp(n)`, then cleared with REAL keyboard input (D / Space / Shift) in
// the browser. The script polls the read-only `__aq3.snapshot` only to time
// jumps onto moving lifts and to wait for rotating hands; it never moves or
// teleports the player. `__aq3.win()` is NOT used: floor 12 must reach the exit
// through the bell hatch and trigger the win beat itself.
// Evidence: qa-out/floors.json + floors.log.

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
  ({ chromium } = require(join(root, '..', '.qa-tools', 'node_modules', 'playwright')));
}

const URL = process.argv[2] && process.argv[2].startsWith('http') ? process.argv[2] : (process.env.CK_URL || 'http://127.0.0.1:3099/index.html');
const only = process.argv.slice(2).filter((a) => /^\d+$/.test(a)).map(Number);
const FLOORS = only.length ? only : [5, 6, 7, 8, 9, 10, 11, 12];

const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('requestfailed', (r) => errors.push(`request: ${r.url()} ${r.failure()?.errorText}`));

const wait = (ms) => page.waitForTimeout(ms);
const snap = () => page.evaluate(() => window.__aq3.snapshot);
const down = (k) => page.keyboard.down(k);
const up = (k) => page.keyboard.up(k).catch(() => {});
const tap = (k) => page.keyboard.press(k);
const mod = (a) => ((a % 360) + 360) % 360;

async function releaseAll() {
  for (const k of ['KeyD', 'KeyA', 'Space', 'ShiftLeft']) await up(k);
}

async function pf(fn, timeout = 3000, arg) {
  try {
    await page.waitForFunction(fn, arg, { timeout, polling: 16 });
    return true;
  } catch {
    return false;
  }
}

async function freshFloor(f) {
  await releaseAll();
  await page.evaluate(() => window.__aq3.start()); // resets the run clock, bypasses How to play
  await wait(90);
  await page.evaluate((n) => window.__aq3.warp(n), f);
  await wait(90);
  await page.evaluate(() => window.__aq3.press('confirm', false)); // clear any held edge state
}

/** Hold D until the player reaches x, then release. */
async function walkTo(x, maxMs = 1600) {
  await down('KeyD');
  const ok = await pf((target) => window.__aq3.snapshot.x >= target, maxMs, x);
  await up('KeyD');
  return ok;
}

/** Wait (polling) until the first mover's x (or y) enters [min, max] while moving in `dir` (-1 left/up, +1 right/down, 0 any). */
async function waitMover(axis, min, max, dir = 0, timeout = 6500) {
  const t0 = Date.now();
  let prev = null;
  while (Date.now() - t0 < timeout) {
    const s = await snap();
    const m = s.movers[0];
    if (!m) return false;
    const v = m[axis];
    const delta = prev === null ? 0 : v - prev;
    prev = v;
    const inRange = v >= min && v <= max;
    const dirOk = dir === 0 || (dir > 0 && delta > 0) || (dir < 0 && delta < 0);
    if (inRange && dirOk) return true;
    await wait(14);
  }
  return false;
}

const results = {};
const when = new Date().toISOString();

// ── Floor 5 · Gear Works — ride the horizontal gear, jump to the far ledge ──
async function try5() {
  await freshFloor(5);
  await walkTo(97);
  // Jump when the gear is coming back toward the left so it arrives under us.
  const okM = await waitMover(0, 184, 224, -1);
  if (!okM) return { ok: false, why: 'gear not found moving left' };
  await down('KeyD'); await down('Space'); await wait(430); await up('Space');
  await pf(() => { const s = window.__aq3.snapshot; return s.dead || s.floor > 5 || (s.onGround && s.y <= 234); }, 1500);
  let s = await snap();
  if (s.floor > 5) return { ok: true };
  if (s.dead) { await up('KeyD'); return { ok: false, why: 'died jumping to gear' }; }
  await up('KeyD');
  if (!(s.onGround && s.y <= 234)) return { ok: false, why: 'missed the gear', x: s.x, y: s.y };
  // Ride to the far end, then jump to the solid ledge and run to the door.
  const rideOk = await pf(() => { const q = window.__aq3.snapshot; return q.dead || q.floor > 5 || (q.movers[0] && q.movers[0][0] >= 264); }, 5000);
  s = await snap();
  if (s.floor > 5) return { ok: true };
  if (s.dead) return { ok: false, why: 'died riding the gear' };
  if (!rideOk) return { ok: false, why: 'gear did not reach the far end', cx: s.movers[0][0] };
  await down('KeyD'); await down('Space'); await wait(430); await up('Space');
  await pf(() => { const q = window.__aq3.snapshot; return q.floor > 5 || q.dead; }, 2200);
  await up('KeyD');
  s = await snap();
  return { ok: s.floor > 5, why: s.dead ? 'died on the far ledge' : 'cleared' };
}

// ── Floor 6 · Crossfire — ride the lift, cross the upper deck under the saw ──
async function try6() {
  await freshFloor(6);
  await walkTo(172);
  const atBottom = await pf(() => { const q = window.__aq3.snapshot; return q.dead || q.floor > 6 || (q.movers[0] && q.movers[0][1] >= 232 && q.onGround); }, 5000);
  if (!atBottom) return { ok: false, why: 'lift never came down' };
  await down('KeyD'); await down('Space'); await wait(430); await up('Space');
  await pf(() => { const q = window.__aq3.snapshot; return q.dead || q.floor > 6 || (q.onGround && q.y <= 238); }, 1200);
  await up('KeyD');
  let s = await snap();
  if (s.floor > 6) return { ok: true };
  if (s.dead) return { ok: false, why: 'died jumping onto the lift' };
  if (!(s.onGround && s.y <= 238)) return { ok: false, why: 'missed the lift', x: s.x, y: s.y };
  const nearTop = await pf(() => { const q = window.__aq3.snapshot; return q.dead || q.floor > 6 || (q.movers[0] && q.movers[0][1] <= 159); }, 4000);
  s = await snap();
  if (s.floor > 6) return { ok: true };
  if (s.dead) return { ok: false, why: 'died riding the lift' };
  if (!nearTop) return { ok: false, why: 'lift did not reach the top', cy: s.movers[0][1] };
  await down('KeyD'); await down('Space'); await wait(430); await up('Space');
  const onDeck = await pf(() => { const q = window.__aq3.snapshot; return q.dead || q.floor > 6 || (q.onGround && q.y <= 150 && q.x >= 296); }, 1300);
  await up('KeyD');
  s = await snap();
  if (s.floor > 6) return { ok: true };
  if (s.dead) return { ok: false, why: 'died jumping to the upper deck' };
  if (!onDeck) return { ok: false, why: 'missed the upper deck', x: s.x, y: s.y };
  // Sprint to the door; dash when the saw is within 44 px so the i-frames carry us past it.
  await down('KeyD');
  let dashed = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < 2400) {
    s = await snap();
    if (s.floor > 6 || s.dead) break;
    if (s.dashCd <= 0.03 && s.sawX !== null && Math.abs(s.sawX - s.x) < 44) { await tap('ShiftLeft'); dashed += 1; }
    await wait(10);
  }
  await up('KeyD');
  await wait(350);
  s = await snap();
  return { ok: s.floor > 6, why: s.dead ? 'died to the saw' : 'cleared', dashed };
}

// ── Floor 7 · Clock Hands — wait for each hand's safe arc, then run under it ─
async function try7() {
  await freshFloor(7);
  const hands = [140, 340];
  await down('KeyD');
  let dashed = 0;
  const t0 = Date.now();
  let held = true;
  while (Date.now() - t0 < 12000) {
    const s = await snap();
    if (s.floor > 7) break;
    if (s.dead) {
      await wait(80);
      if (!held) { await down('KeyD'); held = true; }
      continue;
    }
    // Safe arc = hand pointing away from the floor band (angle 140..300 deg).
    // Crossing a hand takes 0.79 s; the safe arc lasts >= 1.4 s, so once we start we clear it.
    const blocked = hands.some((hx, i) => {
      const a = mod(s.handAngles[i] ?? 0);
      const inZone = s.x > hx - 78 && s.x < hx + 44;
      return inZone && !(a >= 140 && a <= 300);
    });
    if (blocked && held) { await up('KeyD'); held = false; }
    else if (!blocked && !held) { await down('KeyD'); held = true; }
    // Absolute safety net: if a hand is about to sweep us, dash (i-frames).
    const nearDanger = hands.some((hx, i) => {
      const a = mod(s.handAngles[i] ?? 0);
      return Math.abs(s.x - hx) < 30 && a > 50 && a < 130;
    });
    if (nearDanger && s.dashCd <= 0.03) { await tap('ShiftLeft'); dashed += 1; }
    await wait(10);
  }
  await up('KeyD');
  await wait(300);
  const s = await snap();
  return { ok: s.floor > 7, why: s.dead ? 'died to a hand' : 'cleared', dashed };
}

// ── Floor 8 · The Long Fall — crumbling plate, moving gear, crumbling plate ─
async function try8() {
  await freshFloor(8);
  await walkTo(88);
  // Jump 1 when the gear is heading back to the left: it reaches the left end
  // just as we land on the first crumbling plate, so jump 2 meets it there.
  const okM = await waitMover(0, 224, 240, -1);
  if (!okM) return { ok: false, why: 'gear not found moving left' };
  await down('KeyD'); await down('Space'); await wait(430); await up('Space');
  await pf(() => { const q = window.__aq3.snapshot; return q.dead || q.floor > 8 || (q.onGround && q.y <= 230); }, 1300);
  let s = await snap();
  if (s.floor > 8) return { ok: true };
  if (s.dead) { await up('KeyD'); return { ok: false, why: 'died on the first plate' }; }
  if (!(s.onGround && s.y <= 230)) { await up('KeyD'); return { ok: false, why: 'missed the first plate', x: s.x, y: s.y }; }
  // Jump 2 immediately: the plate falls 0.55 s after landing.
  await down('Space'); await wait(430); await up('Space');
  await pf(() => { const q = window.__aq3.snapshot; return q.dead || q.floor > 8 || (q.onGround && q.y <= 208); }, 1300);
  await up('KeyD');
  s = await snap();
  if (s.floor > 8) return { ok: true };
  if (s.dead) return { ok: false, why: 'died jumping to the gear' };
  if (!(s.onGround && s.y <= 208)) return { ok: false, why: 'missed the gear', x: s.x, y: s.y };
  // Ride to the right half, then jump to the second plate. From that plate we
  // simply run off its right edge and drop onto the final ledge and the door.
  const rideOk = await pf(() => { const q = window.__aq3.snapshot; return q.dead || q.floor > 8 || (q.movers[0] && q.movers[0][0] >= 264); }, 4000);
  s = await snap();
  if (s.floor > 8) return { ok: true };
  if (s.dead) return { ok: false, why: 'died riding the gear' };
  if (!rideOk) return { ok: false, why: 'gear did not reach the right', cx: s.movers[0][0] };
  await down('KeyD'); await down('Space'); await wait(430); await up('Space');
  await pf(() => { const q = window.__aq3.snapshot; return q.dead || q.floor > 8 || (q.onGround && q.y <= 230); }, 1300);
  s = await snap();
  if (s.floor > 8) return { ok: true };
  if (s.dead) return { ok: false, why: 'died jumping to the second plate' };
  if (!(s.onGround && s.y <= 230)) { await up('KeyD'); return { ok: false, why: 'missed the second plate', x: s.x, y: s.y }; }
  await pf(() => { const q = window.__aq3.snapshot; return q.floor > 8 || q.dead; }, 1500);
  await up('KeyD');
  s = await snap();
  return { ok: s.floor > 8, why: s.dead ? 'died at the final ledge' : 'cleared' };
}

// ── Floor 9 · Escapement — rising lift, two high decks, the bell deck ───────
async function try9() {
  await freshFloor(9);
  const nearTop = await pf(() => { const q = window.__aq3.snapshot; return q.dead || q.floor > 9 || (q.movers[0] && q.movers[0][1] <= 98); }, 4000);
  let s = await snap();
  if (!nearTop) return { ok: false, why: 'lift did not rise', cy: s.movers[0] ? s.movers[0][1] : null };
  await down('KeyD'); await down('Space'); await wait(430); await up('Space');
  await pf(() => { const q = window.__aq3.snapshot; return q.dead || q.floor > 9 || (q.onGround && q.y <= 102 && q.x >= 138); }, 1300);
  await up('KeyD');
  s = await snap();
  if (s.floor > 9) return { ok: true };
  if (s.dead) return { ok: false, why: 'died jumping to the first deck' };
  if (!(s.onGround && s.y <= 102 && s.x >= 138)) return { ok: false, why: 'missed the first deck', x: s.x, y: s.y };
  // Second deck: jump from near the right edge of the first.
  await walkTo(196, 700);
  await down('KeyD'); await down('Space'); await wait(430); await up('Space');
  await pf(() => { const q = window.__aq3.snapshot; return q.dead || q.floor > 9 || (q.onGround && q.y <= 102 && q.x >= 256 && q.x <= 320); }, 1400);
  s = await snap();
  if (s.floor > 9) return { ok: true };
  if (s.dead) { await up('KeyD'); return { ok: false, why: 'died jumping to the second deck' }; }
  await up('KeyD');
  if (!(s.onGround && s.y <= 102 && s.x >= 256)) return { ok: false, why: 'missed the second deck', x: s.x, y: s.y };
  // Third deck (top): jump from the right part of deck two.
  await walkTo(298, 600);
  await down('KeyD'); await down('Space'); await wait(430); await up('Space');
  await pf(() => { const q = window.__aq3.snapshot; return q.dead || q.floor > 9 || (q.onGround && q.y <= 74 && q.x >= 362); }, 1400);
  s = await snap();
  if (s.floor > 9) return { ok: true };
  if (s.dead) { await up('KeyD'); return { ok: false, why: 'died jumping to the top deck' }; }
  if (!(s.onGround && s.y <= 74)) { await up('KeyD'); return { ok: false, why: 'missed the top deck', x: s.x, y: s.y }; }
  // Run to the clock door on the top deck.
  await pf(() => { const q = window.__aq3.snapshot; return q.floor > 9 || q.dead; }, 1800);
  await up('KeyD');
  s = await snap();
  return { ok: s.floor > 9, why: s.dead ? 'died at the door' : 'cleared' };
}

// ── Floor 10 · Collapse — chain of five crumbling plates to the bell hatch ──
async function try10() {
  await freshFloor(10);
  await walkTo(58);
  await down('KeyD');
  let hops = 0;
  let s = await snap();
  while (hops < 8 && s.floor === 10 && !s.dead) {
    await down('Space'); await wait(430); await up('Space');
    await pf(() => { const q = window.__aq3.snapshot; return q.dead || q.floor > 10 || q.onGround; }, 1100);
    hops += 1;
    s = await snap();
    if (s.floor > 10 || s.dead) break;
    await wait(24); // one frame so the next press is a fresh edge
  }
  await pf(() => { const q = window.__aq3.snapshot; return q.floor > 10 || q.dead; }, 1200);
  await up('KeyD');
  await wait(200);
  s = await snap();
  return { ok: s.floor > 10, hops, why: s.dead ? 'fell' : 'cleared' };
}

// ── Floor 11 · Mainspring — gear under the hand, plate, high ledge ──────────
async function try11() {
  await freshFloor(11);
  await walkTo(96);
  const okM = await waitMover(0, 172, 208, -1);
  if (!okM) return { ok: false, why: 'gear not found moving left' };
  await down('KeyD'); await down('Space'); await wait(430); await up('Space');
  await pf(() => { const q = window.__aq3.snapshot; return q.dead || q.floor > 11 || (q.onGround && q.y <= 236); }, 1400);
  let s = await snap();
  if (s.floor > 11) return { ok: true };
  if (s.dead) { await up('KeyD'); return { ok: false, why: 'died jumping to the gear' }; }
  await up('KeyD');
  if (!(s.onGround && s.y <= 236)) return { ok: false, why: 'missed the gear', x: s.x, y: s.y };
  const rideOk = await pf(() => { const q = window.__aq3.snapshot; return q.dead || q.floor > 11 || (q.movers[0] && q.movers[0][0] >= 262); }, 4500);
  s = await snap();
  if (s.floor > 11) return { ok: true };
  if (s.dead) return { ok: false, why: 'died riding the gear (hand)' };
  if (!rideOk) return { ok: false, why: 'gear did not reach the right', cx: s.movers[0][0] };
  // Jump to the crumbling plate, then straight on through the bell hatch.
  await down('KeyD'); await down('Space'); await wait(430); await up('Space');
  await pf(() => { const q = window.__aq3.snapshot; return q.dead || q.floor > 11 || (q.onGround && q.y <= 220); }, 1300);
  s = await snap();
  if (s.floor > 11) return { ok: true };
  if (s.dead) { await up('KeyD'); return { ok: false, why: 'died jumping to the plate' }; }
  if (!(s.onGround && s.y <= 220)) { await up('KeyD'); return { ok: false, why: 'missed the plate', x: s.x, y: s.y }; }
  await down('Space'); await wait(430); await up('Space');
  await pf(() => { const q = window.__aq3.snapshot; return q.floor > 11 || q.dead; }, 1300);
  await up('KeyD');
  await wait(250);
  s = await snap();
  return { ok: s.floor > 11, why: s.dead ? 'died at the exit' : 'cleared' };
}

// ── Floor 12 · The Bell — step, crumbling plate, gear, top deck, bell hatch ─
async function try12() {
  await freshFloor(12);
  await walkTo(58);
  await down('KeyD');
  let hops = 0;
  let s = await snap();
  let dashed = 0;
  let landedOnTop = false;
  while (hops < 8 && s.state === 'play' && !s.dead) {
    await down('Space'); await wait(430); await up('Space');
    await pf(() => { const q = window.__aq3.snapshot; return q.dead || q.state !== 'play' || q.onGround; }, 1100);
    hops += 1;
    s = await snap();
    if (s.state !== 'play' || s.dead) break;
    if (s.y <= 122 && s.x >= 366) {
      landedOnTop = true;
      // On the top deck: dash along the floor with i-frames into the bell hatch.
      if (s.dashCd <= 0.03) { await tap('ShiftLeft'); dashed += 1; }
      break;
    }
    await wait(20);
  }
  await pf(() => { const q = window.__aq3.snapshot; return q.state !== 'play' || q.dead; }, 1600);
  await up('KeyD');
  await wait(900); // results beat + panel
  s = await snap();
  const ok = s.state === 'results' && s.floor === 12;
  return { ok, hops, dashed, landedOnTop, endState: s.state, floor: s.floor, why: ok ? 'cleared' : (s.dead ? 'fell' : 'did not reach the bell') };
}

const RUNNERS = { 5: try5, 6: try6, 7: try7, 8: try8, 9: try9, 10: try10, 11: try11, 12: try12 };
const MAX_ATTEMPTS = { 5: 5, 6: 6, 7: 6, 8: 6, 9: 6, 10: 5, 11: 6, 12: 12 };

await page.goto(URL, { waitUntil: 'load' });
await page.waitForFunction(() => window.__aq3 && window.__aq3.ready === true, null, { timeout: 20000 });
// First-run How to play → Play so the game is in a clean run before the loop.
await page.click('[data-aq3="start"]');
await wait(250);
if ((await page.evaluate(() => window.__aq3.state)) === 'howto') await page.click('[data-screen="howto"] [data-act="start"]');
await page.waitForFunction(() => window.__aq3.state === 'play', null, { timeout: 4000 });

for (const f of FLOORS) {
  const runner = RUNNERS[f];
  if (!runner) continue;
  const t0 = Date.now();
  const attempts = [];
  let cleared = false;
  for (let i = 1; i <= MAX_ATTEMPTS[f] && !cleared; i += 1) {
    const r = await runner();
    attempts.push({ attempt: i, ...r });
    if (r.ok) cleared = true;
  }
  const rec = { floor: f, cleared, tries: attempts.length, seconds: Math.round((Date.now() - t0) / 100) / 10, attempts };
  results[f] = rec;
  console.log(`FLOOR ${f} ${cleared ? 'CLEARED' : 'FAILED'} in ${attempts.length} attempt(s), ${rec.seconds}s — ${JSON.stringify(attempts.map((a) => a.why || (a.ok ? 'ok' : '?')))}`);
  await releaseAll();
}

results.when = when;
results.url = URL;
results.errors = errors;
results.pass = FLOORS.every((f) => results[f] && results[f].cleared) && errors.length === 0;
writeFileSync(join(out, 'floors.json'), JSON.stringify(results, null, 2));
console.log('SUMMARY', JSON.stringify({ pass: results.pass, floors: FLOORS.map((f) => `${f}:${results[f] ? (results[f].cleared ? `ok(${results[f].tries})` : 'FAIL') : '-'}`), errors: errors.length }));
await browser.close();
process.exit(results.pass ? 0 : 1);
