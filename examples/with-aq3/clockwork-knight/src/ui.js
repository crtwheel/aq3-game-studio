// ui.js — DOM screens over the canvas: title, how to play, HUD, pause,
// settings, credits, results, plus the boot (loading) overlay and live region.
// main.js owns the state machine and calls show(screen); ui reports clicks.

const GEAR = '<svg class="title-gear" viewBox="0 0 32 32" aria-hidden="true"><g fill="currentColor"><circle cx="16" cy="16" r="8.6"/><rect x="14" y="1.5" width="4" height="7" rx="1"/><rect x="14" y="23.5" width="4" height="7" rx="1"/><rect x="1.5" y="14" width="7" height="4" rx="1"/><rect x="23.5" y="14" width="7" height="4" rx="1"/><rect x="14" y="1.5" width="4" height="7" rx="1" transform="rotate(45 16 16)"/><rect x="14" y="23.5" width="4" height="7" rx="1" transform="rotate(45 16 16)"/><rect x="14" y="1.5" width="4" height="7" rx="1" transform="rotate(-45 16 16)"/><rect x="14" y="23.5" width="4" height="7" rx="1" transform="rotate(-45 16 16)"/></g><circle cx="16" cy="16" r="3.6" fill="#0b0c10"/><circle cx="16" cy="16" r="1.4" fill="#ffd27a"/></svg>';

const GEAR_PLAIN = GEAR.replace('class="title-gear" ', '');

