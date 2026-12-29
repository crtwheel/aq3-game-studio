# 3D Web Playbook — Three.js games that ship

**Use when:** you build or extend a 3D browser game with the AQ-3 starter (`node scripts/studio.mjs new <dir> --3d`), or a Three.js game needs visuals, controls, performance or verification work.

**Pairs with:** [SKILL.md](../SKILL.md), [game-feel.md](game-feel.md), [art-direction.md](art-direction.md), [ui-ux.md](ui-ux.md), [audio-direction.md](audio-direction.md), [qa-gates.md](qa-gates.md), [playbooks.md](playbooks.md).

## 0. The starter you extend

`studio.mjs new <dir> --3d` writes a working Three.js game that boots, plays, pauses and restarts. **Extend it. Do not rewrite it.**

| File | Role | You normally… |
|---|---|---|
| `index.html` | canvas host, `#ui` DOM overlay, `<script type="importmap">` → `three` | keep import map pointing at `vendor/` |
| `vendor/three.module.min.js` (+ `THREE-LICENSE.txt`) | pinned Three.js, no CDN | add once with `node scripts/studio.mjs add three` |
| `src/main.js` | boot, load, state machine, world assembly, rules wiring | add your world and rules |
| `src/engine.js` | renderer, scene, camera rig, loop, resize, quality tiers, glow helpers | leave alone unless a helper is missing |
| `src/input.js` | actions (`steerX`, `climb`, `boost`, `primary`, `secondary`, `pause`, `confirm`, `back`) from keys, pointer, touch, gamepad | add action names |
| `src/assets.js` | manifest loader (textures, audio), failures | register new files |
| `src/audio.js` | unlock, buses, music loop, SFX pool | add cues |
| `src/ui.js` | DOM screens: title, howto, pause, settings, results, credits | edit copy/rows |
| `assets/manifest.json` | every runtime file with source + license | register every asset |
| `studio/` | brief, design, art bible, technical plan, QA report, state, board | fill before and during work |

If a function name in your checkout differs slightly, adapt the name and keep the architecture.

## 1. Three.js without a bundler

- Add Three once: `node scripts/studio.mjs add three` (downloads a pinned `three.module.min.js` + license into `vendor/`). Never load it from a CDN; the game must run offline and `studio.mjs check` fails external runtime URLs.
- Import in modules: `import * as THREE from '../vendor/three.module.min.js';` (or `import * as THREE from 'three'` when the import map is present in `index.html`). Use one style everywhere.
- Modules need HTTP: run `node scripts/studio.mjs serve`. Opening `index.html` via `file://` fails CORS — never claim it works.
- API below matches Three r160+. If the pinned version is older and a property is missing, use the older name (`outputEncoding = THREE.sRGBEncoding`) and record it in `TECHNICAL_PLAN.md`.
- WebGL2 required (the starter shows a readable fallback panel when `getContext('webgl2')` is null). Do not support WebGL1.

## 2. Renderer setup

```js
const renderer = new THREE.WebGLRenderer({ canvas, antialias: quality.antialias, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality.maxDpr)); // 2 high, 1.25 low
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = quality.shadows;      // high tier only
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);                    // CSS owns layout; canvas fills its host
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
```

- `ACESFilmicToneMapping` desaturates brights slightly; push palette saturation ~10% higher than in 2D and re-check on screen.
- Quality tiers live in `TECHNICAL_PLAN.md` and settings: **High** = antialias on, DPR ≤ 2, shadows on (single 1024 map), full glow sprites; **Balanced** = antialias on, DPR ≤ 1.5, no shadow map (fake contact blobs), fewer particles; **Low** = antialias off, DPR ≤ 1.25, fewer clouds/props, glow sprites halved.
- Auto-pick a starting tier from `navigator.hardwareConcurrency`/`deviceMemory`, then let the player override it in Settings and persist the choice.

## 3. Scene skeleton

Four layers in this order, plus UI: **sky dome → far silhouettes/clouds → playfield (islands, props, collectibles, player) → near FX/particles**. Fog and the sky horizon must share a colour so the world has no hard edge.

```js
scene.background = new THREE.Color(PAL.horizon);   // hex from ART_BIBLE; converted to linear by ColorManagement
scene.fog = new THREE.Fog(PAL.horizon, 70, 340);    // per-playfield values

const hemi = new THREE.HemisphereLight(PAL.skyLight, PAL.groundLight, 1.15);
const sun = new THREE.DirectionalLight(PAL.sunLight, 2.6);
sun.position.set(-40, 28, -60);                     // low golden-hour sun, slightly behind the far islands
if (quality.shadows) {
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  const c = sun.shadow.camera; c.left = -45; c.right = 45; c.top = 45; c.bottom = -45; c.near = 1; c.far = 180;
  sun.shadow.bias = -0.0006;
}
scene.add(hemi, sun);
```

