#!/usr/bin/env node
// AQ-3 Game Studio — zero-dependency studio CLI.
// Commands: doctor | new <dir> [--2d|--3d] [--title T] | add three [dir] | check [dir] | serve [dir] | board [dir]
import { spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = path.resolve(HERE, '..');
const TEMPLATES = path.join(SKILL_DIR, 'templates');
const VERSION = '1.1.0';
const THREE_VERSION = '0.170.0';

const TEXT_EXT = new Set(['.md', '.html', '.css', '.js', '.mjs', '.json', '.txt', '.svg', '.webmanifest', '.yml', '.yaml']);
const SHIPPED_EXT = new Set(['.html', '.css', '.js', '.mjs', '.svg']);
const NOT_RUNTIME_DIRS = new Set(['.git', 'node_modules', 'vendor', 'studio', 'docs', 'qa', 'licenses', 'screenshots', '.aq3']);
const SCAN_SKIP_DIRS = new Set(['.git', 'node_modules', 'vendor', 'qa', '.aq3', '__pycache__']);
const ASSET_TYPES = new Set(['sprite', 'sheet', 'plate', 'keyart', 'tilemap', 'tiles', 'font', 'ui', 'icon', 'fx', 'music', 'sfx', 'ambience', 'model', 'texture', 'video', 'audio', 'image', 'other']);

// ---------------------------------------------------------------- utilities
function parseArgs(argv) {
  const flags = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) { flags[key] = next; i++; } else { flags[key] = true; }
    } else flags._.push(a);
  }
  return flags;
}
function walk(dir, skipDirs = new Set(), out = []) {
  let entries = [];
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    if (e.name.startsWith('.')) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { if (!skipDirs.has(e.name)) walk(full, skipDirs, out); }
    else if (e.isFile()) out.push(full);
  }
  return out;
}
const rel = (root, f) => path.relative(root, f).split(path.sep).join('/');
const read = (f) => fs.readFileSync(f, 'utf8');
const isText = (f) => TEXT_EXT.has(path.extname(f).toLowerCase());
const C = { red: (s) => `\x1b[31m${s}\x1b[0m`, green: (s) => `\x1b[32m${s}\x1b[0m`, yellow: (s) => `\x1b[33m${s}\x1b[0m`, dim: (s) => `\x1b[2m${s}\x1b[0m`, bold: (s) => `\x1b[1m${s}\x1b[0m` };

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d);
    else if (e.isFile()) fs.copyFileSync(s, d);
  }
}
function slugify(s) {
  return String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'game';
}
function titleize(s) { return slugify(s).split('-').map((w) => w ? w[0].toUpperCase() + w.slice(1) : w).join(' '); }
function today() { return new Date().toISOString().slice(0, 10); }
function fillTokens(file, tokens) {
  if (!isText(file)) return;
  const src = read(file);
  const out = src.replace(/\{\{([A-Z0-9_]+)\}\}/g, (m, k) => (Object.prototype.hasOwnProperty.call(tokens, k) ? tokens[k] : m));
  if (out !== src) fs.writeFileSync(file, out);
}

