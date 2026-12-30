// input.js — game actions from keyboard, mouse, touch and gamepad.
// Game code reads actions (moveX, moveY, pressed('dash')...), never raw keys.

const ACTIONS = ['primary', 'secondary', 'dash', 'pause', 'confirm', 'back'];
const DIRECTIONS = ['left', 'right', 'up', 'down'];
const KEY_ACTIONS = {
  Space: ['primary', 'confirm'],
  KeyW: ['primary'],
  ArrowUp: ['primary'],
  Enter: ['confirm'],
  KeyJ: ['primary'],
  ShiftLeft: ['dash'],
  ShiftRight: ['dash'],
  KeyK: ['dash'],
  KeyE: ['secondary'],
  KeyQ: ['secondary'],
  Backspace: ['back'],
};
const MOVE_KEYS = {
  KeyW: 'up', ArrowUp: 'up',
  KeyS: 'down', ArrowDown: 'down',
  KeyA: 'left', ArrowLeft: 'left',
  KeyD: 'right', ArrowRight: 'right',
};

function isTextEntry(target) {
  if (!(target instanceof Element)) return false;
  if (target.closest('textarea, select, [contenteditable="true"]')) return true;
  const input = target.closest('input');
  if (!input) return false;
  const type = (input.getAttribute('type') || 'text').toLowerCase();
  return !['range', 'checkbox', 'radio', 'button', 'submit', 'reset', 'color'].includes(type);
}

function isInteractive(target) {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest('button, a, summary, input, select, textarea, [role="button"]'));
}

function deadzone(value, zone) {
  const mag = Math.abs(value);
  if (mag < zone) return 0;
  const sign = value < 0 ? -1 : 1;
  return sign * Math.min(1, (mag - zone) / (1 - zone));
}

