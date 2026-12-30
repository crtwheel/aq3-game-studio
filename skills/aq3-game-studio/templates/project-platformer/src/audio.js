// audio.js — one AudioContext, master / music / sfx buses, looped music and a
// small one-shot pool. Missing cues are silent no-ops (the game never breaks
// because a sound failed). main.js may synthesise a fallback with synth().

const SYNTH = {
  click: { type: 'triangle', freq: 760, to: 520, dur: 0.06, gain: 0.1 },
  back: { type: 'triangle', freq: 520, to: 380, dur: 0.07, gain: 0.09 },
  jump: { type: 'triangle', freq: 330, to: 620, dur: 0.12, gain: 0.16 },
  land: { type: 'sine', freq: 160, to: 80, dur: 0.09, gain: 0.14 },
  dash: { type: 'triangle', freq: 520, to: 190, dur: 0.14, gain: 0.14 },
  shard: { type: 'sine', freq: 880, to: 1760, dur: 0.2, gain: 0.18 },
  creak: { type: 'square', freq: 190, to: 150, dur: 0.08, gain: 0.06 },
  crumble: { type: 'square', freq: 150, to: 60, dur: 0.18, gain: 0.08 },
  death: { type: 'sawtooth', freq: 300, to: 70, dur: 0.32, gain: 0.16 },
  respawn: { type: 'sine', freq: 420, to: 840, dur: 0.18, gain: 0.1 },
  clear: { type: 'triangle', freq: 587, to: 1175, dur: 0.24, gain: 0.16 },
  win: { type: 'triangle', freq: 523, to: 1047, dur: 0.5, gain: 0.2 },
  lose: { type: 'sine', freq: 330, to: 110, dur: 0.6, gain: 0.18 },
  tick: { type: 'triangle', freq: 980, to: 760, dur: 0.035, gain: 0.07 },
};

const MAX_VOICES = 12;

