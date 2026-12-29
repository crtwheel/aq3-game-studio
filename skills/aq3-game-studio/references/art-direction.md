# Art Direction — Art Bible and Style Locks

**Use when:** you start a game (M1), brief an artist or image tool, approve an asset, review a screenshot, or someone says "it looks generic".
**Read this with:** SKILL.md, playbooks.md, department-map.md, qa-gates.md, 2d-web-playbook.md, 3d-web-playbook.md, ui-ux.md.

Art direction is the set of rules that makes separate assets look like one game. Write it once, in one page, before producing content. Check every asset against it at the size the player sees it.

## 1. The one-page art bible

`studio/ART_BIBLE.md` answers five questions. If a sentence does not answer one of them, cut it.

1. **Identity** — one sentence. Example: "A small amber flame against an endless indigo winter."
2. **Style keywords** — exactly three words. Example: "cold, warm-lit, cut-paper". Banned as keywords: "beautiful", "AAA", "amazing", "high quality", "stunning".
3. **Palette** — 8–16 named hex colours with jobs (section 3).
4. **Light and shape** — where the key light comes from and which shapes mark the player, threats, pickups and hazards.
5. **Rules** — the edge rule, the detail level, the texture rule, the UI style and three "never" items.

A filled example:

```markdown
# Art Bible — Emberwake
Identity: A small amber flame against an endless indigo winter.
Keywords: cold, warm-lit, cut-paper.
Palette: Ink #05070f, Night #0b1026, Dusk #232b5c, Frost #7ea2d6, Snow #cfd8f2,
  Ember #e8642c, Amber #ff8a3d, Gold #ffb24a, Cream #fff3d6, Spook #6fe3e0.
Light: one amber key from the fire at the centre; cold blue fill from the sky.
Shapes: player = round cloak + straight staff; gloamlings = soft dripping blobs;
  brute = wide horned triangle; pickups = 4-point spark; hazards = jagged edge.
Rules: pixel art on a 480×270 grid, 1 px outline only on actors, background stays
  under 35% value so actors read, no gradient fills on characters, two fonts max.
Never: neon glow on everything, mixed pixel sizes, purple-blue gradient backgrounds.
```

## 3. Palette rules

- **60-30-10.** 60% dominant (environment base), 30% secondary (structures, mid tones), 10% accent (player, danger, pickups, light). If the accent covers more than 10% of the screen, it stops being an accent.
- **One accent for gameplay.** The colour players must react to (danger, pickup, goal) appears nowhere else at full saturation.
- **Warm light vs cool dark** is the easiest palette that reads well: cool dark background, warm light source, one cold highlight on enemies. It fits campfires, dungeons, night markets, lamps and space stations.
- **Ramps.** Give every material 3–5 steps, dark to light. In pixel art, use hard steps; never smooth gradients on a small sprite.
- **Value first, hue second.** Two colours of the same brightness will merge in play. Separate materials by value, then by hue.
- **Colour is never the only signal.** Pair colour with shape, motion or an icon (see ui-ux.md). About 1 in 12 men cannot separate red from green.
- **Limit the count.** Pixel art: 12–24 colours in play, 32 maximum in a plate. HD 2D: 8–12 colours in UI. 3D: 5–9 material families, each with a 3-step ramp.

### Palette A — Warm light in the cold dark

| Role | Hex | Use |
| --- | --- | --- |
| Ink | `#05070f` | deepest shadow, outlines on actors |
| Night 900 | `#0b1026` | background base, vignette |
| Night 700 | `#232b5c` | background mid, silhouettes |
| Dusk 600 | `#34427f` | far structures, fog in 3D |
| Frost 400 | `#7ea2d6` | cold highlight, rim on dark objects |
| Snow 200 | `#cfd8f2` | snow, text on dark, cold light |
| Ember 500 | `#e8642c` | warm shadow, fire body |
| Amber 400 | `#ff8a3d` | key light, player accent |
| Gold 300 | `#ffb24a` | fire highlights, focus ring |
| Cream 100 | `#fff3d6` | hot core, primary text |
| Spook | `#6fe3e0` | enemy eyes, cold danger accent (use small) |
| Spook pale | `#b9fbf7` | enemy glow core |

### Palette B — Golden hour sky (3D or bright 2D)

