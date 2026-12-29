// main.js — "Emberwake": defend the Last Ember through six nights.
//
// Arena survival on a 480x270 pixel canvas. The hooded Lantern Keeper circles
// the Last Ember while Gloomlings, Wisps and Brutes come out of the dark.
// Flare (primary) sweeps a warm crescent in front of the Keeper, Dash bursts
// through danger with brief invulnerability, and cinders dropped by fallen
// shadows restore warmth and build a score multiplier. Hold six nights and
// dawn breaks. All tuning numbers live in CFG below.

import {
  VIEW_W, VIEW_H, clamp, lerp, easeOutCubic, mulberry32,
  createStage, createLoop, createParticles, createShake,
} from './engine.js';
import { createInput } from './input.js';
import { createAssets } from './assets.js';
import { createAudio } from './audio.js';
import { createUI } from './ui.js';

const TITLE = 'Emberwake';
const SAVE_KEY = 'aq3.emberwake.save.v1';
const SETTINGS_KEY = 'aq3.emberwake.settings.v1';
const TAU = Math.PI * 2;

// ── Tuning ───────────────────────────────────────────────────────────────────

const CFG = {
  nights: 6,
  nightNames: ['First Chill', 'Whispers in the Pines', 'The Long Dark', 'Heavy Footsteps', 'A Cold Wind', 'Last Night'],
  arena: { cx: 241, cy: 205, rx: 176, ry: 44 },
  ember: { x: 241, y: 199 },
  player: {
    startX: 241, startY: 219,
    accel: 780, maxSpeed: 96, drag: 2.6, friction: 11,
    dashSpeed: 288, dashTime: 0.18, dashCooldown: 0.9, ghostEvery: 0.03,
    iframes: 0.8, knock: 150, radius: 7,
  },
  flare: {
    range: 40, arc: 1.95, cooldown: 0.38, buffer: 0.12, damage: 2,
    swing: 0.28, hitStop: 0.06, knock: 135, bruteKnock: 26,
  },
  warmth: { max: 100, start: 100, cinder: 4, low: 30 },
  cinder: {
    magnet: 38, pickup: 12, value: 25, killBase: 10,
    comboTime: 2.0, maxCombo: 5, life: 9, showFrom: 0.6,
    drop: { gloomling: 0.7, wisp: 0.5, brute: 1 },
  },
  score: { waveClear: 100, winWarmth: 3, bruteKill: 40, wispKill: 15, gloomlingKill: 10 },
  types: {
    gloomling: { hp: 2, speedMin: 26, speedMax: 38, dmg: 10, radius: 9, knock: 150 },
    wisp: { hp: 1, speed: 34, dmg: 6, radius: 7, keepFar: 110, keepNear: 70, boltEvery: 2.8, boltSpeed: 55, boltRadius: 4, boltLife: 4.5, knock: 110 },
    brute: { hp: 14, speed: 18, dmg: 22, radius: 16, knock: 230, chargeEvery: 3.2, chargeTell: 1.6, chargeSpeed: 78, chargeTime: 0.9, recoverTime: 0.8, chargeRange: 150 },
  },
  waves: [
    { gloomling: 4 },
    { gloomling: 5, wisp: 2 },
    { gloomling: 6, wisp: 3 },
    { gloomling: 5, wisp: 2, brute: 1 },
    { gloomling: 8, wisp: 3 },
    { gloomling: 6, wisp: 4, brute: 2 },
  ],
  spawnInterval: 0.8,
  spawnRise: 0.5,
  maxAlive: 14,
  waveCap: 24,
  breather: 2.5,
  finishBeat: { win: 1.4, lose: 0.9 },
  shake: { flare: 0.08, hit: 0.35, kill: 0.2, hurt: 0.45, dash: 0.1, cinder: 0.08, wave: 0.2, win: 0.4, lose: 0.3, bolt: 0.08 },
  hintSeconds: 8,
  titleQuest: 0,
};

// ── Boot: canvas, input, assets, audio, UI ───────────────────────────────────

const canvas = document.getElementById('game');
const stage = createStage(canvas, VIEW_W, VIEW_H);
const ctx = stage.ctx;

function bootFail(message) {
  const boot = document.getElementById('boot');
  const line = document.getElementById('boot-line');
  const btn = document.getElementById('boot-reload');
  if (boot) boot.classList.add('is-error');
  if (line) line.textContent = message;
  if (btn) {
    btn.hidden = false;
    btn.onclick = () => window.location.reload();
  }
}

if (!ctx) {
  bootFail('This browser could not start the 2D canvas. Reload the page or try another browser.');
  throw new Error('2D canvas is not available');
}

const assets = createAssets();
const audio = createAudio(assets);
const particles = createParticles(400);
const shake = createShake();

// ── Persistent settings and save ─────────────────────────────────────────────

const prefersReduced = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function loadSettings() {
  const base = { master: 0.8, music: 0.6, sfx: 0.8, shake: true, reducedMotion: prefersReduced };
  try {
    const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      for (const key of ['master', 'music', 'sfx']) {
        if (typeof raw[key] === 'number' && Number.isFinite(raw[key])) base[key] = clamp(raw[key], 0, 1);
      }
      if (typeof raw.shake === 'boolean') base.shake = raw.shake;
      if (typeof raw.reducedMotion === 'boolean') base.reducedMotion = raw.reducedMotion;
    }
  } catch {
    /* storage is optional: defaults stay */
  }
  return base;
}

const settings = loadSettings();
const save = { best: 0, wins: 0, plays: 0 };

function loadSave() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      if (Number.isFinite(raw.best) && raw.best >= 0) save.best = Math.floor(raw.best);
      if (Number.isFinite(raw.wins) && raw.wins >= 0) save.wins = Math.floor(raw.wins);
      if (Number.isFinite(raw.plays) && raw.plays >= 0) save.plays = Math.floor(raw.plays);
    }
  } catch {
    /* storage is optional */
  }
}

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    /* private mode: settings simply do not persist */
  }
}

function saveSave() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ best: save.best, wins: save.wins, plays: save.plays }));
  } catch {
    /* private mode: best score simply does not persist */
  }
}

const reducedMotion = () => settings.reducedMotion;
const shakeDisabled = () => settings.reducedMotion || !settings.shake;

function applyComfortClass() {
  document.documentElement.classList.toggle('reduced-motion', settings.reducedMotion);
}

const input = createInput(canvas, { width: VIEW_W, height: VIEW_H, onFirstGesture: onFirstGesture });

// The mouse only steers the flare while it is actively being used; keyboard
// players are never hijacked by a cursor that happens to rest on the canvas.
let pointerAt = -1e9;
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'touch') pointerAt = performance.now();
});
canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'touch') pointerAt = performance.now();
});

// ── Game state ───────────────────────────────────────────────────────────────

const game = {
  state: 'boot', // boot | title | howto | play | pause | settings | results
  inRun: false,
  returnTo: 'title',
  ready: false,
  clock: 0,
  tick: 0,
  hitStop: 0,
  finishing: 0,
  finishWin: false,
  finishBonus: 0,
  night: 1,
  nightsCleared: 0,
  phase: 'breather', // breather | spawning | clearing | done
  waveTimer: 0,
  breatherTimer: 0,
  spawnTimer: 0,
  queue: [],
  warmth: CFG.warmth.start,
  score: 0,
  kills: 0,
  cinders: 0,
  combo: 1,
  comboT: 0,
  flareCd: 0,
  buffers: { primary: 0, dash: 0 },
  swing: null,
  banner: null,
  hurtVignette: 0,
  dawnFlash: 0,
  emitTimer: 0,
  hintLeft: CFG.hintSeconds,
  verbs: { move: false, primary: false, dash: false },
  hudAt: -1,
  rng: mulberry32(1),
};

const player = {
  x: CFG.player.startX, y: CFG.player.startY, vx: 0, vy: 0,
  faceX: 1, lastDirX: 1, lastDirY: 0,
  dashLeft: 0, dashCd: 0, dashDirX: 1, dashDirY: 0, ghostTimer: 0,
  iframes: 0, hurtFlash: 0,
};

let enemies = [];
let bolts = [];
let cinders = [];
const ghosts = [];
const floaters = [];
const rings = [];
const fxRng = mulberry32(90210); // seeded visual randomness: stable runs and screenshots
const rngFx = () => fxRng();

// ── UI wiring ────────────────────────────────────────────────────────────────

let lastPreviewAt = -1;

const ui = createUI({
  title: TITLE,
  onStart: () => startRun(),
  onResume: () => resumeGame(),
  onRestart: () => startRun(),
  onTitle: () => showTitle(),
  onQuit: () => showTitle(),
  onHowto: () => openPanel('howto'),
  onSettings: () => openPanel('settings'),
  onBack: () => backFromPanel(),
  onPause: () => pauseGame(),
  onSettingsChange: (partial) => {
    if (typeof partial.shake === 'boolean') settings.shake = partial.shake;
    if (typeof partial.reducedMotion === 'boolean') settings.reducedMotion = partial.reducedMotion;
    applyComfortClass();
    saveSettings();
    updateHud(true);
  },
  onVolumeInput: (channel, value) => {
    if (channel !== 'master' && channel !== 'music' && channel !== 'sfx') return;
    settings[channel] = clamp(value, 0, 1);
    audio.setVolumes(settings);
    saveSettings();
    if (channel !== 'music' && game.clock - lastPreviewAt > 0.09) {
      lastPreviewAt = game.clock;
      cue('ui-click', { volume: 0.7 });
    }
  },
  onButtonSound: (kind) => cue(kind === 'back' ? 'ui-back' : 'ui-click', { volume: 0.9 }),
});

