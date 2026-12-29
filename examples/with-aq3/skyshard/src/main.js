// main.js — Skyshard, a flagship AQ-3 example game.
// Built by extending the AQ-3 3D starter (templates/project-3d): the sky, islands,
// skiff, clouds, trails and screen machine come from the starter; Skyshard adds a
// fourth island, a lighthouse island with a beacon goal, twelve shards, three
// boost-refilling sky rings, fall-and-respawn and medal times.
// Architecture: boot → title → howto → play ⇄ pause → settings → results → play | title.

import * as THREE from 'three';
import {
  STEP,
  QUALITY_TIERS,
  tierConfig,
  defaultTier,
  clamp,
  damp,
  mulberry32,
  randomRange,
  createRenderer,
  applyTier,
  createAdaptiveScale,
  resizeRenderer,
  createLoop,
  createGeoBuilder,
  transformMatrix,
  glowMaterial,
  glowSprite,
  cloudTexture,
} from './engine.js';
import { createInput } from './input.js';
import { createAssets } from './assets.js';
import { createAudio } from './audio.js';
import { createUI } from './ui.js';

// ── CONFIG: every tuning number lives here ───────────────────────────────────

const CONFIG = {
  // Run
  timer: 150,             // seconds before night falls
  shardTotal: 12,         // 3 around each of the 4 main islands
  ringTotal: 3,
  medalGold: 55,          // elapsed seconds or less
  medalSilver: 80,
  finishBeat: 1.2,        // seconds of beacon celebration before results

  // Flight
  baseSpeed: 16,          // u/s
  boostSpeed: 26,         // u/s while boosting
  boostDrain: 1 / 1.5,    // full meter lasts 1.5 s
  boostRegen: 0.18,       // per second, after a short delay
  boostDelay: 0.45,
  turnRate: 1.15,         // rad/s at full stick
  steerSmoothK: 20,
  bankRoll: 0.55,         // radians of visible roll at full stick
  bankK: 8,
  pitchMax: 0.42,         // radians of flight-path pitch
  pitchK: 5,
  pitchVisual: 0.8,
  accelK: 3.2,
  climbSpeedFactor: 0.45, // climbing bleeds speed, diving returns it
  maxY: 54,
  startY: 30,
  startZ: 70,
  softBounds: 118,        // outside this the nose eases home
  fallRadius: 136,        // leaving the world = fall
  fallY: 2.5,             // below this = fall into the clouds
  fallDuration: 0.9,
  respawnInvuln: 0.8,

  // World
  pickupRadius: 2.1,
  magnetRadius: 5.6,
  magnetSpeed: 16,
  ringRadius: 3.6,
  ringTolerance: 2.8,     // max radial miss at the crossing point
  ringBoostRefill: 1,
  beaconRadius: 4.6,      // horizontal distance to the beacon core
  beaconHeight: 6.0,      // vertical tolerance around the beacon core
  beaconLanternY: 11.5,   // beacon core height above the lighthouse base

  // Camera
  camBehind: 8.6,
  camUp: 3.0,
  camLookAhead: 9,
  camLookUp: 1.2,
  camK: 5,
  fovBase: 58,
  fovBoost: 66,
  skiffScale: 0.62,

  // Juice
  burstCount: 9,
  burstWin: 22,
  shakePickup: 0.16,
  shakeRing: 0.14,
  shakeFall: 0.22,
};

// ── Art direction: Palette B "Golden hour sky" (ART_BIBLE.md) ───────────────

const PAL = {
  skyTop: '#3b3f8f',
  skyMid: '#6f7fe0',
  skyRose: '#d97aa8',
  skyCoral: '#ff9e7a',
  skyPeach: '#ffd29a',
  horizon: '#ffb08c',
  cream: '#fff1e0',
  cloud: '#a58fc4',
  grassLight: '#b8e06a',
  grassMid: '#7fc45f',
  grassDark: '#4c9a58',
  rockLight: '#c79a8f',
  rockMid: '#9a7085',
  rockDark: '#5e4a78',
  ink: '#1d1b3a',
  crystal: '#7ff6ff',
  beacon: '#ffcf6a',
  pineDark: '#2f7064',
  pineMid: '#3f8f68',
  pineLight: '#63b877',
  pineTop: '#8fd68c',
  teal: '#27c2b6',
  tealDark: '#1a9aa0',
  sunLight: '#ffd9a0',
  skyLight: '#9fb0ff',
  groundLight: '#5a4466',
  lantern: '#fff3c4',
  lanternDim: '#ffd27a',
  ray: '#53408f',
};

const SUN_DIR = new THREE.Vector3(-0.42, 0.17, -0.89).normalize();
const RING_ACTIVE_COLOR = new THREE.Color(0xffd27a);
const RING_DONE_COLOR = new THREE.Color(0x8a80c4);
const BEACON_DIM_COLOR = new THREE.Color(0xffcf6a);
const BEACON_OPEN_COLOR = new THREE.Color(0xfff3c8);
const MEDAL_LABEL = { gold: 'Gold', silver: 'Silver', bronze: 'Bronze' };

// World layout (x, y = island top, z, radius r, rock depth below).
// Spawn is at (0, 30, 70) facing -Z. Four shard islands ring the map; the
// lighthouse island sits at the far end as the visible landmark and goal.
const ISLANDS = [
  { id: 'pinewatch', x: -38, y: 24, z: 28, r: 9.5, depth: 11, seed: 11, kind: 'pines' },
  { id: 'archfall', x: 34, y: 31, z: 18, r: 10, depth: 12, seed: 23, kind: 'arch' },
  { id: 'mistcrown', x: -22, y: 40, z: -34, r: 10.5, depth: 13, seed: 37, kind: 'crown' },
  { id: 'sunward', x: 44, y: 27, z: -44, r: 9.5, depth: 11, seed: 47, kind: 'groves' },
];
const LIGHTHOUSE_ISLE = { x: -2, y: 36, z: -84, r: 8.5, depth: 12, seed: 61, kind: 'lighthouse' };
const DECOR_ISLANDS = [
  { x: 64, y: 20, z: -10, r: 4.2, depth: 6, seed: 71, kind: 'decor' },
  { x: -64, y: 18, z: -8, r: 4.0, depth: 5.5, seed: 73, kind: 'decor' },
  { x: 10, y: 49, z: -16, r: 3.6, depth: 5, seed: 79, kind: 'decor' },
  { x: -52, y: 22, z: -70, r: 4.4, depth: 6, seed: 83, kind: 'decor' },
];
const ALL_ISLANDS = [...ISLANDS, LIGHTHOUSE_ISLE, ...DECOR_ISLANDS];

// Shards: [island index, dx from centre, dz from centre, height above the dome].
const SHARD_ANCHORS = [
  [0, 0, 5.5, 4.5], [0, -7, -2, 8.5], [0, 5, -7, 11],
  [1, 0, 5.5, 4.5], [1, 7, -3.5, 8], [1, -7, 3, 10.5],
  [2, 0, 6, 4.5], [2, -8, -3, 9], [2, 8, -5, 11.5],
  [3, 0, 6, 4.5], [3, -7, -4, 9.5], [3, 7, -5.5, 6.5],
];

// Rings: three flight lines. Each ring sits 45% of the way along its line and
// faces down the line, so flying island to island threads them naturally.
const RING_LINES = [
  { from: [0, CONFIG.startY, CONFIG.startZ], to: [ISLANDS[0].x, ISLANDS[0].y + 2, ISLANDS[0].z] },
  { from: [ISLANDS[0].x, ISLANDS[0].y + 2, ISLANDS[0].z], to: [ISLANDS[2].x, ISLANDS[2].y + 2, ISLANDS[2].z] },
  { from: [ISLANDS[1].x, ISLANDS[1].y + 2, ISLANDS[1].z], to: [LIGHTHOUSE_ISLE.x, LIGHTHOUSE_ISLE.y + 10, LIGHTHOUSE_ISLE.z] },
];

const BEACON = { x: 0, y: 0, z: 0 };

const SAVE_KEY = 'aq3.skyshard.save.v1';
const SETTINGS_KEY = 'aq3.skyshard.settings.v1';

// ── Small helpers ────────────────────────────────────────────────────────────

const canvas = document.getElementById('game');

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage may be unavailable in private mode */
  }
}

function formatSeconds(seconds) {
  const s = Math.max(0, Number(seconds) || 0);
  const m = Math.floor(s / 60);
  const sec = s - m * 60;
  return `${m}:${sec < 10 ? '0' : ''}${sec.toFixed(1)}`;
}

function webglSupported() {
  try {
    const probe = document.createElement('canvas');
    return !!probe.getContext('webgl2');
  } catch {
    return false;
  }
}

function srgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

function domeY(isle, dx, dz) {
  const q = Math.min(1, (dx * dx + dz * dz) / (isle.r * isle.r));
  return 0.15 * isle.r * Math.sqrt(1 - q) - 0.05;
}

function place(isle, dx, dz) {
  return { x: isle.x + dx, y: isle.y + domeY(isle, dx, dz), z: isle.z + dz };
}

// Derived tables (all deterministic, built once at module load).
const SHARDS = SHARD_ANCHORS.map(([islandIndex, dx, dz, up]) => {
  const p = place(ISLANDS[islandIndex], dx, dz);
  return [p.x, p.y + up, p.z];
});

const RINGS = RING_LINES.map((line, i) => {
  const [fx, fy, fz] = line.from;
  const [tx, ty, tz] = line.to;
  const dx = tx - fx;
  const dy = ty - fy;
  const dz = tz - fz;
  const len = Math.hypot(dx, dy, dz) || 1;
  const t = 0.45;
  return {
    x: fx + dx * t,
    y: fy + dy * t,
    z: fz + dz * t,
    nx: dx / len,
    ny: dy / len,
    nz: dz / len,
    phase: i * 2.1,
  };
});

// Respawn anchors: spawn plus a point just south of every island, facing it.
const RESPAWN_ANCHORS = [
  { x: 0, y: CONFIG.startY, z: CONFIG.startZ, yaw: Math.PI, label: 'spawn' },
  ...ISLANDS.map((isle) => ({ x: isle.x + 2, y: isle.y + 10, z: isle.z + isle.r + 6, yaw: Math.PI, label: isle.id })),
  { x: LIGHTHOUSE_ISLE.x, y: LIGHTHOUSE_ISLE.y + 11, z: LIGHTHOUSE_ISLE.z + LIGHTHOUSE_ISLE.r + 7, yaw: Math.PI, label: 'lighthouse' },
];

