# Art Bible — Emberwake

## 1. Look in one line

A cozy dark-fantasy night watch in crisp 480×270 pixel art: indigo snow, an aurora sky, standing stones and one small amber fire that everything else is lit by.
- Look recipe (art-direction.md): HD pixel art (480×270, 32–48 colour palette-locked plates, 10–24 colour sprites)
- Three reference images or games (principles only, no copying): campfire-in-snow fantasy illustration (light pooling on snow), 16-bit top-down action RPGs (sprite scale and feet anchors), modern pixel-art roguelites (readable telegraphed attacks)
- Banned here: neon/cyberpunk palettes, pure black shadows, blurred or anti-aliased upscales, high-saturation reds except danger tells, outlined UI text without contrast

## 2. Palette (hex, locked)

| Role | Hex | Use |
| --- | --- | --- |
| Deep background | `#0a0f28` | night sky, vignette, letterbox, canvas fallback |
| Mid background | `#1c2756` | pine silhouettes, far snow, HUD panel bases |
| Ground / mid tone | `#8f9fd0` | snow shadow, stone, keeper cloak mid |
| Light / highlight cool | `#dfe7ff` | lit snow, stars, primary text |
| Accent warm 1 | `#ffb24a` | ember mid, lantern glow, primary buttons, flare |
| Accent warm 2 | `#ffe2a6` | hottest core, highlights, score numbers |
| Danger / enemy accent | `#ff6856` | brute telegraphs, low warmth, damage |
| Cold magic accent | `#6fe3e0` | wisp body, bolts, gloomling eyes, combo-neutral info |
| Ink (text on light) | `#0a0d1c` | text shadows, outlines, dark creature bodies |

Rules: 60 % indigo family, 30 % snow/stone family, 10 % amber accents. The player is the only warm-cloaked figure; enemies are cold violet/teal except the brute's red tell. Check grayscale: warm ember and Keeper read bright against snow mid-tones; enemies read dark; wisp glows bright teal so it never mixes with fire.

## 3. Light and shape

- Light source(s): the Last Ember at (241, 199) — additive amber/gold glows flicker at 9.3 Hz and pool over the fire ring; sprites keep their own painted lighting.
- Shape language: hero = rounded cloak and hood, soft glow (warm, small); Gloomling = squat blob with bright eyes (sharp, cold); Wisp = tall teardrop flame (cold teal); Brute = wide horned mass with jagged amber cracks (heavy, sharp); pickups = tiny bright sparks.
- Edge rule: sprites are keyed with premultiplied resize, alpha cut at 0.42 (soft edges kept for the wisp) and quantised to 10–24 colours; the whole frame uses whole-pixel positions and nearest-neighbour scaling only.
- Detail budget: focal object 60 % of detail (Keeper, ember, Brute), midground 30 % (other enemies, cinders), background 10 % (plate).

## 4. Type and UI

- Display font: ui-serif / Georgia / Times New Roman serif stack (bundled-less, system); body/UI font: system-ui sans stack; numbers: ui-monospace stack.
- UI panel style: deep indigo gradient panels (#161d3d → #10162f), 1 px #2b3566 border, 14–20 px radius, amber gradient primary button, one primary action per screen.
- HUD style: dark translucent pills with blur, cream tabular numerals, amber meters; four clusters only (warmth top-left, night top-centre, score + combo + pause top-right, ability meters + hint bottom).
- Touch controls style: translucent circular stick zone and two round buttons (Flare 82 px, Dash 62 px) in amber outline, shown on coarse pointers or after first touch.

## 5. Asset list (sizes are in the game's logical units)

| Asset id | What | Size on screen | Source plan | Status |
| --- | --- | --- | --- | --- |
| `keeper` | Lantern Keeper, hooded with staff lantern | 30×46, feet anchor (0.5, 0.92) | Generated image, keyed + palette-locked (24 colours) | done |
| `gloomling` | Squat shadow blob | 24×24 | Generated image, keyed (10 colours) | done |
| `wisp` | Cold teal flame caster | 13×30, soft alpha | Generated image, keyed soft (12 colours) | done |
| `brute` | Horned charger with ember cracks | 60×58 | Generated image, keyed (18 colours) | done |
| `cinder` | Glowing ember pickup | 10×12 | Generated image, keyed (10 colours) | done |
| `backdrop` | Snow clearing, standing stones, stone fire ring, aurora | 480×270 | Generated image, 16:9 crop, 32 colours, Floyd-Steinberg dither | done |
| `keyart` | Title art: Keeper, lantern, ember, shadows in the pines | 480×270 on title | Generated image, 48 colours, dithered | done |
| FX | Flare crescent, ember glow, particles, dash afterimages | code-drawn | Canvas gradients and additive glow sprites in main.js | done |

## 6. Prompt formula (host image tool)

"<asset type and view>, <subject and pose>, <style sentence>, <palette words>, <light>, flat solid pure magenta background everywhere around the figure, no ground, no cast shadow, no text, no watermark, crisp pixel clusters." Then key/trim/desize/palette-lock with `scripts/media_prep.py`.

Plates: 16:9, no characters where enemies will stand, calm centre, then `media_prep.py plate --width 480 --height 270 --colors 32 --dither`. Key art adds the characters the gameplay sprites cannot show at title scale.

## 7. Asset review sheet

| Asset | Seen at game size? | Palette matches? | Anchor/scale right? | Verdict |
| --- | --- | --- | --- | --- |
| `keeper` | yes — 30×46 at 3× preview on indigo | yes (violet cloak, warm lantern) | feet anchor 0.92, faces right by default | keep |
| `gloomling` | yes at 3× preview | yes (dark body, teal eyes drawn additively) | feet anchor 0.9 | keep |
| `wisp` | yes at 3× preview | yes (teal flame, soft alpha) | centred, bobs ±3 px | keep |
| `brute` | yes at 3× preview | yes (indigo body, amber cracks) | feet anchor 0.92, health bar at y-68 | keep |
| `backdrop` | yes — 480×270 native and 2× preview | yes (dithered 32 colours, ember ring centred) | fire ring at (241, 196) under the ember | keep |
| `keyart` | yes — 480×270 behind title gradient | yes (48 colours) | ember near centre (241, 158) for the pulse | keep |
