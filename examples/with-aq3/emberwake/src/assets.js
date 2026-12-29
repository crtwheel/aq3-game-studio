// assets.js — loads assets/manifest.json and every file it lists.
// Images are decoded here; audio stays as ArrayBuffer until audio.js decodes it.
// An empty manifest (the starter's default) is valid and costs nothing.

export function createAssets() {
  const images = new Map();
  const audioData = new Map();
  const failures = [];
  let loaded = 0;
  let total = 0;

  function resolve(relativePath) {
    return new URL(relativePath, document.baseURI).href;
  }

  async function loadImage(entry) {
    const img = new Image();
    img.decoding = 'async';
    img.src = resolve(entry.path);
    if (typeof img.decode === 'function') {
      await img.decode();
    } else {
      await new Promise((ok, bad) => {
        img.onload = ok;
        img.onerror = () => bad(new Error('image failed to load'));
      });
    }
    images.set(entry.id, img);
  }

  async function loadAudio(entry) {
    const res = await fetch(resolve(entry.path));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    audioData.set(entry.id, await res.arrayBuffer());
  }

  async function loadAll(onProgress) {
    let manifest = { assets: [] };
    try {
      const res = await fetch(resolve('assets/manifest.json'), { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const parsed = await res.json();
      if (parsed && Array.isArray(parsed.assets)) manifest = parsed;
    } catch (err) {
      failures.push({ path: 'assets/manifest.json', error: String((err && err.message) || err) });
    }

    const entries = manifest.assets.filter((a) => a && typeof a.id === 'string' && typeof a.path === 'string');
    total = entries.length + 1;
    loaded = 1;
    if (typeof onProgress === 'function') onProgress(loaded, total);

    await Promise.allSettled(
      entries.map(async (entry) => {
        try {
          if (entry.type === 'audio' || entry.type === 'music' || entry.type === 'sfx' || /\.(mp3|ogg|wav|m4a)$/i.test(entry.path)) {
            await loadAudio(entry);
          } else {
            await loadImage(entry);
          }
        } catch (err) {
          failures.push({ path: entry.path, error: String((err && err.message) || err) });
        } finally {
          loaded += 1;
          if (typeof onProgress === 'function') onProgress(loaded, total);
        }
      }),
    );

    loaded = total;
    if (typeof onProgress === 'function') onProgress(loaded, total);
    if (failures.length > 0) console.warn('[aq3] some assets could not be loaded:', failures);
    return { loaded, total, failures };
  }

  return {
    loadAll,
    /** Decoded HTMLImageElement for an image id, or null. */
    sprite: (id) => images.get(id) || null,
    /** Raw bytes for an audio id, or null. */
    audioData: (id) => audioData.get(id) || null,
    /** Ids of every audio file that loaded (handed to audio.js for decoding). */
    listAudio: () => Array.from(audioData.keys()),
    get failures() {
      return failures;
    },
  };
}
