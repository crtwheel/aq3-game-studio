// main.js — "Star Gather", the AQ-3 2D starter game and the file you extend.
//
// What it already does: fixed-step movement, pulse (pulls in nearby stars),
// dash with afterimages, pickups with hit-stop, screen shake and particles,
// title / how to play / pause / settings / results, touch controls, persistence
// and the window.__aq3 test hook. All tuning numbers live in CFG below.

import {
  VIEW_W, VIEW_H, clamp, lerp, easeOutCubic, easeOutBack, mulberry32,
  createStage, createLoop, createParticles, createShake,
} from './engine.js';
import { createInput } from './input.js';
import { createAssets } from './assets.js';
import { createAudio } from './audio.js';
import { createUI } from './ui.js';

const TITLE = '{{TITLE}}';
const SAVE_KEY = 'aq3.starter2d.save.v1';
const SETTINGS_KEY = 'aq3.starter2d.settings.v1';

// ── Tuning ───────────────────────────────────────────────────────────────────

const CFG = {
  timeLimit: 40,
  orbCount: 8,
  arena: { x0: 16, y0: 26, x1: VIEW_W - 16, y1: VIEW_H - 16 },
  orbArea: { x0: 42, y0: 48, x1: VIEW_W - 42, y1: VIEW_H - 40 },
  player: { accel: 900, maxSpeed: 95, drag: 2.4, friction: 11, radius: 6, dashSpeed: 285, dashTime: 0.18, dashCooldown: 0.9, ghostEvery: 0.03 },
  pulse: { radius: 34, pullRadius: 60, pullSpeed: 220, pullTime: 0.25, cooldown: 0.9, buffer: 0.12 },
  orb: { pickupRadius: 11, score: 100, timeBonusPerSecond: 5 },
  pickupHitStop: 0.06,
  shake: { pickup: 0.15, pulse: 0.08, dash: 0.1, finish: 0.3 },
  hintSeconds: 6,
  spawnTime: 0.35,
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
const input = createInput(canvas, { onFirstGesture: () => audio.unlock(), width: VIEW_W, height: VIEW_H });
const particles = createParticles(400);
const shake = createShake();

// ── Persistent settings and best score ───────────────────────────────────────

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
    if (raw && typeof raw.best === 'number' && Number.isFinite(raw.best) && raw.best >= 0) {
      game.best = Math.floor(raw.best);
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
    localStorage.setItem(SAVE_KEY, JSON.stringify({ best: game.best }));
  } catch {
    /* private mode: best score simply does not persist */
  }
}

const reducedMotion = () => settings.reducedMotion;
const shakeDisabled = () => settings.reducedMotion || !settings.shake;

function applyComfortClass() {
  document.documentElement.classList.toggle('reduced-motion', settings.reducedMotion);
}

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
  timeLeft: CFG.timeLimit,
  score: 0,
  collected: 0,
  best: 0,
  runs: 0,
  pulseCd: 0,
  buffers: { primary: 0, dash: 0 },
  hintLeft: CFG.hintSeconds,
  verbs: { move: false, primary: false, dash: false },
  tenAnnounced: false,
  fiveAnnounced: false,
  hudAt: -1,
};

const player = {
  x: VIEW_W / 2, y: VIEW_H / 2 + 4, vx: 0, vy: 0,
  dashLeft: 0, dashCd: 0, dashDirX: 1, dashDirY: 0, ghostTimer: 0, stretch: 0,
  lastDirX: 1, lastDirY: 0,
};

let orbs = [];
const rings = [];
const ghosts = [];
const trail = [];
const floaters = [];
const fxRng = mulberry32(90210); // seeded visual randomness: stable runs and tests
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
      cue('click', { volume: 0.7 });
    }
  },
  onButtonSound: () => cue('click'),
});

/** Play a real audio cue when one exists; otherwise use the starter synth blip. */
function cue(name, opts) {
  if (audio.sfx(name, opts)) return true;
  return audio.synth(name, opts);
}

