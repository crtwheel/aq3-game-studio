// engine.js — small, reusable pieces: the fixed-step loop, math, seeded
// randomness, a pooled particle system, trauma screen shake and the canvas fit.
// Game rules live in main.js. You normally leave this file alone.

export const VIEW_W = 480;
export const VIEW_H = 270;
export const STEP = 1 / 60;

// ── Math ─────────────────────────────────────────────────────────────────────

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
export const easeOutQuint = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 5);
export const easeOutBack = (t) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const x = clamp(t, 0, 1) - 1;
  return 1 + c3 * x * x * x + c1 * x * x;
};

/** Seeded PRNG. Use this instead of Math.random() so runs and tests are stable. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic 0..1 noise for shake offsets. */
export function hashNoise(a, b) {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

// ── Canvas fit (480x270 backing store, integer scale where it fits) ──────────

export function createStage(canvas, width = VIEW_W, height = VIEW_H) {
  const ctx = canvas.getContext('2d', { alpha: false });
  canvas.width = width;
  canvas.height = height;

  function fit() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const raw = Math.min(vw / width, vh / height);
    // Whole-number upscales keep pixels crisp; below 1.5x, fit to the window.
    const scale = raw >= 1.5 ? Math.floor(raw) : raw;
    canvas.style.width = `${Math.round(width * scale)}px`;
    canvas.style.height = `${Math.round(height * scale)}px`;
    if (ctx) ctx.imageSmoothingEnabled = false;
  }

  fit();
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', fit);
  return { canvas, ctx, width, height, fit };
}

// ── Loop: fixed 60 Hz simulation, one render per animation frame ─────────────

export function createLoop({ fixed, render, step = STEP, maxSteps = 5, clampDt = 0.1 }) {
  let raf = 0;
  let last = 0;
  let acc = 0;
  let running = false;
  let clock = 0;
  let frames = 0;
  let fpsClock = 0;
  let fps = 60;

  function frame(now) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    let dt = (now - last) / 1000;
    last = now;
    if (!(dt > 0)) dt = 0;
    if (dt > clampDt) dt = clampDt; // tab switch or hitch: never simulate seconds at once
    clock += dt;
    frames += 1;
    fpsClock += dt;
    if (fpsClock >= 0.5) {
      fps = frames / fpsClock;
      frames = 0;
      fpsClock = 0;
    }
    acc += dt;
    let steps = 0;
    while (acc >= step && steps < maxSteps) {
      fixed(step);
      acc -= step;
      steps += 1;
    }
    if (steps === maxSteps) acc = 0; // spiral-of-death guard
    render(dt, clock);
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
    get running() {
      return running;
    },
    get clock() {
      return clock;
    },
    get fps() {
      return fps;
    },
  };
}

// ── Particles: one pooled array, fixed capacity, zero allocation at play ─────

export function createParticles(capacity = 400) {
  const items = new Array(capacity);
  for (let i = 0; i < capacity; i += 1) {
    items[i] = {
      alive: false, kind: 'dot', x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1,
      size: 1, color: '#ffb24a', additive: true, drag: 0, gravity: 0,
    };
  }
  let cursor = 0;
  let active = 0;

  function spawn(opts) {
    const p = items[cursor];
    cursor = (cursor + 1) % capacity;
    if (p.alive) active -= 1;
    p.alive = true;
    p.kind = opts.kind === 'streak' ? 'streak' : 'dot';
    p.x = opts.x;
    p.y = opts.y;
    p.vx = opts.vx || 0;
    p.vy = opts.vy || 0;
    p.maxLife = opts.life || 0.4;
    p.life = p.maxLife;
    p.size = opts.size || 1.4;
    p.color = opts.color || '#ffb24a';
    p.additive = opts.additive !== false;
    p.drag = opts.drag || 0;
    p.gravity = opts.gravity || 0;
    active += 1;
    return p;
  }

  function update(dt) {
    for (let i = 0; i < capacity; i += 1) {
      const p = items[i];
      if (!p.alive) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.alive = false;
        active -= 1;
        continue;
      }
      if (p.drag > 0) {
        const d = Math.exp(-p.drag * dt);
        p.vx *= d;
        p.vy *= d;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  function drawPass(ctx, additive) {
    ctx.globalCompositeOperation = additive ? 'lighter' : 'source-over';
    ctx.lineCap = 'round';
    for (let i = 0; i < capacity; i += 1) {
      const p = items[i];
      if (!p.alive || p.additive !== additive) continue;
      const k = p.life / p.maxLife;
      ctx.globalAlpha = k * k;
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;
      if (p.kind === 'streak') {
        const len = Math.min(7, Math.hypot(p.vx, p.vy) * 0.035 + 1.5);
        const sp = Math.hypot(p.vx, p.vy) || 1;
        ctx.lineWidth = Math.max(1, p.size * 0.8);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - (p.vx / sp) * len, p.y - (p.vy / sp) * len);
        ctx.stroke();
      } else {
        const s = p.size * (0.5 + 0.5 * k);
        ctx.fillRect(Math.round(p.x - s * 0.5), Math.round(p.y - s * 0.5), Math.max(1, Math.round(s)), Math.max(1, Math.round(s)));
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  return {
    spawn,
    update,
    draw(ctx) {
      drawPass(ctx, false);
      drawPass(ctx, true);
    },
    clear() {
      for (let i = 0; i < capacity; i += 1) items[i].alive = false;
      cursor = 0;
      active = 0;
    },
    get count() {
      return active;
    },
    get capacity() {
      return capacity;
    },
  };
}

// ── Screen shake: trauma decays, offset scales with trauma squared ───────────

export function createShake() {
  let trauma = 0;
  return {
    add(amount) {
      trauma = Math.min(1, trauma + amount);
    },
    update(dt, decay = 1.8) {
      trauma = Math.max(0, trauma - dt * decay);
    },
    reset() {
      trauma = 0;
    },
    get trauma() {
      return trauma;
    },
    /** Whole-pixel offset. Pass disabled=true under reduced motion or shake off. */
    offset(tick, disabled = false, max = 9) {
      if (disabled || trauma <= 0) return { x: 0, y: 0 };
      const amp = max * trauma * trauma;
      return {
        x: Math.round((hashNoise(tick, 1) * 2 - 1) * amp),
        y: Math.round((hashNoise(tick, 2) * 2 - 1) * amp),
      };
    },
  };
}
