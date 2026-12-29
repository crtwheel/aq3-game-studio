// engine.js — renderer, quality tiers, math, glow and cloud textures, loop, geometry builder.
// Leave this file alone unless a helper is missing; extend the game in main.js.

import * as THREE from 'three';

export const STEP = 1 / 60;

// Quality tiers change resolution, cloud count, wing trails and burst size.
// (Antialiasing is fixed when the WebGL context is created, so it stays on for every tier.)
export const QUALITY_TIERS = {
  high: { antialias: true, maxDpr: 2, clouds: 12, trail: true, burst: 32, shadows: false },
  balanced: { antialias: true, maxDpr: 1.5, clouds: 9, trail: true, burst: 24, shadows: false },
  low: { antialias: false, maxDpr: 1.25, clouds: 6, trail: false, burst: 16, shadows: false },
};

export function tierConfig(name) {
  return QUALITY_TIERS[name] || QUALITY_TIERS.balanced;
}

export function defaultTier() {
  const cores = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) || 4;
  const memory = (typeof navigator !== 'undefined' && navigator.deviceMemory) || 4;
  if (cores >= 8 && memory >= 8) return 'high';
  if (cores >= 4 && memory >= 4) return 'balanced';
  return 'low';
}

// ── Math ─────────────────────────────────────────────────────────────────────

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export const lerp = (a, b, t) => a + (b - a) * t;

/** Frame-rate independent smoothing: move `current` toward `target` with rate k. */
export const damp = (current, target, k, dt) => current + (target - current) * (1 - Math.exp(-k * dt));

export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

export function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

/** Seeded PRNG (mulberry32). Never use Math.random for world generation. */
export function mulberry32(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomRange(rng, lo, hi) {
  return lo + (hi - lo) * rng();
}

// ── Renderer ─────────────────────────────────────────────────────────────────

export function createRenderer(canvas, tierName = 'balanced') {
  const tier = tierConfig(tierName);
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: tier.antialias,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = false;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tier.maxDpr));
  return renderer;
}

/** Apply a quality tier to a live renderer. Returns the tier config. */
export function applyTier(renderer, tierName) {
  const tier = tierConfig(tierName);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tier.maxDpr));
  return tier;
}

/**
 * Adaptive resolution: keeps the frame rate up on slow GPUs by moving the render
 * scale between `min` and 1.0 of the tier's pixel ratio. Feed it the real frame dt
 * once per rendered frame; call resetForTier when the player changes quality.
 */
export function createAdaptiveScale(renderer, tier, { min = 0.45, max = 1.0 } = {}) {
  let baseDpr = Math.min(window.devicePixelRatio || 1, tier.maxDpr);
  let scale = 1, acc = 0, frames = 0, cooldown = 1.0;
  const apply = () => renderer.setPixelRatio(baseDpr * scale);
  return {
    get scale() { return scale; },
    resetForTier(nextTier) {
      baseDpr = Math.min(window.devicePixelRatio || 1, nextTier.maxDpr);
      scale = 1; acc = 0; frames = 0; cooldown = 1.0;
      apply();
    },
    sample(dt) {
      if (!(dt > 0) || dt > 0.25) return scale;          // ignore hitches and tab switches
      acc += dt; frames++; cooldown -= dt;
      if (frames < 24 || cooldown > 0) return scale;
      const avg = acc / frames;
      acc = 0; frames = 0;
      let next = scale;
      if (avg > 0.0205 && scale > min) next = Math.max(min, scale - 0.12);        // under ~42 fps: render fewer pixels
      else if (avg < 0.014 && scale < max) next = Math.min(max, scale + 0.05);  // over ~69 fps: raise quality
      if (next !== scale) { scale = next; apply(); cooldown = 1.6; }
      return scale;
    },
  };
}

export function resizeRenderer(renderer, camera) {
  const w = Math.max(1, window.innerWidth);
  const h = Math.max(1, window.innerHeight);
  renderer.setSize(w, h, false);
  if (camera) {
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
}

// ── Fixed-step loop ──────────────────────────────────────────────────────────

/**
 * One requestAnimationFrame loop. `update(STEP)` runs at a fixed 60 Hz while
 * `isRunning()` is true; `render(dt)` runs once per frame with a clamped dt.
 * Returns { start, stop, resetClock }.
 */
export function createLoop({ update, render, isRunning, step = STEP, maxSteps = 5 }) {
  let raf = 0;
  let last = 0;
  let acc = 0;
  let running = false;

  function frame(now) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    let dt = (now - last) / 1000;
    last = now;
    if (!Number.isFinite(dt) || dt < 0) dt = 0;
    if (dt > 0.1) dt = 0.1;

    if (isRunning()) {
      acc += dt;
      let steps = 0;
      while (acc >= step && steps < maxSteps) {
        update(step);
        acc -= step;
        steps++;
        if (!isRunning()) {
          acc = 0;
          break;
        }
      }
      if (steps === maxSteps) acc = 0;
    } else {
      acc = 0;
    }
    render(dt);
  }

  return {
    start() {
      if (running) return;
      running = true;
      last = performance.now();
      acc = 0;
      raf = requestAnimationFrame(frame);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    resetClock() {
      last = performance.now();
      acc = 0;
    },
  };
}

// ── Glow sprites (fake bloom) ────────────────────────────────────────────────

const glowTextures = new Map();

/** Soft radial glow texture. `rgb` is a CSS colour triple string such as "255,210,140". */
export function glowTexture(rgb = '255,255,255') {
  const cached = glowTextures.get(rgb);
  if (cached) return cached;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, `rgba(${rgb},1)`);
  grad.addColorStop(0.35, `rgba(${rgb},0.42)`);
  grad.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  glowTextures.set(rgb, tex);
  return tex;
}