/** Play a real audio cue when one exists; otherwise use the built-in synth blip. */
function cue(name, opts) {
  if (audio.sfx(name, opts)) return true;
  return audio.synth(name, opts);
}

// ── Pre-rendered art: glow sprites, fallback backdrop, vignettes ─────────────

function makeGlow(rgb, size = 96) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, `rgba(${rgb},1)`);
  grad.addColorStop(0.28, `rgba(${rgb},0.55)`);
  grad.addColorStop(0.6, `rgba(${rgb},0.16)`);
  grad.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

const GLOW = {
  amber: makeGlow('255,170,74', 96),
  gold: makeGlow('255,214,138', 96),
  cream: makeGlow('255,244,220', 64),
  teal: makeGlow('111,227,224', 64),
  violet: makeGlow('150,126,255', 64),
  red: makeGlow('255,104,86', 96),
  white: makeGlow('255,255,255', 64),
};

const art = { keeper: null, gloomling: null, wisp: null, brute: null, cinder: null, backdrop: null, keyart: null };
function captureArt() {
  art.keeper = assets.sprite('keeper');
  art.gloomling = assets.sprite('gloomling');
  art.wisp = assets.sprite('wisp');
  art.brute = assets.sprite('brute');
  art.cinder = assets.sprite('cinder');
  art.backdrop = assets.sprite('backdrop');
  art.keyart = assets.sprite('keyart');
}

function makeVignette(rgb, inner, outer) {
  const c = document.createElement('canvas');
  c.width = VIEW_W;
  c.height = VIEW_H;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * inner, VIEW_W / 2, VIEW_H / 2, VIEW_W * 0.64);
  grad.addColorStop(0, `rgba(${rgb},0)`);
  grad.addColorStop(1, `rgba(${rgb},${outer})`);
  g.fillStyle = grad;
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  return c;
}

const vignette = makeVignette('4,6,18', 0.42, 0.62);
const vignetteHurt = makeVignette('200,32,24', 0.26, 0.55);
const vignetteCold = makeVignette('120,150,255', 0.24, 0.5);

const fallbackBackdrop = (() => {
  const c = document.createElement('canvas');
  c.width = VIEW_W;
  c.height = VIEW_H;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#0a1030');
  grad.addColorStop(0.55, '#1a2452');
  grad.addColorStop(1, '#3a4a86');
  g.fillStyle = grad;
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  const rng = mulberry32(4242);
  g.fillStyle = 'rgba(223,232,255,0.5)';
  for (let i = 0; i < 70; i += 1) g.fillRect(Math.floor(rng() * VIEW_W), Math.floor(rng() * VIEW_H * 0.55), 1, 1);
  return c;
})();

const titleEmbers = (() => {
  const rng = mulberry32(777);
  const list = [];
  for (let i = 0; i < 16; i += 1) {
    list.push({
      x: 120 + rng() * 250, y: rng() * VIEW_H, sp: 6 + rng() * 14, amp: 4 + rng() * 10,
      sw: 0.4 + rng() * 0.9, ph: rng() * TAU, size: 2 + Math.floor(rng() * 3),
    });
  }
  return list;
})();

// ── Flow: state transitions ──────────────────────────────────────────────────

function setState(next) {
  game.state = next;
  input.setPlayActive(next === 'play');
}

function syncLoops() {
  audio.playMusic('theme');
  audio.playAmbience('fire', 0.5);
}

function onFirstGesture() {
  audio.unlock();
  syncLoops();
}

function showTitle() {
  game.inRun = false;
  game.finishing = 0;
  game.banner = null;
  setState('title');
  audio.resume();
  syncLoops();
  ui.setBest(save.best);
  ui.show('title');
}

function buildQueue(plan) {
  const left = { gloomling: plan.gloomling || 0, wisp: plan.wisp || 0, brute: plan.brute || 0 };
  const order = ['gloomling', 'gloomling', 'wisp', 'gloomling', 'brute'];
  const queue = [];
  let guard = 0;
  while ((left.gloomling || left.wisp || left.brute) && guard < 200) {
    guard += 1;
    for (const type of order) {
      if (left[type] > 0) {
        queue.push(type);
        left[type] -= 1;
        break;
      }
    }
  }
  return queue;
}

function resetRun() {
  game.warmth = CFG.warmth.start;
  game.score = 0;
  game.kills = 0;
  game.cinders = 0;
  game.nightsCleared = 0;
  game.night = 1;
  game.phase = 'breather';
  game.waveTimer = 0;
  game.breatherTimer = 0;
  game.spawnTimer = 0;
  game.queue = [];
  game.combo = 1;
  game.comboT = 0;
  game.flareCd = 0;
  game.buffers.primary = 0;
  game.buffers.dash = 0;
  game.swing = null;
  game.hitStop = 0;
  game.finishing = 0;
  game.finishWin = false;
  game.finishBonus = 0;
  game.banner = null;
  game.hurtVignette = 0;
  game.dawnFlash = 0;
  game.emitTimer = 0;
  game.hintLeft = CFG.hintSeconds;
  game.verbs = { move: false, primary: false, dash: false };
  game.rng = mulberry32(0x0e3b3a + save.plays * 7919);

  player.x = CFG.player.startX;
  player.y = CFG.player.startY;
  player.vx = 0;
  player.vy = 0;
  player.faceX = 1;
  player.lastDirX = 1;
  player.lastDirY = 0;
  player.dashLeft = 0;
  player.dashCd = 0;
  player.dashDirX = 1;
  player.dashDirY = 0;
  player.ghostTimer = 0;
  player.iframes = 0;
  player.hurtFlash = 0;

  enemies = [];
  bolts = [];
  cinders = [];
  ghosts.length = 0;
  floaters.length = 0;
  rings.length = 0;
  particles.clear();
  shake.reset();
  input.clearHeld();
}

function startRun() {
  save.plays += 1;
  resetRun();
  game.inRun = true;
  setState('play');
  ui.show('play');
  audio.resume();
  syncLoops();
  input.endStep();
  lastPreviewAt = -1;
  startNight(1);
  updateHud(true);
}

function pauseGame() {
  if (game.state !== 'play') return;
  setState('pause');
  audio.suspend();
  ui.setPauseStats(`Night ${game.night} of ${CFG.nights} · Warmth ${Math.ceil(game.warmth)} · Score ${game.score}`);
  ui.show('pause');
}

function resumeGame() {
  if (game.state !== 'pause') return;
  audio.resume();
  game.hudAt = -1;
  input.clearHeld();
  setState('play');
  ui.show('play');
}

function openPanel(kind) {
  if (game.state === 'title') game.returnTo = 'title';
  else if (game.state === 'pause') game.returnTo = 'pause';
  else return;
  setState(kind);
  ui.show(kind);
}

function backFromPanel() {
  if (game.returnTo === 'pause') {
    setState('pause');
    ui.show('pause');
  } else {
    showTitle();
  }
}

function startNight(n) {
  game.night = Math.max(1, n);
  game.phase = 'spawning';
  game.waveTimer = 0;
  game.spawnTimer = 0.45;
  game.queue = buildQueue(CFG.waves[game.night - 1]);
  game.banner = { text: `NIGHT ${game.night} OF ${CFG.nights}`, sub: CFG.nightNames[game.night - 1].toUpperCase(), life: 2.1, maxLife: 2.1 };
  shake.add(CFG.shake.wave);
  cue('horn', { volume: 0.8 });
  rings.push({ x: CFG.ember.x, y: CFG.ember.y - 6, r: 12, vr: 120, life: 0.5, maxLife: 0.5, width: 2.5, color: '255,196,110' });
  emitEmbers(CFG.ember.x, CFG.ember.y - 12, reducedMotion() ? 6 : 14, 26, 80);
  updateHud(true);
  ui.announce(`Night ${game.night} of ${CFG.nights}: ${CFG.nightNames[game.night - 1]}.`);
}

function beginFinish(win) {
  if (game.finishing > 0 || game.state !== 'play') return;
  game.finishWin = win;
  game.finishing = win ? CFG.finishBeat.win : CFG.finishBeat.lose;
  game.buffers.primary = 0;
  game.buffers.dash = 0;
  if (win) {
    game.finishBonus = Math.round(Math.max(0, game.warmth)) * CFG.score.winWarmth;
    game.score += game.finishBonus;
    game.nightsCleared = CFG.nights;
    game.phase = 'done';
    game.dawnFlash = 1;
    shake.add(CFG.shake.win);
    cue('dawn', { volume: 0.95 });
    rings.push({ x: CFG.ember.x, y: CFG.ember.y - 8, r: 10, vr: 180, life: 0.9, maxLife: 0.9, width: 4, color: '255,236,190' });
    rings.push({ x: player.x, y: player.y - 14, r: 8, vr: 140, life: 0.7, maxLife: 0.7, width: 3, color: '255,214,138' });
    emitEmbers(CFG.ember.x, CFG.ember.y - 14, reducedMotion() ? 16 : 44, 50, 170);
    game.banner = { text: 'DAWN BREAKS', sub: `+${game.finishBonus} WARMTH BONUS`, life: CFG.finishBeat.win, maxLife: CFG.finishBeat.win };
  } else {
    game.phase = 'done';
    shake.add(CFG.shake.lose);
    cue('lose', { volume: 0.95 });
    game.banner = null;
  }
  updateHud(true);
}