// ---------------------------------------------------------------- new
function cmdNew(args) {
  const target = path.resolve(args._[0] || '');
  if (!args._[0]) { console.error('Usage: studio.mjs new <dir> [--2d|--platformer|--3d] [--title "My Game"] [--force]'); process.exit(1); }
  const is3d = Boolean(args['3d']) && !args['2d'] && !args['platformer'];
  const isPlatformer = Boolean(args['platformer']) && !args['2d'] && !args['3d'];
  const kind = is3d ? '3d' : isPlatformer ? 'platformer' : '2d';
  const starter = path.join(TEMPLATES, `project-${kind}`);
  if (!fs.existsSync(starter)) { console.error(`Starter template missing: ${starter}`); process.exit(1); }
  if (fs.existsSync(target) && fs.readdirSync(target).length && !args.force) {
    console.error(`Folder is not empty: ${target}\nUse --force to write into it anyway.`); process.exit(1);
  }
  const title = typeof args.title === 'string' ? args.title : titleize(path.basename(target));
  const slug = slugify(path.basename(target));
  const tokens = {
    TITLE: title, SLUG: slug, DATE: today(),
    STACK: is3d ? 'Three.js (WebGL2)' : isPlatformer ? 'Canvas 2D platformer (480x270)' : 'Canvas 2D (480x270)',
  };
  copyDir(starter, target);
  copyDir(path.join(TEMPLATES, 'studio'), path.join(target, 'studio'));
  const readmeSrc = fs.existsSync(path.join(starter, 'README.md')) ? path.join(starter, 'README.md') : path.join(TEMPLATES, 'README.md');
  fs.copyFileSync(readmeSrc, path.join(target, 'README.md'));
  for (const f of walk(target, new Set())) fillTokens(f, tokens);
  const cli = path.join(HERE, 'studio.mjs');
  console.log(C.green(`Created ${kind.toUpperCase()} project: ${target}`));
  console.log(`  Title: ${title}   Slug: ${slug}   Date: ${tokens.DATE}`);
  console.log(`  Starter: ${kind}   Save keys: aq3.${slug}.save.v1 / aq3.${slug}.settings.v1`);
  console.log('  Next (studio CLI: ' + cli + '):');
  if (is3d) console.log('    1. node "' + cli + '" add three   (vendors Three.js ' + THREE_VERSION + ' into vendor/)');
  console.log('    ' + (is3d ? '2' : '1') + '. node "' + cli + '" serve . --port 3000');
  console.log('    ' + (is3d ? '3' : '2') + '. Read studio/STATE.md and fill studio/GAME_BRIEF.md first.');
}

// ---------------------------------------------------------------- add three
async function fetchOk(url) {
  const res = await fetch(url, { redirect: 'follow' });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res;
}
async function cmdAdd(args) {
  if (args._[0] !== 'three') { console.error('Usage: studio.mjs add three [dir] [--version 0.170.0]'); process.exit(1); }
  const dir = path.resolve(args._[1] || '.');
  const version = typeof args.version === 'string' ? args.version.replace(/^v/, '') : THREE_VERSION;
  const vendor = path.join(dir, 'vendor');
  fs.mkdirSync(vendor, { recursive: true });
  const bases = [`https://unpkg.com/three@${version}`, `https://cdn.jsdelivr.net/npm/three@${version}`];
  let js = null, baseUsed = '', errors = [];
  for (const base of bases) {
    try {
      const res = await fetchOk(`${base}/build/three.module.min.js`);
      const text = await res.text();
      if (text.length < 200000 || !/three/i.test(text.slice(0, 4000))) throw new Error('downloaded file does not look like three.module.min.js');
      js = text; baseUsed = base; break;
    } catch (e) { errors.push(String(e.message || e)); }
  }
  if (!js) { console.error('Could not download Three.js ' + version + ':\n  ' + errors.join('\n  ')); process.exit(1); }
  let license = '';
  for (const base of [baseUsed, ...bases]) {
    try { license = await (await fetchOk(`${base}/LICENSE`)).text(); break; } catch { /* try next */ }
  }
  fs.writeFileSync(path.join(vendor, 'three.module.min.js'), js);
  if (license) fs.writeFileSync(path.join(vendor, 'THREE-LICENSE.txt'), license.trim() + '\n');
  fs.writeFileSync(path.join(vendor, 'THREE-VERSION.txt'), `three@${version}\nsource: ${baseUsed}/build/three.module.min.js\n`);
  console.log(C.green(`Vendored three@${version} into ${path.relative(process.cwd(), vendor) || '.'}/`));
  console.log(`  three.module.min.js  ${(js.length / 1024).toFixed(0)} KB`);
  console.log(`  THREE-LICENSE.txt    ${license ? 'written' : C.yellow('missing (download three@' + version + '/LICENSE manually)')}`);
}

// ---------------------------------------------------------------- serve
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.wasm': 'application/wasm',
  '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.webmanifest': 'application/manifest+json', '.map': 'application/json',
};
function cmdServe(args) {
  const dir = path.resolve(args._[0] || '.');
  const port = Number(args.port || process.env.PORT || 3000);
  const host = typeof args.host === 'string' ? args.host : '127.0.0.1';
  if (!fs.existsSync(path.join(dir, 'index.html'))) { console.error(`No index.html in ${dir}`); process.exit(1); }
  const server = createServer((req, res) => {
    try {
      const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      let file = path.normalize(path.join(dir, urlPath));
      if (!file.startsWith(dir)) { res.writeHead(403); res.end('Forbidden'); return; }
      if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
      if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Not found: ' + urlPath); return;
      }
      const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
      if (req.method === 'HEAD') { res.end(); return; }
      fs.createReadStream(file).pipe(res);
    } catch (e) { res.writeHead(500, { 'Content-Type': 'text/plain' }); res.end('Server error: ' + e.message); }
  });
  server.on('error', (e) => { console.error(`Serve failed: ${e.message}`); process.exit(1); });
  server.listen(port, host, () => {
    console.log(C.green(`AQ-3 studio serving ${dir}`));
    console.log(`  http://localhost:${port}/  ${C.dim('(Ctrl+C to stop)')}`);
  });
}

