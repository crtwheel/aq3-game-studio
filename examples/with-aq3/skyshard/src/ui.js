// ui.js — DOM screens, HUD, toast, touch controls and accessibility wiring.
// Markup lives in index.html; this file shows the right screen and reports
// every button, setting and touch press back to main.js through handlers:
//
//   onPlay, onHowTo, onHowToBack, onHowToPlay, onSettings, onSettingsBack,
//   onCredits, onCreditsBack, onPause, onResume, onRestart, onQuit,
//   onResetBest, onSettingsChange(partial), onButtonSound(), onButtonBackSound(),
//   onVirtual(action, down)

const SCREEN_NAMES = ['boot', 'title', 'howto', 'pause', 'settings', 'results', 'credits', 'error'];
const BACK_ACTIONS = new Set(['howto-back', 'settings-back', 'credits-back', 'quit', 'title']);
const MEDAL_TEXT = { gold: 'Gold medal', silver: 'Silver medal', bronze: 'Bronze medal' };

function formatHudTime(seconds) {
  const s = Math.max(0, Number(seconds) || 0);
  if (s < 9.95) return `0:0${s.toFixed(1)}`;
  const whole = Math.ceil(s);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

function formatResultTime(seconds) {
  const s = Math.max(0, Number(seconds) || 0);
  const m = Math.floor(s / 60);
  const sec = s - m * 60;
  return `${m}:${sec < 10 ? '0' : ''}${sec.toFixed(1)}`;
}

export function createUI(handlers = {}) {
  const root = document.getElementById('ui');
  const live = document.getElementById('live');
  const hud = document.getElementById('hud');
  const hudPause = document.getElementById('hud-pause');
  const touch = document.getElementById('touch');
  const bootFill = document.getElementById('boot-fill');
  const bootHint = document.getElementById('boot-hint');
  const bootError = document.getElementById('boot-error');
  const flashEl = document.getElementById('flash');
  const toastEl = document.getElementById('toast');

  const el = {
    shardCluster: document.getElementById('hud-shards'),
    shards: document.getElementById('hud-shards-count'),
    total: document.querySelector('.hud-total'),
    rings: document.getElementById('hud-rings'),
    ringPips: Array.from(document.querySelectorAll('#hud-rings i')),
    hint: document.getElementById('hud-hint'),
    time: document.getElementById('hud-time'),
    boostWrap: document.querySelector('.hud-boost'),
    boostFill: document.getElementById('hud-boost-fill'),
    pauseSummary: document.getElementById('pause-summary'),
    resultsEyebrow: document.getElementById('results-eyebrow'),
    resultsHeading: document.getElementById('results-heading'),
    resultsMedal: document.getElementById('results-medal'),
    resultsLine: document.getElementById('results-line'),
    resultsShards: document.getElementById('results-shards'),
    resultsRings: document.getElementById('results-rings'),
    resultsTime: document.getElementById('results-time'),
  };

  const screens = {};
  for (const section of root.querySelectorAll('[data-screen]')) {
    if (SCREEN_NAMES.includes(section.dataset.screen)) screens[section.dataset.screen] = section;
  }

  let current = null;
  let resetTimer = 0;
  let toastTimer = 0;
  let flashTimer = 0;
  let lastAnnounce = '';
  let lastAnnounceAt = 0;
  const lastHud = { shards: -1, total: -1, rings: -1, timeText: '', low: null, boostPct: -1, boosting: null, hint: '', open: null, summary: '' };

  function sound() {
    if (handlers.onButtonSound) handlers.onButtonSound();
  }

  function backSound() {
    if (handlers.onButtonBackSound) handlers.onButtonBackSound();
    else sound();
  }

  function show(name) {
    const next = name && SCREEN_NAMES.includes(name) ? name : null;
    current = next;
    for (const key of SCREEN_NAMES) {
      const section = screens[key];
      if (section) section.hidden = key !== next;
    }
    if (bootError) bootError.hidden = true;

    const inPlay = next === null;
    if (hud) hud.hidden = !inPlay;
    if (hudPause) hudPause.hidden = !inPlay;
    if (touch) touch.hidden = !inPlay;
    document.body.dataset.state = inPlay ? 'play' : next;
    if (!inPlay) hideToast();

    if (inPlay) {
      const active = document.activeElement;
      if (active && root.contains(active) && typeof active.blur === 'function') active.blur();
      return;
    }

    const section = screens[next];
    if (!section) return;
    let target = section.querySelector('[data-primary]');
    if (next === 'settings') target = section.querySelector('[data-setting="master"]') || target;
    if (target && typeof target.focus === 'function') {
      try { target.focus({ preventScroll: true }); } catch { target.focus(); }
    }
  }

  function hideAll() {
    show(null);
  }

  function focusScreen() {
    if (current === null) return;
    const section = screens[current];
    if (!section) return;
    const target = section.querySelector('[data-primary]') || section.querySelector('button');
    if (target) target.focus({ preventScroll: true });
  }

  function isOverlayOpen() {
    return current !== null;
  }

  function setBoot(pct) {
    if (bootFill) bootFill.style.width = `${Math.max(4, Math.min(100, Math.round(pct)))}%`;
    if (bootHint && pct >= 100) bootHint.textContent = 'Ready for take-off';
  }

  function setBest(text) {
    for (const node of root.querySelectorAll('[data-best]')) node.textContent = text;
  }

  function setHud(data) {
    const shards = Math.max(0, Math.round(Number(data.shards) || 0));
    const total = Math.max(1, Math.round(Number(data.total) || 1));
    const rings = Math.max(0, Math.round(Number(data.rings) || 0));
    const time = Math.max(0, Number(data.time) || 0);
    const timeText = formatHudTime(time);
    const low = time <= 20;
    const boostPct = Math.round(Math.max(0, Math.min(1, Number(data.boost) || 0)) * 100);
    const boosting = !!data.boosting;
    const hint = String(data.hint || '');
    const open = !!data.beaconOpen;

    if (shards !== lastHud.shards || total !== lastHud.total) {
      lastHud.shards = shards;
      lastHud.total = total;
      if (el.shards) el.shards.textContent = String(shards);
      if (el.total) el.total.textContent = ` / ${total}`;
    }
    if (rings !== lastHud.rings) {
      lastHud.rings = rings;
      for (let i = 0; i < el.ringPips.length; i++) el.ringPips[i].classList.toggle('is-done', i < rings);
    }
    if (timeText !== lastHud.timeText) {
      lastHud.timeText = timeText;
      if (el.time) el.time.textContent = timeText;
    }
    if (low !== lastHud.low) {
      lastHud.low = low;
      if (el.time) el.time.classList.toggle('is-low', low);
    }
    if (boostPct !== lastHud.boostPct) {
      lastHud.boostPct = boostPct;
      if (el.boostFill) el.boostFill.style.transform = `scaleX(${boostPct / 100})`;
    }
    if (boosting !== lastHud.boosting) {
      lastHud.boosting = boosting;
      if (el.boostWrap) el.boostWrap.classList.toggle('is-boosting', boosting);
    }
    if (hint !== lastHud.hint) {
      lastHud.hint = hint;
      if (el.hint) el.hint.textContent = hint;
    }
    if (open !== lastHud.open) {
      lastHud.open = open;
      if (el.shardCluster) el.shardCluster.classList.toggle('is-open', open);
    }
    const summary = `Shards ${shards} / ${total} · Rings ${rings} / 3 · ${formatHudTime(time)} left`;
    if (summary !== lastHud.summary) {
      lastHud.summary = summary;
      if (el.pauseSummary) el.pauseSummary.textContent = summary;
    }
  }

  function setResults(data) {
    const win = !!data.win;
    const shards = Math.max(0, Math.round(Number(data.shards) || 0));
    const total = Math.max(1, Math.round(Number(data.total) || 1));
    const rings = Math.max(0, Math.round(Number(data.rings) || 0));
    const ringTotal = Math.max(1, Math.round(Number(data.ringTotal) || 1));
    const timeSec = Math.max(0, Number(data.timeSec) || 0);
    if (el.resultsEyebrow) el.resultsEyebrow.textContent = win ? (data.newBest ? 'New best time' : 'Beacon lit') : 'Night fell';
    if (el.resultsHeading) el.resultsHeading.textContent = win ? 'The beacon is lit!' : 'The sun has set';
    if (el.resultsMedal) {
      const key = data.medal && MEDAL_TEXT[data.medal] ? data.medal : '';
      el.resultsMedal.hidden = !(win && key);
      el.resultsMedal.className = `medal${key ? ` ${key}` : ''}`;
      el.resultsMedal.textContent = key ? MEDAL_TEXT[key] : '';
    }
    if (el.resultsLine) {
      el.resultsLine.textContent = win
        ? `Every shard gathered and the lighthouse is burning gold again. Elapsed time ${formatResultTime(timeSec)}.`
        : `Night fell with ${shards} of ${total} shards in hand. Follow the rings and try a tighter route next run.`;
    }
    if (el.resultsShards) el.resultsShards.textContent = `${shards} / ${total}`;
    if (el.resultsRings) el.resultsRings.textContent = `${rings} / ${ringTotal}`;
    if (el.resultsTime) el.resultsTime.textContent = formatResultTime(timeSec);
  }

  function announce(text) {
    if (!live || !text) return;
    const now = performance.now();
    if (text === lastAnnounce && now - lastAnnounceAt < 2500) return;
    lastAnnounce = text;
    lastAnnounceAt = now;
    live.textContent = text;
  }

  function hideToast() {
    if (toastTimer) {
      window.clearTimeout(toastTimer);
      toastTimer = 0;
    }
    if (toastEl) {
      toastEl.classList.remove('is-on');
      toastEl.hidden = true;
    }
  }

  /** Short pill message above the boost bar. Never steals focus or input. */
  function toast(text, ms = 1500) {
    if (!toastEl || !text) return;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastEl.textContent = text;
    toastEl.hidden = false;
    // Force a reflow so the fade-in restarts when a toast replaces another.
    void toastEl.offsetWidth;
    toastEl.classList.add('is-on');
    toastTimer = window.setTimeout(() => {
      toastTimer = 0;
      toastEl.classList.remove('is-on');
      window.setTimeout(() => { if (!toastTimer) toastEl.hidden = true; }, 200);
    }, Math.max(500, ms));
  }

  /** Warm full-screen flash for the beacon finish. Skipped under reduced motion. */
  function flash() {
    if (!flashEl || document.body.classList.contains('reduced-motion')) return;
    if (flashTimer) window.clearTimeout(flashTimer);
    flashEl.classList.add('is-on');
    flashTimer = window.setTimeout(() => {
      flashTimer = 0;
      flashEl.classList.remove('is-on');
    }, 140);
  }

  function applySettings(settings) {
    const master = root.querySelector('[data-setting="master"]');
    const music = root.querySelector('[data-setting="music"]');
    const sfx = root.querySelector('[data-setting="sfx"]');
    const quality = root.querySelector('[data-setting="quality"]');
    const shake = root.querySelector('[data-setting="shake"]');
    const reduced = root.querySelector('[data-setting="reducedMotion"]');
    if (master) {
      const v = Math.round(Number(settings.master) || 0);
      master.value = String(v);
      const out = root.querySelector('[data-output="master"]');
      if (out) out.textContent = String(v);
    }
    if (music) {
      const v = Math.round(Number(settings.music) || 0);
      music.value = String(v);
      const out = root.querySelector('[data-output="music"]');
      if (out) out.textContent = String(v);
    }
    if (sfx) {
      const v = Math.round(Number(settings.sfx) || 0);
      sfx.value = String(v);
      const out = root.querySelector('[data-output="sfx"]');
      if (out) out.textContent = String(v);
    }
    if (quality) quality.value = settings.quality;
    if (shake) shake.checked = !!settings.shake;
    if (reduced) reduced.checked = !!settings.reducedMotion;
    document.body.classList.toggle('reduced-motion', !!settings.reducedMotion);
  }

  function resetBestButtonLabel(text) {
    const btn = root.querySelector('[data-action="reset-best"]');
    if (btn) btn.textContent = text;
  }

  // ── Clicks on screens and HUD buttons ──────────────────────────────────────

  function onClick(e) {
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;

    const startBtn = target.closest('[data-aq3="start"]');
    if (startBtn) {
      sound();
      if (handlers.onPlay) handlers.onPlay();
      return;
    }

    const btn = target.closest('[data-action]');
    if (!btn || !root.contains(btn)) return;
    const action = btn.dataset.action;

    if (action === 'reset-best') {
      sound();
      if (resetTimer) {
        window.clearTimeout(resetTimer);
        resetTimer = 0;
        resetBestButtonLabel('Reset best');
        if (handlers.onResetBest) handlers.onResetBest();
      } else {
        resetBestButtonLabel('Tap again to reset');
        resetTimer = window.setTimeout(() => {
          resetTimer = 0;
          resetBestButtonLabel('Reset best');
        }, 3000);
      }
      return;
    }

    if (BACK_ACTIONS.has(action)) backSound();
    else sound();

    switch (action) {
      case 'howto': if (handlers.onHowTo) handlers.onHowTo(); break;
      case 'howto-back': if (handlers.onHowToBack) handlers.onHowToBack(); break;
      case 'howto-play': if (handlers.onHowToPlay) handlers.onHowToPlay(); break;
      case 'settings': if (handlers.onSettings) handlers.onSettings(); break;
      case 'settings-back': if (handlers.onSettingsBack) handlers.onSettingsBack(); break;
      case 'credits': if (handlers.onCredits) handlers.onCredits(); break;
      case 'credits-back': if (handlers.onCreditsBack) handlers.onCreditsBack(); break;
      case 'pause': if (handlers.onPause) handlers.onPause(); break;
      case 'resume': if (handlers.onResume) handlers.onResume(); break;
      case 'restart': if (handlers.onRestart) handlers.onRestart(); break;
      case 'quit': if (handlers.onQuit) handlers.onQuit(); break;
      case 'title': if (handlers.onQuit) handlers.onQuit(); break;
      case 'play-again': if (handlers.onPlay) handlers.onPlay(); break;
      case 'reload': window.location.reload(); break;
      default: break;
    }
  }

  // ── Settings inputs ────────────────────────────────────────────────────────

  function onSettingEvent(e) {
    const input = e.target instanceof Element ? e.target.closest('[data-setting]') : null;
    if (!input) return;
    const key = input.dataset.setting;
    let partial = null;

    if (key === 'master' || key === 'music' || key === 'sfx') {
      const value = Math.round(Number(input.value) || 0);
      const out = root.querySelector(`[data-output="${key}"]`);
      if (out) out.textContent = String(value);
      partial = { [key]: value };
    } else if (key === 'quality') {
      partial = { quality: input.value };
    } else if (key === 'shake') {
      partial = { shake: !!input.checked };
    } else if (key === 'reducedMotion') {
      partial = { reducedMotion: !!input.checked };
      document.body.classList.toggle('reduced-motion', !!input.checked);
    }

    if (partial && handlers.onSettingsChange) handlers.onSettingsChange(partial);
  }

  // ── Touch buttons (virtual actions) ────────────────────────────────────────

  function releaseTouch(btn, pointerId) {
    if (btn._aq3Pointer !== pointerId) return;
    btn._aq3Pointer = null;
    btn.classList.remove('is-down');
    if (handlers.onVirtual) handlers.onVirtual(btn.dataset.virtual, false);
  }

  function onTouchPointerDown(e) {
    const btn = e.target instanceof Element ? e.target.closest('[data-virtual]') : null;
    if (!btn) return;
    e.preventDefault();
    if (btn._aq3Pointer !== undefined && btn._aq3Pointer !== null) return;
    btn._aq3Pointer = e.pointerId;
    btn.classList.add('is-down');
    document.body.classList.add('is-touch');
    try { btn.setPointerCapture(e.pointerId); } catch { /* optional */ }
    if (handlers.onVirtual) handlers.onVirtual(btn.dataset.virtual, true);
  }

  function onTouchPointerEnd(e) {
    const btn = e.target instanceof Element ? e.target.closest('[data-virtual]') : null;
    if (btn) releaseTouch(btn, e.pointerId);
  }

  // A touch anywhere marks the device as touch-capable (shows the on-screen pad in play).
  function onFirstTouch(e) {
    if (e.pointerType === 'touch') document.body.classList.add('is-touch');
  }

  root.addEventListener('click', onClick);
  root.addEventListener('input', onSettingEvent);
  root.addEventListener('change', onSettingEvent);
  root.addEventListener('contextmenu', (e) => {
    if (e.target instanceof Element && e.target.closest('[data-virtual]')) e.preventDefault();
  });
  if (touch) {
    touch.addEventListener('pointerdown', onTouchPointerDown);
    touch.addEventListener('pointerup', onTouchPointerEnd);
    touch.addEventListener('pointercancel', onTouchPointerEnd);
    touch.addEventListener('lostpointercapture', onTouchPointerEnd);
  }
  window.addEventListener('pointerdown', onFirstTouch, { passive: true });

  show('boot');

  return {
    show,
    hideAll,
    focusScreen,
    isOverlayOpen,
    setBoot,
    setBest,
    setHud,
    setResults,
    announce,
    toast,
    flash,
    applySettings,
    get current() { return current; },
  };
}