**Sky dome.** One big inverted sphere (`SphereGeometry(600, 32, 16)`, `BackSide`, `depthWrite: false`, `fog: false`) with a tiny `ShaderMaterial`: vertical gradient (zenith → mid → horizon), a sun disc + halo from the sun direction (`pow(max(dot(dir, sunDir), 0.0), 512.0)`), plus 2–3 octaves of hash noise for faint high cloud bands if you want them. A custom `ShaderMaterial` that does not include Three's tonemapping/colorspace chunks writes its colours straight to the frame, so pick the gradient straight from `ART_BIBLE.md` and look at it. For built-in materials that must keep their exact colour (glow sprites, pure UI planes), set `toneMapped: false`. Alternative with no custom shader: a large gradient `CanvasTexture` on the dome — still local, still cheap.

**Lights budget:** 1 directional + 1 hemisphere + at most 2 point lights (beacon, player glow) with no shadows. More lights = fill-rate cost and a flat look.

## 4. World building from code

Stylized 3D reads best with **strong silhouettes, few materials, vertex colours and real composition** (hero object, mid-ground path, far landmark, negative space). Build from code first; bring in Blender/Forge models for hero assets when available.

- **Seeded PRNG only** (never `Math.random()` in world generation, so the test hook and screenshots are stable):

```js
function mulberry32(seed) { return function () { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
```

- **Vertex colours.** One shared material for most of the world: `new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.92, metalness: 0 })` (or `MeshLambertMaterial` for cheaper, softer results). Fill a `color` attribute using `new THREE.Color(hex)` values — `Color` converts sRGB hex to the linear working space correctly. Do not write raw sRGB floats with `setRGB(r, g, b)` unless you pass `THREE.SRGBColorSpace` as the argument's fourth parameter.
- **Islands.** A top disc (grass, slightly domed via a radial falloff) over an inverted cone/rock underside with jittered vertices; flat-shaded triangles give the faceted stylized look. Add a thin sand/stone rim at the top edge, a few hanging rocks and roots underneath, and 1–2 waterfall strips (animated scrolling alpha texture or a 6-segment mesh whose UVs scroll).
- **Props with clear roles:** pine trees (2–3 stacked cones, darker at the base), crystal clusters (elongated octahedra/icosahedra, emissive cyan, 1–2 with additive glow billboards), ruined arches and pillars (boxes/cylinders, slightly tilted, weathered vertex colours), grass tufts (instanced crossed quads or low cones), lanterns (emissive sphere + additive halo sprite). Place by hand-curated anchor lists (seeded jitter ±10%) — not uniform scatter.
- **Instancing:** `InstancedMesh` for grass tufts, rocks and repeated trees once a type appears more than ~15 times. Per-instance colour via `setColorAt`.
- **Cloud sea.** Two layers: (a) a large plane 30–60 units below the playfield with a low-frequency scrolling noise texture (generated to a 256×256 `CanvasTexture`, soft white on transparent, additive-ish normal blending) or simply 8–14 big soft cloud **sprites** (see §5) at varied scale/height, drifting slowly; (b) 3–5 nearer cloud sprites for parallax. Motion 0.5–1.5 units/s; wrap around the playfield. Under reduced motion, slow drift to zero.
- **Composition checklist:** the player always reads against sky/cloud (never against busy terrain of the same value); the main goal (beacon, gate, boss) is visible from spawn as a landmark; every island has one silhouette idea; keep 25–40% of the frame as open sky.
- **Hard numbers for a 5–7 island playfield:** world radius 130–180 units, islands 7–16 units across, camera far 700, fog 70→340, player speed 14–22 u/s, gaps 12–26 units.

## 5. Glow, trails and fake bloom (no post-processing)

Additive sprites give 90% of bloom at 5% of the cost and work on every tier:

```js
function glowTexture(rgb = '255,255,255') {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, `rgba(${rgb},1)`); grad.addColorStop(0.35, `rgba(${rgb},0.42)`); grad.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}
const glowMat = new THREE.SpriteMaterial({ map: glowTexture(), color: 0xffd27a, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false });
const halo = new THREE.Sprite(glowMat); halo.scale.set(6, 6, 1); halo.position.copy(crystal.position); scene.add(halo);
```

