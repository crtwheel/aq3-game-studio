// main.js — Clockwork Knight: a precision platformer built on the AQ-3 2D starter.
// Kept from the starter: boot, fixed-step loop, settings/save, input/audio/assets
// plumbing, DOM screens, particles/shake, test hook. Rewritten for a side-view
// platformer: gravity, jump, dash, twelve single-screen rooms, hazards, timer.

import {
  VIEW_W, VIEW_H, clamp, lerp, easeOutCubic, mulberry32,
  createStage, createLoop, createParticles, createShake,
} from './engine.js';
import { createInput } from './input.js';
import { createAssets } from './assets.js';
import { createAudio } from './audio.js';
import { createUI } from './ui.js';

const TITLE = 'Clockwork Knight';
const SLUG = 'clockwork-knight';
const SAVE_KEY = `aq3.${SLUG}.save.v1`;
const SETTINGS_KEY = `aq3.${SLUG}.settings.v1`;
const FLOORS = 12;

// ── Tuning ───────────────────────────────────────────────────────────────────

const CFG = {
  timeLimit: 240,
  maxFall: 380,
  gravityRise: 950,
  gravityHoldMul: 0.8,
  gravityFall: 1350,
  jumpVel: 280,
  releaseCut: -140,
  jumpBuffer: 0.12,
  coyote: 0.10,
  move: { speed: 150, accel: 1400, airMul: 0.7, friction: 14, airDrag: 1.1 },
  dash: { speed: 320, time: 0.16, cooldown: 0.35, grace: 0.06, buffer: 0.12 },
  respawn: 0.4,
  iFrames: 0.8,
  crumbleDelay: 0.55,
  crumbleRespawn: 2.5,
  player: { halfW: 5, height: 18, center: 9 },
  pickupRadius: 18,
  clearTime: 0.26,
  finishTime: 0.7,
  shake: { dash: 0.07, land: 0.06, death: 0.35, shard: 0.12, clear: 0.15, finish: 0.3, crumble: 0.06 },
  hintShow: 6,
  ranks: [
    { name: 'Gold cog', max: 100 },
    { name: 'Silver cog', max: 135 },
    { name: 'Bronze cog', max: 180 },
    { name: 'Brass cog', max: Infinity },
  ],
};

// One teaching hint per early floor (aaa-craft D15): <= 64 chars, shown once,
// and hidden as soon as the verb it teaches has been used.
const HINTS = [
  { key: 'jump', text: 'Space — jump. Hold for height.', touch: 'Tap JUMP — hold for height.' },
  { key: 'dash', text: 'Shift — dash straight through saws.', touch: 'Tap DASH — slip through saws.' },
  { key: null, text: 'Crumble plates fall — keep moving.', touch: 'Crumble plates fall — keep moving.' },
  { key: 'dash', text: 'Clock hands sting — dash or wait.', touch: 'Clock hands sting — dash or wait.' },
  { key: null, text: 'The gear carries you across.', touch: 'The gear carries you across.' },
  { key: 'dash', text: 'Ride the lift, then dash the saw.', touch: 'Ride the lift, then dash the saw.' },
];

// The next concrete goal shown on the results screen (aaa-craft D43).
function nextGoalFor(win, time, rank, shards) {
  if (!win) {
    const floor = game.floor + 1;
    return { text: `Next: reach the bell — floor ${floor} of ${FLOORS}`, value: clamp(floor / FLOORS, 0, 1) };
  }
  if (rank === 'Gold cog') {
    if (shards < FLOORS) return { text: `Next: every shard — ${shards} / ${FLOORS}`, value: shards / FLOORS };
    return { text: `Next: beat your best — ${formatTime(time)}`, value: 1 };
  }
  const order = ['Brass cog', 'Bronze cog', 'Silver cog', 'Gold cog'];
  const next = order[Math.min(order.length - 1, order.indexOf(rank) + 1)];
  const rec = CFG.ranks.find((r) => r.name === next);
  const thr = rec && Number.isFinite(rec.max) ? rec.max : 100;
  return { text: `Next: ${next} under ${formatTime(thr).replace(/\.0$/, '')}`, value: clamp(thr / Math.max(time, 1), 0, 1) };
}

// ── Rooms: twelve single-screen floors (480x270 logic) ───────────────────────
// solids/spikes/crumbles: [x, y, w, h]  ·  movers: from (x,y) to (toX,toY)
// saws: patrol (x1,y1) -> (x2,y2)  ·  hands: pivot (x,y), length, speed, phase
// exit: trigger rect matching the clock door  ·  shard: centre point

const ROOMS = [
  {
    name: 'The Gate',
    start: { x: 54, y: 252 },
    solids: [[0, 252, 480, 18], [176, 214, 72, 12], [288, 176, 72, 12], [400, 140, 80, 12]],
    exit: { x: 436, y: 106, w: 26, h: 34 },
    shard: { x: 212, y: 200 },
  },
  {
    name: 'First Teeth',
    start: { x: 40, y: 252 },
    solids: [[0, 252, 190, 18], [250, 252, 230, 18]],
    saws: [{ x1: 304, y1: 243, x2: 420, y2: 243, speed: 70, phase: 0.15, r: 9 }],
    exit: { x: 446, y: 218, w: 26, h: 34 },
    shard: { x: 220, y: 196 },
  },
  {
    name: 'Crumbling Landing',
    start: { x: 40, y: 252 },
    solids: [[0, 252, 150, 18], [420, 204, 60, 12]],
    crumbles: [[160, 232, 72, 12], [248, 216, 72, 12], [336, 204, 72, 12]],
    exit: { x: 446, y: 170, w: 26, h: 34 },
    shard: { x: 284, y: 196 },
  },
  {
    name: 'Pendulum',
    start: { x: 40, y: 252 },
    solids: [[0, 252, 204, 18], [268, 252, 212, 18]],
    hands: [{ x: 352, y: 168, len: 74, speed: 1.05, phase: 0.6 }],
    exit: { x: 446, y: 218, w: 26, h: 34 },
    shard: { x: 236, y: 196 },
  },
  {
    name: 'Gear Works',
    start: { x: 40, y: 252 },
    solids: [[0, 252, 116, 18], [376, 252, 104, 18]],
    movers: [{ x: 136, y: 232, w: 64, h: 12, toX: 296, toY: 232, speed: 70, phase: 0 }],
    exit: { x: 446, y: 218, w: 26, h: 34 },
    shard: { x: 236, y: 196 },
  },
  {
    name: 'Crossfire',
    start: { x: 40, y: 252 },
    solids: [[0, 252, 196, 18], [330, 252, 150, 18], [300, 150, 180, 12]],
    movers: [{ x: 214, y: 236, w: 60, h: 10, toX: 214, toY: 150, speed: 55, phase: 0 }],
    saws: [{ x1: 318, y1: 132, x2: 430, y2: 132, speed: 55, phase: 0.2, r: 9 }],
    spikes: [[356, 244, 44, 8]],
    exit: { x: 446, y: 116, w: 26, h: 34 },
    shard: { x: 244, y: 126 },
  },
  {
    name: 'Clock Hands',
    start: { x: 40, y: 252 },
    solids: [[0, 252, 480, 18]],
    hands: [
      { x: 140, y: 186, len: 64, speed: 1.25, phase: 0 },
      { x: 340, y: 186, len: 64, speed: -1.25, phase: 2.1 },
    ],
    exit: { x: 446, y: 218, w: 26, h: 34 },
    shard: { x: 240, y: 180 },
  },
  {
    name: 'The Long Fall',
    start: { x: 36, y: 252 },
    solids: [[0, 252, 104, 18], [432, 252, 48, 18]],
    crumbles: [[124, 228, 56, 12], [368, 228, 56, 12]],
    movers: [{ x: 200, y: 206, w: 64, h: 12, toX: 292, toY: 206, speed: 64, phase: 0 }],
    saws: [{ x1: 250, y1: 40, x2: 250, y2: 84, speed: 50, phase: 0.25, r: 9 }],
    exit: { x: 446, y: 218, w: 26, h: 34 },
    shard: { x: 264, y: 174 },
  },
  {
    name: 'Escapement',
    start: { x: 70, y: 236 },
    solids: [[0, 252, 136, 18], [140, 100, 72, 12], [252, 100, 64, 12], [360, 72, 120, 12]],
    movers: [{ x: 40, y: 236, w: 60, h: 10, toX: 40, toY: 92, speed: 60, phase: 0 }],
    hands: [{ x: 284, y: 156, len: 58, speed: 1.0, phase: 0.5 }],
    exit: { x: 444, y: 38, w: 26, h: 34 },
    shard: { x: 284, y: 64 },
  },
  {
    name: 'Collapse',
    start: { x: 36, y: 252 },
    solids: [[0, 252, 84, 18], [424, 132, 56, 12]],
    crumbles: [[100, 224, 68, 12], [180, 196, 68, 12], [260, 168, 68, 12], [340, 140, 68, 12]],
    saws: [{ x1: 284, y1: 44, x2: 284, y2: 84, speed: 50, phase: 0, r: 9 }],
    exit: { x: 448, y: 98, w: 26, h: 34 },
    shard: { x: 214, y: 164 },
  },
  {
    name: 'Mainspring',
    start: { x: 36, y: 252 },
    solids: [[0, 252, 112, 18], [436, 206, 44, 12]],
    movers: [{ x: 128, y: 234, w: 64, h: 12, toX: 272, toY: 234, speed: 78, phase: 0 }],
    crumbles: [[368, 218, 52, 12]],
    hands: [{ x: 232, y: 140, len: 80, speed: 1.15, phase: 1.0 }],
    exit: { x: 448, y: 172, w: 26, h: 34 },
    shard: { x: 394, y: 186 },
  },
  {
    name: 'The Bell',
    start: { x: 36, y: 252 },
    solids: [[0, 252, 480, 18], [128, 214, 64, 12], [368, 120, 112, 12]],
    crumbles: [[216, 184, 56, 12]],
    movers: [{ x: 286, y: 150, w: 60, h: 12, toX: 306, toY: 150, speed: 45, phase: 0 }],
    hands: [
      { x: 300, y: 190, len: 58, speed: 1.25, phase: 0.4 },
      { x: 420, y: 150, len: 46, speed: -1.1, phase: 1.2 },
    ],
    saws: [{ x1: 330, y1: 243, x2: 452, y2: 243, speed: 85, phase: 0.3, r: 9 }],
    exit: { x: 444, y: 86, w: 26, h: 34 },
    shard: { x: 244, y: 152 },
  },
];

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
const input = createInput(canvas, { onFirstGesture: () => audio.unlock(), width: VIEW_W, height: VIEW_H });
const particles = createParticles(400);
const shake = createShake();