// ── Saved data ───────────────────────────────────────────────────────────────

function loadSave() {
  const stored = readJson(SAVE_KEY, null);
  const base = { bestTime: null, bestMedal: null, bestShards: 0, bestRings: 0, wins: 0, plays: 0 };
  if (!stored || typeof stored !== 'object') return base;
  const num = (v, fb) => (Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : fb);
  const bestTime = stored.bestTime != null && Number.isFinite(Number(stored.bestTime)) ? Number(stored.bestTime) : null;
  return {
    bestTime,
    bestMedal: bestTime != null && MEDAL_LABEL[stored.bestMedal] ? stored.bestMedal : (bestTime != null ? medalFor(bestTime) : null),
    bestShards: clamp(Math.round(num(stored.bestShards, 0)), 0, CONFIG.shardTotal),
    bestRings: clamp(Math.round(num(stored.bestRings, 0)), 0, CONFIG.ringTotal),
    wins: Math.round(num(stored.wins, 0)),
    plays: Math.round(num(stored.plays, 0)),
  };
}

function loadSettings() {
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const defaults = { master: 80, music: 60, sfx: 80, quality: defaultTier(), shake: true, reducedMotion: !!reduced };
  const stored = readJson(SETTINGS_KEY, null);
  if (!stored || typeof stored !== 'object') return defaults;
  const pct = (v, fb) => (Number.isFinite(Number(v)) ? clamp(Math.round(Number(v) / 5) * 5, 0, 100) : fb);
  return {
    master: pct(stored.master, defaults.master),
    music: pct(stored.music, defaults.music),
    sfx: pct(stored.sfx, defaults.sfx),
    quality: ['high', 'balanced', 'low'].includes(stored.quality) ? stored.quality : defaults.quality,
    shake: stored.shake !== undefined ? !!stored.shake : defaults.shake,
    reducedMotion: stored.reducedMotion !== undefined ? !!stored.reducedMotion : defaults.reducedMotion,
  };
}

// ── Module state ─────────────────────────────────────────────────────────────

const save = loadSave();
let settings = loadSettings();

let assets = null;
let audio = null;
let input = null;
let loop = null;

let renderer = null;
let scene = null;
let camera = null;
let sky = null;
let skiff = null;
let engineGlow = null;
let clouds = [];
let cloudMats = [];
let shards = [];
let rings = [];
let bursts = null;
let trailLeft = null;
let trailRight = null;
let beaconOrb = null;
let beaconHalo = null;
let beaconColumn = null;
let beaconColumnMat = null;
let beamGroup = null;
let beamMat = null;
let skyRays = null;
let crystalHalos = [];

let tier = settings.quality;
let tierCfg = tierConfig(tier);
let adaptive = null;

const game = {
  state: 'boot',
  camMode: 'title',
  won: false,
  newBest: false,
  shards: 0,
  rings: 0,
  timeLeft: CONFIG.timer,
  elapsed: 0,
  howtoFrom: 'title',
  settingsFrom: 'title',
};

const fall = { active: false, t: 0 };
const finish = { active: false, t: 0, bursts: 0 };

let invuln = 0;
let hintCooldown = 0;
let beaconOpenK = 0;

const pos = new THREE.Vector3(0, CONFIG.startY, CONFIG.startZ);
let yaw = Math.PI;
let pitch = 0;
let bank = 0;
let speed = CONFIG.baseSpeed;
let steerSmooth = 0;
let boostMeter = 1;
let boosting = false;
let boostArmed = true;
let boostIdle = 0;
let trauma = 0;
let ambientTime = 0;
let titleAngle = 0.62;

// Preallocated temporaries: no per-frame allocations in the loop.
const camPos = new THREE.Vector3();
const camLook = new THREE.Vector3();
const tmpA = new THREE.Vector3();
const tmpB = new THREE.Vector3();
const tipL = new THREE.Vector3();
const tipR = new THREE.Vector3();
const TORUS_AXIS = new THREE.Vector3(0, 0, 1);
const tmpAxis = new THREE.Vector3();
const rayDummy = new THREE.Object3D();

// ── UI + handlers ────────────────────────────────────────────────────────────

function wakeAudio() {
  if (audio) audio.unlock();
}

const ui = createUI({
  onPlay: () => startRun(),
  onHowTo: () => { wakeAudio(); openHowTo(game.state === 'pause' ? 'pause' : 'title'); },
  onHowToBack: () => closeHowTo(),
  onHowToPlay: () => (game.howtoFrom === 'pause' ? resumeGame() : startRun()),
  onSettings: () => { wakeAudio(); openSettings(game.state === 'pause' ? 'pause' : 'title'); },
  onSettingsBack: () => closeSettings(),
  onCredits: () => { wakeAudio(); game.state = 'credits'; ui.show('credits'); },
  onCreditsBack: () => { game.state = 'title'; ui.show('title'); },
  onPause: () => pauseGame(),
  onResume: () => resumeGame(),
  onRestart: () => startRun(),
  onQuit: () => quitToTitle(),
  onResetBest: () => {
    save.bestTime = null;
    save.bestMedal = null;
    save.bestShards = 0;
    save.bestRings = 0;
    save.wins = 0;
    save.plays = 0;
    writeJson(SAVE_KEY, save);
    ui.setBest(bestText());
    ui.announce('Best time cleared');
  },
  onSettingsChange: (partial) => changeSettings(partial),
  onButtonSound: () => { wakeAudio(); if (audio) audio.sfx('ui_click', { volume: 0.7 }); },
  onButtonBackSound: () => { wakeAudio(); if (audio) audio.sfx('ui_back', { volume: 0.7 }); },
  onVirtual: (action, down) => { if (input) input.setVirtual(action, down); },
});

// ── Test hook (driven by the QA playtest) ────────────────────────────────────

function grantAllShards() {
  for (const sh of shards) {
    sh.taken = true;
    sh.mesh.visible = false;
    sh.halo.visible = false;
  }
  game.shards = shards.length;
  hintCooldown = 0;
  pushHud();
}

window.__aq3 = {
  ready: false,
  get state() { return game.state; },
  get snapshot() {
    return {
      state: game.state,
      shards: game.shards,
      rings: game.rings,
      time: +Math.max(0, game.timeLeft).toFixed(1),
      x: +pos.x.toFixed(1),
      y: +pos.y.toFixed(1),
      z: +pos.z.toFixed(1),
      speed: +speed.toFixed(1),
      calls: renderer ? renderer.info.render.calls : 0,
      tris: renderer ? renderer.info.render.triangles : 0,
      medal: game.state === 'results' && game.won ? medalFor(game.elapsed) : null,
      falling: fall.active,
      finishing: finish.active,
      scale: adaptive ? +adaptive.scale.toFixed(2) : 1,
    };
  },
  start() { startRun(); },
  press(action, down = true) { if (input) input.setVirtual(action, down); },
  setVirtual(action, down = true) { if (input) input.setVirtual(action, down); },
  teleport(x, y, z) { pos.set(Number(x) || 0, Number(y) || 0, Number(z) || 0); },
  // QA shortcuts: both go through the real finish / time-up paths.
  win() {
    if (game.state !== 'play' || finish.active) return false;
    fall.active = false;
    invuln = 0;
    grantAllShards();
    startFinish();
    return true;
  },
  lose() {
    if (game.state !== 'play' || finish.active) return false;
    game.timeLeft = 0;
    return true;
  },
};

// ── World building ───────────────────────────────────────────────────────────