- Use `AdditiveBlending + depthWrite:false + toneMapped:false` for halos, pickups, sun shafts and trail particles. Sort transparent objects by distance automatically (`renderOrder` only for sprites on the same spot).
- **Trails/ribbons:** keep a ring buffer of the last N (e.g. 22) wing-tip positions; rebuild a triangle strip `BufferGeometry` each frame (preallocate position array, update in place, `geometry.attributes.position.needsUpdate = true`). Vertex alpha fades to 0 at the tail, colour = accent (teal/white). One ribbon per wing tip; skip on Low tier.
- **Wind/speed lines:** 40–80 additive sprites or thin stretched boxes in a cylinder around the camera, streaming backward when boosting; opacity scales with speed. Pool them; never create meshes per frame.
- **Collectible burst:** 10–14 additive sprites with random radial velocity, gravity 0, drag 3/s, life 0.45 s; pooled.

## 6. Player, camera and arcade flight math

Example: a glider ("skiff") with arcade flight. A ground character controller replaces §6.1 but keeps the camera and feel rules.

**State used each step:** `pos, yaw, pitch, speed, bank (visual), boost (0..1), boosting, respawnTimer, invuln`.

```js
const STEP = 1 / 60;
const TURN_RATE = 1.9;        // rad/s at full stick
const PITCH_RATE = 1.1;       // rad/s
const BASE_SPEED = 15;        // u/s
const BOOST_MULT = 1.75;
const BOOST_DRAIN = 0.34;     // per second -> ~3 s of boost
const BOOST_REGEN = 0.09;     // per second, after 0.8 s without boosting
const BOUNDS = 155;           // soft world radius
const KILL_Y = -34;           // below this = fall into clouds

// steering (steerX in -1..1; keyboard uses smoothed -1/0/1). If left/right feel mirrored
// from the chase camera, flip the sign of this one line and check with real key presses.
yaw -= steerX * TURN_RATE * STEP;
bank += ((-steerX * 0.62) - bank) * (1 - Math.exp(-7 * STEP));      // visual roll lags input
pitch += ((climbInput * 0.42) - pitch) * (1 - Math.exp(-5 * STEP)); // -1 dive .. +1 climb (smoothed)

// climbing costs speed, diving buys it back; boost multiplies and drains the meter
const slope = Math.sin(pitch);
targetSpeed = BASE_SPEED * (1 - slope * 0.45) * (boosting ? BOOST_MULT : 1);
speed += (targetSpeed - speed) * (1 - Math.exp(-3.2 * STEP));

// forward vector from yaw/pitch, move
const cp = Math.cos(pitch);
const fx = Math.sin(yaw) * cp, fy = Math.sin(pitch), fz = Math.cos(yaw) * cp;
pos.x += fx * speed * STEP; pos.y += fy * speed * STEP; pos.z += fz * speed * STEP;

// soft bounds: ease yaw back toward the centre instead of an invisible wall
const d = Math.hypot(pos.x, pos.z);
if (d > BOUNDS) {
  const toCentre = Math.atan2(-pos.x, -pos.z);
  let diff = toCentre - yaw;
  diff = Math.atan2(Math.sin(diff), Math.cos(diff));        // shortest signed angle
  yaw += diff * Math.min(1, (d - BOUNDS) * 0.05) * 0.18;
  speed *= 0.985;
}
if (pos.y > 46) { pos.y = 46; pitch = Math.min(pitch, 0); }
if (pos.y < KILL_Y || pos.y < groundAt(pos) + 1.4) respawnAtLastSafe();
```

- **Visual banking:** the model's local +z is its nose, so `skiff.rotation.set(-pitch * 0.8, yaw, bank, 'YXZ')` (negative X because positive rotation about X dips +z; the 0.8 factor keeps climbs/dives readable without pointing the nose straight up). Add wing flex (`skiff.scale.y = 1 - 0.12 * Math.abs(bank)`) and a small yaw-lag on the body so turns feel weighty.
- **Camera rig:** chase camera behind and above along the **yaw only** (not raw velocity — that is the classic nausea bug): target position `pos - forward(yaw) * 8.5 + up * 3.0`, smoothed with `1 - Math.exp(-5 * dt)`; look at `pos + forward(yaw) * 9 + up * 1.2`; FOV eases from 58 to 66 while boosting (skip on reduced motion); shake adds yaw/pitch noise capped at ±0.04 rad scaled by trauma². On reduced motion: no FOV kick, no shake, camera damping ×1.4.
- **Respawn:** store `lastSafe` when above ground over a safe platform every 0.5 s; on fall, play a puff + chime, fade 0.25 s, place at `lastSafe` (or start), zero speed, 1.0 s invulnerability. Never reload the page.
- **Ground character variant (walking/jumping):** capsule collider vs. island height function or simple meshes; gravity 28 u/s², jump velocity 9.5, coyote 0.1 s, jump buffer 0.12 s, acceleration 60, friction 12, turn by camera yaw. Same camera rig rules (dead zone, look-ahead, shake cap).

