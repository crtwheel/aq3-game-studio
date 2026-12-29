# Art Bible — Skyshard

## 1. Look in one line

A low-poly storybook archipelago at golden hour: saturated coral-to-periwinkle sky, flat-shaded teal and cream shapes, everything warmed by a sun low behind the far islands.
- Look recipe: clean stylized low-poly 3D with vertex colours, flat shading and additive fake bloom (no post-processing).
- Three references (principles only, no copying): storybook travel posters (layered sky bands), low-poly diorama games (facets and clear silhouettes), Studio Ghibli cloud seas (warm cloud shapes, principles only).
- Banned here: photoreal textures, dark gritty tones, purple-on-purple low contrast, external art assets, logos or text baked into the world.

## 2. Palette (hex, locked — see `PAL` in `src/main.js`)

| Role | Hex | Use |
| --- | --- | --- |
| Deep background | `#1d1b3a` | UI panels, ink, roof collar, skiff canopy |
| Mid background | `#6f7fe0` | upper sky, decor island rock mid |
| Ground / mid tone | `#9a7085` | rock mid, island undersides |
| Light / highlight cool | `#fff1e0` | UI text, skiff body, lighthouse bands, clouds |
| Accent warm 1 | `#ff9e7a` | sky coral, lighthouse coral bands, primary buttons |
| Accent warm 2 | `#ffcf6a` | beacon, rings, gold UI accents, medal |
| Danger / timer accent | `#ffd29a` → coral `#ff9e7a` on low time | timer countdown under 20 s only |
| Ink (text on light) | `#1d1b3a` | text on primary buttons, lantern mullions, gallery deck |
| Pickup cyan | `#7ff6ff` / `#bdfbff` | shard halos, crystal clusters, focus rings |
| Grass family | `#b8e06a` / `#7fc45f` / `#4c9a58` | domed island tops |
| Pine family | `#2f7064` / `#3f8f68` / `#63b877` / `#8fd68c` | three-tier pines |

Rules: sky and fog share `#ffb08c` so there is no hard horizon edge. Shards are cyan, rings and the beacon are gold, so goals never share a colour with terrain. Text is always cream on ink panels.

## 3. Light and shape

- Light source: one directional sun from (-0.42, 0.17, -0.89) at intensity 2.6 in warm `#ffd9a0`, plus a hemisphere light (`#9fb0ff` sky, `#5a4466` ground) at 1.15. ACES tone mapping at exposure 1.06.
- Shape language: islands are domed grass caps on faceted inverted cones; the lighthouse is the one tall vertical; the skiff is a wide, low manta delta with a teal tail fin; shards are stretched octahedra; rings are clean tori; the beacon column and beams are transparent additive geometry.
- Edge rule: flat shading on all world geometry, no textures on meshes; every glow is an additive radial-gradient sprite; particles are short-lived additive sprites.
- Detail budget: lighthouse, skiff, shards and rings carry the brightest values; islands carry mid detail (pines, rocks, crystals, one arch); decor islands and sky rays are simple silhouettes.

## 4. Type and UI

- Display font: Palatino / Palatino Linotype / Book Antiqua stack (serif, wordmark uppercase with letter-spacing); body/UI font: system sans stack (ui-sans-serif, Segoe UI, Roboto). No web fonts, no external files.
- UI panel style: ink panels `rgba(24,21,54,0.92)`, 20 px radius, 1 px cream 18 % border, soft deep shadow; one coral-gradient primary button per screen; pill buttons 48 px tall.
- HUD style: ink-glass clusters at 62 % opacity; shard counter with ring pips and a 2–3 line objective hint top-left; timer top-right beside the 48 px pause button (coral under 20 s); boost bar at the bottom centre, teal → crystal → cream, turning peach-coral while boosting.
- Touch controls style: four 54 px round pad buttons bottom-left, one 84 px peach BOOST button bottom-right; visible only on coarse pointers or after a touch.

## 5. Asset list (sizes are in world / logical units)

| Asset id | What | Size on screen | Source plan | Status |
| --- | --- | --- | --- | --- |
| `skiff` | Hero glider | ~5.6 u wingspan (scale 0.62) | code: merged primitives + wing BufferGeometry, vertex colours | built |
| `lighthouse` | Goal landmark | 14 u tall on an 8.5 u island | code: merged geometry into the world mesh; lantern glass in the unlit builder | built |
| `shards` / `rings` | Pickups | 5.2 u halos; 3.6 u ring radius | code: octahedra, torus, additive glow sprites | built |
| `fx` | Bursts, trails, beams, column | bursts 0.25–1.7 u sprites; beams 34 u | code and generated CanvasTextures (glow, clouds) | built |
| `music_theme`, `amb_wind`, 9 SFX | Audio | 53.9 s and 9.24 s loops; 0.5–2.6 s cues | AI-generated with the host sound tool, processed with ffmpeg | in manifest |

No external images are used. Key art for the README is `docs/keyart-960.png` (AI-generated, palette-matched, not loaded at runtime).

## 6. Prompt formula (host image tool)

"<asset type and view>, <subject and pose>, <style sentence from §1>, <palette words>, <light>, clean composition, no text, no watermark." Key art: 16:9, no characters in the play area, warm lighthouse accent, then downscale with `scripts/media_prep.py plate --colors 96`.

## 7. Asset review sheet

| Asset | Seen at game size? | Palette matches? | Anchor/scale right? | Verdict |
| --- | --- | --- | --- | --- |
| `skiff` | pending browser screenshot | yes (PAL cream/teal/sky) | wingspan fits camera framing in code check | pending visual review |
| `lighthouse` | pending browser screenshot | yes (cream/coral/ink/gold) | lantern core at y 48.8 inside glass | pending visual review |
| `shards` / `rings` | pending browser screenshot | yes (cyan vs gold) | 5.2 u halo, 3.6 u torus | pending visual review |
| `sky / clouds` | pending browser screenshot | yes (horizon = fog) | dome radius 600, fog 70–330 | pending visual review |