function createSky() {
  const uniforms = {
    uTop: { value: srgb(PAL.skyTop) },
    uMid: { value: srgb(PAL.skyMid) },
    uRose: { value: srgb(PAL.skyRose) },
    uCoral: { value: srgb(PAL.skyCoral) },
    uPeach: { value: srgb(PAL.skyPeach) },
    uHorizon: { value: srgb(PAL.horizon) },
    uCloud: { value: srgb(PAL.cloud) },
    uCream: { value: srgb(PAL.cream) },
    uSunDir: { value: SUN_DIR.clone() },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTop;
      uniform vec3 uMid;
      uniform vec3 uRose;
      uniform vec3 uCoral;
      uniform vec3 uPeach;
      uniform vec3 uHorizon;
      uniform vec3 uCloud;
      uniform vec3 uCream;
      uniform vec3 uSunDir;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 col;
        if (h >= 0.0) {
          col = mix(uHorizon, uCoral, smoothstep(0.0, 0.07, h));
          col = mix(col, uRose, smoothstep(0.06, 0.24, h));
          col = mix(col, uMid, smoothstep(0.22, 0.52, h));
          col = mix(col, uTop, smoothstep(0.5, 0.96, h));
        } else {
          col = mix(uHorizon, uCloud, smoothstep(0.0, 0.35, -h));
        }
        float band = sin(d.x * 6.0 + d.z * 2.5 + sin(d.x * 2.0) * 2.0);
        float bands = smoothstep(0.55, 0.95, band) * smoothstep(0.03, 0.14, h) * (1.0 - smoothstep(0.22, 0.42, h));
        col = mix(col, uPeach, bands * 0.22);
        float sd = max(dot(d, normalize(uSunDir)), 0.0);
        col += uPeach * pow(sd, 22.0) * 0.42;
        col += uCoral * pow(sd, 6.0) * 0.12;
        col = mix(col, uCream, smoothstep(0.9975, 0.9990, sd));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -100;
  return mesh;
}

function addTree(builder, x, baseY, z, scale, rng) {
  builder.add(new THREE.CylinderGeometry(0.22, 0.32, 1.1, 6), {
    matrix: transformMatrix(x, baseY + 0.5 * scale, z, 0, 0, 0, scale),
    color: '#8a5f70',
    colorBottom: PAL.rockDark,
  });
  const tiers = [
    [1.28, 2.0, 1.65, PAL.pineMid, PAL.pineDark],
    [0.98, 1.8, 2.72, PAL.pineLight, PAL.pineMid],
    [0.66, 1.5, 3.72, PAL.pineTop, PAL.pineLight],
  ];
  for (const [rad, hgt, cy, cTop, cBot] of tiers) {
    builder.add(new THREE.ConeGeometry(rad, hgt, 7), {
      matrix: transformMatrix(x, baseY + cy * scale, z, 0, rng() * Math.PI, 0, scale),
      color: cTop,
      colorBottom: cBot,
    });
  }
}

function addRock(builder, x, baseY, z, scale, rng) {
  builder.add(new THREE.IcosahedronGeometry(0.8, 0), {
    matrix: transformMatrix(x, baseY + 0.35 * scale, z, rng() * 0.6, rng() * Math.PI, rng() * 0.6, 1.05 * scale, 0.72 * scale, 0.95 * scale),
    color: PAL.rockLight,
    colorBottom: PAL.rockMid,
  });
}

function addCrystalCluster(builder, x, baseY, z, rng, count, scale) {
  for (let i = 0; i < count; i++) {
    const h = (1.35 + rng() * 1.5) * scale;
    const dx = (rng() - 0.5) * 1.5 * scale;
    const dz = (rng() - 0.5) * 1.5 * scale;
    const tiltZ = (rng() - 0.5) * 0.55;
    const tiltX = (rng() - 0.5) * 0.4;
    builder.add(new THREE.OctahedronGeometry(0.5, 0), {
      matrix: transformMatrix(x + dx, baseY + h * 0.38, z + dz, tiltX, rng() * Math.PI, tiltZ, 0.66 * scale, h, 0.66 * scale),
      color: '#e8ffff',
      colorBottom: PAL.crystal,
    });
  }
}

function addArch(builder, x, baseY, z) {
  const ry = 0.25;
  builder.add(new THREE.BoxGeometry(1.15, 5.2, 1.15), {
    matrix: transformMatrix(x - 1.75, baseY + 2.6, z, 0, ry, 0.05),
    color: PAL.rockLight,
    colorBottom: PAL.rockMid,
  });
  builder.add(new THREE.BoxGeometry(1.05, 4.3, 1.05), {
    matrix: transformMatrix(x + 1.75, baseY + 2.15, z, 0, ry, -0.06),
    color: PAL.rockLight,
    colorBottom: PAL.rockMid,
  });
  builder.add(new THREE.BoxGeometry(4.9, 0.95, 1.25), {
    matrix: transformMatrix(x, baseY + 5.15, z, 0, ry, -0.03),
    color: PAL.rockLight,
    colorBottom: PAL.rockMid,
  });
  builder.add(new THREE.BoxGeometry(1.3, 0.8, 1.0), {
    matrix: transformMatrix(x + 3.1, baseY + 0.35, z + 1.1, 0.2, 0.6, 0.3),
    color: PAL.rockMid,
    colorBottom: PAL.rockDark,
  });
}

// Stylized lighthouse: plinth, six tapered cream/coral bands, gallery deck with
// rail and posts, glowing lantern room (in the unlit "crystal" builder), roof,
// finial. Returns the lantern centre height above the base so the beacon core
// can be placed inside the glass.
function addLighthouse(stat, crys, x, baseY, z) {
  stat.add(new THREE.CylinderGeometry(2.6, 3.1, 1.5, 12), {
    matrix: transformMatrix(x, baseY + 0.5, z),
    color: PAL.rockLight,
    colorBottom: PAL.rockMid,
  });

  const bands = 6;
  const bh = 1.5;
  for (let i = 0; i < bands; i++) {
    const tBot = i / bands;
    const tTop = (i + 1) / bands;
    const rBot = 1.8 - 0.6 * tBot;
    const rTop = 1.8 - 0.6 * tTop;
    const light = i % 2 === 0;
    stat.add(new THREE.CylinderGeometry(rTop, rBot, bh, 12), {
      matrix: transformMatrix(x, baseY + 1.25 + i * bh + bh / 2, z, 0, i * 0.37, 0),
      color: light ? PAL.cream : PAL.coral,
      colorBottom: light ? '#ffd9bd' : '#e2775c',
    });
  }

  const topY = baseY + 1.25 + bands * bh;
  // Gallery deck, rail and posts
  stat.add(new THREE.CylinderGeometry(2.05, 1.45, 0.55, 12), {
    matrix: transformMatrix(x, topY + 0.27, z),
    color: PAL.ink,
    colorBottom: PAL.rockDark,
  });
  stat.add(new THREE.TorusGeometry(1.9, 0.07, 4, 14), {
    matrix: transformMatrix(x, topY + 1.1, z, Math.PI / 2, 0, 0),
    color: PAL.cream,
    colorBottom: PAL.peach,
  });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    stat.add(new THREE.BoxGeometry(0.12, 0.62, 0.12), {
      matrix: transformMatrix(x + Math.cos(a) * 1.88, topY + 0.83, z + Math.sin(a) * 1.88),
      color: PAL.cream,
    });
  }

  // Lantern room: bright glass in the unlit builder, dark mullions around it
  const lanternY = topY + 1.35;
  crys.add(new THREE.CylinderGeometry(1.0, 1.08, 1.55, 10), {
    matrix: transformMatrix(x, lanternY, z),
    color: PAL.lantern,
    colorBottom: PAL.lanternDim,
  });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    stat.add(new THREE.BoxGeometry(0.14, 1.58, 0.14), {
      matrix: transformMatrix(x + Math.cos(a) * 1.04, lanternY, z + Math.sin(a) * 1.04),
      color: PAL.ink,
    });
  }
  // Collar, roof, finial
  stat.add(new THREE.CylinderGeometry(1.32, 1.1, 0.28, 10), {
    matrix: transformMatrix(x, topY + 2.2, z),
    color: PAL.ink,
    colorBottom: PAL.rockDark,
  });
  stat.add(new THREE.ConeGeometry(1.55, 1.75, 10), {
    matrix: transformMatrix(x, topY + 3.2, z),
    color: PAL.coral,
    colorBottom: '#c75f5e',
  });
  stat.add(new THREE.SphereGeometry(0.24, 6, 5), {
    matrix: transformMatrix(x, topY + 4.2, z),
    color: PAL.beacon,
    colorBottom: PAL.coral,
  });

  return { lanternY: lanternY - baseY };
}

function addIslandGeometry(stat, crys, isle, rng) {
  const { x, y, z, r, depth } = isle;

  // Domed grass top
  stat.add(new THREE.SphereGeometry(r, 14, 5, 0, Math.PI * 2, 0, Math.PI / 2), {
    matrix: transformMatrix(x, y, z, 0, 0, 0, 1, 0.15, 1),
    color: PAL.grassLight,
    colorBottom: PAL.grassMid,
  });

  // Warm stone rim
  stat.add(new THREE.CylinderGeometry(r, r * 0.94, 1.5, 14, 1), {
    matrix: transformMatrix(x, y - 0.75, z),
    color: PAL.rockLight,
    colorBottom: PAL.rockMid,
  });

  // Faceted rock underside (jittered cone, seeded)
  const under = new THREE.CylinderGeometry(r * 0.94, r * 0.14, depth, 10, 4);
  {
    const attr = under.attributes.position;
    for (let i = 0; i < attr.count; i++) {
      const vy = attr.getY(i);
      const t = (depth / 2 - vy) / depth;
      const jitter = (0.05 + 0.24 * t) * r;
      attr.setX(i, attr.getX(i) + (rng() - 0.5) * jitter);
      attr.setZ(i, attr.getZ(i) + (rng() - 0.5) * jitter);
      if (t > 0.08 && t < 0.92 && rng() < 0.45) attr.setY(i, vy + (rng() - 0.5) * depth * 0.09);
    }
    attr.needsUpdate = true;
    under.computeVertexNormals();
  }
  stat.add(under, {
    matrix: transformMatrix(x, y - 1.45 - depth / 2, z),
    color: PAL.rockMid,
    colorBottom: PAL.rockDark,
  });

  // Hanging rocks beneath the island
  const hangs = 3;
  for (let i = 0; i < hangs; i++) {
    const a = rng() * Math.PI * 2;
    const rr = r * randomRange(rng, 0.2, 0.5);
    const drop = randomRange(rng, 0.35, 0.72) * depth;
    const sc = randomRange(rng, 0.5, 1.05);
    stat.add(new THREE.IcosahedronGeometry(0.8, 0), {
      matrix: transformMatrix(x + Math.cos(a) * rr, y - 1.4 - drop, z + Math.sin(a) * rr, rng() * 3, rng() * 3, 0, sc, sc * 1.25, sc),
      color: PAL.rockMid,
      colorBottom: PAL.rockDark,
    });
  }

  // Small crystals peeking from the grass
  const small = 2;
  for (let i = 0; i < small; i++) {
    const a = rng() * Math.PI * 2;
    const rr = r * randomRange(rng, 0.55, 0.8);
    const px = Math.cos(a) * rr;
    const pz = Math.sin(a) * rr;
    addCrystalCluster(crys, x + px, y + domeY(isle, px, pz), z + pz, rng, 2, 0.55);
  }
}