**Feel checklist specific to 3D:** bank and pitch respond within one frame; speed changes show in FOV/trails/wind audio; collectibles pull in within 1.1 units; ring passes flash the ring (emissive pulse + halo burst + sound) and increment the HUD in the same frame; boost start/stop has a whoosh cue; nothing pops when geometry clips through fog.

## 7. Collectibles, rings and events

- **Shards/crystals:** an array of `{ mesh, halo, x, y, z, taken, bobPhase }`. Each step: bob `y += sin(t * 2 + phase) * 0.004`, spin `mesh.rotation.y += dt * 1.4`; if `distSq(player, s) < 1.1²` and not taken → taken, hide, burst, `audio.sfx('pickup', { pitch })`, `score++`, emit event `shard-collected`.
- **Rings:** torus meshes with an axis; pass test = crossed the ring plane between last and current position **and** radial distance from the ring centre < ring radius − 0.8. Trigger once, flash, sound, `rings++`.
- **Event bus:** rules never touch DOM/audio directly; they call `emit('shard-collected', data)` and `main.js`/`ui.js`/`audio.js` subscribe. Keeps the test hook clean and the code testable.
- **Goal / results:** reaching the beacon island core with all required shards (or N of M) → win; timer ends or too many falls? Keep one clear fail condition and show progress in the HUD at all times.

## 8. States and DOM UI

Same scene machine as the 2D playbook: `boot → title → howto → play ⇄ (pause → settings) → results → play | title`. The canvas always renders (title uses a slow orbit over the live world; pause dims it). DOM UI lives in `#ui` above the canvas; set `pointer-events: none` on the container and `auto` on buttons/panels only, so drags pass to the canvas.

- Pause: `Escape`; stop stepping simulation, keep rendering at low rate (or not at all — frozen frame is fine); fade audio buses by 0.6×.
- Tab hidden (`visibilitychange`): pause automatically, suspend audio, stop the loop; restart `last = performance.now()` on return so dt does not explode.
- Settings: Master/Music/SFX, quality tier, screen shake, reduced motion, invert climb (optional), sensitivity. Persist in `localStorage` under `aq3.<slug>.settings.v1`.
- HUD: at most four clusters — progress (shards), rings, timer, boost bar; top-left / top-right; never covering the craft's flight line.

## 9. Test hook

```js
window.__aq3 = {
  ready: true,                       // after world built + first frame rendered
  get state() { return game.state; },
  get snapshot() {
    return { state: game.state, shards: game.shards, rings: game.rings, time: +game.time.toFixed(1),
             x: +player.pos.x.toFixed(1), y: +player.pos.y.toFixed(1), z: +player.pos.z.toFixed(1),
             speed: +player.speed.toFixed(1), calls: renderer.info.render.calls, tris: renderer.info.render.triangles };
  },
  start() { startRun(); },
  press(action, down = true) { input.setVirtual(action, down); },
  teleport(x, y, z) { player.pos.set(x, y, z); },   // QA only: reach late-game spots quickly
};
```

Playwright: wait `window.__aq3?.ready`; screenshot title; press Enter; hold `KeyW` / `KeyD` / `Space` through real keyboard events for 1.5 s, read snapshots before/after (position and speed must change, `state === 'play'`); screenshot; pause/resume; collect something if reachable; `renderer.info.render.calls` within budget; zero console errors; repeat at 500×693 for the layout.

## 10. Performance budgets and quality

| Metric | High tier | Balanced | Low tier |
|---|---|---|---|
| Draw calls (`renderer.info.render.calls`) | < 120 | < 90 | < 60 |
| Triangles | < 250k | < 150k | < 80k |
| Pixel ratio cap | 2 | 1.5 | 1.25 |
| Shadow map | 1 × 1024, static casters only | off (blob shadows) | off |
| Additive sprites alive | < 150 | < 90 | < 45 |
| Textures | ≤ 1024², ≤ 8 textures, power-of-two | same | ≤ 4 textures |
| Target | 60 fps at 1080p | 60 fps at 1080p | 60 fps on integrated GPUs |

