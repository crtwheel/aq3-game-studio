// main.js — Sun Skiff, the AQ-3 3D starter game.
// Extend this file: edit TUNING and PAL, change the islands and shards, add verbs and rules.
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

// ── Tuning: every feel number lives here ────────────────────────────────────

const TUNING = {
  timer: 60,
  shardTotal: 8,
  baseSpeed: 15,
  boostMult: 1.6,
  boostDrain: 1 / 1.5,
  boostRegen: 0.18,
  boostDelay: 0.45,
  turnRate: 1.15,
  steerSmoothK: 20,
  bankRoll: 0.55,
  bankK: 8,
  pitchMax: 0.42,
  pitchK: 5,
  pitchVisual: 0.8,
  accelK: 3.2,
  climbSpeedFactor: 0.45,
  minY: 8,
  maxY: 50,
  startY: 30,
  startZ: 64,
  bounds: 100,
  hardBounds: 116,
  pickupRadius: 2.1,
  magnetRadius: 5.6,
  magnetSpeed: 16,
  camBehind: 8.6,
  camUp: 3.0,
  camLookAhead: 9,
  camLookUp: 1.2,
  camK: 5,
  fovBase: 58,
  fovBoost: 66,
  skiffScale: 0.62,
  burstCount: 9,
  shakePickup: 0.16,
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
};

const SUN_DIR = new THREE.Vector3(-0.42, 0.17, -0.89).normalize();

const ISLANDS = [
  { x: -14, y: 28, z: 12, r: 9, depth: 11, seed: 11, kind: 'pines' },
  { x: 16, y: 34, z: -22, r: 10, depth: 13, seed: 23, kind: 'arch' },
  { x: -6, y: 42, z: -58, r: 11, depth: 14, seed: 37, kind: 'crown' },
];
const DECOR_ISLANDS = [
  { x: 34, y: 26, z: -70, r: 4.5, depth: 6, seed: 41, kind: 'decor' },
  { x: -40, y: 22, z: -34, r: 4, depth: 5.5, seed: 53, kind: 'decor' },
  { x: 28, y: 18, z: 34, r: 3.6, depth: 5, seed: 59, kind: 'decor' },
];
const ALL_ISLANDS = [...ISLANDS, ...DECOR_ISLANDS];

const SHARD_POSITIONS = [
  [0, 30, 40],
  [-14, 32, 12],
  [-30, 26, -4],
  [16, 38, -22],
  [32, 30, -40],
  [-2, 46, -58],
  [-26, 36, -52],
  [8, 22, -2],
];

const BEACON = { x: 0, y: 0, z: 0 };

const SAVE_KEY = 'aq3.starter3d.save.v1';
const SETTINGS_KEY = 'aq3.starter3d.settings.v1';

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

// ── Saved data ───────────────────────────────────────────────────────────────

function loadSave() {
  const stored = readJson(SAVE_KEY, null);
  const best = stored && stored.best && typeof stored.best === 'object' ? stored.best : null;
  return { best };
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
let bursts = null;
let trailLeft = null;
let trailRight = null;
let beaconOrb = null;
let beaconHalo = null;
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
  timeLeft: TUNING.timer,
  elapsed: 0,
  howtoFrom: 'title',
  settingsFrom: 'title',
};

const pos = new THREE.Vector3(0, TUNING.startY, TUNING.startZ);
let yaw = Math.PI;
let pitch = 0;
let bank = 0;
let speed = TUNING.baseSpeed;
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

// ── UI + handlers ────────────────────────────────────────────────────────────

const ui = createUI({
  onPlay: () => startRun(),
  onHowTo: () => openHowTo(game.state === 'pause' ? 'pause' : 'title'),
  onHowToBack: () => closeHowTo(),
  onHowToPlay: () => (game.howtoFrom === 'pause' ? resumeGame() : startRun()),
  onSettings: () => openSettings(game.state === 'pause' ? 'pause' : 'title'),
  onSettingsBack: () => closeSettings(),
  onCredits: () => { game.state = 'credits'; ui.show('credits'); },
  onCreditsBack: () => { game.state = 'title'; ui.show('title'); },
  onPause: () => pauseGame(),
  onResume: () => resumeGame(),
  onRestart: () => startRun(),
  onQuit: () => quitToTitle(),
  onResetBest: () => {
    save.best = null;
    writeJson(SAVE_KEY, { best: null });
    ui.setBest(bestText());
    ui.announce('Best score cleared');
  },
  onSettingsChange: (partial) => changeSettings(partial),
  onButtonSound: () => { if (audio) audio.sfx('ui', { volume: 0.7 }); },
  onVirtual: (action, down) => { if (input) input.setVirtual(action, down); },
});