function addProps(stat, crys, rng, spots) {
  // Pinewatch — pine grove
  {
    const isle = ISLANDS[0];
    for (const [dx, dz, sc] of [[-5.2, 1.4, 1.05], [4.8, 3.0, 0.95], [5.6, -2.8, 0.9], [-2.2, -5.6, 1.0], [-6.2, -2.6, 0.8], [1.8, -1.4, 0.72]]) {
      const p = place(isle, dx, dz);
      addTree(stat, p.x, p.y, p.z, sc, rng);
    }
    for (const [dx, dz, sc] of [[1.4, 3.8, 0.9], [3.2, -1.0, 0.7], [-6.4, 1.6, 1.0]]) {
      const p = place(isle, dx, dz);
      addRock(stat, p.x, p.y, p.z, sc, rng);
    }
    const c = place(isle, 2.8, -4.4);
    addCrystalCluster(crys, c.x, c.y, c.z, rng, 4, 0.8);
    spots.push({ x: c.x, y: c.y + 1.7, z: c.z, size: 3.8 });
  }

  // Archfall — ruined arch and crystal shelves
  {
    const isle = ISLANDS[1];
    const a = place(isle, -4.6, 1.8);
    addArch(stat, a.x, a.y, a.z);
    for (const [dx, dz, sc] of [[6.0, 4.8, 0.9], [2.8, 6.4, 0.75], [7.2, 0.4, 0.8]]) {
      const p = place(isle, dx, dz);
      addTree(stat, p.x, p.y, p.z, sc, rng);
    }
    for (const [dx, dz, sc] of [[0.6, -7.2, 0.9], [4.4, -1.8, 0.6], [-7.2, -3.6, 0.85]]) {
      const p = place(isle, dx, dz);
      addRock(stat, p.x, p.y, p.z, sc, rng);
    }
    const c1 = place(isle, 2.8, -4.8);
    addCrystalCluster(crys, c1.x, c1.y, c1.z, rng, 6, 1.05);
    spots.push({ x: c1.x, y: c1.y + 2.2, z: c1.z, size: 5.4 });
    const c2 = place(isle, -7.2, -1.2);
    addCrystalCluster(crys, c2.x, c2.y, c2.z, rng, 3, 0.65);
    spots.push({ x: c2.x, y: c2.y + 1.3, z: c2.z, size: 3.0 });
  }

  // Mistcrown — the crystal crown, high above the map
  {
    const isle = ISLANDS[2];
    for (const [dx, dz, sc] of [[-7.2, 1.8, 1.05], [-2.2, 7.4, 0.85], [7.4, 4.8, 0.8], [-7.4, -4.6, 0.95], [3.0, -6.8, 0.8]]) {
      const p = place(isle, dx, dz);
      addTree(stat, p.x, p.y, p.z, sc, rng);
    }
    for (const [dx, dz, sc] of [[1.2, 8.6, 0.9], [-1.2, -4.6, 0.7], [6.4, 2.4, 1.0]]) {
      const p = place(isle, dx, dz);
      addRock(stat, p.x, p.y, p.z, sc, rng);
    }
    const c1 = place(isle, -4.4, 3.2);
    addCrystalCluster(crys, c1.x, c1.y, c1.z, rng, 7, 1.25);
    spots.push({ x: c1.x, y: c1.y + 3.0, z: c1.z, size: 6.6 });
    const c2 = place(isle, 0.6, -6.6);
    addCrystalCluster(crys, c2.x, c2.y, c2.z, rng, 3, 0.7);
    spots.push({ x: c2.x, y: c2.y + 1.5, z: c2.z, size: 3.2 });
  }

  // Sunward — open pine stands and one bright crystal shelf
  {
    const isle = ISLANDS[3];
    for (const [dx, dz, sc] of [[5.6, 2.0, 0.95], [-4.8, 4.2, 0.85], [-5.8, -3.2, 0.9], [1.4, -5.8, 0.8]]) {
      const p = place(isle, dx, dz);
      addTree(stat, p.x, p.y, p.z, sc, rng);
    }
    for (const [dx, dz, sc] of [[2.6, -1.8, 0.8], [-1.6, 6.4, 0.7], [6.4, -2.6, 1.0]]) {
      const p = place(isle, dx, dz);
      addRock(stat, p.x, p.y, p.z, sc, rng);
    }
    const c = place(isle, -1.8, -3.6);
    addCrystalCluster(crys, c.x, c.y, c.z, rng, 4, 0.9);
    spots.push({ x: c.x, y: c.y + 1.9, z: c.z, size: 4.2 });
  }

  // Lighthouse island — the landmark and goal
  {
    const isle = LIGHTHOUSE_ISLE;
    const b = place(isle, 0, -2.2);
    const info = addLighthouse(stat, crys, b.x, b.y, b.z);
    BEACON.x = b.x;
    BEACON.y = b.y + info.lanternY;
    BEACON.z = b.z;
    for (const [dx, dz, sc] of [[5.8, 2.2, 0.85], [-5.8, 1.8, 0.9], [3.6, 5.2, 0.75], [-4.4, 4.8, 0.8]]) {
      const p = place(isle, dx, dz);
      addTree(stat, p.x, p.y, p.z, sc, rng);
    }
    for (const [dx, dz, sc] of [[-2.6, 6.4, 0.8], [2.2, 6.8, 0.7], [6.2, -2.6, 0.9]]) {
      const p = place(isle, dx, dz);
      addRock(stat, p.x, p.y, p.z, sc, rng);
    }
    const c = place(isle, -5.2, -2.4);
    addCrystalCluster(crys, c.x, c.y, c.z, rng, 4, 0.8);
    spots.push({ x: c.x, y: c.y + 1.7, z: c.z, size: 4.0 });
  }

  // Decor islands — small silhouettes in the distance
  for (const isle of DECOR_ISLANDS) {
    const p1 = place(isle, isle.r * 0.3, 0);
    addRock(stat, p1.x, p1.y, p1.z, 1.1, rng);
    const p2 = place(isle, -isle.r * 0.35, isle.r * 0.2);
    addCrystalCluster(crys, p2.x, p2.y, p2.z, rng, 3, 0.8);
    spots.push({ x: p2.x, y: p2.y + 1.8, z: p2.z, size: 3.6 });
  }
}

function createBeaconFx() {
  // Beacon orb inside the lantern room + warm halo
  beaconOrb = new THREE.Mesh(new THREE.SphereGeometry(0.82, 12, 8), new THREE.MeshBasicMaterial({ color: PAL.beacon, toneMapped: false }));
  beaconOrb.position.set(BEACON.x, BEACON.y, BEACON.z);
  scene.add(beaconOrb);

  beaconHalo = glowSprite(glowMaterial('255,214,140', 0xffcf6a, 0.8), 5.5);
  beaconHalo.position.set(BEACON.x, BEACON.y, BEACON.z);
  scene.add(beaconHalo);

  // Vertical light column rising from the lantern into the sky (brightens when open)
  beaconColumnMat = new THREE.MeshBasicMaterial({
    color: PAL.beacon,
    transparent: true,
    opacity: 0.05,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
    fog: false,
  });
  const columnGeo = new THREE.CylinderGeometry(1.9, 3.0, 52, 12, 1, true);
  beaconColumn = new THREE.Mesh(columnGeo, beaconColumnMat);
  beaconColumn.position.set(BEACON.x, BEACON.y + 24, BEACON.z);
  beaconColumn.renderOrder = 5;
  scene.add(beaconColumn);

  // Two long sweeping light beams from the lantern room, rotating around Y
  beamMat = new THREE.MeshBasicMaterial({
    color: 0xffe2a8,
    transparent: true,
    opacity: 0.1,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
    fog: false,
  });
  const beamGeo = new THREE.ConeGeometry(2.6, 34, 10, 1, true);
  beamGeo.translate(0, -17, 0);
  beamGeo.rotateX(-Math.PI / 2); // apex at the lantern, opening toward local +Z
  beamGroup = new THREE.Group();
  beamGroup.position.set(BEACON.x, BEACON.y, BEACON.z);
  const beamA = new THREE.Mesh(beamGeo, beamMat);
  const beamB = new THREE.Mesh(beamGeo, beamMat);
  beamB.rotation.y = Math.PI;
  beamA.renderOrder = 6;
  beamB.renderOrder = 6;
  beamGroup.add(beamA, beamB);
  scene.add(beamGroup);
}

function buildWorld() {
  const rng = mulberry32(9001);
  const stat = createGeoBuilder();
  const crys = createGeoBuilder();

  for (const isle of ALL_ISLANDS) addIslandGeometry(stat, crys, isle, rng);
  const spots = [];
  addProps(stat, crys, rng, spots);

  const worldMat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95, metalness: 0 });
  scene.add(new THREE.Mesh(stat.build(), worldMat));

  const crystalMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  scene.add(new THREE.Mesh(crys.build(), crystalMat));

  createBeaconFx();

  for (const spot of spots) {
    const halo = glowSprite(glowMaterial('127,246,255', 0x8ff5ff, 0.5), spot.size);
    halo.position.set(spot.x, spot.y, spot.z);
    scene.add(halo);
    crystalHalos.push(halo);
  }
}

function createRings() {
  const torus = new THREE.TorusGeometry(CONFIG.ringRadius, 0.2, 8, 30);
  const haloMat = glowMaterial('255,214,140', 0xffd27a, 0.42);
  const list = [];
  RINGS.forEach((def) => {
    const material = new THREE.MeshBasicMaterial({ color: RING_ACTIVE_COLOR.clone(), toneMapped: false });
    const mesh = new THREE.Mesh(torus, material);
    mesh.position.set(def.x, def.y, def.z);
    tmpAxis.set(def.nx, def.ny, def.nz).normalize();
    mesh.quaternion.setFromUnitVectors(TORUS_AXIS, tmpAxis);
    const halo = glowSprite(haloMat, 8.5);
    halo.position.set(def.x, def.y, def.z);
    scene.add(mesh, halo);
    list.push({
      mesh,
      halo,
      x: def.x,
      y: def.y,
      z: def.z,
      nx: def.nx,
      ny: def.ny,
      nz: def.nz,
      phase: def.phase,
      passed: false,
    });
  });
  return list;
}

function createSkiff() {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    roughness: 0.55,
    metalness: 0.12,
    side: THREE.DoubleSide,
  });

  const body = createGeoBuilder();
  // Fuselage: nose points along local +Z
  body.add(new THREE.OctahedronGeometry(1, 1), {
    matrix: transformMatrix(0, 0, 0.15, 0, 0, 0, 0.52, 0.3, 2.15),
    color: PAL.cream,
    colorBottom: '#ffd6bd',
  });
  // Canopy
  body.add(new THREE.SphereGeometry(0.34, 8, 5), {
    matrix: transformMatrix(0, 0.27, 0.55, 0, 0, 0, 0.85, 0.62, 1.45),
    color: PAL.skyTop,
    colorBottom: PAL.ink,
  });
  // Tail fin
  body.add(new THREE.ConeGeometry(0.5, 1.5, 4), {
    matrix: transformMatrix(0, 0.82, -1.45, 0.22, 0, 0, 0.26, 1, 1.15),
    color: PAL.teal,
    colorBottom: PAL.cream,
  });
  // Keel stripe
  body.add(new THREE.BoxGeometry(0.14, 0.1, 3.1), {
    matrix: transformMatrix(0, -0.14, 0.1),
    color: PAL.teal,
    colorBottom: PAL.tealDark,
  });
  group.add(new THREE.Mesh(body.build(), mat));

  // Swept manta wings: cream root, teal tips
  const wp = [];
  const wc = [];
  const cRoot = new THREE.Color(PAL.cream);
  const cTip = new THREE.Color(PAL.teal);
  const cTrail = new THREE.Color(PAL.tealDark);
  const tri = (a, b, c, ca, cb, cc) => {
    wp.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    wc.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b, cc.r, cc.g, cc.b);
  };
  for (const s of [1, -1]) {
    const rootLead = [0.3 * s, 0.0, 1.5];
    const tipLead = [4.5 * s, 0.38, -0.35];
    const tipTrail = [4.25 * s, 0.38, -1.15];
    const rootTrail = [0.3 * s, 0.0, -1.4];
    tri(rootLead, tipLead, rootTrail, cRoot, cTip, cRoot);
    tri(tipLead, tipTrail, rootTrail, cTip, cTrail, cRoot);
  }
  const wingGeo = new THREE.BufferGeometry();
  wingGeo.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3));
  wingGeo.setAttribute('color', new THREE.Float32BufferAttribute(wc, 3));
  wingGeo.computeVertexNormals();
  group.add(new THREE.Mesh(wingGeo, mat));

  engineGlow = glowSprite(glowMaterial('255,210,150', 0xffd9a0, 0.7), 3.2);
  engineGlow.position.set(0, 0.06, -2.25);
  group.add(engineGlow);

  group.scale.setScalar(CONFIG.skiffScale);
  return group;
}