export function createInput(canvas, options = {}) {
  const { onFirstGesture = () => {}, width = 480, height = 270 } = options;

  // ── State exposed to game code ─────────────────────────────────────────────
  let moveX = 0;
  let moveY = 0;
  let aimX = 1;
  let aimY = 0;
  let playActive = false;
  let touchSeen = false;
  const coarse = window.matchMedia ? window.matchMedia('(pointer: coarse)') : { matches: false };

  const down = { primary: false, secondary: false, dash: false, pause: false, confirm: false, back: false };
  const edges = { primary: false, secondary: false, dash: false, pause: false, confirm: false, back: false };
  const kbHeld = { primary: 0, secondary: 0, dash: 0, pause: 0, confirm: 0, back: 0 };
  const kbMove = { left: false, right: false, up: false, down: false };
  const virtual = { primary: false, secondary: false, dash: false, pause: false, confirm: false, back: false };
  const virtualDir = { left: false, right: false, up: false, down: false };
  const pointerHeld = { primary: false, secondary: false };
  const touchHeld = { primary: false, secondary: false, dash: false };
  const codeActions = new Map(); // physical key code -> actions it is holding
  const pointer = { active: false, x: width / 2, y: height / 2 };
  const touch = { x: 0, y: 0 };

  function edge(name) {
    if (name in edges) edges[name] = true;
  }

  // ── Keyboard ───────────────────────────────────────────────────────────────

  function onKeyDown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (typeof e.code !== 'string' || e.code === 'Tab') return;
    onFirstGesture();

    const typing = isTextEntry(e.target);
    const interactive = !typing && isInteractive(e.target);

    // Pause and back always work outside text fields, even when a button has focus.
    if (!typing && (e.code === 'Escape' || e.code === 'KeyP')) {
      e.preventDefault();
      if (!e.repeat && !codeActions.has(e.code)) {
        const acts = e.code === 'Escape' ? ['pause', 'back'] : ['pause'];
        codeActions.set(e.code, acts);
        for (const a of acts) {
          kbHeld[a] += 1;
          edge(a);
        }
      }
      return;
    }
    if (typing || interactive) return; // buttons, sliders and text fields keep native keys

    const dir = MOVE_KEYS[e.code];
    const acts = KEY_ACTIONS[e.code];
    if (!dir && !acts) return;
    e.preventDefault();
    if (e.repeat || codeActions.has(e.code)) return;

    if (dir) {
      kbMove[dir] = true;
      codeActions.set(e.code, []);
    }
    if (acts) {
      codeActions.set(e.code, acts);
      for (const a of acts) {
        kbHeld[a] += 1;
        edge(a);
      }
    }
  }

  function onKeyUp(e) {
    const acts = codeActions.get(e.code);
    if (!acts) return;
    codeActions.delete(e.code);
    const dir = MOVE_KEYS[e.code];
    if (dir) kbMove[dir] = false;
    for (const a of acts) kbHeld[a] = Math.max(0, kbHeld[a] - 1);
  }

  // ── Mouse / pen on the canvas ──────────────────────────────────────────────

  function toLogical(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / Math.max(1, r.width)) * width,
      y: ((e.clientY - r.top) / Math.max(1, r.height)) * height,
    };
  }

  function onPointerMove(e) {
    if (e.pointerType === 'touch') return;
    const p = toLogical(e);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.active = true;
  }

  function onPointerDown(e) {
    onFirstGesture();
    if (e.pointerType === 'touch') {
      if (!touchSeen) {
        touchSeen = true;
        refreshTouchLayer();
      }
      return;
    }
    if (!playActive) return;
    const p = toLogical(e);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.active = true;
    if (e.button === 0) {
      e.preventDefault();
      pointerHeld.primary = true;
      edge('primary');
    } else if (e.button === 2) {
      e.preventDefault();
      pointerHeld.secondary = true;
      edge('secondary');
    }
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      /* pointer capture is optional */
    }
  }

  function onPointerUp(e) {
    if (e.pointerType === 'touch') return;
    pointerHeld.primary = false;
    pointerHeld.secondary = false;
  }

  function onContextMenu(e) {
    if (e.target === canvas || layer.contains(e.target)) e.preventDefault();
  }

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerleave', () => {
    if (!pointerHeld.primary && !pointerHeld.secondary) pointer.active = false;
  });
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  window.addEventListener('contextmenu', onContextMenu);

  // ── Touch controls: left stick + two real buttons ──────────────────────────

  const layer = document.createElement('div');
  layer.className = 'touch-layer';
  layer.hidden = true;
  layer.innerHTML =
    '<div class="touch-stick" aria-hidden="true"><div class="touch-stick-base"><div class="touch-stick-knob"></div></div></div>' +
    '<div class="touch-actions">' +
    '<button type="button" class="touch-btn touch-btn-dash" data-touch="dash" aria-label="Dash">Dash</button>' +
    '<button type="button" class="touch-btn touch-btn-primary" data-touch="primary" aria-label="Jump">Jump</button>' +
    '</div>';
  (document.getElementById('app') || document.body).appendChild(layer);

  const stickEl = layer.querySelector('.touch-stick');
  const stickBase = layer.querySelector('.touch-stick-base');
  const stickKnob = layer.querySelector('.touch-stick-knob');
  let stickId = null;
  let stickOx = 0;
  let stickOy = 0;
  const STICK_RADIUS = 48;
  const STICK_DEAD = 12;

  function resetStick() {
    stickId = null;
    touch.x = 0;
    touch.y = 0;
    stickBase.classList.remove('is-on');
    stickKnob.style.transform = 'translate(-50%, -50%)';
  }

  stickEl.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || !playActive || stickId !== null) return;
    e.preventDefault();
    onFirstGesture();
    stickId = e.pointerId;
    try {
      stickEl.setPointerCapture(e.pointerId);
    } catch {
      /* optional */
    }
    const rect = stickEl.getBoundingClientRect();
    stickOx = e.clientX - rect.left;
    stickOy = e.clientY - rect.top;
    stickBase.style.left = `${stickOx}px`;
    stickBase.style.top = `${stickOy}px`;
    stickBase.classList.add('is-on');
    stickKnob.style.transform = 'translate(-50%, -50%)';
  });

  stickEl.addEventListener('pointermove', (e) => {
    if (e.pointerId !== stickId) return;
    const rect = stickEl.getBoundingClientRect();
    let dx = e.clientX - rect.left - stickOx;
    let dy = e.clientY - rect.top - stickOy;
    const len = Math.hypot(dx, dy) || 1;
    if (len > STICK_RADIUS) {
      dx *= STICK_RADIUS / len;
      dy *= STICK_RADIUS / len;
    }
    stickKnob.style.transform = `translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px))`;
    const mag = Math.hypot(dx, dy);
    if (mag < STICK_DEAD) {
      touch.x = 0;
      touch.y = 0;
    } else {
      const n = Math.min(1, (mag - STICK_DEAD) / (STICK_RADIUS - STICK_DEAD));
      touch.x = (dx / mag) * n;
      touch.y = (dy / mag) * n;
    }
  });

  const endStick = (e) => {
    if (e.pointerId === stickId) resetStick();
  };
  stickEl.addEventListener('pointerup', endStick);
  stickEl.addEventListener('pointercancel', endStick);
  stickEl.addEventListener('lostpointercapture', endStick);

  layer.querySelectorAll('[data-touch]').forEach((btn) => {
    const action = btn.dataset.touch;
    const release = () => {
      touchHeld[action] = false;
      btn.classList.remove('is-down');
    };
    btn.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return;
      e.preventDefault();
      onFirstGesture();
      try {
        btn.setPointerCapture(e.pointerId);
      } catch {
        /* optional */
      }
      if (!touchHeld[action]) edge(action);
      touchHeld[action] = true;
      btn.classList.add('is-down');
    });
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('lostpointercapture', release);
  });

  function refreshTouchLayer() {
    const on = playActive && (coarse.matches || touchSeen);
    layer.hidden = !on;
    document.documentElement.classList.toggle('is-touch', coarse.matches || touchSeen);
  }

  // ── Gamepad (standard mapping) ─────────────────────────────────────────────

  let padMoveX = 0;
  let padMoveY = 0;
  let padAimX = 0;
  let padAimY = 0;
  let padHeld = { primary: false, secondary: false, dash: false, pause: false, confirm: false };

  function pollGamepad() {
    let pad = null;
    if (typeof navigator.getGamepads === 'function') {
      const pads = navigator.getGamepads();
      for (let i = 0; i < pads.length; i += 1) {
        if (pads[i] && pads[i].connected) {
          pad = pads[i];
          break;
        }
      }
    }
    const next = { primary: false, secondary: false, dash: false, pause: false, confirm: false };
    if (!pad) {
      padMoveX = 0;
      padMoveY = 0;
      padAimX = 0;
      padAimY = 0;
      padHeld = next;
      return;
    }
    const btn = (i) => Boolean(pad.buttons[i] && (pad.buttons[i].pressed || pad.buttons[i].value > 0.5));
    let mx = deadzone(pad.axes[0] || 0, 0.22);
    let my = deadzone(pad.axes[1] || 0, 0.22);
    if (btn(14)) mx = -1;
    if (btn(15)) mx = 1;
    if (btn(12)) my = -1;
    if (btn(13)) my = 1;
    const len = Math.hypot(mx, my);
    if (len > 1) {
      mx /= len;
      my /= len;
    }
    padMoveX = mx;
    padMoveY = my;
    const rx = deadzone(pad.axes[2] || 0, 0.3);
    const ry = deadzone(pad.axes[3] || 0, 0.3);
    const rl = Math.hypot(rx, ry);
    padAimX = rl > 0.01 ? rx / rl : 0;
    padAimY = rl > 0.01 ? ry / rl : 0;
    next.primary = btn(0) || btn(5); // A / RB
    next.confirm = btn(0);
    next.dash = btn(2) || btn(4); // X / LB
    next.secondary = btn(3); // Y
    next.pause = btn(9); // Start
    for (const a of ACTIONS) {
      if (next[a] && !padHeld[a]) edge(a);
    }
    padHeld = next;
  }

  // ── Public API ─────────────────────────────────────────────────────────────

  function update() {
    pollGamepad();
    for (const a of ACTIONS) {
      down[a] = kbHeld[a] > 0 || virtual[a] || Boolean(pointerHeld[a]) || Boolean(touchHeld[a]) || padHeld[a];
    }
    let mx = (kbMove.right ? 1 : 0) - (kbMove.left ? 1 : 0) + (virtualDir.right ? 1 : 0) - (virtualDir.left ? 1 : 0) + touch.x + padMoveX;
    let my = (kbMove.down ? 1 : 0) - (kbMove.up ? 1 : 0) + (virtualDir.down ? 1 : 0) - (virtualDir.up ? 1 : 0) + touch.y + padMoveY;
    const len = Math.hypot(mx, my);
    if (len > 1) {
      mx /= len;
      my /= len;
    }
    moveX = mx;
    moveY = my;

    if (Math.hypot(padAimX, padAimY) > 0.01) {
      aimX = padAimX;
      aimY = padAimY;
    } else if (pointer.active) {
      const dx = pointer.x - width / 2;
      const dy = pointer.y - height / 2;
      const l = Math.hypot(dx, dy);
      if (l > 1) {
        aimX = dx / l;
        aimY = dy / l;
      }
    }
  }

  function clearHeld() {
    for (const a of ACTIONS) {
      kbHeld[a] = 0;
      virtual[a] = false;
      edges[a] = false;
    }
    for (const d of DIRECTIONS) virtualDir[d] = false;
    for (const [code, acts] of codeActions) {
      const dir = MOVE_KEYS[code];
      if (dir) kbMove[dir] = false;
      void acts;
    }
    codeActions.clear();
    kbMove.left = kbMove.right = kbMove.up = kbMove.down = false;
    pointerHeld.primary = pointerHeld.secondary = false;
    touchHeld.primary = touchHeld.secondary = touchHeld.dash = false;
    padMoveX = padMoveY = padAimX = padAimY = 0;
    padHeld = { primary: false, secondary: false, dash: false, pause: false, confirm: false };
    layer.querySelectorAll('.is-down').forEach((b) => b.classList.remove('is-down'));
    resetStick();
  }

  function setVirtual(action, isDown) {
    const flag = Boolean(isDown);
    if (DIRECTIONS.includes(action)) {
      virtualDir[action] = flag;
      return true;
    }
    if (!ACTIONS.includes(action)) return false;
    const was = virtual[action];
    virtual[action] = flag;
    if (flag && !was) edge(action);
    return true;
  }

  function setPlayActive(active) {
    const next = Boolean(active);
    if (next === playActive) {
      refreshTouchLayer();
      return;
    }
    playActive = next;
    if (!playActive) clearHeld();
    refreshTouchLayer();
  }

  function endStep() {
    for (const a of ACTIONS) edges[a] = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', clearHeld);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearHeld();
  });
  refreshTouchLayer();

  return {
    get moveX() { return moveX; },
    get moveY() { return moveY; },
    get aimX() { return aimX; },
    get aimY() { return aimY; },
    get down() { return down; },
    get pointer() { return pointer; },
    get touchMode() { return touchSeen || coarse.matches; },
    pressed: (name) => Boolean(edges[name]),
    update,
    endStep,
    clearHeld,
    setVirtual,
    setPlayActive,
  };
}