// ── Test hook (driven by the QA playtest) ────────────────────────────────────

window.__aq3 = {
  ready: false,
  get state() { return game.state; },
  get snapshot() {
    return {
      state: game.state,
      shards: game.shards,
      time: +Math.max(0, game.timeLeft).toFixed(1),
      x: +pos.x.toFixed(1),
      y: +pos.y.toFixed(1),
      z: +pos.z.toFixed(1),
      speed: +speed.toFixed(1),
      calls: renderer ? renderer.info.render.calls : 0,
      tris: renderer ? renderer.info.render.triangles : 0,
      scale: adaptive ? +adaptive.scale.toFixed(2) : 1,
    };
  },
  start() { startRun(); },
  press(action, down = true) { if (input) input.setVirtual(action, down); },
  teleport(x, y, z) { pos.set(Number(x) || 0, Number(y) || 0, Number(z) || 0); },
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

function addBeacon(builder, x, baseY, z) {
  builder.add(new THREE.CylinderGeometry(0.55, 0.95, 5.4, 8), {
    matrix: transformMatrix(x, baseY + 2.65, z),
    color: PAL.rockLight,
    colorBottom: PAL.rockMid,
  });
  builder.add(new THREE.CylinderGeometry(1.1, 0.8, 0.5, 8), {
    matrix: transformMatrix(x, baseY + 5.55, z),
    color: PAL.rockLight,
    colorBottom: PAL.rockMid,
  });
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
  // Island A — pine grove
  {
    const isle = ISLANDS[0];
    for (const [dx, dz, sc] of [[-4.6, 1.6, 1.05], [4.4, 2.8, 0.95], [5.2, -3.0, 0.85], [-2.2, -5.2, 1.0], [-5.8, -2.6, 0.8]]) {
      const p = place(isle, dx, dz);
      addTree(stat, p.x, p.y, p.z, sc, rng);
    }
    for (const [dx, dz, sc] of [[1.4, 3.6, 0.9], [3.2, -0.9, 0.7], [-6.2, 1.4, 1.0]]) {
      const p = place(isle, dx, dz);
      addRock(stat, p.x, p.y, p.z, sc, rng);
    }
    const c = place(isle, 2.8, -4.6);
    addCrystalCluster(crys, c.x, c.y, c.z, rng, 4, 0.8);
    spots.push({ x: c.x, y: c.y + 1.7, z: c.z, size: 3.8 });
  }

  // Island B — ruined arch and crystal shelves
  {
    const isle = ISLANDS[1];
    const a = place(isle, -4.6, 1.8);
    addArch(stat, a.x, a.y, a.z);
    for (const [dx, dz, sc] of [[5.6, 4.6, 0.9], [2.6, 6.2, 0.75], [7.0, 0.4, 0.8]]) {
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

  // Island C — the crystal crown and the beacon
  {
    const isle = ISLANDS[2];
    const b = place(isle, 4.8, -2.4);
    addBeacon(stat, b.x, b.y, b.z);
    BEACON.x = b.x;
    BEACON.y = b.y + 6.35;
    BEACON.z = b.z;
    for (const [dx, dz, sc] of [[-7.2, 1.8, 1.05], [-2.2, 7.4, 0.85], [7.2, 4.6, 0.8], [-7.4, -4.6, 0.95]]) {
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

  // Decor islands — small silhouettes in the distance
  for (const isle of DECOR_ISLANDS) {
    const p1 = place(isle, isle.r * 0.3, 0);
    addRock(stat, p1.x, p1.y, p1.z, 1.1, rng);
    const p2 = place(isle, -isle.r * 0.35, isle.r * 0.2);
    addCrystalCluster(crys, p2.x, p2.y, p2.z, rng, 3, 0.8);
    spots.push({ x: p2.x, y: p2.y + 1.8, z: p2.z, size: 3.6 });
  }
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

  // Beacon orb + halos
  beaconOrb = new THREE.Mesh(new THREE.SphereGeometry(0.78, 12, 8), new THREE.MeshBasicMaterial({ color: PAL.beacon, toneMapped: false }));
  beaconOrb.position.set(BEACON.x, BEACON.y, BEACON.z);
  scene.add(beaconOrb);

  beaconHalo = glowSprite(glowMaterial('255,210,140', 0xffcf6a, 0.8), 5.5);
  beaconHalo.position.set(BEACON.x, BEACON.y, BEACON.z);
  scene.add(beaconHalo);

  for (const spot of spots) {
    const halo = glowSprite(glowMaterial('127,246,255', 0x8ff5ff, 0.5), spot.size);
    halo.position.set(spot.x, spot.y, spot.z);
    scene.add(halo);
    crystalHalos.push(halo);
  }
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

  group.scale.setScalar(TUNING.skiffScale);
  return group;
}

function createShards() {
  const geo = new THREE.OctahedronGeometry(0.55, 0);
  const mat = new THREE.MeshBasicMaterial({ color: 0xbdfbff, toneMapped: false });
  const haloMat = glowMaterial('127,246,255', 0x9ff8ff, 0.9);
  const list = [];
  SHARD_POSITIONS.forEach((coords, i) => {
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
    sprite.position.set(Math.sin(angle) * radius, -11 + rng() * 10, Math.cos(angle) * radius - 14);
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

  camera = new THREE.PerspectiveCamera(TUNING.fovBase, 1, 0.1, 1300);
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
  clouds = createClouds();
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

function bestText() {
  const b = save.best;
  if (!b || ((b.shards || 0) === 0 && b.time == null)) return 'Best: no runs yet';
  const parts = [`${b.shards || 0} / ${TUNING.shardTotal} shards`];
  if (b.time != null) parts.push(formatSeconds(b.time));
  return `Best: ${parts.join(' · ')}`;
}

function pushHud() {
  ui.setHud({
    shards: game.shards,
    total: shards.length || TUNING.shardTotal,
    time: game.timeLeft,
    boost: boostMeter,
    boosting,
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
  game.timeLeft = TUNING.timer;
  game.elapsed = 0;
  game.won = false;
  game.newBest = false;
  pos.set(0, TUNING.startY, TUNING.startZ);
  yaw = Math.PI;
  pitch = 0;
  bank = 0;
  speed = TUNING.baseSpeed;
  steerSmooth = 0;
  boostMeter = 1;
  boosting = false;
  boostArmed = true;
  boostIdle = 0;
  trauma = 0;
  if (shards.length) {
    for (const sh of shards) {
      sh.taken = false;
      sh.cur.copy(sh.base);
      sh.mesh.visible = true;
      sh.halo.visible = true;
      sh.mesh.position.copy(sh.cur);
      sh.halo.position.copy(sh.cur);
    }
  }
  if (bursts) bursts.reset();
  if (trailLeft) trailLeft.reset();
  if (trailRight) trailRight.reset();
}

function snapCamera() {
  game.camMode = 'chase';
  const fx = Math.sin(yaw);
  const fz = Math.cos(yaw);
  camPos.set(pos.x - fx * TUNING.camBehind, pos.y + TUNING.camUp, pos.z - fz * TUNING.camBehind);
  camLook.set(pos.x + fx * TUNING.camLookAhead, pos.y + TUNING.camLookUp, pos.z + fz * TUNING.camLookAhead);
  camera.position.copy(camPos);
  camera.lookAt(camLook);
  camera.fov = TUNING.fovBase;
  camera.updateProjectionMatrix();
}

function startRun() {
  if (!loop) return;
  if (audio) audio.unlock();
  resetRunState();
  game.state = 'play';
  snapCamera();
  ui.hideAll();
  pushHud();
  if (audio) {
    audio.setDucked(false);
    audio.playMusic('music_game');
  }
  ui.announce('Collect all eight light shards before time runs out.');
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
    audio.stopMusic(0.5);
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
  game.elapsed = win ? TUNING.timer - game.timeLeft : TUNING.timer;
  if (audio) audio.setDucked(true);

  let best = save.best ? { ...save.best } : { shards: 0, time: null };
  let newBest = false;
  if (win && (best.time == null || game.elapsed < best.time)) {
    best.time = game.elapsed;
    newBest = true;
  }
  if (game.shards > (best.shards || 0)) best.shards = game.shards;
  game.newBest = newBest;
  save.best = best;
  writeJson(SAVE_KEY, { best });

  ui.setBest(bestText());
  pushHud();
  ui.setResults({ win, shards: game.shards, total: shards.length || TUNING.shardTotal, timeSec: game.elapsed, newBest });
  ui.show('results');
  if (audio) audio.sfx(win ? 'win' : 'lose');
  ui.announce(win
    ? `All shards collected in ${formatSeconds(game.elapsed)}.`
    : `Time's up. You collected ${game.shards} of ${shards.length} shards.`);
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
  trauma = Math.min(1, trauma + TUNING.shakePickup);
  bursts.emit(sh.cur.x, sh.cur.y, sh.cur.z, TUNING.burstCount);
  if (audio) audio.sfx('pickup', { pitch: 1 + (game.shards - 1) * 0.06 });
  if (game.shards === Math.ceil(shards.length / 2)) ui.announce(`Halfway there. ${shards.length - game.shards} shards left.`);
}

function stepGame() {
  const steer = clamp(input.actions.steerX, -1, 1);
  const climb = clamp(input.actions.climb, -1, 1);

  // Steering, bank and pitch (smoothed for weight)
  steerSmooth = damp(steerSmooth, steer, TUNING.steerSmoothK, STEP);
  yaw -= steerSmooth * TUNING.turnRate * STEP;
  bank = damp(bank, steerSmooth * TUNING.bankRoll, TUNING.bankK, STEP);
  pitch = damp(pitch, climb * TUNING.pitchMax, TUNING.pitchK, STEP);

  // Boost meter with a short re-arm threshold so it does not flicker at zero
  if (!boostArmed && boostMeter > 0.15) boostArmed = true;
  if (boostMeter <= 0.001) boostArmed = false;
  const wantBoost = !!input.actions.boost;
  const wasBoosting = boosting;
  boosting = wantBoost && boostArmed && boostMeter > 0;
  if (boosting) {
    boostMeter = Math.max(0, boostMeter - TUNING.boostDrain * STEP);
    boostIdle = 0;
  } else {
    boostIdle += STEP;
    if (boostIdle > TUNING.boostDelay) boostMeter = Math.min(1, boostMeter + TUNING.boostRegen * STEP);
  }
  if (boosting && !wasBoosting && audio) audio.sfx('boost', { pitch: 1 });

  // Speed: climb costs, dive gives back; boost multiplies
  const slope = Math.sin(pitch);
  const targetSpeed = TUNING.baseSpeed * (1 - slope * TUNING.climbSpeedFactor) * (boosting ? TUNING.boostMult : 1);
  speed = damp(speed, targetSpeed, TUNING.accelK, STEP);

  // Forward vector from yaw and pitch
  const cp = Math.cos(pitch);
  const fx = Math.sin(yaw) * cp;
  const fy = Math.sin(pitch);
  const fz = Math.cos(yaw) * cp;
  pos.x += fx * speed * STEP;
  pos.y += fy * speed * STEP;
  pos.z += fz * speed * STEP;

  // Altitude floor and ceiling
  if (pos.y < TUNING.minY) {
    pos.y = TUNING.minY;
    if (pitch < 0) pitch = damp(pitch, 0, 8, STEP);
  }
  if (pos.y > TUNING.maxY) {
    pos.y = TUNING.maxY;
    if (pitch > 0) pitch = damp(pitch, 0, 8, STEP);
  }

  // Soft world bounds: ease the nose back toward the islands
  const d = Math.hypot(pos.x, pos.z);
  if (d > TUNING.bounds) {
    const toCentre = Math.atan2(-pos.x, -pos.z);
    let diff = toCentre - yaw;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    yaw += diff * Math.min(1, (d - TUNING.bounds) * 0.06) * 0.2;
    speed *= 0.985;
    if (d > TUNING.hardBounds) {
      const k = TUNING.hardBounds / d;
      pos.x *= k;
      pos.z *= k;
    }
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

  // Timer
  game.timeLeft = Math.max(0, game.timeLeft - STEP);
  game.elapsed += STEP;

  // Shards: magnet, then pickup
  const magnetSq = TUNING.magnetRadius * TUNING.magnetRadius;
  const pickupSq = TUNING.pickupRadius * TUNING.pickupRadius;
  for (const sh of shards) {
    if (sh.taken) continue;
    const dx = pos.x - sh.cur.x;
    const dy = pos.y - sh.cur.y;
    const dz = pos.z - sh.cur.z;
    const dsq = dx * dx + dy * dy + dz * dz;
    if (dsq < magnetSq) {
      const dist = Math.sqrt(dsq) || 0.0001;
      const pull = Math.min(dist, TUNING.magnetSpeed * STEP * (1.15 - dist / TUNING.magnetRadius));
      sh.cur.x += (dx / dist) * pull;
      sh.cur.y += (dy / dist) * pull;
      sh.cur.z += (dz / dist) * pull;
    }
    if (dsq < pickupSq) collectShard(sh);
  }

  if (game.shards >= shards.length) {
    endRun(true);
    return;
  }
  if (game.timeLeft <= 0) endRun(false);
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

function updateCamera(dt) {
  if (game.camMode === 'title') {
    if (game.state === 'title' && !settings.reducedMotion) titleAngle += dt * 0.05;
    const cx = 0;
    const cz = -14;
    const radius = 62;
    camera.position.set(cx + Math.sin(titleAngle) * radius, 39 + Math.sin(ambientTime * 0.2) * 0.6, cz + Math.cos(titleAngle) * radius);
    tmpA.set(cx, 29, cz);
    camera.lookAt(tmpA);
    if (Math.abs(camera.fov - 55) > 0.05) {
      camera.fov = 55;
      camera.updateProjectionMatrix();
    }
    return;
  }

  // Chase camera along yaw only (never raw velocity)
  const moveDt = game.state === 'play' ? dt : 0;
  const dampK = TUNING.camK * (settings.reducedMotion ? 1.4 : 1);
  const fx = Math.sin(yaw);
  const fz = Math.cos(yaw);
  tmpA.set(pos.x - fx * TUNING.camBehind, pos.y + TUNING.camUp, pos.z - fz * TUNING.camBehind);
  tmpB.set(pos.x + fx * TUNING.camLookAhead, pos.y + TUNING.camLookUp, pos.z + fz * TUNING.camLookAhead);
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
  const wantFov = TUNING.fovBase + (boosting && !settings.reducedMotion ? TUNING.fovBoost - TUNING.fovBase : 0);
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

  // Skiff transform from simulation state
  skiff.position.copy(pos);
  skiff.rotation.set(-pitch * TUNING.pitchVisual, yaw, bank, 'YXZ');
  const s = TUNING.skiffScale;
  skiff.scale.set(s, s * (1 - Math.abs(bank) * 0.12), s);

  // Engine glow
  engineGlow.material.opacity = boosting ? 0.95 : 0.55 + 0.12 * Math.sin(ambientTime * 7);
  const gs = boosting ? 4.6 : 3.2;
  engineGlow.scale.set(gs, gs, 1);

  // Wing trails (play only, tier permitting)
  const trailsOn = tierCfg.trail && game.state === 'play';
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

  // Beacon pulse
  if (beaconOrb) {
    const p = 1 + Math.sin(ambientTime * 2.2) * 0.06;
    beaconOrb.scale.set(p, p, p);
    beaconHalo.scale.set(5.5 * p, 5.5 * p, 1);
  }

  // Crystal halos breathe together
  if (ambientTime >= 0) {
    const p = 1 + Math.sin(ambientTime * 2.2) * 0.05;
    for (let i = 0; i < crystalHalos.length; i++) {
      const halo = crystalHalos[i];
      if (!halo.userData.base) halo.userData.base = halo.scale.x;
      const sz = halo.userData.base * p;
      halo.scale.set(sz, sz, 1);
    }
  }

  updateClouds(visDt);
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
    showFatal('AQ-3 needs WebGL 2', 'This browser or device could not start WebGL 2. Turn on hardware acceleration or try a current Chrome, Edge or Firefox, then reload.');
    return;
  }

  assets = createAssets();
  audio = createAudio(assets);
  input = createInput(canvas, { onFirstGesture: () => { if (audio) audio.unlock(); } });

  try {
    setupWorld();
  } catch (error) {
    console.warn('[aq3] 3D setup failed', error);
    showFatal('AQ-3 could not start the 3D engine', 'The browser refused to create the WebGL 2 renderer. Turn on hardware acceleration or try another browser, then reload.');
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
  updateCamera(0);
  loop.start();
}

boot().catch((error) => {
  console.warn('[aq3] boot failed', error);
  showFatal('AQ-3 could not start', 'Something went wrong while loading the starter. Open the browser console for details, then reload.');
});