// ── Persistent settings and best run ─────────────────────────────────────────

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

function loadSave() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      if (typeof raw.bestTime === 'number' && Number.isFinite(raw.bestTime) && raw.bestTime > 0) game.bestTime = raw.bestTime;
      if (typeof raw.bestShards === 'number' && Number.isFinite(raw.bestShards)) game.bestShards = clamp(Math.floor(raw.bestShards), 0, FLOORS);
      if (typeof raw.wins === 'number' && Number.isFinite(raw.wins)) game.wins = Math.floor(raw.wins);
      if (typeof raw.runs === 'number' && Number.isFinite(raw.runs)) game.runs = Math.floor(raw.runs);
      if (typeof raw.seenHowto === 'boolean') game.seenHowto = raw.seenHowto;
    }
  } catch {
    /* storage is optional */
  }
}

const settings = loadSettings();

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    /* private mode: settings simply do not persist */
  }
}

function saveSave() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      bestTime: game.bestTime, bestShards: game.bestShards, wins: game.wins, runs: game.runs, seenHowto: game.seenHowto,
    }));
  } catch {
    /* private mode: best run simply does not persist */
  }
}

const reducedMotion = () => settings.reducedMotion;
const shakeDisabled = () => settings.reducedMotion || !settings.shake;

function applyComfortClass() {
  document.documentElement.classList.toggle('reduced-motion', settings.reducedMotion);
}

// ── Game state ───────────────────────────────────────────────────────────────

const game = {
  state: 'boot', // boot | title | howto | play | pause | settings | credits | results
  inRun: false,
  returnTo: 'title',
  ready: false,
  clock: 0,
  tick: 0,
  floor: 0,
  time: 0,
  shards: 0,
  collected: new Array(FLOORS).fill(false),
  bestTime: 0,
  bestShards: 0,
  wins: 0,
  runs: 0,
  deaths: 0,
  iframes: 0,
  hitStop: 0,
  finishing: 0,
  finishWin: false,
  clearing: 0,
  banner: null,
  seenHowto: false,
  hintLeft: 0,
  verbs: { move: false, jump: false, dash: false },
  urgentAnnounced: false,
  hudAt: -1,
  flash: 0,
  redFlash: 0,
  resultsShownAt: 0,
  lastRetryMs: 0,
};

const player = {
  x: 54, y: 252, vx: 0, vy: 0, facing: 1,
  onGround: false, standingOn: null, coyote: 0, airDash: 1,
  jumpBuffer: 0, dashBuffer: 0, dashLeft: 0, dashCd: 0, dashGrace: 0, dashDir: 1,
  ghostTimer: 0, stepTimer: 0, squash: 0, stretch: 0,
  dead: false, deadTimer: 0,
};

let roomTime = 0;
let room = null;

const rings = [];
const ghosts = [];
const trail = [];
const floaters = [];
let shardFly = null;
const fxRng = mulberry32(90210);
const rngFx = () => fxRng();

let knightImg = null;
let sawImg = null;
let doorImg = null;
let plateImg = null;
let keyartImg = null;

function makeRoom(index) {
  const def = ROOMS[index];
  return {
    index,
    def,
    solids: def.solids.map(([x, y, w, h]) => ({ x, y, w, h })),
    spikes: (def.spikes || []).map(([x, y, w, h]) => ({ x, y, w, h })),
    crumbles: (def.crumbles || []).map(([x, y, w, h]) => ({
      x, y, w, h, x0: x, y0: y, state: 'solid', timer: 0, respawn: 0, fall: 0, fallVy: 0, crumble: true,
    })),
    movers: (def.movers || []).map((m) => ({ ...m, cx: m.x, cy: m.y, dx: 0, dy: 0, mover: true })),
    saws: (def.saws || []).map((s) => ({ ...s, cx: s.x1, cy: s.y1, r: s.r || 9 })),
    hands: (def.hands || []).map((h) => ({ ...h, tx: h.x + h.len, ty: h.y })),
    exit: { ...def.exit },
    shard: { ...def.shard, taken: false },
  };
}

// ── UI wiring ────────────────────────────────────────────────────────────────

let lastPreviewAt = -1;

const ui = createUI({
  title: TITLE,
  totalFloors: FLOORS,
  onStart: (fromHowto) => startRun(fromHowto === true),
  onResume: () => resumeGame(),
  onRestart: () => startRun(true),
  onTitle: () => showTitle(),
  onQuit: () => showTitle(),
  onHowto: () => openPanel('howto'),
  onSettings: () => openPanel('settings'),
  onCredits: () => openPanel('credits'),
  onBack: () => backFromPanel(),
  onPause: () => pauseGame(),
  onButtonSound: (kind) => { cue(kind === 'back' ? 'back' : 'click'); },
  onCountTick: () => audio.synth('tick'),
  onStamp: (isBest) => {
    if (isBest) {
      cue('clear', { pitch: 1.25, volume: 0.75 });
      cue('shard', { pitch: 1.5, volume: 0.6 });
    }
  },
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
      cue('click', { volume: 0.7 });
    }
  },
});

/** Play a real audio cue when one exists; otherwise use the starter synth blip. */
const CUE_ALIAS = { click: 'ui_click', back: 'ui_back' };
function cue(name, opts) {
  const id = CUE_ALIAS[name] || name;
  if (audio.sfx(id, opts)) return true;
  return audio.synth(name, opts);
}

/** 250–400 ms ink wipe over a scene change (aaa-craft A4); fast for retries. */
const wipeEl = document.getElementById('wipe');
function wipe(fast = false) {
  if (!wipeEl) return;
  wipeEl.classList.remove('is-wipe', 'is-fast');
  void wipeEl.offsetWidth;
  wipeEl.classList.add('is-wipe');
  if (fast) wipeEl.classList.add('is-fast');
}

// ── Pre-rendered helpers ─────────────────────────────────────────────────────

function makeGlow(rgb, size = 64) {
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

const SPR = {
  glowAmber: makeGlow('255,186,96'),
  glowCream: makeGlow('255,243,214'),
  glowCyan: makeGlow('111,227,224'),
  glowRed: makeGlow('255,93,77'),
};

const fallbackBg = (() => {
  const c = document.createElement('canvas');
  c.width = VIEW_W;
  c.height = VIEW_H;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#070c16');
  grad.addColorStop(0.5, '#0d1c2c');
  grad.addColorStop(1, '#16324a');
  g.fillStyle = grad;
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  return c;
})();

function makeVignette(rgb, inner, outer) {
  const c = document.createElement('canvas');
  c.width = VIEW_W;
  c.height = VIEW_H;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * inner, VIEW_W / 2, VIEW_H / 2, VIEW_W * 0.62);
  grad.addColorStop(0, `rgba(${rgb},0)`);
  grad.addColorStop(1, `rgba(${rgb},${outer})`);
  g.fillStyle = grad;
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  return c;
}

const vignette = makeVignette('4,6,14', 0.35, 0.62);
const vignetteWarm = makeVignette('255,93,77', 0.3, 0.42);
// Static film grain at <= 4% peak opacity (14/255 x 0.7 = 3.8%); halved under reduced motion.
const grain = (() => {
  const c = document.createElement('canvas');
  c.width = VIEW_W;
  c.height = VIEW_H;
  const g = c.getContext('2d');
  const img = g.createImageData(VIEW_W, VIEW_H);
  let s = 20261229;
  for (let i = 0; i < img.data.length; i += 4) {
    s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff;
    const v = (s >> 16) & 255;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 14;
  }
  g.putImageData(img, 0, 0);
  return c;
})();

const dustMotes = (() => {
  const rng = mulberry32(777);
  const list = [];
  for (let i = 0; i < 26; i += 1) {
    list.push({
      x: Math.round(rng() * VIEW_W),
      y: Math.round(rng() * VIEW_H * 0.85),
      phase: rng() * Math.PI * 2,
      speed: 0.4 + rng() * 1.1,
      drift: 4 + rng() * 10,
    });
  }
  return list;
})();

// ── Flow: state transitions ──────────────────────────────────────────────────

function setState(next) {
  game.state = next;
  input.setPlayActive(next === 'play');
}

function showTitle() {
  game.inRun = false;
  game.banner = null;
  setState('title');
  audio.resume();
  audio.setMusicIntensity(1, 0.9);
  audio.stopAmbience(0.3);
  audio.playMusic('music_main');
  ui.setBest(game.bestTime, game.bestShards);
  ui.show('title');
  wipe(false);
}