**Adaptive resolution is in the starter.** `engine.js` exports `createAdaptiveScale(renderer, tier)`; `main.js` creates it in `setupWorld`, calls `adaptive.sample(dt)` once per rendered frame before `renderer.render`, and calls `adaptive.resetForTier(tierCfg)` when the player changes quality. It moves the render scale between 0.45 and 1.0 of the tier's pixel ratio: under ~49 fps it lowers the scale by 0.12, above ~71 fps it raises it by 0.05 (24-frame samples, 1.6 s cooldown, hitches over 0.25 s ignored). The canvas is upscaled by CSS, so the DOM HUD stays crisp. `__aq3.snapshot.scale` reports the current scale. Measured on a virtual GPU at 1440×900: Skyshard went from 16 fps to 45 fps (title) / 56 fps (play) at scale 0.45; at 720×450 it runs 59–60 fps at full scale. Record the measured fps and the scale reached in QA_REPORT.md.

- Preallocate `Vector3`/`Color` temporaries at module scope; never `new THREE.Vector3()` inside the frame loop.
- Merge static geometry per island by material (one BufferGeometry carrying vertex colours) instead of dozens of meshes; use `InstancedMesh` for repeats.
- Keep tick work bounded: wrap clouds/shards shader-free; physics is a handful of spheres plus height checks.
- 60 s run: hold forward + boost in a circle; read `renderer.info.memory.geometries/textures` and `renderer.info.render.calls` at 10 s and 60 s. Counts must settle (no growth); fps average ≥ 55 on the QA machine. Report numbers in `QA_REPORT.md`.
- On context loss (`webglcontextlost`), `preventDefault()` and show "Graphics context lost — Reload"; on restore, reload the page. Do not leave a frozen black canvas.

## 11. Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| Game freezes then teleports after switching tabs | dt spike | pause on `visibilitychange`, clamp dt to 0.05, reset `last` on return |
| Colours look washed out or too dark | sRGB/linear mix-up in vertex colours or textures | build colours with `new THREE.Color(hex)`; set `texture.colorSpace = SRGBColorSpace` on colour maps |
| Sky or glow looks grey | tone mapping applied to sky/glow material | `toneMapped: false` on sky dome and additive sprite materials |
| Glow sprites have square edges or black boxes | normal blending or depth write on | `AdditiveBlending`, `transparent: true`, `depthWrite: false` |
| Triangles flicker where islands/water overlap | coplanar surfaces | offset by ≥ 0.02 units or disable depth write on decals |
| Transparent sprites sort wrongly against fog | additive sprites fight opaque depth | keep halos small, `depthTest: true`, and place slightly toward camera |
| `file://` opens an empty page | ES modules blocked by CORS | always serve over HTTP (`studio.mjs serve`) |
| Touch drag scrolls the page instead of steering | missing touch styles | `touch-action: none` on canvas, `overscroll-behavior: none`, `user-select: none` in the play state |
| Low-end laptops run at 20 fps | DPR 3–4, too many props/particles, antialias always on | quality tiers in §10, auto-select, test Low tier |
| Steering feels floaty or turns feel inverted | camera follows velocity instead of yaw; input not smoothed | camera along yaw; ease steer 0→±1 over 0.12 s |
| World differs between runs / tests break | `Math.random()` in world gen | seeded PRNG, seed in `TECHNICAL_PLAN.md` |
| Shaders fail on one GPU | `highp` assumed or large loops | use `precision mediump float;` (or Three's default) and keep loops ≤ 32 |

## Done when

- [ ] Runs from `node scripts/studio.mjs serve` with zero console errors at 1440×900 and 500×693; WebGL2 present.
- [ ] Three.js is local in `vendor/` with its license; no CDN or runtime network requests.
- [ ] Title → howto → play → pause → settings → results → play again verified with real input; touch works at narrow size.
- [ ] World is built from a seeded PRNG; composition reviewed against `ART_BIBLE.md` (silhouette test, value separation from sky).
- [ ] Controls feel right: bank/pitch answer within a frame, camera along yaw, boost shows in speed, FOV, trails and audio; respawn is fast and clear.
- [ ] Audio unlocks on the first gesture; music, wind loop and every cue play; sliders work.
- [ ] Settings, quality tier and best result persist; tab hide auto-pauses.
- [ ] Draw calls, triangles and sprite counts are inside the tier budget; 60 s run shows stable counts and ≥ 55 fps average; numbers recorded in `QA_REPORT.md`.
- [ ] `window.__aq3` works and the Playwright script passes (move, boost, pause, restart, zero errors).
- [ ] `node scripts/studio.mjs check` passes.