| Role | Hex | Use |
| --- | --- | --- |
| Sky top | `#3b3f8f` | zenith |
| Sky mid | `#6f7fe0` | upper sky |
| Sky rose | `#d97aa8` | cloud undersides |
| Sky coral | `#ff9e7a` | horizon band |
| Sky peach | `#ffd29a` | sun glow |
| Cream | `#fff1e0` | sun disc, clouds lit, text |
| Cloud shadow | `#a58fc4` | cloud shade, fog far |
| Grass light | `#b8e06a` | lit grass, moss tops |
| Grass mid | `#7fc45f` | grass base |
| Grass dark | `#4c9a58` | grass shade, contact shadow |
| Rock light | `#c79a8f` | rock tops, warm stone |
| Rock mid | `#9a7085` | rock sides |
| Rock dark | `#5e4a78` | rock shade, violet shadow |
| Ink | `#1d1b3a` | UI panels, darkest outline |
| Crystal | `#7ff6ff` | energy, pickups, glow core |
| Beacon | `#ffcf6a` | goal, warm signal light |

### Palette C — Paper and ink (light, editorial, puzzles)

| Role | Hex | Use |
| --- | --- | --- |
| Paper | `#f4ecd8` | background base |
| Paper shade | `#e3d5b8` | panels, ground variation |
| Ink | `#1d2433` | body text, outlines, player |
| Ink soft | `#46536b` | secondary text, shadows |
| Seal red | `#d6453d` | accent, danger, primary action |
| Gold | `#d9a441` | reward, highlight |
| Teal | `#2e7f86` | secondary accent, water, safe zones |
| Sky | `#9bc7e3` | far background, calm tint |

Light, warm and dark palettes can be inverted this way: pick one dominant hue family, one lighter/darker family for structure, and one accent.

## 4. Value and readability

The player must read the screen in one second. Design values in percentages (0% = black, 100% = white):

| Layer | Value range | Rule |
| --- | --- | --- |
| Background plate | 10–35% | low contrast, low saturation, no hard detail |
| Terrain / structures | 25–50% | mid contrast, edges softer than actors |
| Actors (player, enemies) | 50–80% | clear silhouette, 1 px rim or outline in a contrasting value |
| Pickups, projectiles, hazards | 85–100% (or the single accent) | brightest or highest-saturation thing on screen |
| UI text | ≥ 4.5:1 contrast | panels dark and simple, never compete with the playfield |

Three tests, run on a real screenshot every time:

1. **Silhouette test** — fill the sprite or model solid black. Can you still name the character and tell the player from each enemy? If not, change the outline before adding detail.
2. **Squint test** — shrink the screenshot to 5% or blur it heavily. Can you still find the player, the threat and the goal in one second? If they disappear, raise their value contrast or add glow only to them.
3. **Grayscale test** — desaturate the screenshot. Is every gameplay-relevant object still readable? Pickups must not rely on colour alone.

Limits: at most two glow layers on screen; glow is additive and small; the background never gets more contrast than the actors; decorative detail does not go inside the gameplay band (the central play area).

## 5. Shape language

Give each family of things its own shape so it reads without colour.

| Family | Shape rule | Example |
| --- | --- | --- |
| Player | round or compact body, one long straight/pointed tool, warm accent | hooded blob + staff, arrowhead ship |
| Basic enemy | soft or spiky mass, two bright eyes or one bright core | dripping blob, crystal spider |
| Heavy enemy | wide base, low centre of mass, horns/spikes | horned trapezoid brute |
| Pickup | small 4- or 8-point sparkle, round gem, upward motion | ember fleck, light shard |
| Hazard | sharp, jagged, moving toward the player | spikes, red projectiles |
| Safe rest area | open negative space, soft light, no spikes | campfire ring, doorway |

Rules: no two gameplay families share the same silhouette; the player is never the same value as the background; elite enemies add one shape element (crown, spikes, halo) rather than a recolour only.

## 6. Edges, detail and texture

- **Pixel art:** nearest-neighbour only, one logical pixel grid, no mixels (no 1×1 detail beside 3×3 clusters), no anti-aliasing on outlines, 1 px highlight on the lit edge, dither only for large gradients or faded shadows.
- **HD 2D:** clean anti-aliased actors over a soft plate; the actor's edge is crisper than the plate's; the plate gets no thin lines.
- **Vector-like 2D:** flat fills, 2–4 tones per shape, consistent corner radius (2, 4 or 8 px), optional line of one width only.
- **Stylized 3D:** flat shading (`flatShading: true`), vertex colours or 2–4 tone gradients, no photographic textures, exaggerated silhouettes (trees 1.5× tall, islands thin and deep, crystals oversized). If you use one generated texture, tint it with the palette and keep it below 1024 px.
- **Detail budget:** one focal detail per actor (eyes, lantern, core). If a detail is smaller than 2 logical pixels at game size, it is noise — remove it.

## 7. Light

2D:

- One key light source with a visible reason (fire, lantern, moon, sun, neon sign). Draw its warm pool with a radial additive gradient; darken everything far from it with a multiply gradient.
- Rim light on actors on the side facing the key. The rim is 1–2 px in pixel art.
- Shadows sit on the opposite side of the key and are cool, not black.
- Vignette: 15–30% darkening at the screen edges; stronger in horror, absent in clean puzzle games.
- Do not light every object. Pick three lit things per scene and let the rest fall dark.

