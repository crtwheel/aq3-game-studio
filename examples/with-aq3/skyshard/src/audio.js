// audio.js — Web Audio manager: gesture unlock, master/music/sfx buses, loops, SFX pool.
// Every call is safe before unlock and safe for cues that are not in the manifest.
//
//   const audio = createAudio(assets);
//   audio.unlock();                        // call on the first user gesture
//   audio.setVolumes({ master: 0.8, music: 0.6, sfx: 0.8 });
//   audio.playMusic('music_theme');        // looped, crossfaded, no-op if the cue is missing
//   audio.playAmbience('amb_wind');        // second loop on the music bus, quieter, lower on pause
//   audio.stopMusic(0.4);
//   audio.sfx('shard', { pitch: 1.05 });   // one-shot from the pool (plays even with music off)

const MAX_VOICES = 12;

export function createAudio(assets) {
  const volumes = { master: 0.8, music: 0.6, sfx: 0.8 };

  let ctx = null;
  let masterBus = null;
  let musicBus = null;
  let sfxBus = null;

  let wantedMusic = null;
  let musicId = null;
  let musicSource = null;
  let musicGain = null;

  let wantedAmb = null;
  let ambId = null;
  let ambSource = null;
  let ambGain = null;

  let ducked = false;
  let suspended = false;
  let activeVoices = 0;

  const decoded = new Map();
  const decoding = new Set();

  function clamp01(v) {
    const n = Number(v);
    if (!Number.isFinite(n)) return 0;
    return Math.min(1, Math.max(0, n));
  }

  function ensureContext() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
    } catch {
      ctx = null;
      return null;
    }
    masterBus = ctx.createGain();
    musicBus = ctx.createGain();
    sfxBus = ctx.createGain();
    musicBus.connect(masterBus);
    sfxBus.connect(masterBus);
    masterBus.connect(ctx.destination);
    applyVolumes();
    return ctx;
  }

  function applyVolumes() {
    if (!ctx) return;
    const t = ctx.currentTime;
    masterBus.gain.setTargetAtTime(volumes.master * 0.9, t, 0.02);
    // Ambience rides the music bus at source level (its own gain node, 0.55), so it
    // follows the Music slider and the pause duck without extra buses.
    musicBus.gain.setTargetAtTime(volumes.music * 0.55 * (ducked ? 0.55 : 1), t, 0.05);
    sfxBus.gain.setTargetAtTime(volumes.sfx * 0.85, t, 0.02);
  }

  // Decode lazily; the decoded buffer is cached by cue id.
  function getBuffer(id) {
    if (decoded.has(id)) return decoded.get(id);
    if (!ctx || decoding.has(id)) return null;
    const data = assets && assets.audioData ? assets.audioData(id) : null;
    if (!data) return null;
    decoding.add(id);
    try {
      const pending = ctx.decodeAudioData(data.slice(0));
      if (pending && typeof pending.then === 'function') {
        pending
          .then((buffer) => {
            decoded.set(id, buffer);
            decoding.delete(id);
            if (wantedMusic === id && !musicSource) startMusic(id);
            if (wantedAmb === id && !ambSource) startAmbience(id);
          })
          .catch(() => {
            decoding.delete(id);
            console.warn(`[aq3] audio cue "${id}" could not be decoded`);
          });
      } else {
        decoding.delete(id);
      }
    } catch {
      decoding.delete(id);
    }
    return null;
  }

  function fadeOutCurrent(fade) {
    if (!ctx || !musicSource) return;
    const src = musicSource;
    const gain = musicGain;
    musicSource = null;
    musicGain = null;
    const t = ctx.currentTime;
    const dur = Math.max(0.03, fade);
    try {
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(0.0001, t + dur);
      src.stop(t + dur + 0.05);
    } catch {
      /* already stopped */
    }
  }

  function startMusic(id) {
    if (!ctx) return;
    const buffer = getBuffer(id);
    if (!buffer) return;
    if (musicSource && musicId === id) return;
    fadeOutCurrent(0.5);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const gain = ctx.createGain();
    const t = ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(1, t + 0.6);
    src.connect(gain);
    gain.connect(musicBus);
    src.start();
    musicSource = src;
    musicGain = gain;
    musicId = id;
  }

  function playMusic(id, { fade = 0.6 } = {}) {
    if (!id) return;
    wantedMusic = id;
    if (!ctx) return; // starts on unlock()
    const current = musicSource;
    if (current && musicId === id) return;
    if (fade !== 0.5) fadeOutCurrent(fade);
    startMusic(id);
  }

  function stopMusic(fade = 0.4) {
    wantedMusic = null;
    musicId = null;
    fadeOutCurrent(fade);
  }

  function fadeOutAmbience(fade) {
    if (!ctx || !ambSource) return;
    const src = ambSource;
    const gain = ambGain;
    ambSource = null;
    ambGain = null;
    const t = ctx.currentTime;
    const dur = Math.max(0.03, fade);
    try {
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(0.0001, t + dur);
      src.stop(t + dur + 0.05);
    } catch {
      /* already stopped */
    }
  }

  function startAmbience(id) {
    if (!ctx) return;
    const buffer = getBuffer(id);
    if (!buffer) return;
    if (ambSource && ambId === id) return;
    fadeOutAmbience(0.6);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const gain = ctx.createGain();
    const t = ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.55, t + 1.0);
    src.connect(gain);
    gain.connect(musicBus);
    src.start();
    ambSource = src;
    ambGain = gain;
    ambId = id;
  }

  /** Second, quieter loop on the music bus (wind, fire, room tone). */
  function playAmbience(id, { fade = 0.6 } = {}) {
    if (!id) return;
    wantedAmb = id;
    if (!ctx) return; // starts on unlock()
    if (ambSource && ambId === id) return;
    if (fade !== 0.5) fadeOutAmbience(fade);
    startAmbience(id);
  }

  function stopAmbience(fade = 0.5) {
    wantedAmb = null;
    ambId = null;
    fadeOutAmbience(fade);
  }

  // Fallback: one bright synthetic blip when no shard cue is registered.
  function synthPickup(pitch) {
    if (!ctx || activeVoices >= MAX_VOICES) return;
    try {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const p = Math.max(0.5, Math.min(2.5, Number(pitch) || 1));
      osc.type = 'sine';
      osc.frequency.setValueAtTime(740 * p, t);
      osc.frequency.exponentialRampToValueAtTime(1180 * p, t + 0.11);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.16, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      osc.connect(gain);
      gain.connect(sfxBus);
      activeVoices++;
      osc.onended = () => {
        activeVoices = Math.max(0, activeVoices - 1);
        try { gain.disconnect(); } catch { /* ignore */ }
      };
      osc.start(t);
      osc.stop(t + 0.18);
    } catch {
      /* audio output unavailable */
    }
  }

  function sfx(id, { pitch = 1, volume = 1 } = {}) {
    if (!id) return;
    if (!ctx) return; // no gesture yet: stay silent, never queue sounds
    const buffer = getBuffer(id);
    if (!buffer) {
      const hasCue = !!(assets && assets.audioData && assets.audioData(id));
      if (id === 'shard' && !hasCue) synthPickup(pitch);
      return;
    }
    if (activeVoices >= MAX_VOICES) return;
    try {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const rate = Math.max(0.5, Math.min(2, Number(pitch) || 1));
      src.playbackRate.value = rate;
      const gain = ctx.createGain();
      gain.gain.value = Math.max(0, Math.min(1.5, Number(volume) || 1));
      src.connect(gain);
      gain.connect(sfxBus);
      activeVoices++;
      src.onended = () => {
        activeVoices = Math.max(0, activeVoices - 1);
        try { gain.disconnect(); } catch { /* ignore */ }
      };
      src.start();
    } catch {
      /* audio output unavailable */
    }
  }

  function unlock() {
    const c = ensureContext();
    if (!c) return;
    if (!suspended && c.state === 'suspended') c.resume().catch(() => {});
    if (assets && assets.entries) {
      for (const entry of assets.entries) {
        if (entry.kind === 'audio') getBuffer(entry.id);
      }
    }
    if (wantedMusic && !musicSource) startMusic(wantedMusic);
    if (wantedAmb && !ambSource) startAmbience(wantedAmb);
  }

  function setVolumes(next = {}) {
    if (next.master !== undefined) volumes.master = clamp01(next.master);
    if (next.music !== undefined) volumes.music = clamp01(next.music);
    if (next.sfx !== undefined) volumes.sfx = clamp01(next.sfx);
    applyVolumes();
  }

  function getVolumes() {
    return { ...volumes };
  }

  function setDucked(value) {
    ducked = !!value;
    applyVolumes();
  }

  function suspend() {
    suspended = true;
    if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {});
  }

  function resume() {
    suspended = false;
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  return {
    unlock,
    playMusic,
    stopMusic,
    playAmbience,
    stopAmbience,
    sfx,
    setVolumes,
    getVolumes,
    setDucked,
    suspend,
    resume,
    get unlocked() { return !!ctx && ctx.state === 'running'; },
  };
}