// ---------------------------------------------------------------- board
function cmdBoard(args) {
  const dir = path.resolve(args._[0] || '.');
  const file = path.join(dir, 'studio', 'TASK_BOARD.md');
  if (!fs.existsSync(file)) { console.error('No studio/TASK_BOARD.md in ' + dir); process.exit(1); }
  let section = '', done = 0, total = 0;
  const rows = [];
  for (const line of read(file).split(/\r?\n/)) {
    const h = line.match(/^##\s+(.*)/);
    if (h) { section = h[1].trim(); rows.push({ section, done: 0, total: 0 }); continue; }
    const t = line.match(/^\s*- \[([ xX])\]\s+(.*)/);
    if (t) {
      const ok = t[1].toLowerCase() === 'x'; done += ok ? 1 : 0; total++;
      const row = rows[rows.length - 1] || (rows.push({ section: '(top)', done: 0, total: 0 }), rows[rows.length - 1]);
      row.total++; if (ok) row.done++;
      console.log(`${ok ? C.green('[x]') : '[ ]'} ${t[2].slice(0, 110)}`);
    }
  }
  console.log('');
  for (const r of rows) if (r.total) console.log(`  ${r.section.padEnd(40)} ${r.done}/${r.total}`);
  const pct = total ? Math.round((done / total) * 100) : 0;
  console.log(C.bold(`  Progress: ${done}/${total} (${pct}%)`));
}

// ---------------------------------------------------------------- check
function cmdCheck(args) {
  const root = path.resolve(args._[0] || '.');
  const fails = [], warns = [], notes = [];
  const fail = (code, msg) => fails.push({ code, msg });
  const warn = (code, msg) => warns.push({ code, msg });
  const wip = Boolean(args.wip);

  if (!fs.existsSync(path.join(root, 'index.html'))) { console.error(`Not a game folder (no index.html): ${root}`); process.exit(1); }

  const allFiles = walk(root, SCAN_SKIP_DIRS);
  const runtimeFiles = allFiles.filter((f) => {
    const r = rel(root, f);
    const first = r.split('/')[0];
    if (r.split('/').some((p) => NOT_RUNTIME_DIRS.has(p))) return false;
    return SHIPPED_EXT.has(path.extname(f).toLowerCase());
  });
  const indexFile = path.join(root, 'index.html');
  const indexSrc = read(indexFile);

  // 1. tokens (runtime files always fail; docs and README may stay open under --wip)
  for (const f of allFiles) {
    if (!isText(f)) continue;
    const src = read(f);
    const m = src.match(/\{\{[^{}\n]{1,60}\}\}/g);
    if (!m) continue;
    const r = rel(root, f);
    const isDoc = /\.md$/i.test(f) || r.startsWith('studio/');
    const msg = `${r} still has unfilled tokens: ${[...new Set(m)].slice(0, 6).join(', ')}${m.length > 6 ? ' …' : ''}`;
    if (wip && isDoc) warn('TOKEN', msg); else fail('TOKEN', msg);
  }

  // 2. placeholders in shipped files
  const PLACE = /\b(TODO|FIXME|TBD|XXX|lorem ipsum|coming soon|not implemented|placeholder)\b/i;
  for (const f of runtimeFiles) {
    const lines = read(f).split(/\r?\n/);
    lines.forEach((line, i) => {
      const m = line.match(PLACE);
      if (m) fail('PLACEHOLDER', `${rel(root, f)}:${i + 1} contains "${m[1]}"`);
    });
  }
  if (PLACE.test(indexSrc)) { /* already reported above */ }

  // 3. external runtime URLs
  const URL_PATTERNS = [
    /<(?:script|link|img|audio|video|source|iframe|embed)[^>]+(?:src|href)\s*=\s*["']https?:\/\//i,
    /url\(\s*["']?https?:\/\//i,
    /\bimport\s+(?:[^'"]+\s+from\s+)?["']https?:\/\//i,
    /\bfetch\(\s*["'`]https?:\/\//i,
    /new\s+Audio\(\s*["']https?:\/\//i,
  ];
  for (const f of runtimeFiles) {
    const lines = read(f).split(/\r?\n/);
    lines.forEach((line, i) => {
      if (URL_PATTERNS.some((re) => re.test(line))) fail('EXTERNAL_URL', `${rel(root, f)}:${i + 1} loads a remote URL at runtime; download the file and list it in assets/manifest.json`);
    });
  }

  // 4. manifest
  const manifestFile = path.join(root, 'assets', 'manifest.json');
  let manifest = null;
  if (!fs.existsSync(manifestFile)) fail('MANIFEST', 'assets/manifest.json is missing');
  else {
    try { manifest = JSON.parse(read(manifestFile)); } catch (e) { fail('MANIFEST', 'assets/manifest.json is not valid JSON: ' + e.message); }
  }
  const assets = Array.isArray(manifest?.assets) ? manifest.assets : null;
  const manifestPaths = new Map();
  if (manifest && !assets) fail('MANIFEST', 'assets/manifest.json must contain an "assets" array');
  if (assets) {
    const ids = new Set();
    assets.forEach((a, i) => {
      const label = a && a.id ? `asset "${a.id}"` : `asset #${i + 1}`;
      if (!a || typeof a !== 'object') { fail('MANIFEST', `${label}: not an object`); return; }
      if (!a.id || typeof a.id !== 'string') fail('MANIFEST', `${label}: missing id`);
      else if (ids.has(a.id)) fail('MANIFEST', `${label}: duplicate id`); else ids.add(a.id);
      if (!a.path || typeof a.path !== 'string') fail('MANIFEST', `${label}: missing path`);
      else {
        const p = a.path.replace(/^\.\//, '');
        if (p.startsWith('/') || p.split('/').includes('..')) fail('MANIFEST', `${label}: path must be relative and inside the project (${a.path})`);
        else {
          const abs = path.join(root, p.split('/').join(path.sep));
          if (!fs.existsSync(abs)) fail('MANIFEST', `${label}: file not found: ${a.path}`);
          else if (fs.statSync(abs).size === 0) fail('MANIFEST', `${label}: file is empty: ${a.path}`);
          else manifestPaths.set(p, a.id);
        }
      }
      if (!ASSET_TYPES.has(String(a.type || '').toLowerCase())) fail('MANIFEST', `${label}: type "${a.type}" not in the allowed list (${[...ASSET_TYPES].join(', ')})`);
      const src = String(a.source || '').trim();
      if (src.length < 3 || /^(unknown|todo|tbd|placeholder|n\/a|none)$/i.test(src)) fail('MANIFEST', `${label}: needs a real "source" (tool + method)`);
      const lic = String(a.license || '').trim();
      if (lic.length < 2 || /^(unknown|todo|tbd|placeholder|none)$/i.test(lic)) fail('MANIFEST', `${label}: needs a real "license"`);
    });
  }

  // 5. asset references in runtime code must be registered
  const codeStrings = runtimeFiles.map((f) => ({ f, src: read(f) }));
  const referenced = new Map(); // path -> first file
  for (const { f, src } of codeStrings) {
    const re = /["'(`=\s,]((?:\.\/)?assets\/[A-Za-z0-9_\-./]+\.(?:png|jpe?g|webp|gif|svg|mp3|ogg|wav|m4a|json|glb|gltf|woff2?|ttf|fnt|tmx|tsx|txt))/g;
    let m;
    while ((m = re.exec(src))) {
      const p = m[1].replace(/^\.\//, '');
      if (p === 'assets/manifest.json' || p.endsWith('.md')) continue;
      if (!referenced.has(p)) referenced.set(p, rel(root, f));
    }
  }
  for (const [p, where] of referenced) {
    if (!manifestPaths.has(p)) {
      // allow files provided by libraries under assets/ only if listed; otherwise fail
      fail('UNREGISTERED', `${where} references ${p}, but it is not in assets/manifest.json${fs.existsSync(path.join(root, p)) ? '' : ' (and the file does not exist)'}`);
    }
  }
  const allCode = codeStrings.map((c) => c.src).join('\n') + '\n' + indexSrc;
  const quotedId = (s) => allCode.includes(`'${s}'`) || allCode.includes(`"${s}"`) || allCode.includes('`' + s + '`');
  for (const [p, id] of manifestPaths) {
    if (!referenced.has(p) && p !== 'assets/manifest.json') {
      if (quotedId(id)) continue; // loaded by manifest id, e.g. assets.sprite('hero') / audio.sfx('hit')
      const isAudio = /\.(mp3|ogg|wav|m4a)$/i.test(p);
      warn('UNUSED_ASSET', `asset "${id}" (${p}) is not referenced by path in runtime code${isAudio ? ' (audio may be loaded by id — confirm it is wired)' : ''}`);
    }
  }

  // 6. entry checks
  if (!/<title>[^<]*\S[^<]*<\/title>/i.test(indexSrc)) fail('ENTRY', 'index.html needs a non-empty <title>');
  if (!/<meta[^>]+name=["']viewport["']/i.test(indexSrc)) fail('ENTRY', 'index.html needs <meta name="viewport" ...>');
  if (!/<canvas/i.test(indexSrc)) warn('ENTRY', 'index.html has no <canvas> (fine for DOM-only games; check it is intended)');
  if (!/data-aq3=["']start["']/.test(indexSrc + '\n' + codeStrings.map((c) => c.src).join('\n'))) warn('HOOK', 'no data-aq3="start" start button found (QA scripts look for it)');

  // 7. studio docs
  const docsDir = path.join(root, 'studio');
  const required = ['GAME_BRIEF', 'GAME_DESIGN', 'ART_BIBLE', 'TECHNICAL_PLAN', 'AUDIO_SHEET', 'STATE', 'TASK_BOARD', 'QA_REPORT'];
  for (const d of required) {
    const f = path.join(docsDir, d + '.md');
    if (!fs.existsSync(f)) fail('DOCS', `studio/${d}.md is missing`);
    else if (read(f).trim().length < 200) fail('DOCS', `studio/${d}.md is too short to be real (${read(f).trim().length} chars)`);
  }

  // 8. QA gate rows
  const qaFile = path.join(docsDir, 'QA_REPORT.md');
  if (fs.existsSync(qaFile)) {
    const qa = read(qaFile);
    const rows = new Map();
    for (const line of qa.split(/\r?\n/)) {
      const m = line.match(/^\|\s*(G[0-8])\b[^|]*\|\s*([^|]*?)\s*\|\s*([^|]*?)\s*\|\s*$/);
      if (m) rows.set(m[1], { status: m[2].trim().toUpperCase(), evidence: m[3].trim() });
    }
    for (let i = 0; i <= 8; i++) {
      const g = 'G' + i;
      const r = rows.get(g);
      if (!r) fail('QA_GATE', `QA_REPORT.md has no table row for ${g}`);
      else if (r.status !== 'PASS') {
        const msg = `${g} is ${r.status || 'empty'}, not PASS`;
        if (wip && (r.status === 'PENDING' || r.status === 'FAIL')) warn('QA_GATE', msg + ' (--wip: open gates do not fail yet)');
        else fail('QA_GATE', msg);
      } else if (r.evidence.length < 8) fail('QA_GATE', `${g} is PASS but has no evidence (need 8+ characters)`);
    }
    for (const sec of ['Verified', 'Partial', 'Unverified']) {
      if (!new RegExp(`^##\\s+${sec}\\b`, 'mi').test(qa)) warn('QA_REPORT', `QA_REPORT.md has no "## ${sec}" section`);
    }
    // scorecard (qa-gates.md §6): release needs average >= 4.0 and no criterion below 3
    const avgM = qa.match(/Average:\s*\**\s*([0-9]+(?:\.[0-9]+)?)\s*\/\s*5/i);
    const lowCrit = [];
    const scStart = qa.search(/^##\s+Scorecard\b/mi);
    if (scStart >= 0) {
      const scBody = qa.slice(scStart).split(/^##\s+/m).slice(1).join('\n## ');
      const scOnly = scBody.split(/\n##\s+/)[0] || '';
      for (const line of scOnly.split(/\r?\n/)) {
        const m = line.match(/^\|\s*([^|*\s][^|]*?)\s*\|\s*([0-5](?:\.[0-9])?)\s*(?:\/\s*5)?\s*\|/);
        if (m) { const v = Number(m[2]); if (v < 3) lowCrit.push(`${m[1].trim()} ${v}/5`); }
      }
    }
    if (!avgM) warn('QA_SCORECARD', 'QA_REPORT.md has no scorecard average ("Average: N.N / 5", qa-gates.md §6); run the scorecard before sign-off');
    else {
      const avg = Number(avgM[1]);
      if (avg < 4.0 || lowCrit.length) {
        const msg = `scorecard average ${avg.toFixed(1)}/5${lowCrit.length ? `, below 3: ${lowCrit.join(', ')}` : ''} — sign-off needs average >= 4.0 and no criterion below 3`;
        if (wip) warn('QA_SCORECARD', msg + ' (--wip)'); else fail('QA_SCORECARD', msg);
      }
    }
  }
  if (!fs.existsSync(path.join(docsDir, 'POLISH_LOG.md'))) warn('POLISH_LOG', 'studio/POLISH_LOG.md is missing (record the three-pass polish protocol from aaa-craft.md)');

  // 9. heuristics (warnings only)
  if (/aq3\.starter|Star Gather|Sun Skiff|A tiny starter world|AQ-3 starter ·|a small AQ-3 starter/i.test(allCode)) warn('STARTER_TEXT', 'runtime files still contain starter demo text or keys (starter2d/3d, "Star Gather", "Sun Skiff", "A tiny starter world"); replace them');
  if (!/reducedMotion|prefers-reduced-motion/.test(allCode)) warn('A11Y', 'no reduced-motion handling found in runtime code');
  if (!/localStorage/.test(allCode)) warn('SAVE', 'no localStorage use found (best score / settings should persist)');
  if (!/pointerdown|touchstart|pointermove/.test(allCode)) warn('INPUT', 'no pointer/touch handlers found in runtime code');
  if (!/Escape|"Esc"|'Esc'/.test(allCode)) warn('INPUT', 'no Escape pause handler found in runtime code');

  // 10. budgets
  let assetBytes = 0;
  for (const p of manifestPaths.keys()) { try { assetBytes += fs.statSync(path.join(root, p)).size; } catch { /* reported above */ } }
  if (assetBytes > 14 * 1024 * 1024) warn('SIZE', `manifest assets total ${(assetBytes / 1048576).toFixed(1)} MB (> 14 MB); compress or downscale`);
  const codeLines = codeStrings.reduce((n, c) => n + c.src.split('\n').length, 0);
  notes.push(`${runtimeFiles.length} runtime files, ${codeLines} code lines, ${assets ? assets.length : 0} manifest assets, ${(assetBytes / 1024).toFixed(0)} KB of assets`);

  // report
  console.log(C.bold(`AQ-3 studio check — ${path.basename(root)}`));
  for (const n of notes) console.log('  ' + C.dim(n));
  for (const w of warns) console.log('  ' + C.yellow('WARN ') + `${w.code}: ${w.msg}`);
  for (const f of fails) console.log('  ' + C.red('FAIL ') + `${f.code}: ${f.msg}`);
  if (fails.length === 0) console.log(C.green(`PASS — 0 failures, ${warns.length} warning${warns.length === 1 ? '' : 's'}`));
  else console.log(C.red(`FAIL — ${fails.length} failure${fails.length === 1 ? '' : 's'}, ${warns.length} warning${warns.length === 1 ? '' : 's'}`));
  if (args.json) console.log(JSON.stringify({ pass: fails.length === 0, fails, warns, notes }));
  process.exit(fails.length ? 1 : 0);
}

// ---------------------------------------------------------------- doctor
function findBrowser() {
  const home = os.homedir();
  const candidates = [
    path.join(home, '.cache/ms-playwright'), '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    path.join(process.cwd(), '.qa-tools'), path.join(process.cwd(), 'node_modules', 'playwright'),
  ];
  for (const c of candidates) { try { if (fs.existsSync(c)) return c.replace(home, '~'); } catch { /* keep looking */ } }
  return null;
}
function cmdDoctor() {
  const has = (bin, argv) => { try { const r = spawnSync(bin, argv, { encoding: 'utf8', timeout: 15000 }); return r.status === 0 ? (r.stdout || '').trim().split('\n')[0].trim() : null; } catch { return null; } };
  const line = (label, value, ok) => console.log(`  ${(ok ? C.green('OK  ') : C.yellow('MISS'))} ${label.padEnd(22)} ${value || ''}`);
  console.log(C.bold('AQ-3 studio doctor'));
  line('node', process.version, true);
  let py = null, pyv = has('python3', ['--version']);
  if (pyv) py = 'python3'; else { pyv = has('python', ['--version']); if (pyv) py = 'python'; }
  line('python', pyv || 'not found — media_prep.py needs Python 3.10+', Boolean(pyv));
  if (py) {
    const pil = has(py, ['-c', 'import PIL, numpy; print("Pillow " + PIL.__version__ + ", numpy " + numpy.__version__)']);
    line('Pillow + numpy', pil || 'missing — run: ' + py + ' -m pip install --user Pillow numpy', Boolean(pil));
  }
  const ff = has('ffmpeg', ['-version']);
  line('ffmpeg', ff || 'not found — audio trim/loop/normalize steps are skipped', Boolean(ff));
  const gitv = has('git', ['--version']);
  line('git', gitv || 'not found (optional)', Boolean(gitv));
  const browser = findBrowser();
  line('browser (QA)', browser || 'no local Chromium found — use your host browser tool, or install Playwright (qa-gates.md §3)', Boolean(browser));

  console.log(C.bold('\n  Specialist skills found on this machine'));
  const home = os.homedir();
  const dirs = ['.agents/skills', '.claude/skills', '.codex/skills', '.grok/skills', 'skills', path.join(home, '.agents/skills'), path.join(home, '.claude/skills'), path.join(home, '.codex/skills'), path.join(home, '.grok/skills'), path.join(home, '.config/skills')].map((d) => path.resolve(d));
  const wanted = ['generate2dsprite', 'video2dsprite', 'generate2dmap', 'generate2dmedia', 'codeart2d', 'pixelfx', 'blender-modeling', 'blender-materials', 'aq3-game-studio'];
  for (const name of wanted) {
    let found = null;
    for (const d of dirs) {
      const p = path.join(d, name, 'SKILL.md');
      if (fs.existsSync(p)) { found = p; break; }
    }
    line(name, found ? found.replace(home, '~') : 'not installed here', Boolean(found));
  }
  console.log(C.bold('\n  Routes'));
  console.log('  Images: use your host generate_image tool, or generate2dsprite / generate2dmap / generate2dmedia when installed, or codeart2d.');
  console.log('  FX:     pixelfx when installed; otherwise generated FX sheets or code effects (pixelfx ships MIT-licensed presets).');
  console.log('  3D:     blender-modeling + blender-materials when installed; otherwise procedural Three.js geometry from the 3D playbook.');
  console.log('  Audio:  use your host music/SFX tools (generate music, generate SFX), or the sound skill when installed.');
  console.log('  Video:  video2dsprite (frame animation from a master still) when installed.');
  console.log('  Full routing table: references/department-map.md');
}

// ---------------------------------------------------------------- main
const argv = process.argv.slice(2);
const cmd = argv[0];
const rest = argv.slice(1);
const args = parseArgs(rest);
if (!cmd || cmd === 'help' || cmd === '--help' || cmd === '-h') {
  console.log(`AQ-3 Game Studio CLI v${VERSION}
Usage:
  studio.mjs doctor                       check tools and specialist skills on this machine
  studio.mjs new <dir> --2d|--platformer|--3d [--title "Name"] [--force]
  studio.mjs add three [dir] [--version ${THREE_VERSION}]
  studio.mjs check [dir] [--json] [--wip]  release gate (docs, manifest, placeholders, QA rows, scorecard)
                                          --wip: open PENDING/FAIL gates and scorecard gaps warn instead of fail
  studio.mjs serve [dir] [--port 3000] [--host 0.0.0.0]
  studio.mjs board [dir]                  task board progress`);
} else if (cmd === 'new') cmdNew(args);
else if (cmd === 'add') await cmdAdd(args);
else if (cmd === 'check') cmdCheck(args);
else if (cmd === 'serve') cmdServe(args);
else if (cmd === 'board') cmdBoard(args);
else if (cmd === 'doctor') cmdDoctor();
else if (cmd === 'version' || cmd === '--version') console.log(VERSION);
else { console.error(`Unknown command: ${cmd}. Run: studio.mjs help`); process.exit(1); }