3D:

- One `DirectionalLight` (sun) + one `HemisphereLight` (sky colour / ground colour). Sun warm (`#ffd9a0`), sky cool (`#8fa8ff`), ground warm dark (`#4a3a55`).
- `scene.fog` colour equals the horizon colour of the sky; fog is what puts distant islands into the picture.
- `renderer.toneMapping = ACESFilmicToneMapping`, `toneMappingExposure` 1.0–1.2. Check the sky does not clip to white.
- Shadows: one shadow-casting sun, map 1024–2048, soft radius; do not enable shadows on every small object.
- Glow: additive sprites or a ring mesh. No UnrealBloom pass unless it is cheap and tested (see 3d-web-playbook.md).

## 8. Composition and environment storytelling

- **One focal point per screen.** The eye lands there first: the fire, the doorway, the boss, the goal beacon.
- **Three depth layers.** Foreground framing (dark branches, pillars, HUD edge), midground gameplay (clear, readable), background (soft, low contrast). In 3D: hero island, next island, far silhouettes and sky.
- **Negative space is rest.** Leave 35–50% of the playfield empty. Clutter hides threats.
- **Frame the arena.** Put 5–10% dark matter at the screen edges (tree line, wall, vignette) so the eye stays inside.
- **Landmarks.** One unique silhouette per zone (giant tree, broken arch, lighthouse, crystal spire) so players can say where they are.
- **Story without text.** Show that people live here: a path worn in the grass, a tipped cart, warm windows, a string of lanterns, a grave with flowers, fresh claw marks. Two or three details per screen are enough; seed them while you place the composition.

## 9. Look recipes

Choose one recipe in M1 and write its name in the art bible. Do not mix recipes inside one game.

### HD pixel art

- Logical canvas 480×270 (16:9) or 640×360. Integer scale to the window; `image-rendering: pixelated` / `ctx.imageSmoothingEnabled = false`.
- Palette 12–24 colours, shared with the UI and VFX. Palette-lock every generated image before use.
- Sprites: hero 32–48 px tall, small enemies 16–28 px, brutes 48–72 px, pickups 8–16 px.
- Plate: downsample the generated painting to the logical size (area/majority), then quantize to the palette and clean single-pixel noise. Keep plate values at 10–35%.
- VFX: pixelfx effects at the same pixel size, or hand-drawn pixel sheets; no smooth vector effects over pixel art.
- Fonts: one pixel font (integer sizes 8/16/24) + one clean UI font for long text, or the pixel font alone.

### HD-2D (painted plate + crisp actors + light)

- Background: one generated plate in 16:9, muted, soft, values 15–45%, with a clear open stage where the action happens.
- Actors: crisp pixel sprites or clean vector shapes, 50–95% values, slight drop shadow disc under each actor.
- Light overlay: warm radial `lighter` pools at light sources; cool multiply gradient at the edges; optional 1–2 animated light flickers.
- Particles in three depths: foreground (large, blurred, fast), gameplay layer (small sparks, snow), far (slow dust).
- Camera: fixed angle (top-down 3/4 or side view), tiny parallax only; never rotate the plate.
- Use when the world should feel scenic and expensive, with a small team.

### Clean stylized 2D (vector-like)

- Flat fills, 8–12 colours, 2–4 tones per shape, consistent rounded corners, one or zero outline widths.
- Bold geometry: circles, capsules, triangles; subtle paper grain or noise overlay at 3–6% opacity to remove the "sterile" look.
- Motion does the character work: easing, squash and stretch, trails (see game-feel.md).
- Best for arcade, puzzle, rhythm, chill and precision games. Cheapest to make look finished, if the palette and type are strong.

### Stylized low-poly 3D

- Flat-shaded geometry with vertex colours, 3–5 tones per material gradient (lit top, dark base). Trees, rocks, crystals, ruins and islands are built from a handful of primitives bent by code (see 3d-web-playbook.md).
- Sky: gradient dome shader using Palette B; sun disc + soft halo sprite; optional stars.
- Depth: fog to the horizon colour, two to four island layers, cloud sea as translucent planes.
- Glow: additive sprites on crystals, beacons, pickups, engine trails; no full-screen bloom unless measured.
- Hero silhouette first: the player's craft or character must read at 64 px on screen.

## 10. Briefing artists and image tools

Use this prompt formula for every generated asset:

`[recipe and finish] + [subject in one sentence, with silhouette and colours] + [view and framing] + [light] + [background rule] + [negatives]`

Examples:

```text
Pixel art game sprite, 64 px character sprite style: a small hooded lantern keeper in a
wind-blown indigo cloak, holding a wooden staff with a glowing amber lantern, full body,
facing right, centered single figure, warm rim light from the lantern, flat solid pure
magenta background #FF00FF, no shadow, no ground, no text, no logo, no border.
```