function loadRoom(index, announce = true) {
  game.floor = clamp(index, 0, FLOORS - 1);
  room = makeRoom(game.floor);
  roomTime = 0;
  const def = room.def;
  player.x = def.start.x;
  player.y = def.start.y;
  player.vx = 0;
  player.vy = 0;
  player.facing = 1;
  player.onGround = false;
  player.standingOn = null;
  player.coyote = 0;
  player.airDash = 1;
  player.jumpBuffer = 0;
  player.dashBuffer = 0;
  player.dashLeft = 0;
  player.dashCd = 0;
  player.dashGrace = 0;
  player.ghostTimer = 0;
  player.stepTimer = 0;
  player.squash = 0;
  player.stretch = 0;
  player.dead = false;
  player.deadTimer = 0;
  game.clearing = 0;
  game.iframes = 0.25;
  ghosts.length = 0;
  trail.length = 0;
  floaters.length = 0;
  rings.length = 0;
  shardFly = null;
  particles.clear();
  shake.reset();
  game.banner = {
    text: `Floor ${game.floor + 1} — ${def.name}`,
    sub: game.floor === 0 ? 'Climb 12 floors · ring the bell' : null,
    life: 2.1, max: 2.1,
  };
  game.hintLeft = HINTS[game.floor] ? CFG.hintShow : 0;
  audio.setMusicIntensity(game.floor >= 8 ? 1 : 0, 1.5);
  input.clearHeld();
  updateHud(true);
  if (announce) ui.announce(`Floor ${game.floor + 1} of ${FLOORS}. ${def.name}.`);
}

function resetRun() {
  game.runs += 1;
  game.time = 0;
  game.shards = 0;
  game.collected = new Array(FLOORS).fill(false);
  game.deaths = 0;
  game.iframes = 0;
  game.finishing = 0;
  game.finishWin = false;
  game.clearing = 0;
  game.flash = 0;
  game.redFlash = 0;
  shardFly = null;
  game.hintLeft = 0;
  game.verbs = { move: false, jump: false, dash: false };
  game.urgentAnnounced = false;
}

function startRun(fromHowto = false) {
  const wasResults = game.state === 'results';
  if (wasResults && game.resultsShownAt) {
    game.lastRetryMs = Math.round(performance.now() - game.resultsShownAt);
    game.resultsShownAt = 0;
  }
  // First run: show the three-card How to play once before the climb (D14).
  if (!fromHowto && game.state === 'title' && !game.seenHowto) {
    game.returnTo = 'title';
    setState('howto');
    ui.show('howto');
    wipe(false);
    return;
  }
  if (!game.seenHowto) {
    game.seenHowto = true;
    saveSave();
  }
  resetRun();
  game.inRun = true;
  setState('play');
  loadRoom(0, false);
  ui.show('play');
  wipe(wasResults);
  audio.resume();
  audio.playMusic('music_main');
  audio.playAmbience('amb_loop');
  input.endStep();
  updateHud(true);
  ui.announce(`Climb ${FLOORS} floors and ring the bell before four minutes pass.`);
}

function pauseGame() {
  if (game.state !== 'play') return;
  if (game.finishing > 0) return;
  setState('pause');
  cue('back', { pitch: 0.8, volume: 0.9 });
  // Let the pause cue finish before the context suspends (P54).
  window.setTimeout(() => { if (game.state === 'pause') audio.suspend(); }, 160);
  ui.setPauseStats(`Floor ${game.floor + 1} / ${FLOORS} · Shards ${game.shards} / ${FLOORS} · ${formatTime(game.time)}`);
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

function formatTime(seconds) {
  const s = Math.max(0, seconds);
  const m = Math.floor(s / 60);
  const rest = s - m * 60;
  const whole = Math.floor(rest);
  const tenth = Math.floor((rest - whole) * 10);
  return `${m}:${String(whole).padStart(2, '0')}.${tenth}`;
}

function rankFor(win, time) {
  if (!win) return 'Tower fell';
  for (const r of CFG.ranks) if (time < r.max) return r.name;
  return 'Brass cog';
}

function startClearing() {
  if (game.clearing > 0 || game.finishing > 0 || player.dead) return;
  game.clearing = CFG.clearTime;
  const e = room.exit;
  const ex = e.x + e.w / 2;
  const ey = e.y + e.h / 2;
  cue('clear');
  shake.add(CFG.shake.clear);
  rings.push({ x: ex, y: ey, r: 6, vr: 130, life: 0.3, maxLife: 0.3, width: 2.5, color: '255,210,122' });
  const count = reducedMotion() ? 6 : 16;
  for (let i = 0; i < count; i += 1) {
    const a = rngFx() * Math.PI * 2;
    const sp = 30 + rngFx() * 90;
    particles.spawn({
      kind: 'streak', x: ex, y: ey, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20,
      life: 0.35 + rngFx() * 0.3, size: 1.3 + rngFx(), color: rngFx() < 0.5 ? '#ffd27a' : '#8ff3ff', drag: 2.2,
    });
  }
  player.vx = 0;
  player.vy = 0;
}

function beginFinish(win) {
  if (game.finishing > 0 || game.state !== 'play') return;
  game.finishWin = win;
  game.finishing = CFG.finishTime;
  player.dead = false;
  audio.duckMusic(0.7);
  if (win) {
    shake.add(CFG.shake.finish);
    game.flash = 0.45;
    game.banner = { text: 'The bell rings!', life: 0.8, max: 0.8, big: true };
    audio.setMusicIntensity(1, 0.6);
    const count = reducedMotion() ? 16 : 40;
    for (let i = 0; i < count; i += 1) {
      const a = rngFx() * Math.PI * 2;
      const sp = 30 + rngFx() * 130;
      particles.spawn({
        kind: rngFx() < 0.5 ? 'streak' : 'dot', x: player.x, y: player.y - 10,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
        life: 0.6 + rngFx() * 0.6, size: 1.2 + rngFx() * 1.6,
        color: rngFx() < 0.5 ? '#ffd27a' : '#8ff3ff', drag: 1.8,
      });
    }
    rings.push({ x: player.x, y: player.y - 10, r: 8, vr: 150, life: 0.5, maxLife: 0.5, width: 3, color: '255,210,122' });
    cue('win');
    ui.announce('The bell rings. The tower is climbed.');
  } else {
    shake.add(0.32);
    game.redFlash = 0.55;
    game.banner = { text: 'The tower fell', life: 0.8, max: 0.8, big: true };
    cue('lose');
    ui.announce('The clock struck. The tower fell.');
  }
}

function completeResults() {
  const win = game.finishWin;
  const time = game.time;
  const rank = rankFor(win, time);
  const shards = game.shards;
  let newBest = false;
  if (win) {
    game.wins += 1;
    if (game.bestTime === 0 || time < game.bestTime) {
      game.bestTime = time;
      newBest = true;
    }
  }
  if (shards > game.bestShards) game.bestShards = shards;
  saveSave();
  ui.setBest(game.bestTime, game.bestShards);
  game.flash = 0;
  game.redFlash = 0;
  game.banner = null;
  audio.setMusicIntensity(1, 0.8);
  setState('results');
  game.resultsShownAt = performance.now();
  ui.showResults({
    win, time, timeText: formatTime(time), shards, total: FLOORS, rank,
    bestTime: game.bestTime, bestTimeText: game.bestTime > 0 ? formatTime(game.bestTime) : '—',
    bestShards: game.bestShards, newBest: newBest && win, floor: game.floor + 1,
    next: nextGoalFor(win, time, rank, shards),
    medal: win ? rank.split(' ')[0].toLowerCase() : 'fell',
  });
  wipe(true);
  ui.announce(win
    ? `Climbed in ${formatTime(time)}. Rank ${rank}. ${shards} of ${FLOORS} shards.`
    : `The tower fell after ${formatTime(time)}. Floor ${game.floor + 1} reached.`);
}

// ── Collision helpers ────────────────────────────────────────────────────────

function overlapRect(ax, ay, aw, ah, r) {
  return ax < r.x + r.w && ax + aw > r.x && ay < r.y + r.h && ay + ah > r.y;
}

function playerOverlap(r, inset = 0) {
  return overlapRect(player.x - CFG.player.halfW, player.y - CFG.player.height, CFG.player.halfW * 2, CFG.player.height, {
    x: r.x + inset, y: r.y + inset, w: r.w - inset * 2, h: r.h - inset * 2,
  });
}

function solidRects() {
  const list = room.solids.slice();
  for (const m of room.movers) list.push({ x: m.cx, y: m.cy, w: m.w, h: m.h, mover: m });
  for (const c of room.crumbles) {
    if (c.state === 'solid' || c.state === 'shaking') list.push({ x: c.x, y: c.y, w: c.w, h: c.h, crumble: c });
  }
  return list;
}

function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy || 1;
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / len2, 0, 1);
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}

// ── Effects helpers ──────────────────────────────────────────────────────────

function puff(x, y, count, color, speed = 40, life = 0.3) {
  const n = reducedMotion() ? Math.ceil(count * 0.5) : count;
  for (let i = 0; i < n; i += 1) {
    const a = rngFx() * Math.PI * 2;
    const sp = speed * (0.3 + rngFx() * 0.8);
    particles.spawn({
      kind: 'dot', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - speed * 0.2,
      life: life * (0.6 + rngFx() * 0.7), size: 1 + rngFx() * 1.2, color, drag: 2.6, gravity: 40,
    });
  }
}

function sparkle(x, y, count, colors, speed = 70) {
  const n = reducedMotion() ? Math.ceil(count * 0.5) : count;
  for (let i = 0; i < n; i += 1) {
    const a = rngFx() * Math.PI * 2;
    const sp = speed * (0.35 + rngFx() * 0.9);
    particles.spawn({
      kind: rngFx() < 0.4 ? 'streak' : 'dot', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: 0.3 + rngFx() * 0.35, size: 1 + rngFx() * 1.4, color: colors[Math.floor(rngFx() * colors.length)], drag: 2.2,
    });
  }
}

