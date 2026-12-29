// input.js — actions from keyboard, pointer drag, touch buttons and gamepad.
// Game code never reads raw keys: it reads input.actions and input.pressed().
//
// Actions:
//   steerX    -1 (left) .. +1 (right)
//   climb     -1 (dive)  .. +1 (climb)
//   boost     boolean (Space, Shift, touch BOOST, gamepad RT / A)
//   primary   boolean (Space, gamepad A)
//   secondary boolean (E, gamepad X)
//   pause     edge (Escape, P, gamepad Start)
//   confirm   edge (Enter)
//   back      edge (Escape, gamepad B)
//
// Test hook: input.setVirtual(action, down). Numeric values are accepted for
// steerX and climb; true/false for buttons. Side aliases: steerLeft, steerRight,
// climbUp, climbDown (used by the touch pad).

const KEY_CHANNELS = {
  KeyA: ['left'],
  ArrowLeft: ['left'],
  KeyD: ['right'],
  ArrowRight: ['right'],
  KeyW: ['up'],
  ArrowUp: ['up'],
  KeyS: ['down'],
  ArrowDown: ['down'],
  Space: ['boost', 'primary'],
  ShiftLeft: ['boost'],
  ShiftRight: ['boost'],
  KeyE: ['secondary'],
  Enter: ['confirm'],
  NumpadEnter: ['confirm'],
  Escape: ['pause', 'back'],
  KeyP: ['pause'],
};

const VIRTUAL_CHANNELS = {
  left: 'vleft',
  steerLeft: 'vleft',
  right: 'vright',
  steerRight: 'vright',
  up: 'vup',
  climbUp: 'vup',
  down: 'vdown',
  climbDown: 'vdown',
  boost: 'boost',
  primary: 'primary',
  secondary: 'secondary',
  pause: 'pause',
  confirm: 'confirm',
  back: 'back',
};

const EDGE_ACTIONS = ['boost', 'primary', 'secondary', 'pause', 'confirm', 'back'];

function isInteractive(target) {
  return !!(target && target.closest && target.closest('button, input, select, textarea, a, [contenteditable="true"]'));
}