```text
HD-2D game background plate, 16:9: a snowbound forest clearing at deep blue twilight, an
ancient ring of mossy standing stones around an empty stone fire pit at the centre, tall
dark pines framing the left and right edges, soft snow drifts, distant mountains, deep
indigo sky, falling snow, quiet and moody, limited palette of midnight blue and cool cyan
with a few warm amber lantern accents, low contrast, no characters, no fire, no text, no UI.
```

```text
Stylized 3D indie game key art, 16:9: a sleek white-and-teal manta-ray glider soaring above
floating grass-covered islands at golden hour, ruined stone arches and glowing cyan
crystals, a lighthouse beacon on the farthest island, a sea of clouds below, large warm sun
low on the horizon, coral to violet sky, light trails behind the glider, painterly
low-poly look, no text, no UI, no logo.
```

Approval loop for every asset:

1. Generate 3 takes (or 2 if the tool is slow). Never approve the first blind.
2. View them at game size, not zoomed in. Apply the silhouette and squint tests.
3. Pick by identity and fit to the palette, not by amount of detail.
4. Fix near-misses by edit with a named single change; only re-roll when the idea is wrong.
5. Process: key the background, crop, resample once, palette-lock, rename, register in `assets/manifest.json` with source, route and license.
6. Put it in the game and look at the real screenshot. An asset that looks good alone but dies in the scene is rejected.

Consistency lock: every asset shares the palette, the light direction, the edge rule, the detail level and the eye treatment. When a new asset does not fit, edit or regenerate it with an approved asset attached as a style reference. Never ship the outlier and hope.

## 11. Banned looks

- Default engine materials, grey boxes, white primitives, unbranded "low-poly pack" look.
- Purple-to-blue gradient backgrounds with floating triangles, random glow, lens flares with no light source.
- Glow, bloom or particles on everything; god rays without a sun; chromatic aberration.
- Mixed pixel densities, smooth vector characters beside pixel backgrounds, blurry upscaled pixel art.
- More than two font families; emoji used as UI icons; default blue links; default range sliders.
- AI-fantasy filler: glowing runes and crystals that mean nothing, fog for its own sake, unreadable detail.
- Everything centred and symmetrical with no focal point; walls of text on the title screen.
- Pure `#000000` and pure `#ffffff` as main colours; neon saturation across the whole screen.
- Stock photos, traced characters, or anything that looks like an existing game's hero or logo.

## 12. UI art, capsule and store images

- **UI panels** use one fill, one 1–2 px border, one radius scale, one shadow rule. In pixel games, panels use hard pixel corners; in clean 2D, 8–12 px radius. Accent colour only on focus and primary buttons.
- **Icons** come from one family (one stroke width, same corner style). No emoji.
- **HUD** is the quietest layer: translucent dark or paper panel, cream text, one accent. It never covers the focal point (see ui-ux.md).
- **Capsule / key art** (16:9, at least 1280×720): one focal subject, the game's palette, the identity sentence made visible, no text baked into the image (add text in the store or page), readable at 200 px wide. Generate 3 takes, pick by thumbnail readability.
- **Screenshots** for the store: title screen, core loop in action, one hero moment, one UI screen. Clean the HUD, hide debug text, capture at 1440×900.

## 13. Provenance, licensing, ethics

- Record every asset in `assets/manifest.json` with: id, file, type, source (generated image / Forge skill / pixelfx / hand-coded / font), route or tool, license, and the prompt or command that made it.
- Fonts must be open-licensed (OFL) and their license text kept in `CREDITS.md`. pixelfx effects are MIT: credit "pixelfx by Patch" in the game credits and README. Agent Sprite Forge assets: credit the tool and keep any `CREDITS.txt` it writes.
- Generated images follow the provider's terms. You own your prompts; you do not own someone else's characters. Never prompt for or trace a specific game's character, logo, UI or key art. Make original names, original silhouettes, original worlds.
- If an asset's origin is unknown, do not ship it. Replace it or record it as unverified and keep it out of the release.

## 14. Done when

- [ ] `studio/ART_BIBLE.md` has the identity sentence, three keywords, named palette with hex codes, light and shape rules, and three "never" items.
- [ ] One style recipe is named and every asset follows it.
- [ ] Every sprite passes the silhouette test; every gameplay screenshot passes the squint and grayscale tests.
- [ ] No banned look appears in the build; visual details in the "never" list are absent.
- [ ] Every asset was reviewed at real game size, in the real scene, in a screenshot.
- [ ] `assets/manifest.json` lists every asset with source, route and license; no asset is unregistered.
- [ ] Credits and license texts exist for fonts, pixelfx and any third-party art.