function completeResults() {
  const win = game.finishWin;
  const newBest = game.score > save.best;
  if (newBest && game.score > 0) save.best = game.score;
  if (win) save.wins += 1;
  saveSave();
  ui.setBest(save.best);
  setState('results');
  ui.showResults({
    win,
    nights: win ? CFG.nights : Math.min(CFG.nights, game.nightsCleared),
    totalNights: CFG.nights,
    score: game.score,
    cinders: game.cinders,
    kills: game.kills,
    warmth: game.warmth,
    best: save.best,
    newBest: newBest && game.score > 0,
  });
  ui.announce(win ? `Dawn breaks. Score ${game.score}.` : `The ember goes dark on night ${game.night}. Score ${game.score}.`);
}

// ── Simulation helpers ───────────────────────────────────────────────────────

function wrapAngle(a) {
  while (a > Math.PI) a -= TAU;
  while (a < -Math.PI) a += TAU;
  return a;
}

function arenaK(x, y) {
  const ax = (x - CFG.arena.cx) / CFG.arena.rx;
  const ay = (y - CFG.arena.cy) / CFG.arena.ry;
  return ax * ax + ay * ay;
}

function constrain(o, marginX, marginY) {
  const A = CFG.arena;
  const rx = A.rx - marginX;
  const ry = A.ry - marginY;
  const ax = (o.x - A.cx) / rx;
  const ay = (o.y - A.cy) / ry;
  const k = ax * ax + ay * ay;
  if (k <= 1) return false;
  const s = 1 / Math.sqrt(k);
  o.x = A.cx + (o.x - A.cx) * s;
  o.y = A.cy + (o.y - A.cy) * s;
  return true;
}

function emitEmbers(x, y, count, spMin, spMax) {
  for (let i = 0; i < count; i += 1) {
    const a = rngFx() * TAU;
    const sp = spMin + rngFx() * (spMax - spMin);
    particles.spawn({
      kind: rngFx() < 0.35 ? 'streak' : 'dot',
      x: x + (rngFx() - 0.5) * 10, y: y + (rngFx() - 0.5) * 6,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 14,
      life: 0.4 + rngFx() * 0.6, size: 1 + rngFx() * 1.5,
      color: rngFx() < 0.5 ? '#ffb24a' : rngFx() < 0.7 ? '#ffe2a6' : '#fff3d6',
      drag: 1.4,
    });
  }
}

// ── Simulation (fixed 60 Hz) ─────────────────────────────────────────────────

function handleStateKeys() {
  const st = game.state;
  if (st === 'play') {
    if (input.pressed('pause') || input.pressed('back')) pauseGame();
  } else if (st === 'pause') {
    if (input.pressed('pause') || input.pressed('back')) resumeGame();
  } else if (st === 'title') {
    if (input.pressed('confirm') || input.pressed('primary')) startRun();
  } else if (st === 'results') {
    if (input.pressed('confirm')) startRun();
    else if (input.pressed('back') || input.pressed('pause')) showTitle();
  } else if (st === 'howto' || st === 'settings') {
    if (input.pressed('pause') || input.pressed('back')) backFromPanel();
  }
}

function capturePlayInput() {
  if (input.pressed('primary')) game.buffers.primary = CFG.flare.buffer;
  if (input.pressed('dash')) game.buffers.dash = CFG.flare.buffer;
}

function updatePlayer(dt) {
  const P = CFG.player;
  const mx = input.moveX;
  const my = input.moveY;
  const moving = Math.hypot(mx, my) > 0.12;
  if (moving) {
    game.verbs.move = true;
    if (Math.abs(mx) > 0.25) player.faceX = mx > 0 ? 1 : -1;
  }

  // Start a dash: toward the move direction, else the current heading.
  if (game.buffers.dash > 0 && player.dashCd <= 0) {
    game.buffers.dash = 0;
    let dx = mx;
    let dy = my;
    const len = Math.hypot(dx, dy);
    if (len < 0.2) {
      const sp = Math.hypot(player.vx, player.vy);
      if (sp > 12) {
        dx = player.vx / sp;
        dy = player.vy / sp;
      } else {
        dx = player.lastDirX;
        dy = player.lastDirY;
      }
    } else {
      dx /= len;
      dy /= len;
    }
    player.dashDirX = dx;
    player.dashDirY = dy;
    player.dashLeft = P.dashTime;
    player.dashCd = P.dashCooldown;
    player.ghostTimer = 0;
    game.verbs.dash = true;
    shake.add(CFG.shake.dash);
    cue('dash', { volume: 0.8 });
    const count = reducedMotion() ? 3 : 6;
    for (let i = 0; i < count; i += 1) {
      particles.spawn({
        kind: 'dot',
        x: player.x - dx * 6, y: player.y - 10 - dy * 6,
        vx: -dx * (24 + rngFx() * 40) + (rngFx() - 0.5) * 28,
        vy: -dy * (24 + rngFx() * 40) + (rngFx() - 0.5) * 28,
        life: 0.25 + rngFx() * 0.15, size: 1.1 + rngFx(),
        color: '#ffb24a', drag: 2.2,
      });
    }
  }

  if (player.dashLeft > 0) {
    player.dashLeft -= dt;
    player.vx = player.dashDirX * P.dashSpeed;
    player.vy = player.dashDirY * P.dashSpeed;
    player.ghostTimer -= dt;
    if (player.ghostTimer <= 0 && !reducedMotion()) {
      player.ghostTimer = P.ghostEvery;
      ghosts.push({ x: player.x, y: player.y, faceX: player.faceX, life: 0.22, maxLife: 0.22 });
      if (ghosts.length > 12) ghosts.shift();
    }
    if (player.dashLeft <= 0) {
      player.vx = player.dashDirX * P.maxSpeed * 0.92;
      player.vy = player.dashDirY * P.maxSpeed * 0.92;
    }
  } else if (moving) {
    player.vx += mx * P.accel * dt;
    player.vy += my * P.accel * dt;
    const drag = Math.exp(-P.drag * dt);
    player.vx *= drag;
    player.vy *= drag;
  } else {
    const fr = Math.exp(-P.friction * dt);
    player.vx *= fr;
    player.vy *= fr;
    if (Math.hypot(player.vx, player.vy) < 2) {
      player.vx = 0;
      player.vy = 0;
    }
  }

  const speed = Math.hypot(player.vx, player.vy);
  if (player.dashLeft <= 0 && speed > P.maxSpeed) {
    player.vx *= P.maxSpeed / speed;
    player.vy *= P.maxSpeed / speed;
  }
  if (speed > 14) {
    player.lastDirX = player.vx / speed;
    player.lastDirY = player.vy / speed;
  }

  player.x += player.vx * dt;
  player.y += player.vy * dt;
  if (constrain(player, 8, 5)) {
    player.vx *= 0.3;
    player.vy *= 0.3;
  }
}

function aimDirection() {
  // Mouse or pen: flare toward the pointer. Keys/touch: toward movement, else facing.
  if (input.pointer.active && !input.touchMode && performance.now() - pointerAt < 2500) {
    const dx = input.pointer.x - player.x;
    const dy = input.pointer.y - (player.y - 14);
    const l = Math.hypot(dx, dy);
    if (l > 2) return { x: dx / l, y: dy / l };
  }
  const m = Math.hypot(input.moveX, input.moveY);
  if (m > 0.25) return { x: input.moveX / m, y: input.moveY / m };
  return { x: player.faceX, y: 0 };
}