const TEMPLATE = `
<section class="screen screen-title" data-screen="title" aria-labelledby="title-h" hidden>
  <div class="title-wrap">
    <p class="eyebrow">A precision platformer</p>
    <h1 class="game-title" id="title-h">${GEAR} <span data-bind="title"></span><i class="title-glint" aria-hidden="true"></i></h1>
    <p class="tagline">Climb the clock tower before it falls.</p>
    <div class="title-actions">
      <button type="button" class="btn btn-primary btn-lg" data-aq3="start" data-act="start" data-primary>Play</button>
      <button type="button" class="btn btn-secondary" data-act="howto">How to play</button>
      <button type="button" class="btn btn-ghost" data-act="settings">Settings</button>
    </div>
    <p class="title-meta"><span data-bind="best">No run yet</span><span class="meta-dot" aria-hidden="true">·</span><span>Enter to play</span></p>
  </div>
  <p class="title-foot"><button type="button" class="link-btn" data-act="credits">Credits</button> <span aria-hidden="true">·</span> Built with AQ-3 Game Studio <span aria-hidden="true">·</span> <span class="foot-ver">v1.1.0</span></p>
</section>

<section class="screen screen-hud" data-screen="play" aria-label="Game HUD" hidden>
  <div class="hud-top">
    <div class="hud-cluster hud-left" aria-hidden="true">
      <div class="hud-left-top">
        <span class="hud-label">Floor</span>
        <span class="hud-value" data-hud="floor">1 / 12</span>
      </div>
      <div class="hud-pips" data-hud="pips"></div>
    </div>
    <div class="hud-cluster hud-center" data-hud="timerWrap" aria-hidden="true">
      <span class="hud-label">Time</span>
      <span class="hud-value" data-hud="timer">0:00.0</span>
    </div>
    <div class="hud-cluster hud-right">
      <div class="hud-stat" aria-hidden="true">
        <span class="hud-label">Shards</span>
        <span class="hud-value" data-hud="shards">0 / 12</span>
      </div>
      <button type="button" class="hud-btn" data-act="pause" aria-label="Pause" title="Pause (Esc)"><span aria-hidden="true">II</span></button>
    </div>
  </div>
  <div class="hud-bottom">
    <div class="ability-row" aria-hidden="true">
      <div class="ability"><span class="ability-name">Dash</span><div class="meter"><i data-hud="dash"></i></div></div>
      <div class="ability"><span class="ability-name">Air dash</span><span class="air-dash" data-hud="air">ready</span></div>
    </div>
    <p class="hud-hint" data-hud="hint" aria-hidden="true"></p>
  </div>
</section>

<section class="screen screen-modal" data-screen="howto" role="dialog" aria-modal="true" aria-labelledby="howto-h" hidden>
  <div class="panel">
    <p class="eyebrow">How to play</p>
    <h2 id="howto-h">Three things to know</h2>
    <div class="cards">
      <article class="card">
        <span class="card-no" aria-hidden="true">1</span>
        <div>
          <h3>Goal</h3>
          <p>Climb twelve floors of the collapsing clock tower and ring the bell at the top before 4:00 runs out. Each floor is one screen — touch the glowing clock door to go up. Falling or touching a hazard rewinds you to the floor start.</p>
        </div>
      </article>
      <article class="card">
        <span class="card-no" aria-hidden="true">2</span>
        <div>
          <h3>Controls</h3>
          <p><kbd>A</kbd><kbd>D</kbd> or <kbd>←</kbd><kbd>→</kbd> move. <kbd>Space</kbd>, <kbd>W</kbd>, <kbd>↑</kbd> or <kbd>J</kbd> jumps — tap for a hop, hold for a full jump. <kbd>Shift</kbd> or <kbd>K</kbd> dashes. <kbd>Esc</kbd> pauses. On touch, use the stick and the JUMP / DASH buttons.</p>
        </div>
      </article>
      <article class="card">
        <span class="card-no" aria-hidden="true">3</span>
        <div>
          <h3>One tip</h3>
          <p>The Mainspring Dash slips straight through saws, clock hands and spikes. You get one dash in the air per jump — land to refill it, and dash through danger instead of around it.</p>
        </div>
      </article>
    </div>
    <div class="panel-actions">
      <button type="button" class="btn btn-secondary" data-act="back">Back</button>
      <button type="button" class="btn btn-primary" data-act="start" data-primary>Play</button>
    </div>
  </div>
</section>

<section class="screen screen-modal" data-screen="pause" role="dialog" aria-modal="true" aria-labelledby="pause-h" hidden>
  <div class="panel panel-narrow">
    <p class="eyebrow">Paused</p>
    <h2 id="pause-h">The clock waits.</h2>
    <p class="pause-stats" data-bind="pauseStats"></p>
    <p class="pause-keys">A/D move · Space jump · Shift dash · Esc resume<br />Touch: stick · JUMP · DASH · pause button</p>
    <div class="panel-actions panel-actions-col">
      <button type="button" class="btn btn-primary" data-act="resume" data-primary>Resume</button>
      <button type="button" class="btn btn-secondary" data-act="restart">Restart run</button>
      <button type="button" class="btn btn-secondary" data-act="howto">How to play</button>
      <button type="button" class="btn btn-secondary" data-act="settings">Settings</button>
      <button type="button" class="btn btn-ghost" data-act="quit">Quit to title</button>
    </div>
  </div>
</section>

<section class="screen screen-modal" data-screen="settings" role="dialog" aria-modal="true" aria-labelledby="settings-h" hidden>
  <div class="panel">
    <p class="eyebrow">Settings</p>
    <h2 id="settings-h">Sound and comfort</h2>
    <div class="setting-row">
      <label for="set-master">Master volume</label>
      <input id="set-master" type="range" min="0" max="100" step="5" value="80" data-set="master" />
      <output for="set-master" data-out="master">80</output>
    </div>
    <div class="setting-row">
      <label for="set-music">Music volume</label>
      <input id="set-music" type="range" min="0" max="100" step="5" value="60" data-set="music" />
      <output for="set-music" data-out="music">60</output>
    </div>
    <div class="setting-row">
      <label for="set-sfx">Sound effects volume</label>
      <input id="set-sfx" type="range" min="0" max="100" step="5" value="80" data-set="sfx" />
      <output for="set-sfx" data-out="sfx">80</output>
    </div>
    <label class="setting-toggle">
      <input type="checkbox" data-set="shake" checked />
      <span><b>Screen shake</b><small>Camera kicks on deaths, hard landings and floor clears.</small></span>
    </label>
    <label class="setting-toggle">
      <input type="checkbox" data-set="reducedMotion" />
      <span><b>Reduced motion</b><small>No shake, no flicker, calmer particles and slower title dust.</small></span>
    </label>
    <div class="panel-actions">
      <button type="button" class="btn btn-primary" data-act="back" data-primary>Back</button>
    </div>
  </div>
</section>

<section class="screen screen-modal" data-screen="credits" role="dialog" aria-modal="true" aria-labelledby="credits-h" hidden>
  <div class="panel">
    <p class="eyebrow">Credits</p>
    <h2 id="credits-h">Made with care</h2>
    <div class="cards">
      <article class="card">
        <div>
          <h3>Design, code and build</h3>
          <p>Clockwork Knight was built with the AQ-3 Game Studio skill. The engine loop, platformer physics, twelve floors, hazards, UI and particles are original code in <code>src/</code>.</p>
        </div>
      </article>
      <article class="card">
        <div>
          <h3>Art and audio</h3>
          <p>Key art, tower backdrop, the knight, gear saw and clock door were generated with the host image tool and processed with <code>media_prep.py</code>. Music and sound effects were synthesised for this project with numpy and ffmpeg (<code>qa/audio_synth.py</code>). The clock shard and code effects are drawn in code.</p>
        </div>
      </article>
      <article class="card">
        <div>
          <h3>Licenses</h3>
          <p>Original project code and generated assets. No third-party libraries, fonts or samples. Full provenance lives in <code>studio/CREDITS.md</code> and <code>assets/manifest.json</code>.</p>
        </div>
      </article>
    </div>
    <div class="panel-actions">
      <button type="button" class="btn btn-primary" data-act="back" data-primary>Back</button>
    </div>
  </div>
</section>

<section class="screen screen-modal screen-results" data-screen="results" role="dialog" aria-modal="true" aria-labelledby="results-h" hidden>
  <div class="panel panel-narrow" data-panel="results">
    <p class="eyebrow" data-bind="resultEyebrow">Run complete</p>
    <h2 id="results-h" data-bind="resultTitle">The bell rings!</h2>
    <p class="result-line" data-bind="resultLine"></p>
    <div class="medal" data-bind="medal" data-rank="gold">
      <span class="medal-badge" aria-hidden="true">${GEAR_PLAIN}</span>
      <span class="medal-label" data-bind="resultRank">—</span>
    </div>
    <dl class="stats">
      <div><dt>Time</dt><dd data-bind="resultTime">0:00.0</dd></div>
      <div><dt>Shards</dt><dd data-bind="resultShards">0 / 12</dd></div>
      <div><dt>Best</dt><dd data-bind="resultBest">—</dd></div>
    </dl>
    <p class="stats-sub">
      <span data-bind="resultFloor">Floor 1 reached</span>
      <span class="new-best" data-bind="newBest" hidden>New best!</span>
    </p>
    <div class="next-goal">
      <p class="next-goal-text" data-bind="nextGoal">Next: Silver cog under 2:15</p>
      <div class="next-goal-bar" aria-hidden="true"><i data-bind="nextGoalBar"></i></div>
    </div>
    <div class="panel-actions">
      <button type="button" class="btn btn-primary" data-act="restart" data-primary>Play again</button>
      <button type="button" class="btn btn-secondary" data-act="title">Title</button>
    </div>
  </div>
</section>

<p class="sr-only" role="status" aria-live="polite" data-bind="live"></p>
`;

