// ui.js — DOM screens over the canvas: title, how to play, HUD, pause,
// settings, results, plus the boot (loading) overlay and a live region.
// main.js owns the state machine and calls show(screen); ui reports clicks.

const TEMPLATE = `
<section class="screen screen-title" data-screen="title" aria-labelledby="title-h" hidden>
  <div class="title-wrap">
    <p class="eyebrow">AQ-3 starter · 2D</p>
    <h1 class="game-title" id="title-h"><span class="title-star" aria-hidden="true">✦</span> <span data-bind="title"></span></h1>
    <p class="tagline">Gather eight fallen stars before the lantern dims.</p>
    <div class="title-actions">
      <button type="button" class="btn btn-primary btn-lg" data-aq3="start" data-act="start" data-primary>Play</button>
      <button type="button" class="btn btn-secondary" data-act="howto">How to play</button>
      <button type="button" class="btn btn-ghost" data-act="settings">Settings</button>
    </div>
    <p class="title-meta"><span data-bind="best">No best yet</span><span class="meta-dot" aria-hidden="true">·</span><span>Enter to play</span></p>
  </div>
  <p class="title-foot">A tiny starter world — replace the demo, keep the architecture.</p>
</section>

<section class="screen screen-hud" data-screen="play" aria-label="Game HUD" hidden>
  <div class="hud-top">
    <div class="hud-cluster hud-left" aria-hidden="true">
      <div class="hud-left-top">
        <span class="hud-label">Orbs</span>
        <span class="hud-value" data-hud="orbs">0 / 8</span>
      </div>
      <div class="hud-pips" data-hud="pips"></div>
    </div>
    <div class="hud-cluster hud-center" data-hud="timerWrap" aria-hidden="true">
      <span class="hud-label">Time</span>
      <span class="hud-value" data-hud="timer">0:40</span>
    </div>
    <div class="hud-cluster hud-right">
      <div class="hud-stat" aria-hidden="true">
        <span class="hud-label">Score</span>
        <span class="hud-value" data-hud="score">0</span>
      </div>
      <button type="button" class="hud-btn" data-act="pause" aria-label="Pause" title="Pause (Esc)"><span aria-hidden="true">II</span></button>
    </div>
  </div>
  <div class="hud-bottom">
    <div class="ability-row" aria-hidden="true">
      <div class="ability"><span class="ability-name">Pulse</span><div class="meter"><i data-hud="pulse"></i></div></div>
      <div class="ability"><span class="ability-name">Dash</span><div class="meter"><i data-hud="dash"></i></div></div>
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
          <p>Collect all eight fallen stars before the 40-second night ends. Each star is worth 100 points, and leftover time adds 5 points per second when the sky is clear.</p>
        </div>
      </article>
      <article class="card">
        <span class="card-no" aria-hidden="true">2</span>
        <div>
          <h3>Controls</h3>
          <p><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or arrow keys move. <kbd>Space</kbd> or <kbd>J</kbd> (or a click) pulses. <kbd>Shift</kbd> or <kbd>K</kbd> dashes. <kbd>Esc</kbd> pauses. On touch, use the stick and the Pulse / Dash buttons.</p>
        </div>
      </article>
      <article class="card">
        <span class="card-no" aria-hidden="true">3</span>
        <div>
          <h3>One tip</h3>
          <p>Your pulse pulls in stars up to 60 pixels away. Drift close, let them come to you, then dash through the sparkle to the next one.</p>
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
    <h2 id="pause-h">Take a breath.</h2>
    <p class="pause-stats" data-bind="pauseStats"></p>
    <div class="panel-actions panel-actions-col">
      <button type="button" class="btn btn-primary" data-act="resume" data-primary>Resume</button>
      <button type="button" class="btn btn-secondary" data-act="restart">Restart</button>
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
      <span><b>Screen shake</b><small>Camera kicks on pickups, pulses and dashes.</small></span>
    </label>
    <label class="setting-toggle">
      <input type="checkbox" data-set="reducedMotion" />
      <span><b>Reduced motion</b><small>No shake, no flicker, calmer particles and slower background motion.</small></span>
    </label>
    <div class="panel-actions">
      <button type="button" class="btn btn-primary" data-act="back" data-primary>Back</button>
    </div>
  </div>
</section>

<section class="screen screen-modal" data-screen="results" role="dialog" aria-modal="true" aria-labelledby="results-h" hidden>
  <div class="panel panel-narrow">
    <p class="eyebrow" data-bind="resultEyebrow">Run complete</p>
    <h2 id="results-h" data-bind="resultTitle">Stars gathered!</h2>
    <p class="result-line" data-bind="resultLine"></p>
    <dl class="stats">
      <div><dt>Orbs</dt><dd data-bind="resultOrbs">0 / 8</dd></div>
      <div><dt>Score</dt><dd data-bind="resultScore">0</dd></div>
      <div><dt>Best</dt><dd data-bind="resultBest">0</dd></div>
    </dl>
    <p class="new-best" data-bind="newBest" hidden>New best!</p>
    <div class="panel-actions">
      <button type="button" class="btn btn-primary" data-act="restart" data-primary>Play again</button>
      <button type="button" class="btn btn-secondary" data-act="title">Title</button>
    </div>
  </div>
</section>

<p class="sr-only" role="status" aria-live="polite" data-bind="live"></p>
`;

