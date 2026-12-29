// assets.js — loads assets/manifest.json and every registered runtime file.
// An empty manifest is valid: the starter runs with zero external assets.
// Missing files are reported once and never crash the game.

function resolvePath(path) {
  try {
    return new URL(path, document.baseURI).href;
  } catch {
    return path;
  }
}

function loadImage(path) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('image failed to load'));
    img.src = resolvePath(path);
  });
}

function loadArrayBuffer(path) {
  return fetch(resolvePath(path))
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.arrayBuffer();
    });
}

export function createAssets() {
  const images = new Map();
  const audioData = new Map();
  const entries = [];
  const failures = [];

  function kindOf(type) {
    const t = String(type || '').toLowerCase();
    if (t === 'image' || t === 'sprite' || t === 'plate' || t === 'texture') return 'image';
    if (t === 'audio' || t === 'music' || t === 'sfx' || t === 'ambience' || t === 'sound') return 'audio';
    return 'other';
  }

  async function loadAll(onProgress) {
    let manifest = { assets: [] };
    try {
      const res = await fetch(resolvePath('assets/manifest.json'), { cache: 'no-store' });
      if (res.ok) {
        manifest = await res.json();
      } else if (res.status !== 404) {
        console.warn(`[aq3] assets/manifest.json returned HTTP ${res.status}`);
      }
    } catch {
      console.warn('[aq3] assets/manifest.json could not be read; running with no external assets');
    }

    const list = Array.isArray(manifest && manifest.assets) ? manifest.assets : [];
    const jobs = [];

    for (const raw of list) {
      if (!raw || !raw.id || !raw.path) {
        failures.push({ id: raw && raw.id ? raw.id : '(missing id)', path: raw && raw.path ? raw.path : '(missing path)', reason: 'invalid manifest entry' });
        continue;
      }
      const kind = kindOf(raw.type);
      const entry = { id: String(raw.id), path: String(raw.path), type: String(raw.type || 'other'), kind, source: raw.source || '', license: raw.license || '' };
      entries.push(entry);
      if (kind === 'image') {
        jobs.push(
          loadImage(entry.path).then(
            (img) => { images.set(entry.id, img); },
            (err) => { failures.push({ id: entry.id, path: entry.path, reason: String(err && err.message ? err.message : err) }); },
          ).finally(() => onProgress && onProgress(entries.length, list.length)),
        );
      } else if (kind === 'audio') {
        jobs.push(
          loadArrayBuffer(entry.path).then(
            (buf) => { audioData.set(entry.id, buf); },
            (err) => { failures.push({ id: entry.id, path: entry.path, reason: String(err && err.message ? err.message : err) }); },
          ).finally(() => onProgress && onProgress(entries.length, list.length)),
        );
      } else {
        onProgress && onProgress(entries.length, list.length);
      }
    }

    await Promise.allSettled(jobs);

    for (const f of failures) console.warn(`[aq3] asset "${f.id}" (${f.path}) was not loaded: ${f.reason}`);
    if (onProgress) onProgress(list.length, list.length);
    return { total: list.length, loaded: entries.length - failures.length, failures };
  }

  return {
    entries,
    failures,
    loadAll,
    image(id) { return images.get(id) || null; },
    audioData(id) { return audioData.get(id) || null; },
  };
}
