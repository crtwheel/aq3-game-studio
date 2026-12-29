# Art Bible — {{TITLE}}

> Write this BEFORE any asset is generated. Every asset is judged against it at game size. No unfilled tokens may remain.

## 1. Look in one line

{{LOOK_SENTENCE}}
- Look recipe (art-direction.md): {{LOOK_RECIPE}} (HD pixel art / HD-2D / clean stylized 2D / stylized low-poly 3D)
- Three reference images or games (principles only, no copying): {{REFS}}
- Banned here: {{BANS}}

## 2. Palette (hex, locked)

| Role | Hex | Use |
| --- | --- | --- |
| Deep background | `{{HEX_BG_DEEP}}` | vignette, night, letterbox |
| Mid background | `{{HEX_BG_MID}}` | far shapes, fog |
| Ground / mid tone | `{{HEX_MID}}` | playfield, rock, cloth base |
| Light / highlight cool | `{{HEX_HIGHLIGHT}}` | snow, rim light, UI text |
| Accent warm 1 | `{{HEX_ACCENT_1}}` | primary glow, primary UI action |
| Accent warm 2 | `{{HEX_ACCENT_2}}` | hottest core, highlights |
| Danger / enemy accent | `{{HEX_DANGER}}` | enemy eyes, hazards, warnings |
| Ink (text on light) | `{{HEX_INK}}` | text, outlines |

Rules: 60 % background family, 30 % mid family, 10 % accents. Danger never shares a hue with pickups or the player. Check grayscale: the player, hazards and pickups must differ in value.

## 3. Light and shape

- Light source(s): {{LIGHT}}
- Shape language: {{SHAPES}} (hero = rounded/warm, enemies = sharp/cold, pickups = bright/small)
- Edge rule: {{EDGE_RULE}} (crisp 1 px highlights on focal points; no blurry upscales; pixel art at whole-number scales)
- Detail budget: focal object 60 % of detail, midground 30 %, background 10 %

## 4. Type and UI

- Display font: {{FONT_DISPLAY}}; body/UI font: {{FONT_BODY}} (max two families; bundle local files or use system stacks)
- UI panel style: {{UI_STYLE}} (colour, border, corner, opacity, one accent action per screen)
- HUD style: {{HUD_STYLE}} (max 4 clusters, never covers the play line)
- Touch controls style: {{TOUCH_STYLE}}

## 5. Asset list (sizes are in the game's logical units)

| Asset id | What | Size on screen | Source plan | Status |
| --- | --- | --- | --- | --- |
| `{{ASSET_HERO}}` | Hero | {{HERO_SIZE}} | {{HERO_SOURCE}} | planned |
| `{{ASSET_ENEMY_1}}` | Enemy 1 | {{E1_SIZE}} | {{E1_SOURCE}} | planned |
| `{{ASSET_BG}}` | Backdrop / key art | {{BG_SIZE}} | {{BG_SOURCE}} | planned |
| `{{ASSET_FX_1}}` | Signature FX | {{FX_SIZE}} | pixelfx / generated sheet | planned |

## 6. Prompt formula (host image tool)

"<asset type and view>, <subject and pose>, <style sentence from §1>, <palette words>, <light>, flat solid pure magenta background (#FF00FF) everywhere around the figure, no ground, no cast shadow, no text, no watermark, crisp pixel clusters." Then key/trim/desize/palette-lock with `scripts/media_prep.py`.

Plates: 16:9, no characters, no text, calm low-contrast centre, then `media_prep.py plate --width 480 --height 270 --colors 32 --dither`.

## 7. Asset review sheet

| Asset | Seen at game size? | Palette matches? | Anchor/scale right? | Verdict |
| --- | --- | --- | --- | --- |
| {{ASSET_HERO}} | no | no | no | pending |
| {{ASSET_ENEMY_1}} | no | no | no | pending |
| {{ASSET_BG}} | no | no | no | pending |