export function createInput(host, { onFirstGesture } = {}) {
  const held = new Set();
  const virtual = new Set();
  const edges = new Set();
  const explicit = { steerX: null, climb: null };
  const pointerSteer = { value: 0, id: null };
  const pad = { steer: 0, climb: 0, boost: false, primary: false, secondary: false };
  const padPrev = { boost: false, primary: false, secondary: false, pause: false, back: false, connected: false };
  let gestureFired = false;

  const actions = { steerX: 0, climb: 0, boost: false, primary: false, secondary: false };

  function fireGesture() {
    if (gestureFired) return;
    gestureFired = true;
    if (onFirstGesture) onFirstGesture();
  }

  function addEdge(action) {
    if (EDGE_ACTIONS.includes(action)) edges.add(action);
  }

  // `held` stores key codes; a channel is down when any held key maps to it.
  function keyHeld(channel) {
    for (const code of held) {
      const list = KEY_CHANNELS[code];
      if (list && list.includes(channel)) return true;
    }
    return false;
  }

  function recompute() {
    const left = keyHeld('left') || virtual.has('vleft');
    const right = keyHeld('right') || virtual.has('vright');
    const up = keyHeld('up') || virtual.has('vup');
    const down = keyHeld('down') || virtual.has('vdown');
    const keySteer = (right ? 1 : 0) - (left ? 1 : 0);
    const keyClimb = (up ? 1 : 0) - (down ? 1 : 0);

    if (explicit.steerX !== null) actions.steerX = explicit.steerX;
    else if (keySteer !== 0) actions.steerX = keySteer;
    else if (pointerSteer.value !== 0) actions.steerX = pointerSteer.value;
    else actions.steerX = pad.steer;

    if (explicit.climb !== null) actions.climb = explicit.climb;
    else if (keyClimb !== 0) actions.climb = keyClimb;
    else actions.climb = pad.climb;

    actions.boost = keyHeld('boost') || virtual.has('boost') || pad.boost;
    actions.primary = keyHeld('primary') || virtual.has('primary') || pad.primary;
    actions.secondary = keyHeld('secondary') || virtual.has('secondary') || pad.secondary;
  }

  // ── Keyboard ───────────────────────────────────────────────────────────────

  function onKeyDown(e) {
    const list = KEY_CHANNELS[e.code];
    if (!list) return;
    fireGesture();

    const escape = e.code === 'Escape';
    if (isInteractive(e.target) && !escape) {
      // Let focused buttons, sliders and selects handle Space, Enter and arrows.
      return;
    }

    e.preventDefault();
    if (e.repeat) return;

    held.add(e.code);
    for (const channel of list) {
      const isEdge = channel === 'boost' || channel === 'primary' || channel === 'secondary' || channel === 'pause' || channel === 'confirm' || channel === 'back';
      if (isEdge) addEdge(channel);
    }
    recompute();
  }

  function onKeyUp(e) {
    if (!KEY_CHANNELS[e.code]) return;
    held.delete(e.code);
    recompute();
  }

  function clearAll() {
    held.clear();
    virtual.clear();
    Object.keys(explicit).forEach((k) => { explicit[k] = null; });
    pointerSteer.value = 0;
    pointerSteer.id = null;
    pad.steer = 0;
    pad.climb = 0;
    pad.boost = false;
    pad.primary = false;
    pad.secondary = false;
    padPrev.boost = false;
    padPrev.primary = false;
    padPrev.secondary = false;
    padPrev.pause = false;
    padPrev.back = false;
    recompute();
  }

  // ── Pointer drag on the canvas (mouse and touch) ───────────────────────────

  function dragSide(e) {
    const rect = host.getBoundingClientRect();
    return e.clientX - rect.left < rect.width * 0.5 ? -1 : 1;
  }

  function onPointerDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    if (pointerSteer.id !== null) return;
    fireGesture();
    if (e.pointerType === 'touch') document.body.classList.add('is-touch');
    pointerSteer.id = e.pointerId;
    pointerSteer.value = dragSide(e);
    try { host.setPointerCapture(e.pointerId); } catch { /* capture is optional */ }
    recompute();
  }

  function onPointerMove(e) {
    if (pointerSteer.id !== e.pointerId) return;
    pointerSteer.value = dragSide(e);
    recompute();
  }

  function onPointerEnd(e) {
    if (pointerSteer.id !== e.pointerId) return;
    pointerSteer.id = null;
    pointerSteer.value = 0;
    recompute();
  }

  function onVisibility() {
    if (document.visibilityState === 'hidden') clearAll();
  }

  // ── Gamepad ────────────────────────────────────────────────────────────────

  function deadZone(v, dz = 0.22) {
    if (Math.abs(v) < dz) return 0;
    return Math.sign(v) * ((Math.abs(v) - dz) / (1 - dz));
  }

  function poll() {
    const list = typeof navigator.getGamepads === 'function' ? navigator.getGamepads() : [];
    let gp = null;
    for (let i = 0; i < list.length; i++) {
      if (list[i] && list[i].connected) { gp = list[i]; break; }
    }
    if (!gp) {
      if (padPrev.connected) {
        padPrev.connected = false;
        pad.steer = 0;
        pad.climb = 0;
        pad.boost = false;
        pad.primary = false;
        pad.secondary = false;
        recompute();
      }
      return;
    }
    padPrev.connected = true;

    const ax = gp.axes[0] || 0;
    const ay = gp.axes[1] || 0;
    const btn = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed);
    const val = (i) => (gp.buttons[i] ? gp.buttons[i].value : 0);

    pad.steer = deadZone(ax);
    pad.climb = -deadZone(ay); // stick up (negative y) climbs
    const a = btn(0);
    const b = btn(1);
    const x = btn(2);
    const start = btn(9);
    const rt = val(7) > 0.35 || btn(7);
    const rb = btn(5);
    pad.boost = rt || rb || a;
    pad.primary = a;
    pad.secondary = x;

    if (pad.boost && !padPrev.boost) addEdge('boost');
    if (pad.primary && !padPrev.primary) addEdge('primary');
    if (pad.secondary && !padPrev.secondary) addEdge('secondary');
    if (start && !padPrev.pause) { fireGesture(); addEdge('pause'); }
    if (b && !padPrev.back) { fireGesture(); addEdge('back'); }
    padPrev.boost = pad.boost;
    padPrev.primary = pad.primary;
    padPrev.secondary = pad.secondary;
    padPrev.pause = start;
    padPrev.back = b;
    recompute();
  }

  // ── Virtual actions (touch buttons and the test hook) ──────────────────────

  function setVirtual(action, down = true) {
    if (action === 'steerX' || action === 'climb') {
      if (down === false || down === 0 || down === null) {
        explicit[action] = null;
      } else {
        const n = typeof down === 'number' ? Math.max(-1, Math.min(1, down)) : 1;
        explicit[action] = n;
      }
      recompute();
      return;
    }
    const channel = VIRTUAL_CHANNELS[action];
    if (!channel) return;
    const on = typeof down === 'number' ? down > 0 : !!down;
    const had = virtual.has(channel);
    if (on) virtual.add(channel);
    else virtual.delete(channel);
    if (on && !had) addEdge(action);
    recompute();
  }

  /** Edge read: true once after the press, then cleared. */
  function pressed(action) {
    if (!edges.has(action)) return false;
    edges.delete(action);
    return true;
  }

  host.addEventListener('pointerdown', onPointerDown);
  host.addEventListener('pointermove', onPointerMove);
  host.addEventListener('pointerup', onPointerEnd);
  host.addEventListener('pointercancel', onPointerEnd);
  host.addEventListener('lostpointercapture', onPointerEnd);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', clearAll);
  document.addEventListener('visibilitychange', onVisibility);

  recompute();

  return {
    actions,
    pressed,
    setVirtual,
    poll,
    clearAll,
    destroy() {
      host.removeEventListener('pointerdown', onPointerDown);
      host.removeEventListener('pointermove', onPointerMove);
      host.removeEventListener('pointerup', onPointerEnd);
      host.removeEventListener('pointercancel', onPointerEnd);
      host.removeEventListener('lostpointercapture', onPointerEnd);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearAll);
      document.removeEventListener('visibilitychange', onVisibility);
    },
  };
}