// ── Pre-rendered art (all code-drawn, zero downloads) ────────────────────────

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
  glowIndigo: makeGlow('86,108,255', 128),
};

const bgCanvas = (() => {
  const c = document.createElement('canvas');
  c.width = VIEW_W;
  c.height = VIEW_H;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#060818');
  grad.addColorStop(0.45, '#0c1230');
  grad.addColorStop(0.8, '#141c44');
  grad.addColorStop(1, '#1a2350');
  g.fillStyle = grad;
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  const horizon = g.createRadialGradient(240, VIEW_H + 20, 10, 240, VIEW_H + 20, 260);
  horizon.addColorStop(0, 'rgba(86,108,255,0.22)');
  horizon.addColorStop(1, 'rgba(86,108,255,0)');
  g.fillStyle = horizon;
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  const rng = mulberry32(20261229);
  for (let i = 0; i < 72; i += 1) {
    const x = Math.floor(rng() * VIEW_W);
    const y = Math.floor(rng() * VIEW_H * 0.84);
    g.fillStyle = `rgba(207,216,242,${(0.1 + rng() * 0.24).toFixed(2)})`;
    g.fillRect(x, y, rng() < 0.2 ? 2 : 1, 1);
  }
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

const vignette = makeVignette('4,6,16', 0.35, 0.62);
const vignetteWarm = makeVignette('255,96,64', 0.3, 0.42);

const twinkleStars = (() => {
  const rng = mulberry32(777);
  const list = [];
  for (let i = 0; i < 36; i += 1) {
    list.push({
      x: Math.floor(rng() * VIEW_W),
      y: Math.floor(rng() * VIEW_H * 0.8),
      phase: rng() * Math.PI * 2,
      speed: 0.6 + rng() * 1.8,
      big: rng() < 0.18,
    });
  }
  return list;
})();

function starPath(outer, inner) {
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

// ── Flow: state transitions ──────────────────────────────────────────────────

function setState(next) {
  game.state = next;
  input.setPlayActive(next === 'play');
}

function showTitle() {
  game.inRun = false;
  setState('title');
  audio.resume();
  audio.playMusic('music_title');
  ui.setBest(game.best);
  ui.show('title');
}

function spawnOrbs(rng) {
  const list = [];
  const area = CFG.orbArea;
  let guard = 0;
  while (list.length < CFG.orbCount && guard < 500) {
    guard += 1;
    const x = Math.round(area.x0 + rng() * (area.x1 - area.x0));
    const y = Math.round(area.y0 + rng() * (area.y1 - area.y0));
    if (Math.hypot(x - VIEW_W / 2, y - (VIEW_H / 2 + 4)) < 58) continue;
    if (list.some((o) => Math.hypot(o.x - x, o.y - y) < 40)) continue;
    list.push({ x, y, phase: rng() * Math.PI * 2, pull: 0, taken: false, spawn: CFG.spawnTime + list.length * 0.04 });
  }
  return list;
}

function resetRun() {
  game.runs += 1;
  game.timeLeft = CFG.timeLimit;
  game.score = 0;
  game.collected = 0;
  game.hitStop = 0;
  game.finishing = 0;
  game.finishWin = false;
  game.pulseCd = 0;
  game.buffers.primary = 0;
  game.buffers.dash = 0;
  game.hintLeft = CFG.hintSeconds;
  game.verbs = { move: false, primary: false, dash: false };
  game.tenAnnounced = false;
  game.fiveAnnounced = false;

  player.x = VIEW_W / 2;
  player.y = VIEW_H / 2 + 4;
  player.vx = 0;
  player.vy = 0;
  player.dashLeft = 0;
  player.dashCd = 0;
  player.dashDirX = 1;
  player.dashDirY = 0;
  player.ghostTimer = 0;
  player.stretch = 0;
  player.lastDirX = 1;
  player.lastDirY = 0;

  orbs = spawnOrbs(mulberry32(1337 + game.runs * 101));
  rings.length = 0;
  ghosts.length = 0;
  trail.length = 0;
  floaters.length = 0;
  particles.clear();
  shake.reset();
  input.clearHeld();
}

function startRun() {
  resetRun();
  game.inRun = true;
  setState('play');
  ui.show('play');
  audio.resume();
  audio.playMusic('music_game');
  input.endStep();
  updateHud(true);
  ui.announce(`Gather ${CFG.orbCount} stars before the lantern dims.`);
}

function pauseGame() {
  if (game.state !== 'play') return;
  setState('pause');
  audio.suspend();
  ui.setPauseStats(`Orbs ${game.collected} / ${CFG.orbCount} · Score ${game.score} · ${Math.ceil(game.timeLeft)}s left`);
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

function beginFinish(win) {
  if (game.finishing > 0 || game.state !== 'play') return;
  game.finishWin = win;
  game.finishing = 0.6;
  game.buffers.primary = 0;
  game.buffers.dash = 0;
  if (win) {
    game.score += Math.ceil(Math.max(0, game.timeLeft)) * CFG.orb.timeBonusPerSecond;
    shake.add(CFG.shake.finish);
    const count = reducedMotion() ? 14 : 28;
    for (let i = 0; i < count; i += 1) {
      const a = rngFx() * Math.PI * 2;
      const sp = 30 + rngFx() * 120;
      particles.spawn({
        kind: rngFx() < 0.4 ? 'streak' : 'dot',
        x: player.x, y: player.y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: 0.5 + rngFx() * 0.5, size: 1.2 + rngFx() * 1.6,
        color: rngFx() < 0.5 ? '#ffb24a' : '#fff3d6', drag: 2.4,
      });
    }
    cue('win');
  } else {
    shake.add(0.2);
    cue('lose');
  }
}

function completeResults() {
  const win = game.finishWin;
  const newBest = game.score > game.best;
  if (newBest) {
    game.best = game.score;
    saveSave();
  }
  ui.setBest(game.best);
  ui.showResults({
    win,
    collected: game.collected,
    total: CFG.orbCount,
    score: game.score,
    best: game.best,
    newBest: newBest && game.score > 0,
    timeLeft: game.timeLeft,
  });
  setState('results');
  ui.announce(win ? `All stars gathered. Score ${game.score}.` : `Time is up. You gathered ${game.collected} of ${CFG.orbCount} stars.`);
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
  if (input.pressed('primary')) game.buffers.primary = CFG.pulse.buffer;
  if (input.pressed('dash')) game.buffers.dash = CFG.pulse.buffer;
}

function updatePlayer(dt) {
  const P = CFG.player;
  const mx = input.moveX;
  const my = input.moveY;
  const moving = Math.hypot(mx, my) > 0.12;
  if (moving) game.verbs.move = true;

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
    cue('dash');
    const count = reducedMotion() ? 3 : 6;
    for (let i = 0; i < count; i += 1) {
      particles.spawn({
        kind: 'dot',
        x: player.x - dx * 6, y: player.y - dy * 6,
        vx: -dx * (20 + rngFx() * 40) + (rngFx() - 0.5) * 30,
        vy: -dy * (20 + rngFx() * 40) + (rngFx() - 0.5) * 30,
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
      ghosts.push({ x: player.x, y: player.y, life: 0.22, maxLife: 0.22 });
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
  player.stretch = lerp(player.stretch, clamp(player.dashLeft > 0 ? 1 : speed / P.maxSpeed, 0, 1), 1 - Math.exp(-10 * dt));

  player.x += player.vx * dt;
  player.y += player.vy * dt;
  const A = CFG.arena;
  if (player.x < A.x0) { player.x = A.x0; if (player.vx < 0) player.vx = 0; }
  if (player.x > A.x1) { player.x = A.x1; if (player.vx > 0) player.vx = 0; }
  if (player.y < A.y0) { player.y = A.y0; if (player.vy < 0) player.vy = 0; }
  if (player.y > A.y1) { player.y = A.y1; if (player.vy > 0) player.vy = 0; }

  trail.push({ x: player.x, y: player.y, life: 0.28 });
  if (trail.length > 16) trail.shift();
}

function firePulse() {
  const S = CFG.pulse;
  game.pulseCd = S.cooldown;
  game.buffers.primary = 0;
  game.verbs.primary = true;
  rings.push({ x: player.x, y: player.y, r: 8, vr: 96, life: 0.3, maxLife: 0.3, width: 2.5, color: '255,196,110' });
  rings.push({ x: player.x, y: player.y, r: 2, vr: 56, life: 0.24, maxLife: 0.24, width: 1.5, color: '255,243,214' });
  shake.add(CFG.shake.pulse);
  cue('pulse');
  for (const o of orbs) {
    if (o.taken || o.spawn > 0) continue;
    if (Math.hypot(o.x - player.x, o.y - player.y) <= S.pullRadius) o.pull = S.pullTime;
  }
  const count = reducedMotion() ? 4 : 9;
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2 + 0.3;
    particles.spawn({
      kind: 'dot',
      x: player.x + Math.cos(a) * 6, y: player.y + Math.sin(a) * 6,
      vx: Math.cos(a) * (40 + rngFx() * 30), vy: Math.sin(a) * (40 + rngFx() * 30),
      life: 0.33, size: 1.4, color: '#ffe2a8', drag: 2.6,
    });
  }
}

function collectOrb(o) {
  o.taken = true;
  o.pull = 0;
  game.collected += 1;
  game.score += CFG.orb.score;
  game.hitStop = CFG.pickupHitStop;
  shake.add(CFG.shake.pickup);
  rings.push({ x: o.x, y: o.y, r: 4, vr: 70, life: 0.26, maxLife: 0.26, width: 2, color: '255,214,140' });
  floaters.push({ x: o.x, y: o.y - 8, text: `+${CFG.orb.score}`, life: 0.7, maxLife: 0.7 });
  cue('pickup', { pitch: 1 + (game.collected - 1) * 0.045 });
  const count = reducedMotion() ? 5 : 10;
  for (let i = 0; i < count; i += 1) {
    const a = rngFx() * Math.PI * 2;
    const sp = 24 + rngFx() * 70;
    particles.spawn({
      kind: rngFx() < 0.3 ? 'streak' : 'dot',
      x: o.x, y: o.y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: 0.35 + rngFx() * 0.35, size: 1 + rngFx() * 1.4,
      color: rngFx() < 0.5 ? '#ffb24a' : '#fff3d6', drag: 2.2,
    });
  }
  updateHud(true);
  ui.announce(`${game.collected} of ${CFG.orbCount} stars.`);
  if (game.collected >= CFG.orbCount) beginFinish(true);
}

function updateOrbs(dt) {
  for (const o of orbs) {
    if (o.taken) continue;
    if (o.spawn > 0) {
      o.spawn = Math.max(0, o.spawn - dt);
      continue;
    }
    if (o.pull > 0) {
      o.pull = Math.max(0, o.pull - dt);
      const dx = player.x - o.x;
      const dy = player.y - o.y;
      const d = Math.hypot(dx, dy) || 1;
      const step = Math.min(d, CFG.pulse.pullSpeed * dt);
      o.x += (dx / d) * step;
      o.y += (dy / d) * step;
    }
    const dxp = player.x - o.x;
    const dyp = player.y - o.y;
    if (dxp * dxp + dyp * dyp <= CFG.orb.pickupRadius * CFG.orb.pickupRadius) collectOrb(o);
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
    f.y -= 18 * dt;
    if (f.life <= 0) floaters.splice(i, 1);
  }
}

function simulate(dt) {
  game.timeLeft -= dt;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    beginFinish(false);
    return;
  }

  if (game.buffers.primary > 0) game.buffers.primary = Math.max(0, game.buffers.primary - dt);
  if (game.buffers.dash > 0) game.buffers.dash = Math.max(0, game.buffers.dash - dt);
  game.pulseCd = Math.max(0, game.pulseCd - dt);
  player.dashCd = Math.max(0, player.dashCd - dt);

  updatePlayer(dt);
  if (game.buffers.primary > 0 && game.pulseCd <= 0) firePulse();
  updateOrbs(dt);
  updateFx(dt);
  particles.update(dt);
  shake.update(dt);

  if (game.hintLeft > 0) {
    game.hintLeft = Math.max(0, game.hintLeft - dt);
    if (game.hintLeft === 0) updateHud(true);
  }
  if (!game.tenAnnounced && game.timeLeft <= 10) {
    game.tenAnnounced = true;
    ui.announce('Ten seconds left.');
  }
  if (!game.fiveAnnounced && game.timeLeft <= 5) {
    game.fiveAnnounced = true;
    ui.announce('Five seconds left.');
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
      game.hitStop -= dt; // freeze the world for a few frames on pickup
    } else {
      simulate(dt);
    }
  }
  input.endStep();
}

// ── Rendering ────────────────────────────────────────────────────────────────

function updateHud(force = false) {
  if (!force && game.hudAt >= 0 && game.clock - game.hudAt < 0.1) return;
  game.hudAt = game.clock;
  const allUsed = game.verbs.move && game.verbs.primary && game.verbs.dash;
  let hint = '';
  if (game.state === 'play' && game.hintLeft > 0 && !allUsed) {
    hint = input.touchMode
      ? 'Stick to move · Pulse pulls stars in · Dash bursts forward'
      : 'WASD move · Space pulse · Shift dash · Esc pause';
  }
  ui.setHud({
    score: game.score,
    collected: game.collected,
    total: CFG.orbCount,
    timeLeft: game.timeLeft,
    pulse: 1 - clamp(game.pulseCd / CFG.pulse.cooldown, 0, 1),
    dash: 1 - clamp(player.dashCd / CFG.player.dashCooldown, 0, 1),
    hint,
  });
}

function drawTwinkle(clock) {
  ctx.fillStyle = '#dfe6ff';
  for (const s of twinkleStars) {
    const a = 0.24 + 0.42 * (0.5 + 0.5 * Math.sin(clock * s.speed + s.phase));
    ctx.globalAlpha = a;
    ctx.fillRect(s.x, s.y, s.big ? 2 : 1, s.big ? 2 : 1);
  }
  ctx.globalAlpha = 1;
}

function drawNebula(clock) {
  const t = reducedMotion() ? 0 : clock;
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.46;
  ctx.drawImage(SPR.glowIndigo, 250 + Math.sin(t * 0.05) * 26 - 64, 92 + Math.cos(t * 0.04) * 10 - 64, 128, 128);
  ctx.globalAlpha = 0.32;
  ctx.drawImage(SPR.glowIndigo, -34 - Math.cos(t * 0.04) * 18 - 64, 172 + Math.sin(t * 0.05) * 8 - 64, 128, 128);
  ctx.globalAlpha = 0.2;
  ctx.drawImage(SPR.glowAmber, 96 + Math.sin(t * 0.06 + 2) * 20 - 80, 206 - 80, 160, 160);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

function drawTitleScene(clock) {
  const reduced = reducedMotion();
  const t = reduced ? clock * 0.3 : clock;
  const cx = 356;
  const cy = 132 + Math.sin(t * 0.8) * (reduced ? 2 : 6);

  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = reduced ? 0.4 : 0.5 + Math.sin(t * 1.7) * 0.07;
  ctx.drawImage(SPR.glowAmber, cx - 80, cy - 80, 160, 160);
  ctx.globalAlpha = 0.2;
  ctx.drawImage(SPR.glowCyan, 34 + Math.sin(t * 0.07) * 14 - 90, 140 - 90, 180, 180);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';

  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy));
  ctx.rotate(reduced ? 0.12 : Math.sin(t * 0.5) * 0.14);
  starPath(28, 8.5);
  ctx.fillStyle = '#ffb24a';
  ctx.fill();
  starPath(19, 5.5);
  ctx.fillStyle = '#ffe2a8';
  ctx.fill();
  starPath(9, 3);
  ctx.fillStyle = '#fff7e6';
  ctx.fill();
  ctx.restore();

  for (let i = 0; i < 3; i += 1) {
    const a = t * (0.85 + i * 0.16) + i * 2.14;
    const ox = cx + Math.cos(a) * (47 + i * 8);
    const oy = cy + Math.sin(a * 1.15) * (17 + i * 4);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.7;
    ctx.drawImage(SPR.glowCream, ox - 6, oy - 6, 12, 12);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#fff3d6';
    ctx.fillRect(Math.round(ox) - 1, Math.round(oy) - 1, 2, 2);
  }

  if (!reduced) {
    const cyc = (clock % 7.5) / 7.5;
    if (cyc < 0.09) {
      const k = cyc / 0.09;
      const sx = 40 + k * 170;
      const sy = 30 + k * 38;
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(255,243,214,0.7)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - 18, sy - 4);
      ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  for (let i = 0; i < 3; i += 1) {
    const wx = 62 + i * 150 + Math.sin(t * 0.3 + i * 1.7) * 18;
    const wy = 224 - i * 12 + Math.cos(t * 0.45 + i) * 7;
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.45;
    ctx.drawImage(SPR.glowAmber, wx - 8, wy - 8, 16, 16);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(Math.round(wx) - 1, Math.round(wy) - 1, 2, 2);
  }
}

function drawOrb(o, clock) {
  const reduced = reducedMotion();
  let scale = 1;
  if (o.spawn > 0) {
    const k = clamp(1 - o.spawn / CFG.spawnTime, 0, 1);
    scale = 0.3 + 0.7 * easeOutBack(k);
  }
  const bob = reduced ? 0 : Math.sin(clock * 2 + o.phase) * 2;
  const x = Math.round(o.x);
  const y = Math.round(o.y + bob);
  const halo = reduced ? 0.68 : 0.6 + 0.14 * Math.sin(clock * 3 + o.phase);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = o.pull > 0 ? 0.9 : halo;
  ctx.drawImage(SPR.glowAmber, -17, -17, 34, 34);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.rotate(reduced ? 0 : Math.sin(clock * 1.3 + o.phase) * 0.2);
  starPath(7.4, 2.6);
  ctx.fillStyle = '#ffb24a';
  ctx.fill();
  starPath(3.9, 1.3);
  ctx.fillStyle = '#fff3d6';
  ctx.fill();
  ctx.restore();
}

function drawTrail() {
  if (trail.length === 0) return;
  ctx.globalCompositeOperation = 'lighter';
  for (const t of trail) {
    const k = clamp(t.life / 0.28, 0, 1);
    const s = 6 + k * 8;
    ctx.globalAlpha = k * 0.28;
    ctx.drawImage(SPR.glowAmber, Math.round(t.x - s / 2), Math.round(t.y - s / 2), s, s);
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

function drawGhosts() {
  if (ghosts.length === 0) return;
  const ang = Math.atan2(player.dashDirY, player.dashDirX);
  ctx.globalCompositeOperation = 'lighter';
  for (const g of ghosts) {
    const k = clamp(g.life / g.maxLife, 0, 1);
    ctx.globalAlpha = k * 0.5;
    ctx.save();
    ctx.translate(Math.round(g.x), Math.round(g.y));
    ctx.rotate(ang);
    ctx.fillStyle = '#ffb24a';
    ctx.beginPath();
    ctx.moveTo(8.5, 0);
    ctx.lineTo(0, 5.5);
    ctx.lineTo(-8.5, 0);
    ctx.lineTo(0, -5.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

function drawPlayer(clock) {
  const reduced = reducedMotion();
  const bob = reduced ? 0 : Math.sin(clock * 3.1) * 1.2;
  const x = Math.round(player.x);
  const y = Math.round(player.y + bob);

  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = reduced ? 0.4 : 0.5 + Math.sin(clock * 5.2) * 0.06;
  ctx.drawImage(SPR.glowAmber, x - 26, y - 26, 52, 52);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';

  const ang = Math.hypot(player.vx, player.vy) > 18 ? Math.atan2(player.vy, player.vx) : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.scale(1 + player.stretch * 0.3, 1 - player.stretch * 0.14);
  ctx.fillStyle = '#ffb24a';
  ctx.beginPath();
  ctx.moveTo(8, 0);
  ctx.lineTo(0, 5.6);
  ctx.lineTo(-8, 0);
  ctx.lineTo(0, -5.6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.moveTo(3.8, 0);
  ctx.lineTo(0, 2.7);
  ctx.lineTo(-3.8, 0);
  ctx.lineTo(0, -2.7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const m = clock * 2.8;
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = '#ffe2a8';
  ctx.fillRect(Math.round(x + Math.cos(m) * 10) - 1, Math.round(y + Math.sin(m * 1.3) * 4) - 1, 2, 2);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(Math.round(x + Math.cos(m + Math.PI) * 8) - 1, Math.round(y + Math.sin(m * 1.3 + Math.PI) * 3.4) - 1, 2, 2);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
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
    ctx.arc(Math.round(r.x), Math.round(r.y), Math.max(1, r.r), 0, Math.PI * 2);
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
    ctx.globalAlpha = k;
    ctx.fillStyle = '#0a0d1c';
    ctx.fillText(f.text, Math.round(f.x) + 1, Math.round(f.y) + 1);
    ctx.fillStyle = '#ffe2a8';
    ctx.fillText(f.text, Math.round(f.x), Math.round(f.y));
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'start';
  ctx.textBaseline = 'alphabetic';
}

function drawWorld(clock) {
  for (const o of orbs) {
    if (!o.taken) drawOrb(o, clock);
  }
  drawTrail();
  drawGhosts();
  drawPlayer(clock);
  drawRings();
  particles.draw(ctx);
  drawFloaters();
}

function render(dt, clock) {
  game.clock = clock;
  const sh = shake.offset(Math.floor(clock * 60), shakeDisabled(), 9);
  ctx.save();
  ctx.translate(sh.x, sh.y);
  ctx.drawImage(bgCanvas, 0, 0);
  drawTwinkle(clock);
  drawNebula(clock);
  if (game.inRun) drawWorld(clock);
  else drawTitleScene(clock);
  ctx.restore();

  ctx.drawImage(vignette, 0, 0);
  if (game.state === 'play' && game.timeLeft <= 10) {
    const k = 1 - clamp(game.timeLeft / 10, 0, 1);
    ctx.globalAlpha = k * (reducedMotion() ? 0.2 : 0.24 + 0.09 * Math.sin(clock * 6));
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
  get paused() { return game.state === 'pause' || game.state === 'settings' || game.state === 'howto' || game.state === 'results'; },
  get snapshot() {
    return {
      state: game.state,
      score: game.score,
      collected: game.collected,
      total: CFG.orbCount,
      timeLeft: Math.max(0, Math.ceil(game.timeLeft)),
      x: Math.round(player.x),
      y: Math.round(player.y),
      dashReady: player.dashCd <= 0 ? 1 : 0,
      pulseReady: game.pulseCd <= 0 ? 1 : 0,
      best: game.best,
    };
  },
  start() { startRun(); },
  press(action, down = true) { return input.setVirtual(action, down); },
  setVirtual(action, down = true) { return input.setVirtual(action, down); },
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
    ui.setBoot(null);
    showTitle();
  }).catch((err) => {
    console.error('[aq3] boot failed:', err);
    bootFail('The lantern could not be lit. Reload the page to try again.');
  });

  document.addEventListener('visibilitychange', onVisibility);
}

boot();