function createShards() {
  const geo = new THREE.OctahedronGeometry(0.55, 0);
  const mat = new THREE.MeshBasicMaterial({ color: 0xbdfbff, toneMapped: false });
  const haloMat = glowMaterial('127,246,255', 0x9ff8ff, 0.9);
  const list = [];
  SHARDS.forEach((coords, i) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.scale.set(1.15, 1.6, 1.15);
    const halo = glowSprite(haloMat, 5.2);
    const base = new THREE.Vector3(coords[0], coords[1], coords[2]);
    const cur = base.clone();
    mesh.position.copy(cur);
    halo.position.copy(cur);
    scene.add(mesh, halo);
    list.push({ mesh, halo, base, cur, taken: false, phase: i * 1.7 });
  });
  return list;
}

// Distant sky rays: one InstancedMesh of flat delta wings circling the islands.
function createSkyRays() {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([
    0, 0, 1.7, -2.3, 0, -0.7, 0, 0, -0.4,
    0, 0, 1.7, 0, 0, -0.4, 2.3, 0, -0.7,
  ], 3));
  geo.computeVertexNormals();
  const mat = new THREE.MeshBasicMaterial({ color: PAL.ray, side: THREE.DoubleSide, transparent: true, opacity: 0.82 });
  const count = 7;
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const rng = mulberry32(4242);
  const list = [];
  for (let i = 0; i < count; i++) {
    list.push({
      cx: randomRange(rng, -34, 34),
      cz: randomRange(rng, -72, 24),
      rad: randomRange(rng, 16, 44),
      y: randomRange(rng, 40, 60),
      speed: randomRange(rng, 0.12, 0.26) * (rng() < 0.5 ? -1 : 1),
      a: rng() * Math.PI * 2,
      s: randomRange(rng, 0.9, 1.6),
      flap: rng() * 6.28,
    });
  }
  scene.add(mesh);
  return { mesh, list };
}

function updateSkyRays(dt) {
  if (!skyRays) return;
  const slow = settings.reducedMotion ? 0.35 : 1;
  for (let i = 0; i < skyRays.list.length; i++) {
    const r = skyRays.list[i];
    r.a += r.speed * slow * dt;
    const sinA = Math.sin(r.a);
    const cosA = Math.cos(r.a);
    rayDummy.position.set(r.cx + cosA * r.rad, r.y + Math.sin(ambientTime * 0.7 + r.flap) * 1.1, r.cz + sinA * r.rad);
    const heading = r.speed > 0 ? -r.a : -r.a + Math.PI;
    rayDummy.rotation.set(0, heading, Math.sin(ambientTime * 2.2 + r.flap) * 0.22);
    const flap = 1 + Math.sin(ambientTime * 2.6 + r.flap) * 0.16;
    rayDummy.scale.set(r.s * flap, r.s, r.s);
    rayDummy.updateMatrix();
    skyRays.mesh.setMatrixAt(i, rayDummy.matrix);
  }
  skyRays.mesh.instanceMatrix.needsUpdate = true;
}

function createClouds() {
  const rng = mulberry32(20261229);
  const tints = [
    [0xfff1e0, 0.84],
    [0xffd9c4, 0.78],
    [0xf2c4d8, 0.72],
    [0xd9c4f2, 0.66],
  ];
  cloudMats = tints.map((tint, i) => new THREE.SpriteMaterial({
    map: cloudTexture(i),
    color: tint[0],
    transparent: true,
    opacity: tint[1],
    depthWrite: false,
    toneMapped: false,
  }));
  const list = [];
  const total = QUALITY_TIERS.high.clouds;
  for (let i = 0; i < total; i++) {
    const angle = (i / total) * Math.PI * 2 + rng() * 0.5;
    const radius = 26 + rng() * 132;
    const s = 26 + rng() * 36;
    const sprite = new THREE.Sprite(cloudMats[i % cloudMats.length]);
    sprite.position.set(Math.sin(angle) * radius, -7 + rng() * 12, Math.cos(angle) * radius - 14);
    sprite.scale.set(s * 1.5, s * 0.62, 1);
    sprite.userData.speed = 0.55 + rng() * 0.95;
    scene.add(sprite);
    list.push(sprite);
  }
  return list;
}