function fireFlare() {
  const F = CFG.flare;
  game.flareCd = F.cooldown;
  game.buffers.primary = 0;
  game.verbs.primary = true;
  const dir = aimDirection();
  const ang = Math.atan2(dir.y, dir.x);
  const cx = player.x;
  const cy = player.y - 11;
  game.swing = { t: 0, dur: F.swing, ang, x: player.x, y: player.y };
  if (Math.abs(dir.x) > 0.35) player.faceX = dir.x > 0 ? 1 : -1;

  let hitAny = false;
  let cutBolt = false;

  for (let i = enemies.length - 1; i >= 0; i -= 1) {
    const e = enemies[i];
    if (e.dead || e.state === 'rise') continue;
    const ex = e.x - cx;
    const ey = (e.y - 11) - cy;
    const dist = Math.hypot(ex, ey);
    if (dist > F.range + e.r) continue;
    if (dist > 7 && Math.abs(wrapAngle(Math.atan2(ey, ex) - ang)) > F.arc / 2) continue;
    e.hp -= F.damage;
    e.flash = 0.09;
    const knock = e.type === 'brute' ? F.bruteKnock : F.knock;
    e.kx += dir.x * knock;
    e.ky += dir.y * knock;
    hitAny = true;
    const sparks = reducedMotion() ? 3 : 6;
    for (let s = 0; s < sparks; s += 1) {
      const a = ang + (rngFx() - 0.5) * 1.5;
      particles.spawn({
        kind: 'streak', x: e.x + (rngFx() - 0.5) * 8, y: e.y - 12 + (rngFx() - 0.5) * 8,
        vx: Math.cos(a) * (40 + rngFx() * 70), vy: Math.sin(a) * (40 + rngFx() * 70),
        life: 0.22 + rngFx() * 0.18, size: 1.3, color: rngFx() < 0.5 ? '#fff3d6' : '#ffd98a', drag: 2.4,
      });
    }
    if (e.hp <= 0) killEnemy(i, dir.x, dir.y);
  }

  for (let i = bolts.length - 1; i >= 0; i -= 1) {
    const b = bolts[i];
    const bx = b.x - cx;
    const by = b.y - cy;
    const dist = Math.hypot(bx, by);
    if (dist > F.range + 6) continue;
    if (dist > 8 && Math.abs(wrapAngle(Math.atan2(by, bx) - ang)) > F.arc / 2 + 0.35) continue;
    bolts.splice(i, 1);
    cutBolt = true;
    for (let s = 0; s < 5; s += 1) {
      const a = ang + (rngFx() - 0.5) * 2.2;
      particles.spawn({
        kind: 'dot', x: b.x, y: b.y, vx: Math.cos(a) * (30 + rngFx() * 60), vy: Math.sin(a) * (30 + rngFx() * 60),
        life: 0.28, size: 1.3, color: rngFx() < 0.5 ? '#9ff3ee' : '#e9fffb', drag: 2.4,
      });
    }
  }

  // Embers swept along the crescent.
  const sweep = reducedMotion() ? 5 : 10;
  for (let i = 0; i < sweep; i += 1) {
    const k = sweep === 1 ? 0.5 : i / (sweep - 1);
    const a = ang - F.arc / 2 + F.arc * k;
    const r = 20 + rngFx() * 16;
    particles.spawn({
      kind: rngFx() < 0.4 ? 'streak' : 'dot',
      x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r,
      vx: Math.cos(a) * (26 + rngFx() * 40) + dir.x * 22, vy: Math.sin(a) * (26 + rngFx() * 40) + dir.y * 22,
      life: 0.22 + rngFx() * 0.2, size: 1 + rngFx() * 1.4,
      color: rngFx() < 0.45 ? '#fff3d6' : '#ffb24a', drag: 2.6,
    });
  }

  cue('flare', { volume: 0.6 });
  cue('slash', { volume: 0.85 });
  if (hitAny) {
    game.hitStop = F.hitStop;
    shake.add(CFG.shake.hit);
    cue('hit', { volume: 0.85 });
  } else if (cutBolt) {
    shake.add(CFG.shake.bolt);
    cue('hit', { volume: 0.55, pitch: 1.35 });
  } else {
    shake.add(CFG.shake.flare);
  }
}

function spawnCinder(x, y) {
  const a = rngFx() * TAU;
  const sp = 18 + rngFx() * 42;
  cinders.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6, life: CFG.cinder.life, phase: rngFx() * TAU });
  if (cinders.length > 22) cinders.shift();
}

function killEnemy(index, dirX, dirY) {
  const e = enemies[index];
  e.dead = true;
  enemies.splice(index, 1);
  game.kills += 1;
  const base = e.type === 'brute' ? CFG.score.bruteKill : e.type === 'wisp' ? CFG.score.wispKill : CFG.score.gloomlingKill;
  const pts = Math.round(base * game.combo);
  game.score += pts;
  floaters.push({ x: e.x, y: e.y - e.r - 16, text: `+${pts}`, life: 0.8, maxLife: 0.8, color: game.combo >= 2 ? '#ffd98a' : '#ffe9c4' });
  shake.add(e.type === 'brute' ? CFG.shake.kill * 1.6 : CFG.shake.kill);
  cue('death', { volume: 0.8, pitch: e.type === 'brute' ? 0.78 : e.type === 'wisp' ? 1.22 : 0.95 + rngFx() * 0.12 });

  const puffs = reducedMotion() ? 6 : e.type === 'brute' ? 22 : 12;
  for (let i = 0; i < puffs; i += 1) {
    const a = rngFx() * TAU;
    const sp = 18 + rngFx() * 70;
    particles.spawn({
      kind: rngFx() < 0.3 ? 'streak' : 'dot',
      x: e.x + (rngFx() - 0.5) * e.r, y: e.y - 12 + (rngFx() - 0.5) * e.r,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 8,
      life: 0.35 + rngFx() * 0.45, size: 1.1 + rngFx() * 1.6,
      color: rngFx() < 0.55 ? '#8a7cf0' : rngFx() < 0.6 ? '#c9c2ff' : '#ffb24a',
      drag: 2.2, additive: rngFx() < 0.8,
    });
  }
  rings.push({ x: e.x, y: e.y - 10, r: e.r * 0.5, vr: 70, life: 0.26, maxLife: 0.26, width: 2, color: e.type === 'wisp' ? '159,243,238' : '255,214,138' });

  // Cinders: brutes always drop two, others roll against their drop chance.
  const chance = CFG.cinder.drop[e.type] || 0;
  const drops = e.type === 'brute' ? 2 : rngFx() < chance ? 1 : 0;
  for (let i = 0; i < drops; i += 1) spawnCinder(e.x, e.y);

  updateHud(true);
}

function collectCinder(c) {
  const C = CFG.cinder;
  game.combo = game.comboT > 0 ? Math.min(C.maxCombo, game.combo + 1) : 1;
  game.comboT = C.comboTime;
  const gain = Math.round(C.value * game.combo);
  game.score += gain;
  game.cinders += 1;
  game.warmth = Math.min(CFG.warmth.max, game.warmth + CFG.warmth.cinder);
  floaters.push({ x: c.x, y: c.y - 16, text: `+${gain}`, life: 0.7, maxLife: 0.7, color: game.combo >= 2 ? '#ffd98a' : '#ffe9c4' });
  rings.push({ x: c.x, y: c.y - 6, r: 3, vr: 60, life: 0.22, maxLife: 0.22, width: 1.8, color: '255,214,138' });
  shake.add(CFG.shake.cinder);
  cue('pickup', { pitch: 0.94 + game.combo * 0.07, volume: 0.85 });
  const count = reducedMotion() ? 4 : 8;
  for (let i = 0; i < count; i += 1) {
    const a = rngFx() * TAU;
    const sp = 20 + rngFx() * 50;
    particles.spawn({
      kind: 'dot', x: c.x, y: c.y - 6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 10,
      life: 0.3 + rngFx() * 0.3, size: 1 + rngFx() * 1.3, color: rngFx() < 0.5 ? '#ffb24a' : '#fff3d6', drag: 2.4,
    });
  }
  updateHud(true);
}

function hurtPlayer(dmg, nx, ny, force) {
  if (game.finishing > 0 || game.state !== 'play') return false;
  if (player.iframes > 0 || player.dashLeft > 0) return false;
  game.warmth = Math.max(0, game.warmth - dmg);
  player.iframes = CFG.player.iframes;
  player.hurtFlash = 0.3;
  player.vx = nx * force;
  player.vy = ny * force;
  game.hurtVignette = 1;
  shake.add(CFG.shake.hurt);
  cue('hurt', { volume: 0.9 });
  floaters.push({ x: player.x, y: player.y - 48, text: `-${dmg}`, life: 0.85, maxLife: 0.85, color: '#ff9a8e' });
  const count = reducedMotion() ? 5 : 11;
  for (let i = 0; i < count; i += 1) {
    const a = rngFx() * TAU;
    const sp = 26 + rngFx() * 70;
    particles.spawn({
      kind: rngFx() < 0.4 ? 'streak' : 'dot', x: player.x, y: player.y - 18,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.3 + rngFx() * 0.3,
      size: 1.2 + rngFx() * 1.4, color: rngFx() < 0.5 ? '#ff8f84' : '#ffb24a', drag: 2.4,
    });
  }
  updateHud(true);
  if (game.warmth <= 0) beginFinish(false);
  return true;
}

function spawnEnemy(type) {
  const T = CFG.types[type];
  const A = CFG.arena;
  let sx = A.cx;
  let sy = A.cy;
  let tx = A.cx;
  let ty = A.cy + 12;
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const a = game.rng() * TAU;
    sx = A.cx + Math.cos(a) * (A.rx + 10);
    sy = A.cy + Math.sin(a) * (A.ry + 8);
    tx = A.cx + Math.cos(a) * (A.rx - 16) * 0.82;
    ty = A.cy + Math.sin(a) * (A.ry - 8) * 0.82;
    if (ty < A.cy - A.ry + 14) ty = A.cy - A.ry + 22 + game.rng() * 8; // keep the spawn inside the snow clearing
    if (Math.hypot(tx - player.x, ty - player.y) > 46) break;
  }
  const speed = type === 'gloomling' ? T.speedMin + game.rng() * (T.speedMax - T.speedMin) : T.speed || 0;
  enemies.push({
    type, x: sx, y: sy, tx, ty, hp: T.hp, maxHp: T.hp, r: T.radius, speed,
    state: 'rise', t: CFG.spawnRise, flash: 0, kx: 0, ky: 0,
    attackCd: 0.8 + game.rng() * 0.8, chargeCd: 2.2 + game.rng() * 1.0,
    dirX: 0, dirY: 0, strafe: game.rng() < 0.5 ? -1 : 1,
    phase: game.rng() * TAU, trailT: 0, dead: false,
  });
}

