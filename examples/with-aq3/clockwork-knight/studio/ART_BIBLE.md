# Art Bible — Clockwork Knight

## 1. Look in one line

**A tiny brass knight climbing a giant collapsing clock tower of warm amber gears and cold teal night.**
- Look recipe (art-direction.md): HD pixel art (480×270 logical, nearest-neighbour, 40-colour plate)
- Three reference images or games (principles only, no copying): Disfigure (dark-background readability, glowing accents), Celeste (crisp single-screen platforming compositions), gothic clock-tower illustration (brass gears, tall windows, candle-warm light)
- Banned here: purple-blue generic gradients, neon glow everywhere, mixed pixel densities, photographic textures, emoji icons

## 2. Palette (hex, locked)

| Role | Hex | Use |
| --- | --- | --- |
| Deep background | `#070b14` | vignette, letterbox, deep shadows |
| Mid background | `#0d1626` | night plate base, far gear silhouettes |
| Ground / mid tone | `#16324a` | tower blue mid tones, stone, armor cloth |
| Light / highlight cool | `#4fb3b8` | teal moonlight rim, cool highlights |
| Accent warm 1 | `#f2a541` | brass, amber gears, UI primary |
| Accent warm 2 | `#ffd27a` | hottest brass core, focus ring, highlights |
| Danger / enemy accent | `#ff5d4d` | saw teeth, clock-hand tips, spikes, warning text |
| Shard / pickup accent | `#8ff3ff` | clock shards only (cyan — never red or amber) |
| Ink | `#0b0c10` | outlines, HUD backing |
| Cream | `#fff1d0` | primary text on dark |

Rules: 60 % teal-navy background family, 30 % brass/amber structure, 10 % accents. Danger (red) never shares a hue with pickups (cyan) or the player (amber). Check grayscale: player is the brightest amber mass, hazards read as red-hot teeth, shards are the only pale cyan.

## 3. Light and shape

- Light source(s): warm amber key from the giant clock face / brass glow above; cold teal moonlight fill from the tall gothic window; each hazard tip carries its own red-hot glow.
- Shape language: hero = round brass helmet with a tall curved plume + compact body + short sword; hazards = sharp triangular teeth and long red-tipped arms; shards = four-point cyan crystal; platforms = horizontal riveted brass beams with gear teeth underneath; exits = arched brass clock door.
- Edge rule: 1 px dark outline on actors and hazards, crisp highlight on top-lit edges, whole-pixel motion, no blurry upscales, nearest-neighbour scaling only.
- Detail budget: focal object (hero, hazards, shard, exit) 60 % of detail; midground platforms 30 %; background 10 %.

## 4. Type and UI

- Display font: `ui-serif, Georgia, 'Times New Roman', serif`; body/UI font: `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`; numbers: `ui-monospace, Menlo, Consolas, monospace` (system stacks only — nothing fetched at runtime).
- UI panel style: dark navy glass panel `#10162f → #161d3d`, 1 px brass-blue border, 16–20 px radius, amber-gradient primary button, ghost secondary buttons, one primary action per screen.
- HUD style: four clusters max, dark translucent pills over the top edge (floor + pips left, time centre, shards + pause right), dash meter bottom-centre, hint pill fading after first use.
- Touch controls style: translucent brass-glow circular Jump (largest) and Dash buttons bottom-right, dynamic stick bottom-left, 62–82 px targets.

## 5. Asset list (sizes are in the game's logical units)

| Asset id | What | Size on screen | Source plan | Status |
| --- | --- | --- | --- | --- |
| `knight` | Hero sprite | 17×28 px (28 tall) | host image tool → magenta key → media_prep key | done |
| `gear_saw` | Saw hazard sprite | 23×22 px (22 tall) | host image tool → magenta key → media_prep key | done |
| `clock_door` | Exit hatch prop | 25×34 px | host image tool → magenta key → media_prep key | done |
| `tower_plate` | Gameplay backdrop plate | 480×270, 40 colours | host image tool → media_prep plate | done |
| `keyart_bg` | Title screen art | 480×270, 64 colours | host image tool → media_prep plate | done |
| `capsule_bg` | Capsule background | 960×540, 96 colours | host image tool → media_prep plate | done (M7) |
| clock shard | Pickup | 12×14 px | code-drawn canvas crystal (image limit reached; disclosed) | done |
| FX | jump dust, land dust, dash trail, shard sparkle, death burst, clear flash, win confetti | ≤ 400 particle pool | procedural code FX (pixelfx not installed; disclosed) | done |

## 6. Prompt formula (host image tool)

"<asset type and view>, <subject and pose>, <style sentence from §1>, <palette words>, <light>, flat solid pure magenta background (#FF00FF) everywhere around the figure, no ground, no cast shadow, no text, no watermark, crisp pixel clusters." Then key/trim/desize/palette-lock with `scripts/media_prep.py`.

Plates: 16:9, no characters, no text, calm low-contrast centre, then `media_prep.py plate --width 480 --height 270 --colors 40`.

## 7. Asset review sheet

| Asset | Seen at game size? | Palette matches? | Anchor/scale right? | Verdict |
| --- | --- | --- | --- | --- |
| `knight` | yes (preview + gameplay) | yes (brass/teal/cream) | feet anchor at bottom centre | accept |
| `gear_saw` | yes | yes (brass + red teeth) | centre pivot, radius 9–10 px | accept |
| `clock_door` | yes | yes (brass/gold/teal) | base on platform | accept |
| `tower_plate` | yes (gameplay screenshots) | yes, 40 colours | full 480×270, calm centre | accept |
| `keyart_bg` | yes (title screenshot) | yes, 64 colours | full 480×270 title art | accept |
