#!/usr/bin/env node
// Install (or check) the AQ-3 Game Studio skill in a host's skills folder.
// Usage:
//   node tools/install.mjs                 copy into the first skills folder found
//   node tools/install.mjs --target <dir>  copy into <dir>/aq3-game-studio
//   node tools/install.mjs --check         verify an installed copy matches this repo
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..');
const SRC = path.join(REPO, 'skills', 'aq3-game-studio');
const arg = (name) => { const i = process.argv.indexOf(name); return i >= 0 ? process.argv[i + 1] : null; };
const has = (name) => process.argv.includes(name);

function listFiles(dir, base = dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) listFiles(full, base, out);
    else if (e.isFile()) out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out.sort();
}

if (!fs.existsSync(path.join(SRC, 'SKILL.md'))) { console.error('Skill folder missing: ' + SRC); process.exit(1); }
const home = os.homedir();
const candidates = [
  path.join(home, '.agents', 'skills'), path.join(home, '.claude', 'skills'),
  path.join(home, '.codex', 'skills'), path.join(home, '.grok', 'skills'),
];
const targetRoot = arg('--target') ? path.resolve(arg('--target')) : (candidates.find((d) => fs.existsSync(d)) || candidates[0]);
const dest = path.join(targetRoot, 'aq3-game-studio');
const files = listFiles(SRC);

if (has('--check')) {
  const missing = files.filter((f) => !fs.existsSync(path.join(dest, f)));
  const differ = files.filter((f) => fs.existsSync(path.join(dest, f)) && !fs.readFileSync(path.join(dest, f)).equals(fs.readFileSync(path.join(SRC, f))));
  if (!missing.length && !differ.length) { console.log(`OK: ${dest} matches the repo (${files.length} files).`); process.exit(0); }
  console.error(`Installed copy differs: ${missing.length} missing, ${differ.length} changed (${dest}). Re-run install.`);
  process.exit(1);
}

for (const f of files) {
  const to = path.join(dest, f.split('/').join(path.sep));
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(path.join(SRC, f.split('/').join(path.sep)), to);
}
console.log(`Installed aq3-game-studio (${files.length} files) to ${dest}`);
console.log('Restart or reload your agent so it picks up the new skill. Check it with: node tools/install.mjs --check' + (arg('--target') ? ' --target ' + arg('--target') : ''));