function createTrail(samples = 18) {
  const count = samples;
  const positions = new Float32Array(count * 2 * 3);
  const colors = new Float32Array(count * 2 * 3);
  const geo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  const colAttr = new THREE.BufferAttribute(colors, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  colAttr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', posAttr);
  geo.setAttribute('color', colAttr);
  const index = [];
  for (let i = 0; i < count - 1; i++) {
    const a = i * 2;
    index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  geo.setIndex(index);
  const mat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
    fog: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);

  const points = [];
  for (let i = 0; i < count; i++) points.push(new THREE.Vector3());
  const head = new THREE.Color(PAL.teal);
  let primed = false;

  return {
    mesh,
    reset() { primed = false; },
    push(v) {
      if (!primed) {
        for (let i = 0; i < count; i++) points[i].copy(v);
        primed = true;
      } else {
        for (let i = count - 1; i > 0; i--) points[i].copy(points[i - 1]);
        points[0].copy(v);
      }
      for (let i = 0; i < count; i++) {
        const p = points[i];
        const o = i * 6;
        const half = 0.035 + 0.02 * (1 - i / (count - 1));
        positions[o] = p.x; positions[o + 1] = p.y - half; positions[o + 2] = p.z;
        positions[o + 3] = p.x; positions[o + 4] = p.y + half; positions[o + 5] = p.z;
        const t = 1 - i / (count - 1);
        const f = t * t * 0.7;
        colors[o] = head.r * f; colors[o + 1] = head.g * f; colors[o + 2] = head.b * f;
        colors[o + 3] = head.r * f; colors[o + 4] = head.g * f; colors[o + 5] = head.b * f;
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
    },
  };
}

function createBursts(poolSize = 48) {
  const mat = glowMaterial('160,250,255', 0xaefaff, 0.95);
  const items = [];
  for (let i = 0; i < poolSize; i++) {
    const sprite = new THREE.Sprite(mat);
    sprite.visible = false;
    scene.add(sprite);
    items.push({ sprite, life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, size: 1 });
  }
  let cursor = 0;
  const rng = mulberry32(777);
  const drag = Math.exp(-3 * STEP);
  return {
    emit(x, y, z, count) {
      for (let n = 0; n < count; n++) {
        const it = items[cursor];
        cursor = (cursor + 1) % items.length;
        const a = rng() * Math.PI * 2;
        const b = (rng() - 0.5) * Math.PI;
        const sp = 5 + rng() * 7;
        it.life = 0.42 + rng() * 0.22;
        it.max = it.life;
        it.x = x; it.y = y; it.z = z;
        it.vx = Math.cos(a) * Math.cos(b) * sp;
        it.vy = Math.sin(b) * sp + 2.2;
        it.vz = Math.sin(a) * Math.cos(b) * sp;
        it.size = 0.8 + rng() * 0.9;
        it.sprite.visible = true;
        it.sprite.position.set(x, y, z);
        it.sprite.scale.set(it.size, it.size, 1);
      }
    },
    update(dt, maxActive) {
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (it.life <= 0) continue;
        if (i >= maxActive) {
          it.life = 0;
          it.sprite.visible = false;
          continue;
        }
        it.life -= dt;
        if (it.life <= 0) {
          it.sprite.visible = false;
          continue;
        }
        it.vx *= drag;
        it.vy *= drag;
        it.vz *= drag;
        it.x += it.vx * dt;
        it.y += it.vy * dt;
        it.z += it.vz * dt;
        const k = it.life / it.max;
        it.sprite.position.set(it.x, it.y, it.z);
        it.sprite.scale.set(it.size * k + 0.25, it.size * k + 0.25, 1);
      }
    },
    reset() {
      for (const it of items) {
        it.life = 0;
        it.sprite.visible = false;
      }
      cursor = 0;
    },
  };
}

function setupWorld() {
  tier = settings.quality;
  tierCfg = tierConfig(tier);

  renderer = createRenderer(canvas, tier);
  scene = new THREE.Scene();
  scene.background = new THREE.Color(PAL.horizon);
  scene.fog = new THREE.Fog(PAL.horizon, 70, 330);

  camera = new THREE.PerspectiveCamera(CONFIG.fovBase, 1, 0.1, 1300);
  resizeRenderer(renderer, camera);
  adaptive = createAdaptiveScale(renderer, tierCfg);

  sky = createSky();
  scene.add(sky);

  const hemi = new THREE.HemisphereLight(PAL.skyLight, PAL.groundLight, 1.15);
  const sun = new THREE.DirectionalLight(PAL.sunLight, 2.6);
  sun.position.copy(SUN_DIR).multiplyScalar(140);
  scene.add(hemi, sun);

  buildWorld();

  skiff = createSkiff();
  scene.add(skiff);

  shards = createShards();
  rings = createRings();
  clouds = createClouds();
  skyRays = createSkyRays();
  bursts = createBursts(48);
  trailLeft = createTrail(6);
  trailRight = createTrail(6);

  applyTierVisibility();
}

function applyTierVisibility() {
  tierCfg = tierConfig(tier);
  clouds.forEach((sprite, i) => { sprite.visible = i < tierCfg.clouds; });
  if (trailLeft) trailLeft.mesh.visible = tierCfg.trail && game.state === 'play';
  if (trailRight) trailRight.mesh.visible = tierCfg.trail && game.state === 'play';
}

// ── HUD, best text, results ──────────────────────────────────────────────────

function medalFor(elapsed) {
  if (elapsed <= CONFIG.medalGold) return 'gold';
  if (elapsed <= CONFIG.medalSilver) return 'silver';
  return 'bronze';
}

function bestText() {
  if (save.bestTime != null) {
    const medal = save.bestMedal || medalFor(save.bestTime);
    return `Best: ${formatSeconds(save.bestTime)} · ${MEDAL_LABEL[medal]} · ${save.bestRings || 0}/${CONFIG.ringTotal} rings`;
  }
  if (save.bestShards > 0) return `Best haul: ${save.bestShards} / ${CONFIG.shardTotal} shards`;
  return 'Best: no runs yet';
}

function pushHud() {
  const total = shards.length || CONFIG.shardTotal;
  const open = game.shards >= total;
  let hint;
  if (open) hint = 'Beacon open — fly into the lighthouse light!';
  else if (game.timeLeft <= 20) hint = 'Night is falling — hurry!';
  else if (game.rings >= (rings.length || CONFIG.ringTotal)) hint = 'All rings threaded. Keep gathering shards.';
  else hint = 'Gather every shard, then fly into the lighthouse beacon.';
  ui.setHud({
    shards: game.shards,
    total,
    rings: game.rings,
    ringTotal: rings.length || CONFIG.ringTotal,
    time: game.timeLeft,
    boost: boostMeter,
    boosting,
    hint,
    beaconOpen: open,
  });
}

// ── Settings ─────────────────────────────────────────────────────────────────

function applySettings() {
  document.body.classList.toggle('reduced-motion', !!settings.reducedMotion);
  if (audio) {
    audio.setVolumes({ master: settings.master / 100, music: settings.music / 100, sfx: settings.sfx / 100 });
  }
  if (renderer && tier !== settings.quality) {
    tier = settings.quality;
    tierCfg = applyTier(renderer, tier);
    resizeRenderer(renderer, camera);
    if (adaptive) adaptive.resetForTier(tierCfg);
    applyTierVisibility();
  }
}

function changeSettings(partial) {
  const next = { ...settings };
  const pct = (v) => clamp(Math.round(Number(v) / 5) * 5, 0, 100);
  if (partial.master !== undefined) next.master = pct(partial.master);
  if (partial.music !== undefined) next.music = pct(partial.music);
  if (partial.sfx !== undefined) next.sfx = pct(partial.sfx);
  if (partial.quality !== undefined && ['high', 'balanced', 'low'].includes(partial.quality)) next.quality = partial.quality;
  if (partial.shake !== undefined) next.shake = !!partial.shake;
  if (partial.reducedMotion !== undefined) next.reducedMotion = !!partial.reducedMotion;
  settings = next;
  writeJson(SETTINGS_KEY, settings);
  applySettings();
}

// ── State machine ────────────────────────────────────────────────────────────

function resetRunState() {
  game.shards = 0;
  game.rings = 0;
  game.timeLeft = CONFIG.timer;
  game.elapsed = 0;
  game.won = false;
  game.newBest = false;
  fall.active = false;
  fall.t = 0;
  finish.active = false;
  finish.t = 0;
  finish.bursts = 0;
  invuln = 0;
  hintCooldown = 0;
  pos.set(0, CONFIG.startY, CONFIG.startZ);
  yaw = Math.PI;
  pitch = 0;
  bank = 0;
  speed = CONFIG.baseSpeed;
  steerSmooth = 0;
  boostMeter = 1;
  boosting = false;
  boostArmed = true;
  boostIdle = 0;
  trauma = 0;
  for (const ring of rings) {
    ring.passed = false;
    ring.halo.visible = true;
    ring.mesh.material.color.copy(RING_ACTIVE_COLOR);
    ring.mesh.scale.set(1, 1, 1);
  }
  for (const sh of shards) {
    sh.taken = false;
    sh.cur.copy(sh.base);
    sh.mesh.visible = true;
    sh.halo.visible = true;
    sh.mesh.position.copy(sh.cur);
    sh.halo.position.copy(sh.cur);
  }
  if (bursts) bursts.reset();
  if (trailLeft) trailLeft.reset();
  if (trailRight) trailRight.reset();
}

function snapCamera() {
  game.camMode = 'chase';
  const fx = Math.sin(yaw);
  const fz = Math.cos(yaw);
  camPos.set(pos.x - fx * CONFIG.camBehind, pos.y + CONFIG.camUp, pos.z - fz * CONFIG.camBehind);
  camLook.set(pos.x + fx * CONFIG.camLookAhead, pos.y + CONFIG.camLookUp, pos.z + fz * CONFIG.camLookAhead);
  camera.position.copy(camPos);
  camera.lookAt(camLook);
  camera.fov = CONFIG.fovBase;
  camera.updateProjectionMatrix();
}

function startRun() {
  if (!loop) return;
  wakeAudio();
  resetRunState();
  game.state = 'play';
  snapCamera();
  ui.hideAll();
  pushHud();
  if (audio) {
    audio.setDucked(false);
    audio.playMusic('music_theme');
    audio.playAmbience('amb_wind');
  }
  ui.announce('Gather all twelve sky shards, then fly into the lighthouse beacon before night falls.');
  loop.resetClock();
}

function pauseGame() {
  if (game.state !== 'play') return;
  game.state = 'pause';
  if (audio) audio.setDucked(true);
  pushHud();
  ui.show('pause');
  ui.announce('Paused');
}

function resumeGame() {
  if (game.state !== 'pause') return;
  game.state = 'play';
  if (audio) audio.setDucked(false);
  ui.show(null);
  if (loop) loop.resetClock();
}

function quitToTitle() {
  resetRunState();
  game.state = 'title';
  game.camMode = 'title';
  if (audio) {
    audio.setDucked(false);
    audio.playMusic('music_theme');
    audio.playAmbience('amb_wind');
  }
  ui.show('title');
}

function openHowTo(from) {
  game.howtoFrom = from;
  game.state = 'howto';
  ui.show('howto');
}

function closeHowTo() {
  if (game.howtoFrom === 'pause') {
    game.state = 'pause';
    ui.show('pause');
  } else {
    game.state = 'title';
    ui.show('title');
  }
}

function openSettings(from) {
  game.settingsFrom = from;
  game.state = 'settings';
  ui.show('settings');
}

function closeSettings() {
  if (game.settingsFrom === 'pause') {
    game.state = 'pause';
    ui.show('pause');
  } else {
    game.state = 'title';
    ui.show('title');
  }
}

function endRun(win) {
  if (game.state !== 'play') return;
  game.state = 'results';
  game.won = win;
  game.elapsed = clamp(CONFIG.timer - game.timeLeft, 0, CONFIG.timer);
  finish.active = false;
  fall.active = false;
  boosting = false;
  if (audio) audio.setDucked(true);

  const elapsed = game.elapsed;
  const medal = win ? medalFor(elapsed) : null;
  game.newBest = false;
  save.plays = (save.plays || 0) + 1;
  if (win) {
    save.wins = (save.wins || 0) + 1;
    if (save.bestTime == null || elapsed < save.bestTime - 0.001) {
      save.bestTime = +elapsed.toFixed(1);
      save.bestMedal = medal;
      game.newBest = true;
    }
  }
  if (game.shards > (save.bestShards || 0)) save.bestShards = game.shards;
  if (game.rings > (save.bestRings || 0)) save.bestRings = game.rings;
  writeJson(SAVE_KEY, save);

  ui.setBest(bestText());
  pushHud();
  ui.setResults({
    win,
    shards: game.shards,
    total: shards.length || CONFIG.shardTotal,
    rings: game.rings,
    ringTotal: rings.length || CONFIG.ringTotal,
    timeSec: elapsed,
    medal,
    newBest: game.newBest,
  });
  ui.show('results');
  ui.announce(win
    ? `Beacon lit in ${formatSeconds(elapsed)}. ${MEDAL_LABEL[medal]} medal, ${game.rings} of ${rings.length} rings.`
    : `Night fell. You gathered ${game.shards} of ${shards.length} shards.`);
}

function startFall() {
  if (fall.active || finish.active) return;
  fall.active = true;
  fall.t = 0;
  boosting = false;
  boostIdle = 0;
  trauma = Math.min(1, trauma + CONFIG.shakeFall);
  if (audio) audio.sfx('fall');
  ui.toast('Into the clouds! Catching an updraft…', 1300);
}

function respawn() {
  let best = RESPAWN_ANCHORS[0];
  let bestD = Infinity;
  for (const a of RESPAWN_ANCHORS) {
    const dd = (pos.x - a.x) * (pos.x - a.x) + (pos.z - a.z) * (pos.z - a.z);
    if (dd < bestD) {
      bestD = dd;
      best = a;
    }
  }
  pos.set(best.x, best.y, best.z);
  yaw = best.yaw;
  pitch = 0;
  bank = 0;
  speed = CONFIG.baseSpeed;
  steerSmooth = 0;
  boostMeter = 1;
  boostArmed = true;
  boostIdle = 0;
  fall.active = false;
  fall.t = 0;
  invuln = CONFIG.respawnInvuln;
  if (trailLeft) trailLeft.reset();
  if (trailRight) trailRight.reset();
  snapCamera();
  if (audio) audio.sfx('respawn');
  ui.toast('Updraft! Back in the sky.', 1100);
}

function startFinish() {
  if (finish.active || game.state !== 'play') return;
  finish.active = true;
  finish.t = 0;
  finish.bursts = 0;
  fall.active = false;
  boosting = false;
  trauma = Math.min(1, trauma + 0.3);
  bursts.emit(BEACON.x, BEACON.y, BEACON.z, CONFIG.burstWin);
  ui.flash();
  if (audio) audio.sfx('finish');
  ui.announce('The beacon is lit!');
}

// ── Simulation (fixed 60 Hz, only while state === 'play') ────────────────────

function islandRadiusAt(isle, y) {
  const top = isle.y;
  const bottom = isle.y - isle.depth;
  if (y >= top + 1.0 || y <= bottom) return 0;
  if (y >= top - 1.5) return isle.r + 0.7;
  const t = (y - bottom) / (top - 1.5 - bottom);
  return (isle.r + 0.7) * Math.min(1, 0.16 + t * 0.84);
}

function collectShard(sh) {
  sh.taken = true;
  sh.mesh.visible = false;
  sh.halo.visible = false;
  game.shards++;
  trauma = Math.min(1, trauma + CONFIG.shakePickup);
  bursts.emit(sh.cur.x, sh.cur.y, sh.cur.z, CONFIG.burstCount);
  if (audio) audio.sfx('shard', { pitch: 1 + (game.shards - 1) * 0.045 });

  const total = shards.length;
  if (game.shards >= total) {
    hintCooldown = 0;
    bursts.emit(BEACON.x, BEACON.y, BEACON.z, 18);
    if (audio) audio.sfx('ring', { pitch: 0.72, volume: 0.9 });
    ui.toast('All twelve shards! The beacon is open — fly into the light!', 2600);
    ui.announce('All shards collected. Fly into the lighthouse beacon.');
  } else if (game.shards === Math.ceil(total / 2)) {
    ui.toast('Halfway there — six shards to go', 1300);
    ui.announce(`Halfway there. ${total - game.shards} shards left.`);
  }
  pushHud();
}

function passRing(ring, ix, iy, iz) {
  ring.passed = true;
  ring.halo.visible = false;
  ring.mesh.material.color.copy(RING_DONE_COLOR);
  game.rings++;
  boostMeter = CONFIG.ringBoostRefill;
  boostArmed = true;
  boostIdle = 0;
  trauma = Math.min(1, trauma + CONFIG.shakeRing);
  bursts.emit(ix, iy, iz, 12);
  if (audio) audio.sfx('ring', { pitch: 1 + (game.rings - 1) * 0.05 });
  ui.toast(`Sky ring! ${game.rings} / ${rings.length} · boost refilled`, 1500);
  ui.announce(`Sky ring ${game.rings} of ${rings.length}. Boost refilled.`);
  pushHud();
}

function stepFinish() {
  finish.t += STEP;
  yaw += 0.45 * STEP;
  bank = damp(bank, 0, 6, STEP);
  pitch = damp(pitch, 0, 6, STEP);
  speed = damp(speed, 4, 3, STEP);
  pos.x += Math.sin(yaw) * speed * STEP;
  pos.z += Math.cos(yaw) * speed * STEP;
  if (finish.bursts === 0 && finish.t >= 0.25) {
    finish.bursts = 1;
    bursts.emit(BEACON.x, BEACON.y, BEACON.z, 20);
    bursts.emit(BEACON.x, BEACON.y - 5, BEACON.z, 12);
    trauma = Math.min(1, trauma + 0.18);
  }
  if (finish.bursts === 1 && finish.t >= 0.7) {
    finish.bursts = 2;
    bursts.emit(pos.x, pos.y, pos.z, 14);
  }
  if (finish.t >= CONFIG.finishBeat) endRun(true);
}

function stepFall() {
  fall.t += STEP;
  const k = clamp(fall.t / CONFIG.fallDuration, 0, 1);
  pos.y -= (9 + 26 * k) * STEP;
  pos.x += Math.sin(yaw) * speed * 0.4 * (1 - k) * STEP;
  pos.z += Math.cos(yaw) * speed * 0.4 * (1 - k) * STEP;
  bank = damp(bank, 1.25, 7, STEP);
  pitch = damp(pitch, -0.85, 6, STEP);
  speed = damp(speed, CONFIG.baseSpeed, 2, STEP);
  if (fall.t >= CONFIG.fallDuration) respawn();
}

function stepGame() {
  if (fall.active) {
    stepFall();
    return;
  }
  if (finish.active) {
    stepFinish();
    return;
  }

  const steer = clamp(input.actions.steerX, -1, 1);
  const climb = clamp(input.actions.climb, -1, 1);

  // Steering, bank and pitch (smoothed for weight)
  steerSmooth = damp(steerSmooth, steer, CONFIG.steerSmoothK, STEP);
  yaw -= steerSmooth * CONFIG.turnRate * STEP;
  bank = damp(bank, steerSmooth * CONFIG.bankRoll, CONFIG.bankK, STEP);
  pitch = damp(pitch, climb * CONFIG.pitchMax, CONFIG.pitchK, STEP);

  // Boost meter with a short re-arm threshold so it does not flicker at zero
  if (!boostArmed && boostMeter > 0.15) boostArmed = true;
  if (boostMeter <= 0.001) boostArmed = false;
  const wantBoost = !!input.actions.boost;
  const wasBoosting = boosting;
  boosting = wantBoost && boostArmed && boostMeter > 0;
  if (boosting) {
    boostMeter = Math.max(0, boostMeter - CONFIG.boostDrain * STEP);
    boostIdle = 0;
  } else {
    boostIdle += STEP;
    if (boostIdle > CONFIG.boostDelay) boostMeter = Math.min(1, boostMeter + CONFIG.boostRegen * STEP);
  }
  if (boosting && !wasBoosting && audio) audio.sfx('boost', { pitch: 1 });

  // Speed: climb costs, dive gives back; boost swaps in the boost speed
  const slope = Math.sin(pitch);
  const cruise = boosting ? CONFIG.boostSpeed : CONFIG.baseSpeed;
  const targetSpeed = cruise * (1 - slope * CONFIG.climbSpeedFactor);
  speed = damp(speed, targetSpeed, CONFIG.accelK, STEP);

  // Forward vector from yaw and pitch; remember where the step started for ring tests
  const prevX = pos.x;
  const prevY = pos.y;
  const prevZ = pos.z;
  const cp = Math.cos(pitch);
  const fx = Math.sin(yaw) * cp;
  const fy = Math.sin(pitch);
  const fz = Math.cos(yaw) * cp;
  pos.x += fx * speed * STEP;
  pos.y += fy * speed * STEP;
  pos.z += fz * speed * STEP;

  // Altitude ceiling only: diving below the sky is a real risk (fallY)
  if (pos.y > CONFIG.maxY) {
    pos.y = CONFIG.maxY;
    if (pitch > 0) pitch = damp(pitch, 0, 8, STEP);
  }

  // Soft world bounds: ease the nose back toward the islands
  const d = Math.hypot(pos.x, pos.z);
  if (d > CONFIG.softBounds) {
    const toCentre = Math.atan2(-pos.x, -pos.z);
    let diff = toCentre - yaw;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    yaw += diff * Math.min(1, (d - CONFIG.softBounds) * 0.06) * 0.2;
    speed *= 0.985;
  }

  // Soft island avoidance: slide around island bodies instead of clipping through
  for (const isle of ALL_ISLANDS) {
    const rr = islandRadiusAt(isle, pos.y);
    if (rr <= 0) continue;
    const dx = pos.x - isle.x;
    const dz = pos.z - isle.z;
    const hd = Math.hypot(dx, dz);
    if (hd < rr) {
      if (hd < 0.001) {
        pos.x = isle.x + rr;
        pos.z = isle.z;
      } else {
        const k = rr / hd;
        pos.x = isle.x + dx * k;
        pos.z = isle.z + dz * k;
      }
      speed *= 0.985;
    }
  }

  // Falling: into the cloud sea or out past the edge of the map
  if (pos.y < CONFIG.fallY || d > CONFIG.fallRadius) {
    startFall();
    return;
  }

  // Timers
  game.timeLeft = Math.max(0, game.timeLeft - STEP);
  game.elapsed = CONFIG.timer - game.timeLeft;
  if (hintCooldown > 0) hintCooldown -= STEP;
  if (invuln > 0) invuln = Math.max(0, invuln - STEP);

  // Sky rings: crossed the disc plane between last and current position
  for (const ring of rings) {
    if (ring.passed) continue;
    const dPrev = (prevX - ring.x) * ring.nx + (prevY - ring.y) * ring.ny + (prevZ - ring.z) * ring.nz;
    const dCur = (pos.x - ring.x) * ring.nx + (pos.y - ring.y) * ring.ny + (pos.z - ring.z) * ring.nz;
    if ((dPrev > 0 && dCur <= 0) || (dPrev < 0 && dCur >= 0)) {
      const t = dPrev / (dPrev - dCur);
      const ix = prevX + (pos.x - prevX) * t;
      const iy = prevY + (pos.y - prevY) * t;
      const iz = prevZ + (pos.z - prevZ) * t;
      const radial = Math.hypot(ix - ring.x, iy - ring.y, iz - ring.z);
      if (radial <= CONFIG.ringTolerance) passRing(ring, ix, iy, iz);
    }
  }

  // Shards: magnet, then pickup
  const magnetSq = CONFIG.magnetRadius * CONFIG.magnetRadius;
  const pickupSq = CONFIG.pickupRadius * CONFIG.pickupRadius;
  for (const sh of shards) {
    if (sh.taken) continue;
    const dx = pos.x - sh.cur.x;
    const dy = pos.y - sh.cur.y;
    const dz = pos.z - sh.cur.z;
    const dsq = dx * dx + dy * dy + dz * dz;
    if (dsq < magnetSq) {
      const dist = Math.sqrt(dsq) || 0.0001;
      const pull = Math.min(dist, CONFIG.magnetSpeed * STEP * (1.15 - dist / CONFIG.magnetRadius));
      sh.cur.x += (dx / dist) * pull;
      sh.cur.y += (dy / dist) * pull;
      sh.cur.z += (dz / dist) * pull;
    }
    if (dsq < pickupSq) collectShard(sh);
  }

  // Beacon: goal check (or a nudge when the player arrives early)
  const total = shards.length;
  const bx = pos.x - BEACON.x;
  const by = pos.y - BEACON.y;
  const bz = pos.z - BEACON.z;
  const horiz = Math.hypot(bx, bz);
  if (game.shards >= total) {
    if (horiz <= CONFIG.beaconRadius && Math.abs(by) <= CONFIG.beaconHeight) {
      startFinish();
      return;
    }
  } else if (horiz <= CONFIG.beaconRadius + 2 && Math.abs(by) <= CONFIG.beaconHeight + 2.5 && hintCooldown <= 0) {
    hintCooldown = 5;
    ui.toast(`The beacon needs every shard: ${game.shards} / ${total}`, 1600);
  }

  if (game.timeLeft <= 0) {
    if (audio) audio.sfx('timeup');
    endRun(false);
  }
}

// ── Rendering and camera ─────────────────────────────────────────────────────

function updateClouds(dt) {
  const drift = settings.reducedMotion ? 0.15 : 1;
  for (const sprite of clouds) {
    if (!sprite.visible) continue;
    sprite.position.x += sprite.userData.speed * 0.9 * drift * dt;
    if (sprite.position.x > 176) sprite.position.x -= 352;
  }
}

function updateBeaconFx(visDt) {
  const open = game.shards >= shards.length ? 1 : 0;
  beaconOpenK = damp(beaconOpenK, open, 3, visDt);
  const k = beaconOpenK;
  const pulse = 1 + Math.sin(ambientTime * (2.2 + k * 2.6)) * (0.06 + 0.05 * k);

  if (beaconOrb) {
    beaconOrb.scale.set(pulse, pulse, pulse);
    beaconOrb.material.color.copy(BEACON_DIM_COLOR).lerp(BEACON_OPEN_COLOR, k);
  }
  if (beaconHalo) {
    const hs = (5.5 + 2.6 * k) * pulse;
    beaconHalo.scale.set(hs, hs, 1);
    beaconHalo.material.opacity = 0.72 + 0.28 * k;
  }
  if (beaconColumnMat) {
    beaconColumnMat.opacity = 0.045 + 0.16 * k + 0.02 * k * Math.sin(ambientTime * 5.1);
  }
  if (beamMat) {
    beamMat.opacity = 0.095 + 0.16 * k;
  }
  if (beamGroup) {
    const spin = settings.reducedMotion ? 0.16 : 0.55;
    beamGroup.rotation.y += visDt * spin;
  }
}

function updateCamera(dt) {
  if (game.camMode === 'title') {
    if (game.state === 'title' && !settings.reducedMotion) titleAngle += dt * 0.045;
    const cx = -2;
    const cz = -22;
    const radius = 88;
    camera.position.set(
      cx + Math.sin(titleAngle) * radius,
      50 + Math.sin(ambientTime * 0.2) * 0.8,
      cz + Math.cos(titleAngle) * radius,
    );
    tmpA.set(-2, 33, -34);
    camera.lookAt(tmpA);
    if (Math.abs(camera.fov - 55) > 0.05) {
      camera.fov = 55;
      camera.updateProjectionMatrix();
    }
    return;
  }

  // Chase camera along yaw only (never raw velocity)
  const moveDt = game.state === 'play' ? dt : 0;
  const dampK = CONFIG.camK * (settings.reducedMotion ? 1.4 : 1);
  const fx = Math.sin(yaw);
  const fz = Math.cos(yaw);
  tmpA.set(pos.x - fx * CONFIG.camBehind, pos.y + CONFIG.camUp, pos.z - fz * CONFIG.camBehind);
  tmpB.set(pos.x + fx * CONFIG.camLookAhead, pos.y + CONFIG.camLookUp, pos.z + fz * CONFIG.camLookAhead);
  if (moveDt > 0) {
    const k = 1 - Math.exp(-dampK * moveDt);
    camPos.lerp(tmpA, k);
    camLook.lerp(tmpB, k);
  } else {
    camPos.copy(tmpA);
    camLook.copy(tmpB);
  }
  camera.position.copy(camPos);
  camera.lookAt(camLook);

  // FOV kick on boost (off under reduced motion)
  const wantFov = CONFIG.fovBase + (boosting && !settings.reducedMotion ? CONFIG.fovBoost - CONFIG.fovBase : 0);
  if (moveDt > 0) camera.fov = damp(camera.fov, wantFov, boosting ? 9 : 5, moveDt);
  else camera.fov = wantFov;
  camera.updateProjectionMatrix();

  // Trauma-squared shake, disabled by settings
  if (!settings.shake || settings.reducedMotion) trauma = 0;
  if (trauma > 0) {
    const t2 = trauma * trauma;
    const s = ambientTime * 31 + 1.7;
    camera.rotateX(Math.sin(s * 1.3) * 0.026 * t2);
    camera.rotateY(Math.sin(s * 1.1 + 2.1) * 0.02 * t2);
    camera.rotateZ(Math.sin(s * 1.7 + 1.3) * 0.018 * t2);
    if (moveDt > 0) trauma = Math.max(0, trauma - 1.6 * moveDt);
  }
}

function handleKeys() {
  const pauseEdge = input.pressed('pause');
  const backEdge = input.pressed('back');
  const confirmEdge = input.pressed('confirm');
  const active = document.activeElement;
  const activeControl = !!(active && active.closest && active.closest('button, input, select, textarea, a'));

  if (pauseEdge || backEdge) {
    if (game.state === 'play') pauseGame();
    else if (game.state === 'pause') resumeGame();
    else if (game.state === 'settings') closeSettings();
    else if (game.state === 'howto') closeHowTo();
    else if (game.state === 'credits') { game.state = 'title'; ui.show('title'); }
    else if (game.state === 'results') quitToTitle();
    return;
  }

  if (confirmEdge && !activeControl) {
    if (game.state === 'title' || game.state === 'results') startRun();
  }
}

function renderFrame(dt) {
  if (input) {
    input.poll();
    handleKeys();
  }

  const frozen = game.state === 'pause' || game.state === 'settings' || game.state === 'howto' || game.state === 'boot' || game.state === 'error';
  const visDt = frozen ? 0 : dt;
  if (!frozen) ambientTime += visDt;

  // Sky follows the camera so it never clips
  if (sky) sky.position.copy(camera.position);

  // Skiff transform from simulation state (extra tumble while falling)
  skiff.position.copy(pos);
  const spinExtra = fall.active ? fall.t * 6.2 : 0;
  skiff.rotation.set(-pitch * CONFIG.pitchVisual, yaw + spinExtra, bank, 'YXZ');
  const s = CONFIG.skiffScale;
  skiff.scale.set(s, s * (1 - Math.abs(bank) * 0.12), s);
  skiff.visible = !(invuln > 0 && !fall.active && finish.active === false && Math.floor(ambientTime * 14) % 2 === 0);

  // Engine glow
  engineGlow.material.opacity = finish.active ? 1 : boosting ? 0.95 : 0.55 + 0.12 * Math.sin(ambientTime * 7);
  const gs = finish.active ? 5.4 : boosting ? 4.6 : 3.2;
  engineGlow.scale.set(gs, gs, 1);

  // Wing trails (play only, tier permitting, not while tumbling)
  const trailsOn = tierCfg.trail && game.state === 'play' && !fall.active;
  trailLeft.mesh.visible = trailsOn;
  trailRight.mesh.visible = trailsOn;
  if (trailsOn) {
    tipL.set(4.2, 0.34, -1.0);
    skiff.localToWorld(tipL);
    trailLeft.push(tipL);
    tipR.set(-4.2, 0.34, -1.0);
    skiff.localToWorld(tipR);
    trailRight.push(tipR);
  }

  // Shards bob, spin and glow
  for (const sh of shards) {
    if (sh.taken) {
      sh.mesh.visible = false;
      sh.halo.visible = false;
      continue;
    }
    const bob = Math.sin(ambientTime * 2 + sh.phase) * 0.3;
    sh.mesh.position.set(sh.cur.x, sh.cur.y + bob, sh.cur.z);
    sh.mesh.rotation.y += visDt * 1.4;
    sh.halo.position.copy(sh.mesh.position);
    const pulse = 5.0 + Math.sin(ambientTime * 3 + sh.phase) * 0.35;
    sh.halo.scale.set(pulse, pulse, 1);
  }

  // Rings breathe while open; passed rings stay dim
  for (const ring of rings) {
    if (ring.passed) continue;
    const p = 1 + Math.sin(ambientTime * 2.4 + ring.phase) * 0.025;
    ring.mesh.scale.set(p, p, p);
    const hs = 8.5 + Math.sin(ambientTime * 2 + ring.phase) * 0.6;
    ring.halo.scale.set(hs, hs, 1);
  }

  updateBeaconFx(visDt);

  // Crystal halos breathe together
  const hp = 1 + Math.sin(ambientTime * 2.2) * 0.05;
  for (let i = 0; i < crystalHalos.length; i++) {
    const halo = crystalHalos[i];
    if (!halo.userData.base) halo.userData.base = halo.scale.x;
    const sz = halo.userData.base * hp;
    halo.scale.set(sz, sz, 1);
  }

  updateClouds(visDt);
  updateSkyRays(visDt);
  bursts.update(visDt, tierCfg.burst);
  updateCamera(dt);

  if (adaptive) adaptive.sample(dt);
  renderer.render(scene, camera);

  if (game.state === 'play' || game.state === 'pause') pushHud();

  if (!window.__aq3.ready) window.__aq3.ready = true;
}

// ── Error screens and window events ──────────────────────────────────────────

function showFatal(heading, detail) {
  window.__aq3BootError = true;
  const headingEl = document.getElementById('error-heading');
  const detailEl = document.getElementById('error-detail');
  if (headingEl) headingEl.textContent = heading;
  if (detailEl) detailEl.textContent = detail;
  if (loop) loop.stop();
  ui.show('error');
}

function setupWindowEvents() {
  window.addEventListener('resize', () => {
    if (renderer && camera) resizeRenderer(renderer, camera);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (game.state === 'play') pauseGame();
      if (audio) audio.suspend();
    } else {
      if (audio) audio.resume();
      if (loop) loop.resetClock();
    }
  });

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    showFatal('Graphics context lost', 'The browser released the 3D context. Reload to start a fresh one.');
  });

  if (window.matchMedia) {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (query.addEventListener) {
      query.addEventListener('change', (event) => {
        const stored = readJson(SETTINGS_KEY, null);
        if (!stored || stored.reducedMotion === undefined) {
          settings = { ...settings, reducedMotion: !!event.matches };
          ui.applySettings(settings);
          applySettings();
        }
      });
    }
  }
}