const SCREEN_NAMES = ['title', 'howto', 'play', 'pause', 'settings', 'results'];
const OVERLAYS = ['howto', 'pause', 'settings', 'results'];

export function createUI(options = {}) {
  const root = document.getElementById('ui');
  root.innerHTML = TEMPLATE;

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

  bind('title').textContent = options.title || 'Star Gather';

  // Score pips: one per orb.
  const pips = hudEl('pips');
  let pipCount = 0;
  function setPipCount(total) {
    if (total === pipCount) return;
    pipCount = total;
    pips.innerHTML = '';
    for (let i = 0; i < total; i += 1) pips.appendChild(document.createElement('i'));
  }
  const pipEls = () => Array.from(pips.children);

  let current = null;
  let previousOverlay = null;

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

  function show(name) {
    if (!SCREEN_NAMES.includes(name)) return;
    for (const key of SCREEN_NAMES) {
      if (screens[key]) screens[key].hidden = key !== name;
    }
    if (current && current !== name && OVERLAYS.includes(current)) previousOverlay = current;
    current = name;
    if (name === 'play') blurActive();
    else focusPrimary(screens[name]);
  }

  function hideAll() {
    for (const key of SCREEN_NAMES) {
      if (screens[key]) screens[key].hidden = true;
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
    start: () => options.onStart?.(),
    howto: () => options.onHowto?.(),
    settings: () => options.onSettings?.(),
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
    options.onButtonSound?.();
    const screen = target.closest('[data-screen]');
    if (screen) previousOverlay = screen.dataset.screen;
    ACTIONS[act]();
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
    orbs: hudEl('orbs'),
    timer: hudEl('timer'),
    timerWrap: hudEl('timerWrap'),
    score: hudEl('score'),
    pulse: hudEl('pulse'),
    dash: hudEl('dash'),
    hint: hudEl('hint'),
  };
  const prev = { collected: -1, total: -1, score: -1, secs: -1, hint: null, pulse: '', dash: '' };

  function pop(el) {
    if (!el) return;
    el.classList.remove('is-pop');
    void el.offsetWidth;
    el.classList.add('is-pop');
  }

  function formatClock(seconds) {
    const s = Math.max(0, Math.ceil(seconds));
    const m = Math.floor(s / 60);
    return `${m}:${String(s % 60).padStart(2, '0')}`;
  }

  function setHud(data = {}) {
    const total = data.total ?? pipCount ?? 8;
    setPipCount(total);
    if (data.collected !== undefined && (data.collected !== prev.collected || total !== prev.total)) {
      if (prev.collected >= 0 && data.collected > prev.collected) pop(hud.orbs);
      prev.collected = data.collected;
      prev.total = total;
      hud.orbs.textContent = `${data.collected} / ${total}`;
      pipEls().forEach((el, i) => el.classList.toggle('is-on', i < data.collected));
    }
    if (data.score !== undefined && data.score !== prev.score) {
      if (prev.score >= 0 && data.score > prev.score) pop(hud.score);
      prev.score = data.score;
      hud.score.textContent = String(data.score);
    }
    if (data.timeLeft !== undefined) {
      const secs = Math.max(0, Math.ceil(data.timeLeft));
      if (secs !== prev.secs) {
        prev.secs = secs;
        hud.timer.textContent = formatClock(secs);
        hud.timerWrap.classList.toggle('is-urgent', secs <= 10);
      }
    }
    if (data.pulse !== undefined) {
      const s = Math.max(0, Math.min(1, data.pulse)).toFixed(3);
      if (s !== prev.pulse) {
        prev.pulse = s;
        hud.pulse.style.transform = `scaleX(${s})`;
      }
    }
    if (data.dash !== undefined) {
      const s = Math.max(0, Math.min(1, data.dash)).toFixed(3);
      if (s !== prev.dash) {
        prev.dash = s;
        hud.dash.style.transform = `scaleX(${s})`;
      }
    }
    if (data.hint !== undefined && data.hint !== prev.hint) {
      prev.hint = data.hint;
      hud.hint.textContent = data.hint || '';
      hud.hint.classList.toggle('is-on', Boolean(data.hint));
    }
  }

  function setBest(n) {
    const value = Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
    bind('best').textContent = value > 0 ? `Best score — ${value}` : 'No best yet';
  }

  function setPauseStats(text) {
    bind('pauseStats').textContent = text || '';
  }

  function showResults(result) {
    const { win, collected, total, score, best, newBest } = result;
    bind('resultEyebrow').textContent = win ? 'Dawn breaks' : 'The lantern dims';
    bind('resultTitle').textContent = win ? 'Stars gathered!' : 'Out of time';
    bind('resultLine').textContent = win
      ? `All ${total} stars are home, and ${Math.ceil(result.timeLeft || 0)} seconds of night were to spare.`
      : `You gathered ${collected} of ${total} stars. The light holds for one more try.`;
    bind('resultOrbs').textContent = `${collected} / ${total}`;
    bind('resultScore').textContent = String(score);
    bind('resultBest').textContent = String(best);
    bind('newBest').hidden = !newBest;
    show('results');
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
    if (bootLine) bootLine.textContent = pct > 0 ? `Waking the lantern… ${pct}%` : 'Waking the lantern…';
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