function floater(x, y, text, color = '#fff1d0') {
  floaters.push({ x, y, text, color, life: 0.8, maxLife: 0.8 });
}

// ── Movers, crumbles, hazards ────────────────────────────────────────────────

function updateMovers() {
  for (const m of room.movers) {
    const dx = m.toX - m.x;
    const dy = m.toY - m.y;
    const dist = Math.hypot(dx, dy);
    let u = 0;
    if (dist > 0.001) {
      const raw = (roomTime * m.speed) / (2 * dist) + (m.phase || 0);
      const t = raw - Math.floor(raw);
      u = t < 0.5 ? t * 2 : 2 - t * 2;
    }
    const nx = m.x + dx * u;
    const ny = m.y + dy * u;
    m.dx = nx - m.cx;
    m.dy = ny - m.cy;
    m.cx = nx;
    m.cy = ny;
    if (player.standingOn === m) {
      player.x += m.dx;
      player.y += m.dy;
    }
  }
}

function resetCrumble(c) {
  c.state = 'solid';
  c.timer = 0;
  c.respawn = 0;
  c.fall = 0;
  c.fallVy = 0;
  c.x = c.x0;
  c.y = c.y0;
}

function updateCrumble(dt) {
  for (const c of room.crumbles) {
    if (c.state === 'shaking') {
      c.timer -= dt;
      if (c.timer <= 0) {
        c.state = 'falling';
        c.respawn = CFG.crumbleRespawn;
        c.fall = 0;
        c.fallVy = 40;
        shake.add(CFG.shake.crumble);
        cue('crumble');
        puff(c.x + c.w / 2, c.y + c.h / 2, 8, '#b07a3c', 50, 0.4);
      }
    } else if (c.state === 'falling') {
      c.fallVy += 900 * dt;
      c.fall += c.fallVy * dt;
      if (c.fall > 320) c.state = 'gone';
    } else if (c.state === 'gone') {
      c.respawn -= dt;
      if (c.respawn <= 0) {
        resetCrumble(c);
        rings.push({ x: c.x + c.w / 2, y: c.y + c.h / 2, r: 4, vr: 70, life: 0.3, maxLife: 0.3, width: 1.5, color: '255,210,122' });
      }
    }
  }
}

function updateHazardPositions() {
  for (const s of room.saws) {
    const dx = s.x2 - s.x1;
    const dy = s.y2 - s.y1;
    const dist = Math.hypot(dx, dy);
    let u = 0;
    if (dist > 0.001) {
      const raw = (roomTime * s.speed) / (2 * dist) + (s.phase || 0);
      const t = raw - Math.floor(raw);
      u = t < 0.5 ? t * 2 : 2 - t * 2;
    }
    s.cx = s.x1 + dx * u;
    s.cy = s.y1 + dy * u;
  }
  for (const h of room.hands) {
    const a = (h.phase || 0) + roomTime * h.speed;
    h.tx = h.x + Math.cos(a) * h.len;
    h.ty = h.y + Math.sin(a) * h.len;
  }
}

function invulnerable() {
  return game.iframes > 0 || player.dashLeft > 0 || player.dashGrace > 0;
}

function checkHazards() {
  if (invulnerable() || player.dead) return;
  const cx = player.x;
  const cy = player.y - CFG.player.center;
  for (const s of room.saws) {
    if (Math.hypot(cx - s.cx, cy - s.cy) < s.r + 4.5) {
      die('saw');
      return;
    }
  }
  for (const h of room.hands) {
    if (distToSegment(cx, cy, h.x, h.y, h.tx, h.ty) < 4.2 + 4.5) {
      die('hand');
      return;
    }
  }
  for (const sp of room.spikes) {
    if (playerOverlap(sp, 2)) {
      die('spikes');
      return;
    }
  }
  if (player.y > VIEW_H + 14) {
    die('fall');
  }
}

function die() {
  if (player.dead || game.clearing > 0 || game.finishing > 0) return;
  player.dead = true;
  player.deadTimer = CFG.respawn;
  player.dashLeft = 0;
  player.dashGrace = 0;
  player.vx = 0;
  player.vy = 0;
  game.deaths += 1;
  shake.add(CFG.shake.death);
  cue('death');
  const px = clamp(player.x, 8, VIEW_W - 8);
  const py = clamp(player.y - 12, 8, VIEW_H - 8);
  sparkle(px, py, 22, ['#ffd27a', '#ff5d4d', '#fff1d0'], 110);
  rings.push({ x: px, y: py, r: 4, vr: 120, life: 0.35, maxLife: 0.35, width: 2.5, color: '255,93,77' });
  ui.announce('Clock rewinds.');
}

function respawnPlayer() {
  const def = ROOMS[game.floor];
  player.x = def.start.x;
  player.y = def.start.y;
  player.vx = 0;
  player.vy = 0;
  player.facing = 1;
  player.onGround = false;
  player.standingOn = null;
  player.dashLeft = 0;
  player.dashCd = 0;
  player.dashGrace = 0;
  player.airDash = 1;
  player.coyote = 0;
  player.dead = false;
  player.deadTimer = 0;
  player.jumpBuffer = 0;
  player.dashBuffer = 0;
  game.iframes = CFG.iFrames;
  roomTime = 0;
  for (const c of room.crumbles) resetCrumble(c);
  ghosts.length = 0;
  trail.length = 0;
  floaters.length = 0;
  particles.clear();
  updateHazardPositions();
  cue('respawn');
  rings.push({ x: player.x, y: player.y - 10, r: 4, vr: 90, life: 0.3, maxLife: 0.3, width: 2, color: '143,243,255' });
  puff(player.x, player.y, 6, '#8ff3ff', 36, 0.3);
}

function collectShard() {
  if (room.shard.taken || game.collected[game.floor]) return;
  room.shard.taken = true;
  if (!game.collected[game.floor]) {
    game.collected[game.floor] = true;
    game.shards += 1;
  }
  const s = room.shard;
  shake.add(CFG.shake.shard);
  rings.push({ x: s.x, y: s.y, r: 4, vr: 80, life: 0.3, maxLife: 0.3, width: 2, color: '143,243,255' });
  sparkle(s.x, s.y, 14, ['#8ff3ff', '#f2ffff', '#ffd27a'], 80);
  floater(s.x, s.y - 10, '+SHARD', '#bff8ff');
  // Pickup fly-in (D25): a cyan chip arcs to the knight over 180 ms.
  shardFly = { x: s.x, y: s.y, tx: player.x, ty: player.y - 26, t: 0, dur: 0.18 };
  cue('shard', { pitch: 0.98 + rngFx() * 0.05 });
  ui.announce(game.shards === FLOORS ? 'All twelve shards collected!' : `Shard ${game.shards} of ${FLOORS}.`);
  updateHud(true);
}

// ── Player simulation ────────────────────────────────────────────────────────