function updateWaves(dt) {
  game.waveTimer += dt;
  if (game.phase === 'breather') {
    game.breatherTimer -= dt;
    if (game.breatherTimer <= 0) startNight(game.night + 1);
    return;
  }
  if (game.phase !== 'spawning' && game.phase !== 'clearing') return;

  if (game.queue.length > 0 && enemies.length < CFG.maxAlive) {
    game.spawnTimer -= dt;
    if (game.spawnTimer <= 0) {
      spawnEnemy(game.queue.shift());
      game.spawnTimer = CFG.spawnInterval * (0.85 + game.rng() * 0.3);
    }
  }
  if (game.phase === 'spawning' && game.queue.length === 0) game.phase = 'clearing';
  if (game.phase === 'spawning' && game.waveTimer >= CFG.waveCap) {
    game.queue.length = 0;
    game.phase = 'clearing';
  }
  if (game.phase !== 'clearing' || enemies.length > 0) return;

  // Night held.
  const cleared = game.night;
  game.nightsCleared = cleared;
  const bonus = CFG.score.waveClear * cleared;
  game.score += bonus;
  game.warmth = Math.min(CFG.warmth.max, game.warmth + 4);
  floaters.push({ x: CFG.ember.x, y: CFG.ember.y - 40, text: `Night held  +${bonus}`, life: 1.5, maxLife: 1.5, color: '#ffe2a8' });
  rings.push({ x: CFG.ember.x, y: CFG.ember.y - 6, r: 12, vr: 110, life: 0.5, maxLife: 0.5, width: 2.5, color: '255,196,110' });
  emitEmbers(CFG.ember.x, CFG.ember.y - 12, reducedMotion() ? 6 : 14, 26, 84);
  updateHud(true);
  if (cleared >= CFG.nights) {
    beginFinish(true);
    return;
  }
  game.phase = 'breather';
  game.breatherTimer = CFG.breather;
  ui.announce(`Night ${cleared} held. Get ready for night ${cleared + 1}.`);
}

function updateEnemies(dt) {
  const P = CFG.player;
  for (let i = enemies.length - 1; i >= 0; i -= 1) {
    const e = enemies[i];
    if (e.dead) continue;
    e.flash = Math.max(0, e.flash - dt);

    // Knockback from flares.
    if (e.kx !== 0 || e.ky !== 0) {
      e.x += e.kx * dt;
      e.y += e.ky * dt;
      const kd = Math.exp(-8 * dt);
      e.kx *= kd;
      e.ky *= kd;
      if (Math.abs(e.kx) < 1 && Math.abs(e.ky) < 1) {
        e.kx = 0;
        e.ky = 0;
      }
    }

    if (e.state === 'rise') {
      e.t -= dt;
      if (e.t <= 0) {
        e.x = e.tx;
        e.y = e.ty;
        e.state = 'active';
        e.attackCd = 0.7 + game.rng() * 0.8;
        if (e.type === 'brute') e.chargeCd = 2.0 + game.rng() * 0.6;
        const k = reducedMotion() ? 4 : 8;
        for (let s = 0; s < k; s += 1) {
          const a = rngFx() * TAU;
          particles.spawn({
            kind: 'dot', x: e.x + Math.cos(a) * e.r * 0.7, y: e.y + Math.sin(a) * e.r * 0.3,
            vx: Math.cos(a) * 24, vy: Math.sin(a) * 12 - 10, life: 0.32, size: 1.3,
            color: e.type === 'brute' ? '#ff8f84' : '#9c8cff', drag: 2.2,
          });
        }
      }
      continue;
    }

    const dx = player.x - e.x;
    const dy = player.y - e.y;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = dx / dist;
    const ny = dy / dist;
    let vx = 0;
    let vy = 0;
    let contact = true;
    const T = CFG.types[e.type];

    if (e.type === 'gloomling') {
      vx = nx * e.speed;
      vy = ny * e.speed;
      // Keep a little personal space so the swarm reads as a crowd, not a stack.
      let sx = 0;
      let sy = 0;
      for (const o of enemies) {
        if (o === e || o.dead || o.state === 'rise') continue;
        const ox = e.x - o.x;
        const oy = e.y - o.y;
        const d2 = ox * ox + oy * oy;
        const min = e.r + o.r + 3;
        if (d2 > 0.01 && d2 < min * min) {
          const d = Math.sqrt(d2);
          const push = (min - d) / min;
          sx += (ox / d) * push;
          sy += (oy / d) * push;
        }
      }
      vx += sx * 70;
      vy += sy * 70;
    } else if (e.type === 'wisp') {
      if (dist > T.keepFar) {
        vx = nx * T.speed;
        vy = ny * T.speed;
      } else if (dist < T.keepNear) {
        vx = -nx * T.speed;
        vy = -ny * T.speed;
      } else {
        vx = -ny * T.speed * 0.6 * e.strafe;
        vy = nx * T.speed * 0.6 * e.strafe;
      }
      e.attackCd -= dt;
      if (e.attackCd <= 0 && dist < 175) {
        e.attackCd = T.boltEvery * (0.85 + game.rng() * 0.3);
        const lead = 0.12;
        const tx = player.x + player.vx * lead - e.x;
        const ty = player.y - 12 + player.vy * lead - (e.y - 16);
        const tl = Math.hypot(tx, ty) || 1;
        bolts.push({ x: e.x, y: e.y - 16, vx: (tx / tl) * T.boltSpeed, vy: (ty / tl) * T.boltSpeed, life: T.boltLife, trailT: 0 });
        rings.push({ x: e.x, y: e.y - 16, r: 3, vr: 46, life: 0.2, maxLife: 0.2, width: 1.6, color: '159,243,238' });
      }
      contact = false; // the wisp never touches the Keeper; its bolts are the threat
    } else if (e.type === 'brute') {
      if (e.state === 'active') {
        vx = nx * T.speed;
        vy = ny * T.speed;
        e.chargeCd -= dt;
        if (e.chargeCd <= 0 && dist < T.chargeRange && dist > 14) {
          e.state = 'chargeTell';
          e.t = T.chargeTell;
          e.dirX = nx;
          e.dirY = ny;
          rings.push({ x: e.x, y: e.y - 8, r: 8, vr: 70, life: 0.3, maxLife: 0.3, width: 2.5, color: '255,110,96' });
        }
      } else if (e.state === 'chargeTell') {
        e.t -= dt;
        if (e.t > 0.45) {
          e.dirX = nx;
          e.dirY = ny;
        }
        vx = 0;
        vy = 0;
        if (e.t <= 0) {
          e.state = 'charging';
          e.t = T.chargeTime;
          shake.add(0.16);
          cue('horn', { volume: 0.32, pitch: 1.9 });
        }
      } else if (e.state === 'charging') {
        e.t -= dt;
        vx = e.dirX * T.chargeSpeed;
        vy = e.dirY * T.chargeSpeed;
        if (game.tick % 4 === 0) {
          particles.spawn({
            kind: 'dot', x: e.x + (rngFx() - 0.5) * 14, y: e.y + (rngFx() - 0.5) * 6,
            vx: -e.dirX * 30, vy: -e.dirY * 30, life: 0.3, size: 1.8, color: '#8fa2d8', drag: 2, additive: false,
          });
        }
        if (e.t <= 0) {
          e.state = 'recover';
          e.t = T.recoverTime;
        }
      } else if (e.state === 'recover') {
        e.t -= dt;
        if (e.t <= 0) {
          e.state = 'active';
          e.chargeCd = T.chargeEvery + game.rng() * 0.8;
        }
      }
      contact = e.state === 'active' || e.state === 'charging';
    }

    const px = e.x;
    const py = e.y;
    e.x += vx * dt;
    e.y += vy * dt;
    const hitWall = constrain(e, e.r * 0.45, e.r * 0.35);
    if (hitWall) {
      if (e.type === 'brute' && e.state === 'charging') {
        e.state = 'recover';
        e.t = T.recoverTime;
        shake.add(0.2);
        for (let s = 0; s < 8; s += 1) {
          const a = rngFx() * TAU;
          particles.spawn({
            kind: 'dot', x: e.x, y: e.y, vx: Math.cos(a) * 50, vy: Math.sin(a) * 22 - 10,
            life: 0.4, size: 2, color: '#cdd8f5', drag: 2.4, additive: false,
          });
        }
      }
      void px;
      void py;
    }

    if (contact && dist < e.r + P.radius) {
      const bruting = e.type === 'brute' && e.state === 'charging';
      if (hurtPlayer(T.dmg, nx, ny, T.knock) && bruting) {
        e.state = 'recover';
        e.t = T.recoverTime;
      }
    }
  }
}

function updateBolts(dt) {
  for (let i = bolts.length - 1; i >= 0; i -= 1) {
    const b = bolts[i];
    b.life -= dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.trailT -= dt;
    if (b.trailT <= 0) {
      b.trailT = 0.045;
      particles.spawn({
        kind: 'dot', x: b.x + (rngFx() - 0.5) * 3, y: b.y + (rngFx() - 0.5) * 3,
        vx: -b.vx * 0.15, vy: -b.vy * 0.15, life: 0.26, size: 1.4, color: '#6fe3e0', drag: 1.5,
      });
    }
    const dx = player.x - b.x;
    const dy = (player.y - 14) - b.y;
    if (dx * dx + dy * dy < 81) {
      const d = Math.hypot(dx, dy) || 1;
      if (hurtPlayer(CFG.types.wisp.dmg, -dx / d, -dy / d, CFG.types.wisp.knock)) {
        bolts.splice(i, 1);
        continue;
      }
    }
    if (b.life <= 0 || arenaK(b.x, b.y) > 1.02) {
      bolts.splice(i, 1);
      for (let s = 0; s < 4; s += 1) {
        const a = rngFx() * TAU;
        particles.spawn({
          kind: 'dot', x: b.x, y: b.y, vx: Math.cos(a) * 26, vy: Math.sin(a) * 26,
          life: 0.24, size: 1.2, color: '#9ff3ee', drag: 2.2,
        });
      }
    }
  }
}