export function createAudio(assets) {
  let ctx = null;
  let master = null;
  let musicBus = null;
  let sfxBus = null;
  let musicSrc = null;
  let musicGain = null;
  let musicFilter = null;
  let intensity = 1;
  let currentMusic = null;
  let ambSrc = null;
  let ambGain = null;
  let currentAmb = null;
  const buffers = new Map();
  const voices = [];
  const volumes = { master: 0.8, music: 0.6, sfx: 0.8 };
  const curve = (v) => {
    const c = Math.max(0, Math.min(1, Number(v) || 0));
    return c * c;
  };

  function applyVolumes() {
    if (!ctx) return;
    const t = ctx.currentTime;
    master.gain.setTargetAtTime(curve(volumes.master), t, 0.02);
    musicBus.gain.setTargetAtTime(curve(volumes.music), t, 0.02);
    sfxBus.gain.setTargetAtTime(curve(volumes.sfx), t, 0.02);
  }

  function decodeAll() {
    if (!ctx || typeof assets.listAudio !== 'function') return;
    for (const id of assets.listAudio()) {
      if (buffers.has(id)) continue;
      const data = assets.audioData(id);
      if (!data) continue;
      // decodeAudioData detaches its input, so hand it a copy.
      ctx.decodeAudioData(data.slice(0)).then((buffer) => {
        buffers.set(id, buffer);
        if (currentMusic === id && !musicSrc) startMusic(id, buffer);
        if (currentAmb === id && !ambSrc) startAmbience(id, buffer);
      }).catch((err) => console.warn('[aq3] could not decode audio cue:', id, err));
    }
  }

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        ctx = new AC();
      } catch {
        ctx = null;
        return null;
      }
      master = ctx.createGain();
      musicBus = ctx.createGain();
      sfxBus = ctx.createGain();
      // The music bus runs through a low-pass that opens as the tower wakes up
      // (see setMusicIntensity): warm and closed on the low floors, open at the top.
      musicFilter = ctx.createBiquadFilter();
      musicFilter.type = 'lowpass';
      musicFilter.Q.value = 0.7;
      musicFilter.frequency.value = intensity >= 1 ? 20000 : 900;
      musicBus.connect(musicFilter);
      musicFilter.connect(master);
      sfxBus.connect(master);
      master.connect(ctx.destination);
      applyVolumes();
      decodeAll();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function unlock() {
    ensure();
  }

  function startMusic(id, buffer) {
    if (!ctx || !buffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, now + 0.5);
    src.connect(gain);
    gain.connect(musicBus);
    src.start(now);
    musicSrc = src;
    musicGain = gain;
  }

  function stopMusic(fade = 0.4) {
    const src = musicSrc;
    const gain = musicGain;
    musicSrc = null;
    musicGain = null;
    currentMusic = null;
    if (!ctx || !src || !gain) return;
    const now = ctx.currentTime;
    const f = Math.max(0.03, fade);
    try {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0, now + f);
      src.stop(now + f + 0.04);
    } catch {
      /* already stopped */
    }
    src.onended = () => {
      try {
        gain.disconnect();
      } catch {
        /* already disconnected */
      }
    };
  }

  function playMusic(id) {
    if (!id) return;
    // Music never creates the AudioContext by itself: a user gesture unlocks
    // audio first (see unlock / sfx / synth), so the browser stays quiet on boot.
    if (!ctx) return;
    if (currentMusic === id && musicSrc) return;
    // A cue this project does not have keeps whatever is already playing.
    const known = buffers.has(id) || (typeof assets.listAudio === 'function' && assets.listAudio().includes(id));
    if (!known) return;
    stopMusic(0.25);
    currentMusic = id;
    const buffer = buffers.get(id);
    if (buffer) startMusic(id, buffer);
    // Otherwise decodeAll() starts it as soon as the buffer is ready.
  }

  function startAmbience(id, buffer) {
    if (!ctx || !buffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.7, now + 0.8);
    src.connect(gain);
    gain.connect(musicBus);
    src.start(now);
    ambSrc = src;
    ambGain = gain;
  }

  function stopAmbience(fade = 0.3) {
    const src = ambSrc;
    const gain = ambGain;
    ambSrc = null;
    ambGain = null;
    currentAmb = null;
    if (!ctx || !src || !gain) return;
    const now = ctx.currentTime;
    const f = Math.max(0.03, fade);
    try {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0, now + f);
      src.stop(now + f + 0.04);
    } catch {
      /* already stopped */
    }
  }

  function playAmbience(id) {
    if (!ctx || !id) return;
    if (currentAmb === id && ambSrc) return;
    const known = buffers.has(id) || (typeof assets.listAudio === 'function' && assets.listAudio().includes(id));
    if (!known) return;
    stopAmbience(0.25);
    currentAmb = id;
    const buffer = buffers.get(id);
    if (buffer) startAmbience(id, buffer);
  }

  function pruneVoices() {
    if (!ctx) return;
    const now = ctx.currentTime;
    while (voices.length > 0 && voices[0].end <= now) voices.shift();
  }

  function sfx(id, opts = {}) {
    const pitch = Math.max(0.5, Math.min(2.5, Number(opts.pitch) || 1));
    const volume = Math.max(0, Math.min(1.5, opts.volume === undefined ? 1 : Number(opts.volume) || 0));
    if (!ensure()) return false;
    const buffer = buffers.get(id);
    if (!buffer) return false;
    pruneVoices();
    if (voices.length >= MAX_VOICES) return false;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = pitch;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    src.connect(gain);
    gain.connect(sfxBus);
    const voice = { src, end: ctx.currentTime + buffer.duration / pitch + 0.05 };
    voices.push(voice);
    src.onended = () => {
      const i = voices.indexOf(voice);
      if (i >= 0) voices.splice(i, 1);
      try {
        gain.disconnect();
      } catch {
        /* already disconnected */
      }
    };
    src.start();
    return true;
  }

  /** Starter fallback sounds for when no audio asset exists for a cue. */
  function synth(name, opts = {}) {
    const rec = SYNTH[name];
    if (!rec) return false;
    const pitch = Math.max(0.5, Math.min(2.5, Number(opts.pitch) || 1));
    const volume = Math.max(0, Math.min(1.5, opts.volume === undefined ? 1 : Number(opts.volume) || 0));
    if (!ensure() || !rec) return false;
    const t0 = ctx.currentTime + 0.005;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = rec.type;
    osc.frequency.setValueAtTime(rec.freq * pitch, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, rec.to * pitch), t0 + rec.dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, rec.gain * volume), t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + rec.dur);
    osc.connect(gain);
    gain.connect(sfxBus);
    osc.start(t0);
    osc.stop(t0 + rec.dur + 0.03);
    osc.onended = () => {
      try {
        gain.disconnect();
      } catch {
        /* already disconnected */
      }
    };
    return true;
  }

  /** Duck the music under a stinger: -3 dB over 0.4 s, then back over 0.6 s (D52). */
  function duckMusic(depth = 0.7) {
    if (!ctx || !musicGain) return;
    const now = ctx.currentTime;
    try {
      musicGain.gain.cancelScheduledValues(now);
      musicGain.gain.setValueAtTime(musicGain.gain.value, now);
      musicGain.gain.linearRampToValueAtTime(depth, now + 0.4);
      musicGain.gain.linearRampToValueAtTime(1, now + 1.0);
    } catch {
      /* already stopped */
    }
  }

  /** 0 = closed (900 Hz low-pass, low floors), 1 = open (20 kHz, top floors / title / results). */
  function setMusicIntensity(k, ramp = 1.5) {
    intensity = Number(k) >= 1 ? 1 : 0;
    if (!ctx || !musicFilter) return;
    const now = ctx.currentTime;
    const target = intensity >= 1 ? 20000 : 900;
    try {
      musicFilter.frequency.cancelScheduledValues(now);
      musicFilter.frequency.setTargetAtTime(target, now, Math.max(0.05, ramp / 3));
    } catch {
      musicFilter.frequency.value = target;
    }
  }

  function setVolumes(partial = {}) {
    for (const key of ['master', 'music', 'sfx']) {
      if (typeof partial[key] === 'number' && Number.isFinite(partial[key])) {
        volumes[key] = Math.max(0, Math.min(1, partial[key]));
      }
    }
    applyVolumes();
  }

  function suspend() {
    if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {});
  }

  function resume() {
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  return {
    unlock,
    playMusic,
    stopMusic,
    playAmbience,
    stopAmbience,
    sfx,
    synth,
    has: (id) => buffers.has(id),
    setVolumes,
    setMusicIntensity,
    duckMusic,
    getMusicIntensity: () => intensity,
    getMusicCutoff: () => (ctx && musicFilter ? Math.round(musicFilter.frequency.value) : null),
    getVolumes: () => ({ ...volumes }),
    suspend,
    resume,
  };
}