function updatePlayer(dt) {
  const M = CFG.move;
  const D = CFG.dash;
  const mx = clamp(input.moveX, -1, 1);
  if (Math.abs(mx) > 0.2) {
    if (!game.verbs.move) updateHud(true);
    game.verbs.move = true;
    player.facing = mx > 0 ? 1 : -1;
  }
  if (game.iframes > 0) game.iframes = Math.max(0, game.iframes - dt);
  if (player.coyote > 0) player.coyote = Math.max(0, player.coyote - dt);
  if (player.dashCd > 0) player.dashCd = Math.max(0, player.dashCd - dt);
  if (player.dashGrace > 0) player.dashGrace = Math.max(0, player.dashGrace - dt);
  if (player.jumpBuffer > 0) player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);
  if (player.dashBuffer > 0) player.dashBuffer = Math.max(0, player.dashBuffer - dt);

  const wasGround = player.onGround;
  if (wasGround) {
    player.coyote = CFG.coyote;
    player.airDash = 1;
  }

  // Start a Mainspring Dash (ground or air).
  if (player.dashBuffer > 0 && player.dashCd <= 0 && player.dashLeft <= 0) {
    const canAir = player.onGround || player.coyote > 0 || player.airDash > 0;
    if (canAir) {
      const dir = Math.abs(mx) > 0.2 ? Math.sign(mx) : player.facing;
      if (!player.onGround && player.coyote <= 0) player.airDash = Math.max(0, player.airDash - 1);
      player.dashBuffer = 0;
      player.dashDir = dir;
      player.dashLeft = D.time;
      player.dashCd = D.cooldown;
      player.vy = 0;
      player.jumpBuffer = 0;
      player.ghostTimer = 0;
      player.facing = dir;
      if (!game.verbs.dash) updateHud(true);
      game.verbs.dash = true;
      shake.add(CFG.shake.dash);
      cue('dash', { pitch: 0.97 + rngFx() * 0.06 });
      puff(player.x - dir * 6, player.y - 7, 5, '#ffd27a', 44, 0.25);
    }
  }

  if (player.dashLeft > 0) {
    player.dashLeft -= dt;
    player.vx = player.dashDir * D.speed;
    player.vy = 0;
    player.ghostTimer -= dt;
    if (player.ghostTimer <= 0 && !reducedMotion()) {
      player.ghostTimer = 0.028;
      ghosts.push({ x: player.x, y: player.y, facing: player.facing, life: 0.2, maxLife: 0.2 });
      if (ghosts.length > 12) ghosts.shift();
    }
    if (player.dashLeft <= 0) {
      player.dashGrace = D.grace;
      player.vx = player.dashDir * M.speed;
    }
  } else {
    // Horizontal control.
    if (Math.abs(mx) > 0.12) {
      const acc = M.accel * (player.onGround ? 1 : M.airMul);
      player.vx = clamp(player.vx + mx * acc * dt, -M.speed, M.speed);
    } else if (player.onGround) {
      player.vx *= Math.exp(-M.friction * dt);
      if (Math.abs(player.vx) < 3) player.vx = 0;
    } else {
      player.vx *= Math.exp(-M.airDrag * dt);
    }

    // Jump (buffered + coyote).
    if (player.jumpBuffer > 0 && (player.onGround || player.coyote > 0)) {
      const wasCoyote = !player.onGround;
      player.vy = -CFG.jumpVel;
      player.onGround = false;
      player.standingOn = null;
      player.coyote = 0;
      player.jumpBuffer = 0;
      if (!game.verbs.jump) updateHud(true);
      game.verbs.jump = true;
      if (wasCoyote) puff(player.x, player.y, 4, '#ffd27a', 28, 0.2);
      else puff(player.x, player.y, 5, '#b07a3c', 36, 0.22);
      cue('jump', { pitch: (wasCoyote ? 1.08 : 1) + rngFx() * 0.05 });
    }

    // Variable jump height: release cuts the rise.
    if (player.vy < CFG.releaseCut && !input.down.primary) player.vy = CFG.releaseCut;

    // Gravity: lower while rising and holding jump for an apex hold.
    let g = player.vy < 0 ? CFG.gravityRise : CFG.gravityFall;
    if (player.vy < 0 && input.down.primary) g *= CFG.gravityHoldMul;
    player.vy = Math.min(CFG.maxFall, player.vy + g * dt);
  }

  // Move X then resolve; move Y then resolve (per-axis so corners never stick).
  player.x += player.vx * dt;
  const rectsX = solidRects();
  for (const r of rectsX) {
    // A rising lift under the player's feet must not read as a side wall.
    if (player.y <= r.y + 3 && player.vy >= -1) continue;
    if (playerOverlap(r)) {
      if (player.vx > 0) player.x = r.x - CFG.player.halfW;
      else if (player.vx < 0) player.x = r.x + r.w + CFG.player.halfW;
      else player.x = player.x < r.x + r.w / 2 ? r.x - CFG.player.halfW : r.x + r.w + CFG.player.halfW;
      player.vx = 0;
      if (player.dashLeft > 0) player.dashLeft = 0;
    }
  }
  player.x = clamp(player.x, CFG.player.halfW, VIEW_W - CFG.player.halfW);

  const prevVy = player.vy;
  player.y += player.vy * dt;
  player.onGround = false;
  player.standingOn = null;
  const rectsY = solidRects();
  for (const r of rectsY) {
    if (!playerOverlap(r)) continue;
    if (player.vy >= 0) {
      player.y = r.y;
      player.vy = 0;
      player.onGround = true;
      player.standingOn = r.mover || r.crumble || r;
      if (r.crumble && r.crumble.state === 'solid') {
        r.crumble.state = 'shaking';
        r.crumble.timer = CFG.crumbleDelay;
        cue('creak');
      }
      if (r.mover) player.x += 0;
    } else {
      player.y = r.y + r.h + CFG.player.height;
      player.vy = 0;
    }
  }
  if (player.y < -40) {
    player.y = -40;
    if (player.vy < 0) player.vy = 0;
  }

  if (player.onGround) {
    if (!wasGround && prevVy > 200) {
      puff(player.x, player.y, prevVy > 320 ? 8 : 5, '#b07a3c', 34, 0.26);
      cue('land', { volume: prevVy > 320 ? 1 : 0.7, pitch: 1 + rngFx() * 0.07 });
      if (prevVy > 330) shake.add(CFG.shake.land);
      player.squash = Math.min(1, prevVy / 420);
    }
    player.stretch = lerp(player.stretch, 0, 1 - Math.exp(-12 * dt));
    player.squash = lerp(player.squash, 0, 1 - Math.exp(-10 * dt));
    player.airDash = 1;
    // Footstep dust while running.
    if (Math.abs(player.vx) > 110) {
      player.stepTimer -= dt;
      if (player.stepTimer <= 0) {
        player.stepTimer = 0.17;
        puff(player.x - player.facing * 4, player.y, 1, '#8a6a3c', 16, 0.18);
      }
    } else {
      player.stepTimer = 0.05;
    }
  } else {
    player.stretch = lerp(player.stretch, clamp(-player.vy / 400, -0.4, 1), 1 - Math.exp(-14 * dt));
    player.squash = lerp(player.squash, 0, 1 - Math.exp(-12 * dt));
    trail.push({ x: player.x, y: player.y - 9, life: 0.18 });
    if (trail.length > 12) trail.shift();
  }
}

function capturePlayInput() {
  if (input.pressed('primary')) player.jumpBuffer = CFG.jumpBuffer;
  if (input.pressed('dash')) player.dashBuffer = CFG.dash.buffer;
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
    if (input.pressed('confirm')) {
      if (ui.isResultsAnimating() && ui.resultsElapsed() < 0.3) return;
      if (ui.isResultsAnimating()) ui.skipResults();
      else startRun(true);
    } else if (input.pressed('back') || input.pressed('pause')) showTitle();
  } else if (st === 'howto' || st === 'settings' || st === 'credits') {
    if (input.pressed('pause') || input.pressed('back')) backFromPanel();
  }
}

function updateFx(dt) {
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
  for (let i = trail.length - 1; i >= 0; i -= 1) {
    trail[i].life -= dt;
    if (trail[i].life <= 0) trail.splice(i, 1);
  }
  for (let i = floaters.length - 1; i >= 0; i -= 1) {
    const f = floaters[i];
    f.life -= dt;
    f.y -= 16 * dt;
    if (f.life <= 0) floaters.splice(i, 1);
  }
  if (game.banner) {
    game.banner.life -= dt;
    if (game.banner.life <= 0) game.banner = null;
  }
  if (game.flash > 0) game.flash = Math.max(0, game.flash - dt * 2.2);
  if (game.redFlash > 0) game.redFlash = Math.max(0, game.redFlash - dt * 1.6);
  if (shardFly) {
    shardFly.t += dt;
    if (shardFly.t >= shardFly.dur) shardFly = null;
  }
}

function simulate(dt) {
  updateFx(dt);
  particles.update(dt);
  shake.update(dt);

  if (game.clearing > 0) {
    game.clearing -= dt;
    if (game.clearing <= 0) {
      if (game.floor >= FLOORS - 1) beginFinish(true);
      else loadRoom(game.floor + 1);
    }
    return;
  }

  game.time += dt;
  if (game.time >= CFG.timeLimit) {
    game.time = CFG.timeLimit;
    beginFinish(false);
    return;
  }
  if (!game.urgentAnnounced && game.time >= CFG.timeLimit - 20) {
    game.urgentAnnounced = true;
    ui.announce('Twenty seconds until the tower falls.');
  }

  if (player.dead) {
    player.deadTimer -= dt;
    if (player.deadTimer <= 0) respawnPlayer();
    return;
  }

  roomTime += dt;
  updateMovers();
  updateHazardPositions();
  updatePlayer(dt);
  updateCrumble(dt);
  updateHazardPositions();
  checkHazards();
  if (player.dead) return;

  if (!room.shard.taken && !game.collected[game.floor]) {
    const s = room.shard;
    if (Math.hypot(player.x - s.x, player.y - CFG.player.center - s.y) < CFG.pickupRadius + 4) collectShard();
  }
  if (game.clearing <= 0 && overlapRect(player.x - CFG.player.halfW, player.y - CFG.player.height, CFG.player.halfW * 2, CFG.player.height, room.exit)) {
    startClearing();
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
      // Lose runs in half-time for its first beat, then returns to real time.
      const slow = !game.finishWin && game.finishing > 0.35 ? 0.5 : 1;
      game.finishing -= dt * slow;
      updateFx(dt * slow);
      particles.update(dt * slow);
      shake.update(dt * slow);
      if (game.finishing <= 0) completeResults();
    } else if (game.hitStop > 0) {
      game.hitStop -= dt;
    } else {
      simulate(dt);
    }
  }
  input.endStep();
}

// ── HUD ──────────────────────────────────────────────────────────────────────

function updateHud(force = false) {
  if (!force && game.hudAt >= 0 && game.clock - game.hudAt < 0.1) return;
  game.hudAt = game.clock;
  let hint = '';
  const hdef = HINTS[game.floor];
  if (game.state === 'play' && hdef && game.hintLeft > 0 && !(hdef.key && game.verbs[hdef.key])) {
    hint = input.touchMode ? hdef.touch : hdef.text;
  }
  const remaining = Math.max(0, CFG.timeLimit - game.time);
  ui.setHud({
    floor: game.floor + 1,
    totalFloors: FLOORS,
    shards: game.shards,
    totalShards: FLOORS,
    time: game.time,
    urgent: remaining <= 20,
    dash: 1 - clamp(player.dashCd / CFG.dash.cooldown, 0, 1),
    air: player.airDash > 0 || player.dashLeft > 0 ? 1 : 0,
    hint,
  });
}

// ── Drawing ──────────────────────────────────────────────────────────────────

const COL = {
  beamTop: '#ffd27a',
  beamHi: '#f2a541',
  beam: '#7a4f28',
  beamDark: '#3c2716',
  beamShadow: '#1c120b',
  stone: '#14304a',
  stoneDark: '#0c1e30',
  rivet: '#ffe2a8',
  danger: '#ff5d4d',
  dangerHot: '#ffd9b0',
  dangerDark: '#7e2416',
  cyan: '#8ff3ff',
  cyanCore: '#f2ffff',
  cream: '#fff1d0',
  ink: '#0b0c10',
  amber: '#f2a541',
};