// ── Boot ─────────────────────────────────────────────────────────────────────

async function boot() {
  if (!webglSupported()) {
    showFatal('Skyshard needs WebGL 2', 'This browser or device could not start WebGL 2. Turn on hardware acceleration or try a current Chrome, Edge or Firefox, then reload.');
    return;
  }

  assets = createAssets();
  audio = createAudio(assets);
  input = createInput(canvas, { onFirstGesture: () => { if (audio) audio.unlock(); } });

  try {
    setupWorld();
  } catch (error) {
    console.warn('[aq3] 3D setup failed', error);
    showFatal('Skyshard could not start the 3D engine', 'The browser refused to create the WebGL 2 renderer. Turn on hardware acceleration or try another browser, then reload.');
    return;
  }

  ui.applySettings(settings);
  applySettings();
  ui.setBest(bestText());
  resetRunState();
  pushHud();
  ui.setBoot(20);

  await assets.loadAll((done, total) => {
    ui.setBoot(total > 0 ? 20 + (done / total) * 70 : 90);
  });

  if (assets.failures.length) {
    ui.toast(`${assets.failures.length} sound${assets.failures.length === 1 ? '' : 's'} did not load — the game runs silent for those cues.`, 2600);
  }

  loop = createLoop({
    update: stepGame,
    render: renderFrame,
    isRunning: () => game.state === 'play',
  });

  setupWindowEvents();

  game.state = 'title';
  game.camMode = 'title';
  ui.show('title');
  ui.setBoot(100);
  // Queued until the first gesture unlocks the AudioContext (browsers require one).
  audio.playMusic('music_theme');
  audio.playAmbience('amb_wind');
  updateSkyRays(0);
  updateCamera(0);
  loop.start();
}

boot().catch((error) => {
  console.warn('[aq3] boot failed', error);
  showFatal('Skyshard could not start', 'Something went wrong while loading the sky. Open the browser console for details, then reload.');
});