/** Additive, depth-writing-off glow material: the cheap way to fake bloom. */
export function glowMaterial(rgb, colorHex, opacity = 0.85) {
  return new THREE.SpriteMaterial({
    map: glowTexture(rgb),
    color: colorHex,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    opacity,
  });
}

export function glowSprite(material, size = 4) {
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(size, size, 1);
  return sprite;
}

export function makeGlowSprite(rgb, colorHex, size = 4, opacity = 0.85) {
  return glowSprite(glowMaterial(rgb, colorHex, opacity), size);
}

// ── Cloud sprite textures ────────────────────────────────────────────────────

const cloudTextures = new Map();

/** Soft, puffy cloud on transparent background (white; tint it with sprite colour). */
export function cloudTexture(variant = 0) {
  const cached = cloudTextures.get(variant);
  if (cached) return cached;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const g = c.getContext('2d');
  const rng = mulberry32(1337 + variant * 97);
  const puffs = 12;
  for (let i = 0; i < puffs; i++) {
    const t = i / (puffs - 1);
    const mid = Math.sin(t * Math.PI);
    const x = 54 + t * 148 + (rng() - 0.5) * 16;
    const y = 76 - mid * 22 + (rng() - 0.5) * 10;
    const r = 22 + mid * 30 + (rng() - 0.5) * 10;
    const grad = g.createRadialGradient(x, y, r * 0.1, x, y, r);
    grad.addColorStop(0, 'rgba(255,255,255,0.95)');
    grad.addColorStop(0.55, 'rgba(255,255,255,0.5)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cloudTextures.set(variant, tex);
  return tex;
}

// ── Merged static geometry builder ───────────────────────────────────────────

/**
 * Collects many primitive geometries into one non-indexed BufferGeometry with
 * vertex colours, so an entire island set can render in a single draw call.
 *
 *   const b = createGeoBuilder();
 *   b.add(geometry, { matrix, color: '#b8e06a', colorBottom: '#7fc45f' });
 *   const mesh = new THREE.Mesh(b.build(), material);
 *
 * `color` tints the top (or the whole shape); `colorBottom` adds a vertical
 * gradient from the bottom of the geometry's own bounding box to its top.
 */
export function createGeoBuilder() {
  const positions = [];
  const colors = [];
  const v = new THREE.Vector3();
  const cTop = new THREE.Color();
  const cBot = new THREE.Color();
  const cMix = new THREE.Color();

  return {
    add(geometry, { matrix = null, color = '#ffffff', colorBottom = null } = {}) {
      const g = geometry.index ? geometry.toNonIndexed() : geometry;
      const attr = g.attributes.position;
      cTop.set(color);
      let lo = 0;
      let hi = 1;
      if (colorBottom) {
        cBot.set(colorBottom);
        g.computeBoundingBox();
        lo = g.boundingBox.min.y;
        hi = g.boundingBox.max.y;
      }
      const span = Math.max(1e-5, hi - lo);
      for (let i = 0; i < attr.count; i++) {
        v.fromBufferAttribute(attr, i);
        if (colorBottom) {
          const t = clamp((v.y - lo) / span, 0, 1);
          cMix.copy(cBot).lerp(cTop, t);
        } else {
          cMix.copy(cTop);
        }
        if (matrix) v.applyMatrix4(matrix);
        positions.push(v.x, v.y, v.z);
        colors.push(cMix.r, cMix.g, cMix.b);
      }
      if (g !== geometry) g.dispose();
      return this;
    },
    get triangles() {
      return positions.length / 9;
    },
    build() {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geo.computeVertexNormals();
      geo.computeBoundingSphere();
      return geo;
    },
  };
}

/** Compose a transform matrix from position, Euler rotation (YXZ) and scale. */
export function transformMatrix(x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  return new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')),
    new THREE.Vector3(sx, sy, sz),
  );
}