function drawBeam(x, y, w, h, opts = {}) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const stone = Boolean(opts.stone);
  ctx.fillStyle = stone ? COL.stoneDark : COL.beam;
  ctx.fillRect(rx, ry, w, h);
  ctx.fillStyle = stone ? COL.stone : COL.beamDark;
  ctx.fillRect(rx, ry + 2, w, Math.max(0, h - 5));
  if (stone) {
    ctx.fillStyle = 'rgba(6,10,18,0.55)';
    for (let sx = rx + 24; sx < rx + w; sx += 32) ctx.fillRect(sx, ry + 4, 1, h - 6);
    ctx.fillStyle = 'rgba(6,10,18,0.35)';
    ctx.fillRect(rx, ry + Math.floor(h / 2), w, 1);
  }
  // brass lip and rivets
  ctx.fillStyle = COL.beamHi;
  ctx.fillRect(rx, ry, w, 2);
  ctx.fillStyle = COL.beamTop;
  ctx.fillRect(rx, ry, w, 1);
  ctx.fillStyle = COL.rivet;
  for (let px = rx + 6; px < rx + w - 3; px += 14) ctx.fillRect(px, ry + 5, 2, 2);
  // outline
  ctx.fillStyle = 'rgba(5,7,12,0.85)';
  ctx.fillRect(rx, ry, w, 1);
  ctx.fillRect(rx, ry, 1, h);
  ctx.fillRect(rx + w - 1, ry, 1, h);
  ctx.fillRect(rx, ry + h - 1, w, 1);
}

function drawCrumble(c) {
  if (c.state === 'gone') {
    // faint outline showing when it returns
    const k = 1 - clamp(c.respawn / CFG.crumbleRespawn, 0, 1);
    ctx.globalAlpha = 0.25 + 0.25 * k;
    ctx.strokeStyle = COL.beamHi;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.strokeRect(Math.round(c.x0) + 0.5, Math.round(c.y0) + 0.5, c.w - 1, c.h - 1);
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    return;
  }
  const t = game.tick;
  let ox = 0;
  if (c.state === 'shaking') ox = Math.round((Math.sin(t * 2.2) + Math.sin(t * 3.7)) * 1.2);
  drawBeam(c.x + ox, c.y + c.fall, c.w, c.h, {});
  if (c.state === 'shaking' || c.state === 'falling') {
    ctx.strokeStyle = '#1a0f08';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(Math.round(c.x + ox + 14), Math.round(c.y + c.fall + 2));
    ctx.lineTo(Math.round(c.x + ox + 20), Math.round(c.y + c.fall + 6));
    ctx.lineTo(Math.round(c.x + ox + 17), Math.round(c.y + c.fall + 10));
    ctx.moveTo(Math.round(c.x + ox + 36), Math.round(c.y + c.fall + 2));
    ctx.lineTo(Math.round(c.x + ox + 42), Math.round(c.y + c.fall + 7));
    ctx.stroke();
    // hot crack warning while shaking
    if (c.state === 'shaking') {
      ctx.fillStyle = COL.danger;
      ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 0.9);
      ctx.fillRect(Math.round(c.x + ox + 2), Math.round(c.y + c.fall + 1), c.w - 4, 1);
      ctx.globalAlpha = 1;
    }
  }
}

function drawMover(m) {
  // track line
  ctx.strokeStyle = 'rgba(255,210,122,0.18)';
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 4]);
  ctx.beginPath();
  ctx.moveTo(Math.round(m.x + m.w / 2) + 0.5, Math.round(m.y + m.h / 2) + 0.5);
  ctx.lineTo(Math.round(m.toX + m.w / 2) + 0.5, Math.round(m.toY + m.h / 2) + 0.5);
  ctx.stroke();
  ctx.setLineDash([]);
  // gear under the platform
  const gx = Math.round(m.cx + m.w / 2);
  const gy = Math.round(m.cy + m.h + 4);
  ctx.fillStyle = COL.beamDark;
  ctx.beginPath();
  ctx.arc(gx, gy, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COL.beamHi;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + roomTime * 1.6;
    ctx.fillRect(Math.round(gx + Math.cos(a) * 7.5) - 1, Math.round(gy + Math.sin(a) * 7.5) - 1, 2, 2);
  }
  ctx.fillStyle = COL.beamTop;
  ctx.beginPath();
  ctx.arc(gx, gy, 2.2, 0, Math.PI * 2);
  ctx.fill();
  drawBeam(m.cx, m.cy, m.w, m.h, {});
}