function updateCinders(dt) {
  const C = CFG.cinder;
  for (let i = cinders.length - 1; i >= 0; i -= 1) {
    const c = cinders[i];
    c.life -= dt;
    if (c.life <= 0) {
      cinders.splice(i, 1);
      continue;
    }
    const dx = player.x - c.x;
    const dy = player.y - 12 - c.y;
    const dist = Math.hypot(dx, dy) || 1;
    if (dist < C.pickup + 4) {
      cinders.splice(i, 1);
      collectCinder(c);
      continue;
    }
    if (dist < C.magnet) {
      const pull = 70 + (C.magnet - dist) * 7;
      c.x += (dx / dist) * pull * dt;
      c.y += (dy / dist) * pull * dt;
    } else {
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      const fr = Math.exp(-6 * dt);
      c.vx *= fr;
      c.vy *= fr;
    }
    constrain(c, 8, 5);
  }
}

function updateFx(dt) {
  if (game.swing) {
    game.swing.t += dt;
    if (game.swing.t >= game.swing.dur) game.swing = null;
  }
  if (game.banner) {
    game.banner.life -= dt;
    if (game.banner.life <= 0 && game.finishing <= 0) game.banner = null;
  }
  for (let i = rings.length - 1; i >= 0; i -= 1) {
    const r = rings[i];
    r.life -= dt;
    r.r += r.vr * dt;
    if (r.life <= 0) rings.splice(i, 1);
  }
  for (let i = ghosts.length - 1; i >= 0; i -= 1) {
    ghosts[i].life -= dt;
    if (ghosts[i].life <= 0) ghosts.splice(i, 1);
  }
  for (let i = floaters.length - 1; i >= 0; i -= 1) {
    const f = floaters[i];
    f.life -= dt;
    f.y -= 16 * dt;
    if (f.life <= 0) floaters.splice(i, 1);
  }
}

function simulate(dt) {
  if (game.buffers.primary > 0) game.buffers.primary = Math.max(0, game.buffers.primary - dt);
  if (game.buffers.dash > 0) game.buffers.dash = Math.max(0, game.buffers.dash - dt);
  game.flareCd = Math.max(0, game.flareCd - dt);
  player.dashCd = Math.max(0, player.dashCd - dt);
  player.iframes = Math.max(0, player.iframes - dt);
  player.hurtFlash = Math.max(0, player.hurtFlash - dt);
  game.hurtVignette = Math.max(0, game.hurtVignette - dt * 2.2);

  if (game.comboT > 0) {
    game.comboT = Math.max(0, game.comboT - dt);
    if (game.comboT === 0 && game.combo > 1) game.combo = 1;
  }

  updatePlayer(dt);
  if (game.buffers.primary > 0 && game.flareCd <= 0) fireFlare();
  updateWaves(dt);
  if (game.finishing > 0) return;
  updateEnemies(dt);
  updateBolts(dt);
  updateCinders(dt);
  updateFx(dt);
  particles.update(dt);
  shake.update(dt);

  // Embers lifting off the Last Ember.
  game.emitTimer -= dt;
  if (game.emitTimer <= 0) {
    game.emitTimer = reducedMotion() ? 0.34 : 0.11;
    particles.spawn({
      kind: 'dot',
      x: CFG.ember.x + (rngFx() - 0.5) * 18, y: CFG.ember.y - 10 + rngFx() * 6,
      vx: (rngFx() - 0.5) * 10, vy: -12 - rngFx() * 16,
      life: 0.8 + rngFx() * 0.8, size: 1 + rngFx() * 1.2,
      color: rngFx() < 0.5 ? '#ffb24a' : '#ffe2a6', drag: 0.4,
    });
  }

  if (game.hintLeft > 0) {
    game.hintLeft = Math.max(0, game.hintLeft - dt);
    if (game.hintLeft === 0) updateHud(true);
  }
}

function fixedStep(dt) {
  game.tick += 1;
  input.update();
  handleStateKeys();
  if (game.state === 'play') {
    capturePlayInput();
    if (game.finishing > 0) {
      game.finishing -= dt;
      updateFx(dt);
      particles.update(dt);
      shake.update(dt);
      if (game.finishing <= 0) completeResults();
    } else if (game.hitStop > 0) {
      game.hitStop -= dt; // freeze the world for a few frames on a connect
    } else {
      simulate(dt);
    }
  }
  input.endStep();
}

// ── Rendering ────────────────────────────────────────────────────────────────

function updateHud(force = false) {
  if (!force && game.hudAt >= 0 && game.clock - game.hudAt < 0.1 && game.state === 'play') return;
  game.hudAt = game.clock;
  const allUsed = game.verbs.move && game.verbs.primary && game.verbs.dash;
  let hint = '';
  if (game.state === 'play' && game.hintLeft > 0 && !allUsed && game.finishing <= 0) {
    hint = input.touchMode
      ? 'Stick to move · Flare cuts shadows and bolts · Dash through danger'
      : 'WASD move · Space flare · Shift dash · Esc pause';
  }
  ui.setHud({
    warmth: game.warmth,
    night: Math.min(game.night, CFG.nights),
    totalNights: CFG.nights,
    score: game.score,
    combo: game.combo,
    comboT: game.comboT / CFG.cinder.comboTime,
    flare: 1 - clamp(game.flareCd / CFG.flare.cooldown, 0, 1),
    dash: 1 - clamp(player.dashCd / CFG.player.dashCooldown, 0, 1),
    hint,
  });
}

function drawBackdrop() {
  if (art.backdrop) ctx.drawImage(art.backdrop, 0, 0, VIEW_W, VIEW_H);
  else ctx.drawImage(fallbackBackdrop, 0, 0, VIEW_W, VIEW_H);
}

function flamePath(x, y, halfW, height, sway) {
  ctx.beginPath();
  ctx.moveTo(x, y - height);
  ctx.bezierCurveTo(x + halfW * 0.5 + sway, y - height * 0.62, x + halfW * 1.15, y - height * 0.32, x + halfW * 0.72, y - height * 0.12);
  ctx.quadraticCurveTo(x + halfW * 0.45, y + 2, x, y + 2);
  ctx.quadraticCurveTo(x - halfW * 0.45, y + 2, x - halfW * 0.72, y - height * 0.12);
  ctx.bezierCurveTo(x - halfW * 1.15, y - height * 0.32, x - halfW * 0.5 + sway, y - height * 0.62, x, y - height);
  ctx.closePath();
}

function drawEmber(clock) {
  const E = CFG.ember;
  const reduced = reducedMotion();
  const t = reduced ? 0 : clock;
  const fl = reduced ? 0.86 : 0.82 + 0.1 * Math.sin(t * 9.3) + 0.05 * Math.sin(t * 15.7 + 1.2) + 0.03 * Math.sin(t * 23.1);
  const sway = reduced ? 0.4 : Math.sin(t * 5.3) * 1.3 + Math.sin(t * 8.1) * 0.5;

  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.3 * fl;
  ctx.drawImage(GLOW.amber, E.x - 112, E.y - 86, 224, 168);
  ctx.globalAlpha = 0.82 * fl;
  ctx.drawImage(GLOW.gold, E.x - 34, E.y - 42, 68, 68);
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = 'rgba(255,132,48,0.88)';
  flamePath(E.x, E.y - 1, 12, 25 + fl * 3, sway);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,192,92,0.95)';
  flamePath(E.x + sway * 0.35, E.y - 2, 7.5, 17 + fl * 2, sway * 0.7);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,247,224,0.98)';
  flamePath(E.x + sway * 0.2, E.y - 3, 3.6, 9, sway * 0.4);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

function drawShadow(x, y, rx, ry) {
  ctx.fillStyle = 'rgba(4,6,16,0.44)';
  ctx.beginPath();
  ctx.ellipse(Math.round(x), Math.round(y), rx, ry, 0, 0, TAU);
  ctx.fill();
}

