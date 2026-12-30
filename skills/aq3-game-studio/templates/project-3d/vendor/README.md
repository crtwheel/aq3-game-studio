# vendor/ — pinned local libraries

This starter loads Three.js from `vendor/three.module.min.js` through the import
map in `index.html`. Nothing is fetched from a CDN, so the game runs offline and
`studio.mjs check` stays green on its "no external runtime URLs" rule.

Add Three.js once from the game folder (`<skill-dir>` is the folder that holds
`SKILL.md`, for example `~/.agents/skills/aq3-game-studio`):

```bash
node <skill-dir>/scripts/studio.mjs add three
```

That downloads a pinned `three.module.min.js` plus `THREE-LICENSE.txt` into this
folder. Pin **three@0.170.0**: it ships a single-file `build/three.module.min.js`
that this starter targets (the API is r160+; newer three releases split the
build into `three.module.js` + `three.core.js`, so `add three` must either pin
0.170.0 or vendor both files and update the import map). Re-run with `--force`
to change versions, and record the version in `studio/TECHNICAL_PLAN.md`.

Do not edit files in this folder by hand.