function drawSpikes(sp) {
  const rx = Math.round(sp.x);
  const ry = Math.round(sp.y);
  const bottom = ry + sp.h;
  ctx.fillStyle = '#2a1a0f';
  ctx.fillRect(rx, bottom - 3, sp.w, 3);
  for (let x = rx; x < rx + sp.w - 3; x += 8) {
    ctx.fillStyle = COL.dangerDark;
    ctx.beginPath();
    ctx.moveTo(x, bottom - 2);
    ctx.lineTo(x + 4, ry);
    ctx.lineTo(x + 8, bottom - 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COL.danger;
    ctx.beginPath();
    ctx.moveTo(x + 2.2, bottom - 3);
    ctx.lineTo(x + 4, ry + 1);
    ctx.lineTo(x + 5.8, bottom - 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COL.dangerHot;
    ctx.fillRect(x + 3, ry + 2, 2, 2);
  }
}

function drawSaw(s) {
  const x = Math.round(s.cx);
  const y = Math.round(s.cy);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.42;
  ctx.drawImage(SPR.glowRed, x - 19, y - 19, 38, 38);
  ctx.restore();
  if (sawImg) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(roomTime * 7 + (s.phase || 0) * 6);
    ctx.drawImage(sawImg, -Math.round(sawImg.width / 2), -Math.round(sawImg.height / 2));
    ctx.restore();
  } else {
    // code fallback: brass disc with red teeth
    const a0 = roomTime * 7;
    ctx.fillStyle = COL.danger;
    for (let i = 0; i < 10; i += 1) {
      const a = a0 + (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a - 0.18) * 8, y + Math.sin(a - 0.18) * 8);
      ctx.lineTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12);
      ctx.lineTo(x + Math.cos(a + 0.18) * 8, y + Math.sin(a + 0.18) * 8);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = COL.beamHi;
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COL.beamDark;
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHand(h) {
  const px = Math.round(h.x);
  const py = Math.round(h.y);
  const tx = Math.round(h.tx);
  const ty = Math.round(h.ty);
  const ang = Math.atan2(ty - py, tx - px);
  const dx = Math.cos(ang);
  const dy = Math.sin(ang);
  const nx = -dy;
  const ny = dx;

  // arm (dark outline, brass body, highlight)
  ctx.lineCap = 'round';
  ctx.strokeStyle = COL.beamShadow;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(tx, ty);
  ctx.stroke();
  ctx.strokeStyle = COL.beam;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(tx, ty);
  ctx.stroke();
  ctx.strokeStyle = COL.beamHi;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(px + nx * 1.4, py + ny * 1.4);
  ctx.lineTo(tx + nx * 1.4, ty + ny * 1.4);
  ctx.stroke();

  // red-hot tip
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = reducedMotion() ? 0.5 : 0.5 + 0.12 * Math.sin(roomTime * 9);
  ctx.drawImage(SPR.glowRed, tx - 16, ty - 16, 32, 32);
  ctx.restore();
  ctx.fillStyle = COL.danger;
  ctx.beginPath();
  ctx.moveTo(tx + dx * 4, ty + dy * 4);
  ctx.lineTo(tx - dx * 9 + nx * 4.5, ty - dy * 9 + ny * 4.5);
  ctx.lineTo(tx - dx * 5, ty - dy * 5);
  ctx.lineTo(tx - dx * 9 - nx * 4.5, ty - dy * 9 - ny * 4.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COL.dangerHot;
  ctx.beginPath();
  ctx.arc(tx, ty, 1.6, 0, Math.PI * 2);
  ctx.fill();

  // mount: a hanging rod and ceiling bracket so the hub belongs to the tower
  let anchorY = 0;
  for (const r of room.solids) {
    if (h.x >= r.x && h.x <= r.x + r.w && r.y + r.h <= h.y) anchorY = Math.max(anchorY, r.y + r.h);
  }
  ctx.strokeStyle = COL.beamShadow;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(px, anchorY);
  ctx.stroke();
  ctx.strokeStyle = COL.beam;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(px, anchorY);
  ctx.stroke();
  ctx.fillStyle = COL.beamHi;
  for (let ry = anchorY + 6; ry < py - 6; ry += 10) ctx.fillRect(px - 1, ry, 2, 3);
  ctx.fillStyle = COL.beamDark;
  ctx.fillRect(px - 8, anchorY, 16, 4);
  ctx.fillStyle = COL.beamHi;
  ctx.fillRect(px - 8, anchorY, 16, 1);

  // hub
  ctx.fillStyle = COL.beamShadow;
  ctx.beginPath();
  ctx.arc(px, py, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COL.beam;
  ctx.beginPath();
  ctx.arc(px, py, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COL.beamTop;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(px, py, 6.2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = COL.beamTop;
  ctx.beginPath();
  ctx.arc(px, py, 2.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawExit(e) {
  const pulse = reducedMotion() ? 0.34 : 0.32 + 0.08 * Math.sin(game.clock * 3.2);
  const cx = Math.round(e.x + e.w / 2);
  const cy = Math.round(e.y + e.h / 2);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = pulse;
  ctx.drawImage(SPR.glowAmber, cx - 30, cy - 30, 60, 60);
  ctx.restore();
  if (doorImg) {
    ctx.drawImage(doorImg, Math.round(cx - doorImg.width / 2), Math.round(e.y + e.h - doorImg.height));
  } else {
    ctx.fillStyle = COL.beam;
    ctx.fillRect(cx - 9, e.y + 4, 18, e.h - 4);
    ctx.fillStyle = COL.beamTop;
    ctx.beginPath();
    ctx.arc(cx, e.y + 16, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COL.beamShadow;
    ctx.beginPath();
    ctx.arc(cx, e.y + 16, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawShard(s, clock) {
  const reduced = reducedMotion();
  const bob = reduced ? 0 : Math.sin(clock * 2.4 + s.x * 0.05) * 2;
  const x = Math.round(s.x);
  const y = Math.round(s.y + bob);
  const pulse = reduced ? 0.6 : 0.55 + 0.18 * Math.sin(clock * 3.4);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = pulse;
  ctx.drawImage(SPR.glowCyan, x - 15, y - 15, 30, 30);
  ctx.restore();

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(reduced ? 0 : Math.sin(clock * 1.6) * 0.35);
  ctx.fillStyle = 'rgba(5,7,12,0.8)';
  ctx.beginPath();
  ctx.moveTo(0, -8.5);
  ctx.lineTo(5, 0);
  ctx.lineTo(0, 8.5);
  ctx.lineTo(-5, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COL.cyan;
  ctx.beginPath();
  ctx.moveTo(0, -7);
  ctx.lineTo(4, 0);
  ctx.lineTo(0, 7);
  ctx.lineTo(-4, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COL.cyanCore;
  ctx.beginPath();
  ctx.moveTo(0, -3.4);
  ctx.lineTo(1.8, 0);
  ctx.lineTo(0, 3.4);
  ctx.lineTo(-1.8, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // tiny orbiting spark
  if (!reduced) {
    const a = clock * 2.6;
    ctx.fillStyle = COL.cyanCore;
    ctx.fillRect(Math.round(x + Math.cos(a) * 10) - 1, Math.round(y + Math.sin(a) * 5) - 1, 2, 2);
  }
}

function drawGhosts() {
  if (ghosts.length === 0 || !knightImg) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const g of ghosts) {
    const k = clamp(g.life / g.maxLife, 0, 1);
    ctx.globalAlpha = k * 0.4;
    ctx.save();
    ctx.translate(Math.round(g.x), Math.round(g.y));
    ctx.scale(g.facing < 0 ? -1 : 1, 1);
    ctx.drawImage(knightImg, -Math.round(knightImg.width / 2), -knightImg.height + 1);
    ctx.restore();
  }
  ctx.restore();
}

function drawTrail() {
  if (trail.length === 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const t of trail) {
    const k = clamp(t.life / 0.18, 0, 1);
    ctx.globalAlpha = k * 0.16;
    ctx.drawImage(SPR.glowAmber, Math.round(t.x - 6), Math.round(t.y - 6), 12, 12);
  }
  ctx.restore();
}

function drawPlayer() {
  if (player.dead) return;
  if (game.iframes > 0 && player.dashLeft <= 0 && Math.floor(game.clock * 20) % 2 === 0) return;
  const x = Math.round(player.x);
  const y = Math.round(player.y);

  // soft ground shadow + warm rim so the hero reads on the dark plate
  ctx.fillStyle = 'rgba(4,6,12,0.42)';
  ctx.beginPath();
  ctx.ellipse(x, y + 1, 8, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = reducedMotion() ? 0.22 : 0.26 + 0.05 * Math.sin(game.clock * 4);
  ctx.drawImage(SPR.glowAmber, x - 19, y - 29, 38, 38);
  ctx.restore();

  if (!knightImg) {
    ctx.fillStyle = COL.beamTop;
    ctx.fillRect(x - 5, y - 20, 10, 20);
    return;
  }
  const sx = 1 + player.stretch * 0.1 - player.squash * 0.14;
  const sy = 1 + player.stretch * 0.14 - player.squash * 0.2;
  ctx.save();
  ctx.translate(x, y + 1);
  ctx.scale((player.facing < 0 ? -1 : 1) * sx, sy);
  const moving = Math.abs(player.vx) > 110;
  const bob = player.onGround && !reducedMotion()
    ? (moving ? Math.round(Math.abs(Math.sin(game.clock * 15)) * -1) : (Math.sin(game.clock * 2.2) > 0.55 ? -1 : 0))
    : 0;
  ctx.drawImage(knightImg, -Math.round(knightImg.width / 2), -knightImg.height + 1 + bob);
  ctx.restore();
}

function drawRings() {
  if (rings.length === 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const r of rings) {
    const k = clamp(r.life / r.maxLife, 0, 1);
    ctx.globalAlpha = k * 0.85;
    ctx.strokeStyle = `rgba(${r.color},1)`;
    ctx.lineWidth = r.width * (0.5 + k * 0.5);
    ctx.beginPath();
    ctx.arc(Math.round(r.x), Math.round(r.y), Math.max(1, r.r), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFloaters() {
  if (floaters.length === 0) return;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 9px ui-monospace, Menlo, Consolas, monospace';
  for (const f of floaters) {
    const k = clamp(f.life / f.maxLife, 0, 1);
    ctx.globalAlpha = k;
    ctx.fillStyle = 'rgba(6,8,14,0.85)';
    ctx.fillText(f.text, Math.round(f.x) + 1, Math.round(f.y) + 1);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, Math.round(f.x), Math.round(f.y));
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'start';
  ctx.textBaseline = 'alphabetic';
}

function drawBanner() {
  const b = game.banner;
  if (!b) return;
  const age = b.max - b.life;
  const alpha = Math.min(1, age / 0.2) * Math.min(1, b.life / 0.35);
  const mono = 'ui-monospace, Menlo, Consolas, monospace';
  ctx.save();
  ctx.globalAlpha = alpha;
  const mainFont = `700 ${b.big ? 12 : 11}px ${mono}`;
  ctx.font = mainFont;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const wMain = ctx.measureText(b.text).width;
  ctx.font = `700 7px ${mono}`;
  const wSub = b.sub ? ctx.measureText(b.sub).width : 0;
  const w = Math.ceil(Math.max(wMain, wSub)) + 26;
  const h = b.sub ? 30 : 20;
  const x = Math.round(VIEW_W / 2 - w / 2);
  const y = b.big ? 42 : 46;
  ctx.fillStyle = 'rgba(8,12,22,0.82)';
  ctx.fillRect(x, y - 10, w, h);
  ctx.fillStyle = 'rgba(255,210,122,0.55)';
  ctx.fillRect(x, y - 10, w, 1);
  ctx.fillRect(x, y - 10 + h - 1, w, 1);
  ctx.font = mainFont;
  ctx.fillStyle = COL.cream;
  ctx.fillText(b.text, VIEW_W / 2, y + (b.sub ? -2 : 1));
  if (b.sub) {
    ctx.font = `700 7px ${mono}`;
    ctx.fillStyle = COL.beamTop;
    ctx.fillText(b.sub, VIEW_W / 2, y + 10);
  }
  ctx.restore();
  ctx.textAlign = 'start';
  ctx.textBaseline = 'alphabetic';
}

function drawRoom(clock) {
  // ambient dust in the play band (D35): slow, low value, behind the actors
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < dustMotes.length; i += 2) {
    const m = dustMotes[i];
    const t = reducedMotion() ? 0 : clock;
    const x = (m.x + Math.sin(t * 0.3 + m.phase) * m.drift * 1.8 + VIEW_W) % VIEW_W;
    const y = (m.y + Math.cos(t * 0.2 + m.phase) * m.drift + VIEW_H) % VIEW_H;
    ctx.globalAlpha = (reducedMotion() ? 0.16 : 0.14 + 0.1 * (0.5 + 0.5 * Math.sin(t * m.speed + m.phase))) * (game.floor >= 9 ? 1.3 : 1);
    ctx.fillStyle = game.floor >= 9 ? '#ffb27a' : '#ffd27a';
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  ctx.restore();
  // solids
  for (const r of room.solids) {
    drawBeam(r.x, r.y, r.w, r.h, { stone: r.h >= 18 });
  }
  for (const c of room.crumbles) drawCrumble(c);
  for (const m of room.movers) drawMover(m);
  for (const sp of room.spikes) drawSpikes(sp);
  drawExit(room.exit);
  if (!room.shard.taken && !game.collected[game.floor]) drawShard(room.shard, clock);
  if (shardFly) {
    const k = easeOutCubic(clamp(shardFly.t / shardFly.dur, 0, 1));
    const fx = lerp(shardFly.x, shardFly.tx, k);
    const fy = lerp(shardFly.y, shardFly.ty, k) - Math.sin(k * Math.PI) * 5;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = (1 - k) * 0.6;
    ctx.drawImage(SPR.glowCyan, Math.round(fx) - 12, Math.round(fy) - 12, 24, 24);
    ctx.restore();
    ctx.fillStyle = COL.cyan;
    ctx.fillRect(Math.round(fx) - 2, Math.round(fy) - 3, 4, 6);
    ctx.fillStyle = COL.cyanCore;
    ctx.fillRect(Math.round(fx) - 1, Math.round(fy) - 2, 2, 3);
  }
  for (const s of room.saws) drawSaw(s);
  for (const h of room.hands) drawHand(h);
  drawTrail();
  drawGhosts();
  drawPlayer();
  drawRings();
  particles.draw(ctx);
  drawFloaters();
  drawBanner();

  // floor-clear flash
  if (game.clearing > 0) {
    ctx.fillStyle = `rgba(255,225,170,${(game.clearing / CFG.clearTime) * 0.32})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}

function drawTitleScene(clock) {
  const reduced = reducedMotion();
  if (keyartImg) {
    // slow drift on the key art so the title screen is alive (A2 / D08)
    const zoom = reduced ? 1.02 : 1.035 + 0.012 * Math.sin(clock * 0.25);
    const ox = reduced ? 0 : Math.sin(clock * 0.18) * 3;
    const oy = reduced ? 0 : Math.cos(clock * 0.15) * 2;
    ctx.save();
    ctx.translate(VIEW_W / 2 + ox, VIEW_H / 2 + oy);
    ctx.scale(zoom, zoom);
    ctx.drawImage(keyartImg, -VIEW_W / 2, -VIEW_H / 2, VIEW_W, VIEW_H);
    ctx.restore();
    // gentle dark veil on the left/centre so the DOM title stays readable
    const grad = ctx.createLinearGradient(0, 0, VIEW_W, 0);
    grad.addColorStop(0, 'rgba(5,8,16,0.62)');
    grad.addColorStop(0.45, 'rgba(5,8,16,0.34)');
    grad.addColorStop(0.62, 'rgba(5,8,16,0.0)');
    grad.addColorStop(1, 'rgba(5,8,16,0.12)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  } else {
    ctx.drawImage(fallbackBg, 0, 0);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.4;
    ctx.drawImage(SPR.glowAmber, 250, 50, 150, 150);
    ctx.restore();
  }
  // drifting golden dust
  for (const m of dustMotes) {
    const t = reduced ? clock * 0.25 : clock;
    const x = (m.x + Math.sin(t * 0.3 + m.phase) * m.drift + VIEW_W) % VIEW_W;
    const y = (m.y + Math.cos(t * 0.22 + m.phase) * m.drift * 0.6 + VIEW_H) % VIEW_H;
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.25 + 0.4 * (0.5 + 0.5 * Math.sin(clock * m.speed + m.phase));
    ctx.fillStyle = '#ffd27a';
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

function render(dt, clock) {
  game.clock = clock;
  const sh = shake.offset(Math.floor(clock * 60), shakeDisabled(), 9);
  ctx.save();
  ctx.translate(sh.x, sh.y);
  if (game.state === 'title' || game.state === 'howto' || game.state === 'settings' || game.state === 'credits' || game.state === 'boot') {
    drawTitleScene(clock);
  } else {
    if (plateImg) ctx.drawImage(plateImg, 0, 0, VIEW_W, VIEW_H);
    else ctx.drawImage(fallbackBg, 0, 0);
    // readability veil so actors pop off the plate
    ctx.fillStyle = 'rgba(6,10,18,0.22)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    if (room) {
      // Floor-clear signature moment (D34): a 1.03 zoom punch under the 260 ms clear freeze.
      const clearK = game.clearing > 0 ? 1 - game.clearing / CFG.clearTime : 0;
      const zoom = game.clearing > 0 && !reducedMotion() ? 1 + 0.03 * Math.sin(clearK * Math.PI) : 1;
      if (zoom !== 1) {
        ctx.save();
        ctx.translate(VIEW_W / 2, VIEW_H / 2);
        ctx.scale(zoom, zoom);
        ctx.translate(-VIEW_W / 2, -VIEW_H / 2);
        drawRoom(clock);
        ctx.restore();
      } else {
        drawRoom(clock);
      }
    }
  }
  ctx.restore();

  // late floors (9–12): the tower runs hot as the clock winds down (D37, §5)
  if (room && game.floor >= 8 && game.state !== 'title' && game.state !== 'howto' && game.state !== 'credits' && game.state !== 'boot') {
    const k = clamp((game.floor - 8) / 3, 0, 1);
    const pulse = reducedMotion() ? 0 : 0.025 * Math.sin(clock * 2.1);
    ctx.fillStyle = `rgba(255,96,70,${(0.05 + 0.08 * k + pulse).toFixed(3)})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  ctx.drawImage(vignette, 0, 0);
  // Film grain in play and results only; the title keeps its clean key art (and ~4 fps).
  if (room && game.state !== 'title' && game.state !== 'howto' && game.state !== 'credits' && game.state !== 'boot') {
    ctx.save();
    ctx.globalAlpha = reducedMotion() ? 0.35 : 0.7;
    ctx.drawImage(grain, 0, 0);
    ctx.restore();
  }
  if (game.state === 'play' && room && CFG.timeLimit - game.time <= 20) {
    const k = 1 - clamp((CFG.timeLimit - game.time) / 20, 0, 1);
    ctx.globalAlpha = k * (reducedMotion() ? 0.18 : 0.2 + 0.08 * Math.sin(clock * 6));
    ctx.drawImage(vignetteWarm, 0, 0);
    ctx.globalAlpha = 1;
  }
  if (game.flash > 0) {
    ctx.fillStyle = `rgba(255,236,190,${(Math.min(0.6, game.flash) * (reducedMotion() ? 0.35 : 1)).toFixed(3)})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  if (game.redFlash > 0) {
    ctx.globalAlpha = Math.min(0.85, game.redFlash) * (reducedMotion() ? 0.4 : 1);
    ctx.drawImage(vignetteWarm, 0, 0);
    ctx.globalAlpha = 1;
  }
  updateHud(false);
  if (game.state === 'title' && !game.ready) game.ready = true;
}

// ── Test hook (used by scripted playtests; keep it accurate) ─────────────────

window.__aq3 = {
  get ready() { return game.ready; },
  get state() { return game.state; },
  get paused() { return game.state === 'pause' || game.state === 'settings' || game.state === 'howto' || game.state === 'credits' || game.state === 'results'; },
  get snapshot() {
    return {
      state: game.state,
      floor: game.floor + 1,
      floorName: ROOMS[game.floor] ? ROOMS[game.floor].name : '',
      room: game.floor,
      shards: game.shards,
      totalShards: FLOORS,
      time: Math.round(game.time * 10) / 10,
      timeLeft: Math.max(0, Math.round((CFG.timeLimit - game.time) * 10) / 10),
      best: game.bestTime ? Math.round(game.bestTime * 10) / 10 : 0,
      bestShards: game.bestShards,
      wins: game.wins,
      x: Math.round(player.x),
      y: Math.round(player.y),
      vx: Math.round(player.vx),
      vy: Math.round(player.vy),
      onGround: player.onGround,
      airDash: player.airDash,
      dashLeft: Math.round(player.dashLeft * 100) / 100,
      dashCd: Math.round(player.dashCd * 100) / 100,
      dead: player.dead,
      deaths: game.deaths,
      clearing: game.clearing > 0,
      finishing: game.finishing > 0,
      sawX: room && room.saws[0] ? Math.round(room.saws[0].cx) : null,
      handAngles: room ? room.hands.map((h) => Math.round((((h.phase || 0) + roomTime * h.speed) * 180 / Math.PI) % 360)) : [],
      particles: particles.count,
      rings: rings.length,
      ghosts: ghosts.length,
      movers: room ? room.movers.map((m) => [Math.round(m.cx), Math.round(m.cy)]) : [],
      musicIntensity: audio.getMusicIntensity(),
      musicCutoff: audio.getMusicCutoff(),
      resultsAnimating: ui.isResultsAnimating(),
      retryMs: game.lastRetryMs || 0,
      banner: game.banner ? game.banner.text : '',
      fps: Math.round(loop.fps),
    };
  },
  start() { startRun(true); },
  skipResults() { return ui.skipResults(); },
  press(action, down = true) { return input.setVirtual(action, down); },
  setVirtual(action, down = true) { return input.setVirtual(action, down); },
  warp(floor, opts = {}) {
    if (game.state !== 'play') return false;
    loadRoom(clamp((floor | 0) - 1, 0, FLOORS - 1), false);
    if (typeof opts.x === 'number') player.x = clamp(opts.x, 5, VIEW_W - 5);
    if (typeof opts.y === 'number') player.y = opts.y;
    game.banner = null;
    return true;
  },
  win() { if (game.state === 'play' && game.finishing <= 0) beginFinish(true); },
  lose() { if (game.state === 'play' && game.finishing <= 0) beginFinish(false); },
};

// ── Boot sequence ────────────────────────────────────────────────────────────

const loop = createLoop({ fixed: fixedStep, render });

function onVisibility() {
  if (document.hidden) {
    if (game.state === 'play' && game.finishing <= 0) pauseGame();
    audio.suspend();
  } else if (game.state !== 'pause' && game.state !== 'settings' && game.state !== 'howto' && game.state !== 'credits') {
    audio.resume();
  }
  if (!document.hidden) loop.resetClock();
}

function boot() {
  loadSave();
  applyComfortClass();
  room = makeRoom(0);
  ui.setSettings(settings);
  audio.setVolumes(settings);
  ui.setBoot(0);
  loop.start();

  assets.loadAll((loaded, total) => {
    ui.setBoot(total > 0 ? loaded / total : 1);
  }).then(() => {
    knightImg = assets.sprite('knight');
    sawImg = assets.sprite('gear_saw');
    doorImg = assets.sprite('clock_door');
    plateImg = assets.sprite('tower_plate');
    keyartImg = assets.sprite('keyart_bg');
    ui.setBoot(null);
    showTitle();
  }).catch((err) => {
    console.error('[aq3] boot failed:', err);
    bootFail('The clock could not be wound. Reload the page to try again.');
  });

  document.addEventListener('visibilitychange', onVisibility);
}

boot();