const SCREEN_NAMES = ['title', 'howto', 'play', 'pause', 'settings', 'credits', 'results'];
const OVERLAYS = ['howto', 'pause', 'settings', 'credits', 'results'];

function formatTime(seconds) {
  const s = Math.max(0, Number(seconds) || 0);
  const m = Math.floor(s / 60);
  const rest = s - m * 60;
  const whole = Math.floor(rest);
  const tenth = Math.floor((rest - whole) * 10);
  return `${m}:${String(whole).padStart(2, '0')}.${tenth}`;
}

function clamp01(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - clamp01(t), 3);
}

export function createUI(options = {}) {
  const root = document.getElementById('ui');
  root.innerHTML = TEMPLATE;

  const totalFloors = options.totalFloors || 12;
  const screens = {};
  root.querySelectorAll('[data-screen]').forEach((el) => {
    screens[el.dataset.screen] = el;
  });
  const bind = (name) => root.querySelector(`[data-bind="${name}"]`);
  const hudEl = (name) => root.querySelector(`[data-hud="${name}"]`);
  const boot = document.getElementById('boot');
  const bootLine = document.getElementById('boot-line');
  const bootFill = document.getElementById('boot-fill');
  const bootReload = document.getElementById('boot-reload');

  bind('title').textContent = options.title || 'Clockwork Knight';

  // Shard pips: one per floor.
  const pips = hudEl('pips');
  let pipCount = 0;
  function setPipCount(total) {
    if (total === pipCount) return;
    pipCount = total;
    pips.innerHTML = '';
    for (let i = 0; i < total; i += 1) pips.appendChild(document.createElement('i'));
  }
  const pipEls = () => Array.from(pips.children);
  setPipCount(totalFloors);

  let current = null;
  let previousOverlay = null;

  // Results ritual timeline (aaa-craft A7): count-up 700 ms, stamp at 760 ms,
  // next-goal bar fills by 1.1 s, whole sequence <= 1.15 s, skippable after 0.3 s.
  const RESULT_COUNT_MS = 700;
  const RESULT_STAMP_MS = 760;
  const RESULT_TOTAL_MS = 1150;
  let resultsState = null;
  let resultsRaf = 0;
  let resultsTimers = [];

  function cancelResultsAnim() {
    if (resultsRaf) cancelAnimationFrame(resultsRaf);
    resultsRaf = 0;
    for (const t of resultsTimers) clearTimeout(t);
    resultsTimers = [];
  }

  function paintCount(t) {
    if (!resultsState) return;
    const { result } = resultsState;
    const k = easeOutCubic(t);
    bind('resultTime').textContent = formatTime(result.time * k);
    bind('resultShards').textContent = `${Math.round(result.shards * k)} / ${result.total}`;
    const want = Math.floor(k * 7 + 0.0001);
    if (resultsState.ticked < want) {
      resultsState.ticked = want;
      options.onCountTick?.();
    }
  }

  function settleResults(playSound) {
    if (!resultsState) return;
    const { result } = resultsState;
    cancelResultsAnim();
    bind('resultTime').textContent = result.timeText;
    bind('resultShards').textContent = `${result.shards} / ${result.total}`;
    const bestBadge = bind('newBest');
    bestBadge.hidden = !result.newBest;
    bestBadge.classList.add('is-pop');
    const medalEl = bind('medal');
    if (medalEl) medalEl.classList.add('is-pop');
    const bar = bind('nextGoalBar');
    if (bar) bar.style.width = `${Math.round(clamp01(result.next ? result.next.value : 0) * 100)}%`;
    focusPrimary(screens.results);
    if (playSound) options.onStamp?.(Boolean(result.newBest));
  }

  function stampResults() {
    if (!resultsState || resultsState.done) return;
    paintCount(1);
    settleResults(true);
    // settleResults() clears the earlier timers, so re-arm the end-of-ritual mark.
    resultsTimers.push(window.setTimeout(() => {
      if (resultsState && !resultsState.done) resultsState.done = true;
    }, Math.max(0, RESULT_TOTAL_MS - RESULT_STAMP_MS)));
  }

  function resultsElapsed() {
    return resultsState ? (performance.now() - resultsState.start) / 1000 : 99;
  }

  function isResultsAnimating() {
    return Boolean(resultsState && !resultsState.done);
  }

  function skipResults() {
    if (!resultsState || resultsState.done) return false;
    resultsState.done = true;
    settleResults(false);
    return true;
  }

  // ── Focus ──────────────────────────────────────────────────────────────────

  function blurActive() {
    const el = document.activeElement;
    if (el instanceof HTMLElement && root.contains(el)) el.blur();
  }

  function focusPrimary(container) {
    if (!container) return;
    const target = container.querySelector('[data-primary]') || container.querySelector('button');
    if (target instanceof HTMLElement) target.focus({ preventScroll: true });
  }

  // ── Screen switching ───────────────────────────────────────────────────────

  let leaveTimer = 0;

  function show(name) {
    if (!SCREEN_NAMES.includes(name)) return;
    if (name !== 'results') {
      cancelResultsAnim();
      resultsState = null;
    }
    if (leaveTimer) { clearTimeout(leaveTimer); leaveTimer = 0; }
    const prev = current;
    for (const key of SCREEN_NAMES) {
      const el = screens[key];
      if (!el) continue;
      if (key === name) {
        el.hidden = false;
        el.classList.remove('is-leaving');
      } else if (key === prev && OVERLAYS.includes(key) && key !== 'results') {
        // Keep a closing overlay on top for 140 ms so it fades out (D05).
        el.classList.remove('is-leaving');
        void el.offsetWidth;
        el.classList.add('is-leaving');
        leaveTimer = window.setTimeout(() => {
          if (current !== key) {
            el.hidden = true;
            el.classList.remove('is-leaving');
          }
        }, 150);
      } else {
        el.hidden = true;
        el.classList.remove('is-leaving');
      }
    }
    if (current && current !== name && OVERLAYS.includes(current)) previousOverlay = current;
    current = name;
    if (name === 'play') blurActive();
    else if (name === 'results' && resultsState && !resultsState.done) blurActive(); // Enter skips, Play again focuses when the ritual lands
    else focusPrimary(screens[name]);
  }

  function hideAll() {
    for (const key of SCREEN_NAMES) {
      if (screens[key]) {
        screens[key].hidden = true;
        screens[key].classList.remove('is-leaving');
      }
    }
    current = null;
  }

  function focusScreen() {
    if (!current) return;
    if (current === 'play') blurActive();
    else focusPrimary(screens[current]);
  }

  function isOverlayOpen() {
    return OVERLAYS.includes(current);
  }

  // ── Click routing ──────────────────────────────────────────────────────────

  const ACTIONS = {
    start: (screenName) => options.onStart?.(screenName === 'howto'),
    howto: () => options.onHowto?.(),
    settings: () => options.onSettings?.(),
    credits: () => options.onCredits?.(),
    resume: () => options.onResume?.(),
    restart: () => options.onRestart?.(),
    title: () => options.onTitle?.(),
    quit: () => options.onQuit?.(),
    back: () => options.onBack?.(),
    pause: () => options.onPause?.(),
  };

  root.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target.closest('button') : null;
    if (!target || !root.contains(target) || target.disabled) return;
    const act = target.dataset.act;
    if (!act || !ACTIONS[act]) return;
    const screen = target.closest('[data-screen]');
    const soft = act === 'back' || act === 'title' || act === 'quit';
    options.onButtonSound?.(soft ? 'back' : 'click');
    if (screen) previousOverlay = screen.dataset.screen;
    ACTIONS[act](screen ? screen.dataset.screen : null);
  });

  // Clicking the dim backdrop of the results screen (not a button) skips the ritual.
  screens.results.addEventListener('click', (event) => {
    if (!resultsState || resultsState.done || resultsElapsed() <= 0.3) return;
    const btn = event.target instanceof Element ? event.target.closest('button') : null;
    if (!btn) skipResults();
  });

  // ── Settings inputs ────────────────────────────────────────────────────────

  const ranges = Array.from(root.querySelectorAll('input[type="range"][data-set]'));
  const toggles = Array.from(root.querySelectorAll('input[type="checkbox"][data-set]'));

  for (const input of ranges) {
    const key = input.dataset.set;
    const out = root.querySelector(`[data-out="${key}"]`);
    input.addEventListener('input', () => {
      const v = Number(input.value);
      if (out) out.textContent = String(v);
      options.onVolumeInput?.(key, v / 100);
    });
  }
  for (const input of toggles) {
    const key = input.dataset.set;
    input.addEventListener('change', () => {
      options.onButtonSound?.();
      options.onSettingsChange?.({ [key]: input.checked });
    });
  }

  function setSettings(settings) {
    for (const input of ranges) {
      const key = input.dataset.set;
      if (typeof settings[key] !== 'number') continue;
      const v = Math.round(Math.max(0, Math.min(1, settings[key])) * 100);
      input.value = String(v);
      const out = root.querySelector(`[data-out="${key}"]`);
      if (out) out.textContent = String(v);
    }
    for (const input of toggles) {
      const key = input.dataset.set;
      if (typeof settings[key] === 'boolean') input.checked = settings[key];
    }
  }

  // ── HUD ────────────────────────────────────────────────────────────────────

  const hud = {
    floor: hudEl('floor'),
    timer: hudEl('timer'),
    timerWrap: hudEl('timerWrap'),
    shards: hudEl('shards'),
    dash: hudEl('dash'),
    air: hudEl('air'),
    hint: hudEl('hint'),
  };
  const prev = { floor: -1, shards: -1, tenths: -1, urgent: false, hint: null, dash: '', air: -1 };

  function pop(el) {
    if (!el) return;
    el.classList.remove('is-pop');
    void el.offsetWidth;
    el.classList.add('is-pop');
  }

  function setHud(data = {}) {
    const total = data.totalFloors ?? totalFloors;
    const totalShards = data.totalShards ?? totalFloors;
    setPipCount(totalShards);
    if (data.floor !== undefined && (data.floor !== prev.floor || total !== prev.total)) {
      if (prev.floor >= 0 && data.floor !== prev.floor) pop(hud.floor);
      prev.floor = data.floor;
      prev.total = total;
      hud.floor.textContent = `${data.floor} / ${total}`;
    }
    if (data.shards !== undefined && (data.shards !== prev.shards || totalShards !== prev.totalShards)) {
      if (prev.shards >= 0 && data.shards > prev.shards) pop(hud.shards);
      prev.shards = data.shards;
      prev.totalShards = totalShards;
      hud.shards.textContent = `${data.shards} / ${totalShards}`;
      pipEls().forEach((el, i) => el.classList.toggle('is-on', i < data.shards));
    }
    if (data.time !== undefined) {
      const tenths = Math.floor(Math.max(0, data.time) * 10);
      if (tenths !== prev.tenths) {
        prev.tenths = tenths;
        hud.timer.textContent = formatTime(data.time);
      }
      const urgent = Boolean(data.urgent);
      if (urgent !== prev.urgent) {
        prev.urgent = urgent;
        hud.timerWrap.classList.toggle('is-urgent', urgent);
      }
    }
    if (data.dash !== undefined) {
      const s = Math.max(0, Math.min(1, data.dash)).toFixed(3);
      if (s !== prev.dash) {
        prev.dash = s;
        hud.dash.style.transform = `scaleX(${s})`;
      }
    }
    if (data.air !== undefined && data.air !== prev.air) {
      prev.air = data.air;
      hud.air.textContent = data.air ? 'ready' : 'spent';
      hud.air.classList.toggle('is-ready', Boolean(data.air));
    }
    if (data.hint !== undefined && data.hint !== prev.hint) {
      prev.hint = data.hint;
      hud.hint.textContent = data.hint || '';
      hud.hint.classList.toggle('is-on', Boolean(data.hint));
    }
  }

  function setBest(bestTime, bestShards) {
    const el = bind('best');
    if (bestTime && bestTime > 0) {
      el.textContent = `Best ${formatTime(bestTime)} · ${bestShards || 0}/${totalFloors} shards`;
    } else {
      el.textContent = 'No run yet';
    }
  }

  function setPauseStats(text) {
    bind('pauseStats').textContent = text || '';
  }

  function showResults(result) {
    cancelResultsAnim();
    resultsState = { result, start: performance.now(), done: false, ticked: 0 };
    const { win, timeText, shards, total, rank, bestTimeText, newBest, floor, next, medal } = result;
    bind('resultEyebrow').textContent = win ? 'Run complete' : 'Time is up';
    bind('resultTitle').textContent = win ? 'The bell rings!' : 'The tower fell';
    bind('resultLine').textContent = win
      ? `You climbed all ${total} floors before the clock struck.${shards >= total ? ' Every shard collected.' : ''}`
      : `The clock struck while you were on floor ${floor}. The tower settles, then rewinds for another try.`;
    bind('resultRank').textContent = rank;
    bind('resultFloor').textContent = win ? `${total} floors climbed · ${shards} shards` : `Floor ${floor} of ${total} reached`;
    bind('resultBest').textContent = bestTimeText === '—' ? '—' : bestTimeText;
    bind('resultTime').textContent = formatTime(0);
    bind('resultShards').textContent = `0 / ${total}`;
    bind('nextGoal').textContent = next ? next.text : '';
    const bestBadge = bind('newBest');
    bestBadge.hidden = true;
    bestBadge.classList.remove('is-pop');
    const medalEl = bind('medal');
    if (medalEl) {
      medalEl.dataset.rank = medal || (win ? 'brass' : 'fell');
      medalEl.classList.remove('is-pop');
    }
    const bar = bind('nextGoalBar');
    if (bar) bar.style.width = '0%';
    show('results');
    const tickFrame = () => {
      if (!resultsState || resultsState.done) return;
      const t = (performance.now() - resultsState.start) / RESULT_COUNT_MS;
      paintCount(Math.min(1, t));
      if (t < 1) resultsRaf = requestAnimationFrame(tickFrame);
    };
    resultsRaf = requestAnimationFrame(tickFrame);
    resultsTimers.push(window.setTimeout(stampResults, RESULT_STAMP_MS));
  }

  // ── Live region and boot overlay ───────────────────────────────────────────

  const live = bind('live');
  let lastAnnounce = '';
  function announce(text) {
    if (!text || text === lastAnnounce) return;
    lastAnnounce = text;
    live.textContent = '';
    window.setTimeout(() => {
      live.textContent = text;
    }, 30);
  }

  function setBoot(progress) {
    if (!boot) return;
    if (progress === null) {
      boot.hidden = true;
      return;
    }
    boot.hidden = false;
    boot.classList.remove('is-error');
    if (bootReload) bootReload.hidden = true;
    const pct = Math.round(Math.max(0, Math.min(1, progress)) * 100);
    if (bootFill) bootFill.style.width = `${pct}%`;
    if (bootLine) bootLine.textContent = pct > 0 ? `Winding the clock… ${pct}%` : 'Winding the clock…';
  }

  function setBootError(message) {
    if (!boot) return;
    boot.hidden = false;
    boot.classList.add('is-error');
    if (bootFill) bootFill.style.width = '0%';
    if (bootLine) bootLine.textContent = message;
    if (bootReload) {
      bootReload.hidden = false;
      bootReload.onclick = () => window.location.reload();
    }
  }

  return {
    show,
    hideAll,
    setHud,
    setBest,
    announce,
    isOverlayOpen,
    focusScreen,
    setSettings,
    setPauseStats,
    showResults,
    isResultsAnimating,
    skipResults,
    resultsElapsed,
    resultsSequenceMs: RESULT_TOTAL_MS,
    setBoot,
    setBootError,
    get current() {
      return current;
    },
    get previous() {
      return previousOverlay;
    },
  };
}
