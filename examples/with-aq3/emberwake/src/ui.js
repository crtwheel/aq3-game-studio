// ui.js — DOM screens over the canvas: title, how to play, HUD, pause,
// settings, results, plus the boot (loading) overlay and a live region.
// main.js owns the state machine and calls show(screen); ui reports clicks.

const TEMPLATE = `
<section class="screen screen-title" data-screen="title" aria-labelledby="title-h" hidden>
  <div class="title-wrap">
    <p class="eyebrow">A 480×270 night watch</p>
    <h1 class="game-title" id="title-h"><span class="title-star" aria-hidden="true">✦</span> <span data-bind="title"></span></h1>
    <p class="tagline">Hold the last light until dawn.</p>
    <div class="title-actions">
      <button type="button" class="btn btn-primary btn-lg" data-aq3="start" data-act="start" data-primary>Play</button>
      <button type="button" class="btn btn-secondary" data-act="howto">How to play</button>
      <button type="button" class="btn btn-ghost" data-act="settings">Settings</button>
    </div>
    <p class="title-meta"><span data-bind="best">No best yet</span><span class="meta-dot" aria-hidden="true">·</span><span>Enter to play</span></p>
  </div>
  <p class="title-foot">Art, music and sound are AI-generated for this project · Built with the AQ-3 Game Studio skill</p>
</section>

<section class="screen screen-hud" data-screen="play" aria-label="Game HUD" hidden>
  <div class="hud-top">
    <div class="hud-cluster hud-left">
      <div class="hud-left-top">
        <span class="hud-label">Warmth</span>
        <span class="hud-value" data-hud="warmthText">100</span>
      </div>
      <div class="warmth-meter" data-hud="warmthWrap" role="progressbar" aria-label="Warmth" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100">
        <i data-hud="warmth"></i>
      </div>
    </div>
    <div class="hud-cluster hud-center" aria-hidden="true">
      <div class="hud-center-top">
        <span class="hud-label">Night</span>
        <span class="hud-value" data-hud="night">1 / 6</span>
      </div>
      <div class="hud-pips" data-hud="pips"></div>
    </div>
    <div class="hud-cluster hud-right">
      <div class="hud-stat" aria-hidden="true">
        <span class="hud-label">Score</span>
        <span class="hud-value" data-hud="score">0</span>
      </div>
      <div class="hud-combo" data-hud="comboWrap" aria-hidden="true" hidden>
        <span data-hud="combo">×2</span>
        <div class="combo-meter"><i data-hud="comboFill"></i></div>
      </div>
      <button type="button" class="hud-btn" data-act="pause" aria-label="Pause" title="Pause (Esc)"><span aria-hidden="true">II</span></button>
    </div>
  </div>
  <div class="hud-bottom">
    <div class="ability-row" aria-hidden="true">
      <div class="ability"><span class="ability-name">Flare</span><div class="meter"><i data-hud="flare"></i></div></div>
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
          <p>Hold the Last Ember through six nights. Shadow creatures swarm the snow ring; keep your warmth above zero until the sixth night falls and dawn breaks.</p>
        </div>
      </article>
      <article class="card">
        <span class="card-no" aria-hidden="true">2</span>
        <div>
          <h3>Controls</h3>
          <p><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or arrow keys move. <kbd>Space</kbd>, <kbd>J</kbd> or a click swings your lantern flare. <kbd>Shift</kbd>, <kbd>K</kbd> or right click dashes. <kbd>Esc</kbd> pauses. On touch, use the stick and the Flare / Dash buttons.</p>
        </div>
      </article>
      <article class="card">
        <span class="card-no" aria-hidden="true">3</span>
        <div>
          <h3>One tip</h3>
          <p>Dash through danger, then flare. Your flare also cuts wisp bolts, and cinders from fallen shadows restore warmth and build your score multiplier.</p>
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
    <h2 id="pause-h">The fire waits.</h2>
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
      <span><b>Screen shake</b><small>The camera kicks when you are hit, land a flare or clear a night.</small></span>
    </label>
    <label class="setting-toggle">
      <input type="checkbox" data-set="reducedMotion" />
      <span><b>Reduced motion</b><small>No shake, no flicker, calmer particles and slower ambient motion.</small></span>
    </label>
    <div class="panel-actions">
      <button type="button" class="btn btn-primary" data-act="back" data-primary>Back</button>
    </div>
  </div>
</section>

<section class="screen screen-modal" data-screen="results" role="dialog" aria-modal="true" aria-labelledby="results-h" hidden>
  <div class="panel panel-narrow">
    <p class="eyebrow" data-bind="resultEyebrow">Run complete</p>
    <h2 id="results-h" data-bind="resultTitle">Dawn breaks!</h2>
    <p class="result-line" data-bind="resultLine"></p>
    <dl class="stats stats-4">
      <div><dt>Nights</dt><dd data-bind="resultNights">0 / 6</dd></div>
      <div><dt>Cinders</dt><dd data-bind="resultCinders">0</dd></div>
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

  bind('title').textContent = options.title || 'Emberwake';

  // Night pips: one per night.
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
    const screen = target.closest('[data-screen]');
    if (screen) previousOverlay = screen.dataset.screen;
    options.onButtonSound?.(act === 'back' || act === 'title' || act === 'quit' ? 'back' : 'click');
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
      options.onButtonSound?.('click');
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
    warmthText: hudEl('warmthText'),
    warmth: hudEl('warmth'),
    warmthWrap: hudEl('warmthWrap'),
    night: hudEl('night'),
    score: hudEl('score'),
    comboWrap: hudEl('comboWrap'),
    combo: hudEl('combo'),
    comboFill: hudEl('comboFill'),
    flare: hudEl('flare'),
    dash: hudEl('dash'),
    hint: hudEl('hint'),
  };
  const prev = { warmth: -1, low: null, night: -1, score: -1, combo: -1, hint: null, flare: '', dash: '' };

  function pop(el) {
    if (!el) return;
    el.classList.remove('is-pop');
    void el.offsetWidth;
    el.classList.add('is-pop');
  }

  function setMeter(el, key, value) {
    const s = Math.max(0, Math.min(1, value)).toFixed(3);
    if (s !== prev[key]) {
      prev[key] = s;
      el.style.transform = `scaleX(${s})`;
    }
  }

  function setHud(data = {}) {
    const total = data.totalNights ?? pipCount ?? 6;
    setPipCount(total);
    if (data.warmth !== undefined) {
      const w = Math.max(0, Math.min(100, Math.round(data.warmth)));
      if (w !== prev.warmth) {
        if (prev.warmth >= 0 && w < prev.warmth) pop(hud.warmthText);
        prev.warmth = w;
        hud.warmthText.textContent = String(w);
        hud.warmth.style.transform = `scaleX(${(w / 100).toFixed(3)})`;
        hud.warmthWrap.setAttribute('aria-valuenow', String(w));
      }
      const low = w <= 30;
      if (low !== prev.low) {
        prev.low = low;
        hud.warmthWrap.classList.toggle('is-low', low);
      }
    }
    if (data.night !== undefined && (data.night !== prev.night || total !== pipCount)) {
      prev.night = data.night;
      hud.night.textContent = `${data.night} / ${total}`;
      pipEls().forEach((el, i) => {
        el.classList.toggle('is-on', i < data.night);
        el.classList.toggle('is-current', i === data.night - 1);
      });
    }
    if (data.score !== undefined && data.score !== prev.score) {
      if (prev.score >= 0 && data.score > prev.score) pop(hud.score);
      prev.score = data.score;
      hud.score.textContent = String(data.score);
    }
    if (data.combo !== undefined) {
      const combo = Math.max(1, data.combo);
      if (combo !== prev.combo) {
        prev.combo = combo;
        hud.comboWrap.hidden = combo < 2;
        hud.combo.textContent = `×${combo}`;
        if (combo >= 2) pop(hud.combo);
      }
      if (data.comboT !== undefined) hud.comboFill.style.transform = `scaleX(${Math.max(0, Math.min(1, data.comboT)).toFixed(3)})`;
    }
    if (data.flare !== undefined) setMeter(hud.flare, 'flare', data.flare);
    if (data.dash !== undefined) setMeter(hud.dash, 'dash', data.dash);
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
    const { win, nights, totalNights, score, cinders, kills, warmth, best, newBest } = result;
    bind('resultEyebrow').textContent = win ? 'The long night is over' : 'The lantern dims';
    bind('resultTitle').textContent = win ? 'Dawn breaks!' : 'The ember goes dark';
    bind('resultLine').textContent = win
      ? `Six nights held with ${Math.round(warmth)} warmth left. ${kills} shadows fell, and the sun came up anyway.`
      : `You held ${nights} of ${totalNights} nights. ${kills} shadows fell before the cold took the clearing.`;
    bind('resultNights').textContent = `${nights} / ${totalNights}`;
    bind('resultCinders').textContent = String(cinders);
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