function drawTelegraphs(clock) {
  for (const e of enemies) {
    if (e.dead) continue;
    if (e.state === 'rise') {
      const p = clamp(1 - e.t / CFG.spawnRise, 0, 1);
      const rx = 4 + e.r * 1.7 * easeOutCubic(p);
      const ry = rx * 0.42;
      const col = e.type === 'brute' ? '255,104,86' : e.type === 'wisp' ? '140,235,230' : '156,140,255';
      ctx.fillStyle = 'rgba(6,8,24,0.62)';
      ctx.beginPath();
      ctx.ellipse(Math.round(e.tx), Math.round(e.ty), rx, ry, 0, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(${col},${(0.45 + 0.4 * Math.sin(clock * 14 + e.phase)).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(Math.round(e.tx), Math.round(e.ty), rx, ry, 0, 0, TAU);
      ctx.stroke();
      if (p > 0.55) {
        ctx.globalAlpha = clamp((p - 0.55) / 0.3, 0, 1);
        ctx.fillStyle = 'rgba(190,250,248,0.95)';
        ctx.fillRect(Math.round(e.tx) - 4, Math.round(e.ty - 9), 2, 2);
        ctx.fillRect(Math.round(e.tx) + 2, Math.round(e.ty - 9), 2, 2);
        ctx.globalAlpha = 1;
      }
      ctx.globalCompositeOperation = 'source-over';
    } else if (e.type === 'brute' && e.state === 'chargeTell') {
      const e2 = e;
      const blink = 0.42 + 0.36 * Math.sin(clock * 20);
      const len = 82;
      const x0 = Math.round(e2.x);
      const y0 = Math.round(e2.y - 4);
      const x1 = Math.round(e2.x + e2.dirX * len);
      const y1 = Math.round(e2.y + e2.dirY * len);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(255,96,84,${blink.toFixed(3)})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = `rgba(255,120,100,${(0.5 + blink * 0.4).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(x1, y1, 9, 4, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
}

function drawCinder(c, clock) {
  const reduced = reducedMotion();
  const bob = reduced ? 0 : Math.sin(clock * 3.4 + c.phase) * 1.6;
  const x = Math.round(c.x);
  const y = Math.round(c.y + bob);
  const fade = c.life < 1.4 ? 0.45 + 0.55 * Math.abs(Math.sin(clock * 12)) : 1;
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.75 * fade;
  ctx.drawImage(GLOW.gold, x - 13, y - 22, 26, 26);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = fade;
  if (art.cinder) ctx.drawImage(art.cinder, x - 5, y - 13, 10, 12);
  else {
    ctx.fillStyle = '#ffb24a';
    ctx.fillRect(x - 2, y - 8, 4, 5);
    ctx.fillStyle = '#fff3d6';
    ctx.fillRect(x - 1, y - 7, 2, 2);
  }
  ctx.globalAlpha = 1;
}

function drawEnemy(e, clock) {
  const reduced = reducedMotion();
  const x = Math.round(e.x);
  const y = Math.round(e.y);

  if (e.type === 'wisp') {
    const bob = reduced ? 0 : Math.sin(clock * 2.6 + e.phase) * 3;
    const oy = y + Math.round(bob);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = reduced ? 0.42 : 0.48 + 0.1 * Math.sin(clock * 4 + e.phase);
    ctx.drawImage(GLOW.teal, x - 22, oy - 38, 44, 44);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    if (art.wisp) ctx.drawImage(art.wisp, x - 7, oy - 30, 13, 30);
    else {
      ctx.fillStyle = '#6fe3e0';
      ctx.beginPath();
      ctx.moveTo(x, oy - 30);
      ctx.lineTo(x + 6, oy - 12);
      ctx.lineTo(x, oy - 4);
      ctx.lineTo(x - 6, oy - 12);
      ctx.closePath();
      ctx.fill();
    }
    if (e.attackCd < 0.5) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 1 - e.attackCd / 0.5;
      ctx.drawImage(GLOW.teal, x - 9, oy - 25, 18, 18);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
  } else if (e.type === 'brute') {
    if (e.state === 'charging') {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.3;
      ctx.drawImage(GLOW.red, x - 40, y - 62, 80, 72);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    if (art.brute) ctx.drawImage(art.brute, x - 30, y - 53, 60, 58);
    else {
      ctx.fillStyle = '#1c2348';
      ctx.beginPath();
      ctx.ellipse(x, y - 26, 24, 26, 0, 0, TAU);
      ctx.fill();
    }
    // Health bar once damaged.
    if (e.hp < e.maxHp) {
      const bw = 36;
      const k = clamp(e.hp / e.maxHp, 0, 1);
      ctx.fillStyle = 'rgba(6,8,22,0.78)';
      ctx.fillRect(x - bw / 2 - 1, y - 68, bw + 2, 6);
      ctx.fillStyle = k > 0.4 ? '#ff8a3d' : '#ff6a5c';
      ctx.fillRect(x - bw / 2, y - 67, Math.max(1, Math.round(bw * k)), 4);
    }
    // Telegraph marker: pulsing red diamond above the head.
    if (e.state === 'chargeTell') {
      const pulse = reduced ? 1 : 0.65 + 0.35 * Math.sin(clock * 20);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = pulse;
      ctx.translate(x, y - 76);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#ff8f84';
      ctx.fillRect(-3.2, -3.2, 6.4, 6.4);
      ctx.restore();
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    if (e.flash > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = clamp(e.flash / 0.09, 0, 1) * 0.55;
      ctx.drawImage(GLOW.cream, x - 32, y - 58, 64, 64);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
  } else {
    if (art.gloomling) ctx.drawImage(art.gloomling, x - 12, y - 22, 24, 24);
    else {
      ctx.fillStyle = '#121736';
      ctx.beginPath();
      ctx.ellipse(x, y - 10, 10, 11, 0, 0, TAU);
      ctx.fill();
    }
    // Bright eyes that catch the firelight.
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.85;
    ctx.drawImage(GLOW.teal, x - 12, y - 24, 24, 20);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#b9f7f3';
    ctx.fillRect(x - 5, y - 14, 2, 2);
    ctx.fillRect(x + 3, y - 14, 2, 2);
    if (e.flash > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = clamp(e.flash / 0.09, 0, 1) * 0.6;
      ctx.drawImage(GLOW.cream, x - 16, y - 26, 32, 32);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
  }
}

function drawGhosts() {
  if (ghosts.length === 0 || !art.keeper) return;
  ctx.globalCompositeOperation = 'lighter';
  for (const g of ghosts) {
    const k = clamp(g.life / g.maxLife, 0, 1);
    ctx.globalAlpha = k * 0.3;
    ctx.save();
    ctx.translate(Math.round(g.x), Math.round(g.y));
    ctx.scale(g.faceX < 0 ? -1 : 1, 1);
    ctx.drawImage(art.keeper, -15, -42, 30, 46);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

function drawPlayer(clock) {
  const reduced = reducedMotion();
  const blink = player.iframes > 0 && player.dashLeft <= 0 && Math.floor(player.iframes * 14) % 2 === 0;
  const bob = reduced ? 0 : Math.sin(clock * 3.1) * 0.8;
  const x = Math.round(player.x);
  const y = Math.round(player.y + bob);
  const fx = x + player.faceX * 9;
  const fy = y - 27;

  // Lantern glow ahead of the Keeper.
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = reduced ? 0.34 : 0.4 + Math.sin(clock * 5.2) * 0.06;
  ctx.drawImage(GLOW.amber, fx - 30, fy - 30, 60, 60);
  ctx.globalAlpha = 0.75;
  ctx.drawImage(GLOW.cream, fx - 9, fy - 9, 18, 18);
  if (player.hurtFlash > 0) {
    ctx.globalAlpha = clamp(player.hurtFlash / 0.3, 0, 1) * 0.6;
    ctx.drawImage(GLOW.red, x - 26, y - 46, 52, 52);
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';

  if (!blink) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(player.faceX < 0 ? -1 : 1, 1);
    if (art.keeper) ctx.drawImage(art.keeper, -15, -42, 30, 46);
    else {
      ctx.fillStyle = '#3c2a5c';
      ctx.beginPath();
      ctx.moveTo(-9, 0);
      ctx.lineTo(-6, -24);
      ctx.lineTo(0, -36);
      ctx.lineTo(7, -24);
      ctx.lineTo(10, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffb24a';
      ctx.fillRect(8, -30, 3, 5);
    }
    ctx.restore();
  }
}

function drawBolts(clock) {
  for (const b of bolts) {
    const x = Math.round(b.x);
    const y = Math.round(b.y);
    const pulse = reducedMotion() ? 1 : 0.85 + 0.15 * Math.sin(clock * 16 + b.x);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.7 * pulse;
    ctx.drawImage(GLOW.teal, x - 13, y - 13, 26, 26);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#d9fbf8';
    ctx.fillRect(x - 2, y - 2, 4, 4);
    ctx.fillStyle = '#6fe3e0';
    ctx.fillRect(x - 3, y - 1, 6, 2);
    ctx.fillRect(x - 1, y - 3, 2, 6);
  }
}

function drawSwing() {
  const s = game.swing;
  if (!s) return;
  const k = clamp(s.t / s.dur, 0, 1);
  const head = clamp(k * 1.18, 0, 1);
  const a0 = s.ang - CFG.flare.arc / 2;
  const a1 = a0 + CFG.flare.arc * easeOutCubic(head);
  const fade = 1 - k;
  const cx = Math.round(s.x);
  const cy = Math.round(s.y - 11);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.strokeStyle = `rgba(255,150,60,${(0.42 * fade).toFixed(3)})`;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, 32, a0, a1);
  ctx.stroke();
  ctx.strokeStyle = `rgba(255,214,138,${(0.85 * fade).toFixed(3)})`;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 36, a0, a1);
  ctx.stroke();
  ctx.strokeStyle = `rgba(255,246,224,${(0.95 * fade).toFixed(3)})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 40, a0 + (a1 - a0) * 0.35, a1);
  ctx.stroke();
  // Bright leading tip.
  ctx.fillStyle = `rgba(255,250,235,${(0.9 * fade).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(cx + Math.cos(a1) * 37, cy + Math.sin(a1) * 37, 2.6, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawRings() {
  if (rings.length === 0) return;
  ctx.globalCompositeOperation = 'lighter';
  for (const r of rings) {
    const k = clamp(r.life / r.maxLife, 0, 1);
    ctx.globalAlpha = k * 0.85;
    ctx.strokeStyle = `rgba(${r.color},1)`;
    ctx.lineWidth = r.width * (0.5 + k * 0.5);
    ctx.beginPath();
    ctx.ellipse(Math.round(r.x), Math.round(r.y), Math.max(1, r.r), Math.max(1, r.r * 0.62), 0, 0, TAU);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

function drawFloaters() {
  if (floaters.length === 0) return;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 10px ui-monospace, Menlo, Consolas, monospace';
  for (const f of floaters) {
    const k = clamp(f.life / f.maxLife, 0, 1);
    ctx.globalAlpha = Math.min(1, k * 1.6);
    ctx.fillStyle = 'rgba(6,8,22,0.9)';
    ctx.fillText(f.text, Math.round(f.x) + 1, Math.round(f.y) + 1);
    ctx.fillStyle = f.color || '#ffe2a8';
    ctx.fillText(f.text, Math.round(f.x), Math.round(f.y));
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'start';
  ctx.textBaseline = 'alphabetic';
}

const drawList = [];

function drawWorld(clock) {
  drawTelegraphs(clock);

  // Ground shadows.
  for (const e of enemies) {
    if (!e.dead && e.state !== 'rise') drawShadow(e.x, e.y, e.r * 1.15, e.r * 0.42);
  }
  drawShadow(player.x, player.y, 11, 4.2);

  // Cinders glow on the snow under the fighters.
  for (const c of cinders) drawCinder(c, clock);
  drawGhosts();

  // Entities sorted back-to-front by their feet.
  drawList.length = 0;
  for (const e of enemies) {
    if (!e.dead && e.state !== 'rise') drawList.push({ y: e.y, kind: 1, ref: e });
  }
  drawList.push({ y: CFG.ember.y + 1, kind: 0, ref: null });
  drawList.push({ y: player.y, kind: 2, ref: null });
  drawList.sort((a, b) => a.y - b.y);
  for (const item of drawList) {
    if (item.kind === 0) drawEmber(clock);
    else if (item.kind === 1) drawEnemy(item.ref, clock);
    else drawPlayer(clock);
  }

  drawSwing();
  drawBolts(clock);
  particles.draw(ctx);
  drawRings();
  drawFloaters();
}

function drawTitleScene(clock) {
  const reduced = reducedMotion();
  const t = reduced ? clock * 0.25 : clock;

  if (art.keyart) {
    ctx.drawImage(art.keyart, 0, 0, VIEW_W, VIEW_H);
  } else {
    drawBackdrop();
    drawEmber(clock);
  }

  // Darken the key art so the DOM wordmark stays readable.
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, 'rgba(5,7,20,0.74)');
  g.addColorStop(0.42, 'rgba(5,7,20,0.36)');
  g.addColorStop(1, 'rgba(5,7,20,0.8)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Warm pulse from the ember in the key art.
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = reduced ? 0.14 : 0.18 + 0.05 * Math.sin(t * 2.4);
  ctx.drawImage(GLOW.amber, 241 - 78, 158 - 78, 156, 156);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;

  // Embers drifting up the whole frame.
  for (const e of titleEmbers) {
    const y = ((e.y - t * e.sp) % VIEW_H + VIEW_H) % VIEW_H;
    const x = e.x + Math.sin(t * e.sw + e.ph) * e.amp;
    const flick = reduced ? 0.6 : 0.55 + 0.4 * Math.sin(t * 3.1 + e.ph);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.5 * flick;
    ctx.drawImage(GLOW.gold, Math.round(x) - 5, Math.round(y) - 5, 10, 10);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = Math.min(1, 0.5 + flick * 0.5);
    ctx.fillStyle = e.size > 3 ? '#ffe2a6' : '#ffb24a';
    ctx.fillRect(Math.round(x), Math.round(y), e.size > 3 ? 2 : 1, e.size > 3 ? 2 : 1);
  }
  ctx.globalAlpha = 1;
}

function drawBanner() {
  const b = game.banner;
  if (!b || b.life <= 0) return;
  const age = b.maxLife - b.life;
  const a = Math.min(1, age / 0.22) * Math.min(1, b.life / 0.45);
  const rise = (1 - Math.min(1, age / 0.3)) * 4;
  const hot = b.text === 'DAWN BREAKS';
  ctx.save();
  ctx.globalAlpha = a;
  const band = ctx.createLinearGradient(0, 48, 0, 96);
  band.addColorStop(0, 'rgba(5,7,20,0)');
  band.addColorStop(0.35, hot ? 'rgba(70,44,18,0.66)' : 'rgba(5,7,20,0.62)');
  band.addColorStop(0.72, hot ? 'rgba(70,44,18,0.4)' : 'rgba(5,7,20,0.4)');
  band.addColorStop(1, 'rgba(5,7,20,0)');
  ctx.fillStyle = band;
  ctx.fillRect(0, 46, VIEW_W, 52);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 18px Georgia, "Times New Roman", serif';
  ctx.fillStyle = 'rgba(5,7,20,0.92)';
  ctx.fillText(b.text, 242, 68 - rise + 1);
  ctx.fillStyle = hot ? '#fff3d6' : '#ffe2a8';
  ctx.fillText(b.text, 241, 68 - rise);
  ctx.font = '700 8px ui-monospace, Menlo, Consolas, monospace';
  ctx.fillStyle = 'rgba(5,7,20,0.9)';
  ctx.fillText(b.sub.split('').join('\u200a'), 241, 86 - rise + 1);
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(b.sub.split('').join('\u200a'), 241, 86 - rise);
  ctx.restore();
}

function render(dt, clock) {
  game.clock = clock;
  const sh = shake.offset(Math.floor(clock * 60), shakeDisabled(), 8);
  ctx.save();
  ctx.translate(sh.x, sh.y);
  if (game.inRun) {
    drawBackdrop();
    drawWorld(clock);
  } else {
    drawTitleScene(clock);
  }
  ctx.restore();

  ctx.drawImage(vignette, 0, 0);

  // Low warmth: a cold pulse creeping in from the edges.
  if (game.state === 'play' && game.inRun && game.warmth <= CFG.warmth.low && game.finishing <= 0) {
    const k = 1 - game.warmth / CFG.warmth.low;
    ctx.globalAlpha = reducedMotion() ? 0.16 : 0.12 + k * 0.16 + 0.06 * Math.sin(clock * 6);
    ctx.drawImage(vignetteCold, 0, 0);
    ctx.globalAlpha = 1;
  }

  // Hit flash.
  if (game.hurtVignette > 0) {
    ctx.globalAlpha = clamp(game.hurtVignette, 0, 1) * 0.8;
    ctx.drawImage(vignetteHurt, 0, 0);
    ctx.globalAlpha = 1;
  }

  // Finish beats: dawn bloom on a win, a dark fade on a loss.
  if (game.finishing > 0) {
    const beat = game.finishWin ? CFG.finishBeat.win : CFG.finishBeat.lose;
    const k = clamp(1 - game.finishing / beat, 0, 1);
    if (game.finishWin) {
      ctx.fillStyle = `rgba(255,238,196,${(0.25 * k + 0.35 * Math.sin(k * Math.PI)).toFixed(3)})`;
    } else {
      ctx.fillStyle = `rgba(6,8,20,${(0.5 * k).toFixed(3)})`;
    }
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  drawBanner();
  updateHud(false);
  if (game.state === 'title' && !game.ready) game.ready = true;
}

// ── Test hook (used by scripted playtests; keep it accurate) ─────────────────

window.__aq3 = {
  get ready() { return game.ready; },
  get state() { return game.state; },
  get paused() { return game.state === 'pause' || game.state === 'settings' || game.state === 'howto' || game.state === 'results'; },
  get snapshot() {
    return {
      state: game.state,
      wave: game.night,
      nights: game.nightsCleared,
      phase: game.phase,
      score: game.score,
      warmth: Math.round(game.warmth),
      enemies: enemies.length,
      cinders: game.cinders,
      combo: game.combo,
      playerX: Math.round(player.x),
      playerY: Math.round(player.y),
      best: save.best,
    };
  },
  start() { startRun(); },
  press(action, down = true) { return input.setVirtual(action, down); },
  setVirtual(action, down = true) { return input.setVirtual(action, down); },
  win() {
    if (game.state === 'play' && game.finishing <= 0) beginFinish(true);
  },
  lose() {
    if (game.state === 'play' && game.finishing <= 0) {
      game.warmth = 0;
      beginFinish(false);
    }
  },
};

// ── Boot sequence ────────────────────────────────────────────────────────────

const loop = createLoop({ fixed: fixedStep, render });

function onVisibility() {
  if (document.hidden) {
    if (game.state === 'play') pauseGame();
    audio.suspend();
  } else if (game.state !== 'pause' && game.state !== 'settings' && game.state !== 'howto') {
    audio.resume();
  }
  if (!document.hidden) loop.resetClock();
}

function boot() {
  loadSave();
  applyComfortClass();
  ui.setSettings(settings);
  audio.setVolumes(settings);
  ui.setBoot(0);
  loop.start();

  assets.loadAll((loaded, total) => {
    ui.setBoot(total > 0 ? loaded / total : 1);
  }).then(() => {
    captureArt();
    ui.setBoot(null);
    showTitle();
  }).catch((err) => {
    console.error('[aq3] boot failed:', err);
    bootFail('The lantern could not be lit. Reload the page to try again.');
  });

  document.addEventListener('visibilitychange', onVisibility);
}

boot();
