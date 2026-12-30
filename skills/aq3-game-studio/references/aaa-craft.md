# AAA Craft — Turning a Working Game into a Real One

**Use when:** the game runs but feels like a demo, flat, generic or "not finished"; during M4 (integration and juice) and M6 (polish); when the user writes `AQ3 POLISH` or says "make it feel like a real game"; before `AQ3 REVIEW` or `AQ3 SHIP`.
**Read this with:** game-feel.md (movement, hit-stop, shake numbers), art-direction.md (palette, readability), ui-ux.md (screens, focus, copy), audio-direction.md (cue sheet, mix), qa-gates.md (G0–G8 and the scorecard), weak-model-protocol.md (the card loop).

A demo has mechanics. A real game has **presentation, feedback density, pacing and a reason to press Play again**. The gap between them is not budget or talent. It is a list of small, intentional details applied everywhere, on every screen and every second. This manual turns that list into rules a small model can follow.

**How to read this file (weak models):** do not read all of it at once. At M1 read sections 1 and 2 and copy the anchors into `TASK_BOARD.md`. While building M2–M4 read section 3 for each card. At M6 read sections 4, 5, 6 and 7 and run the three polish passes.

**The honest limit:** AQ-3 cannot train on games and cannot guarantee a hit, a "perfect" game or revenue. What it can do is make every output carry the observable details that make Disfigure, Fortnite, Hades or Celeste feel professional. This manual distils those public, observable design principles. It does not copy their art, names, characters, music or code, and neither do you.

## The demo gap — four questions a player asks in 30 seconds

| Second | Question | What fails when the answer is missing |
| --- | --- | --- |
| 0–3 | "What is this and does it look like a real thing?" | Default font, plain title, static menu → reads as a prototype |
| 3–10 | "What do I do and did it work?" | No hint, no feedback, no goal → confusion, then close tab |
| 10–60 | "Is this actually fun and does it keep changing?" | Flat loop, silent actions, no reward → boredom |
| End of run | "What did I get and what is next?" | No count-up, no best compare, no goal → no retry |

**The density rule.** Every 3–5 s of menu time and every 0.5–1 s of play time, the game should do one intentional thing a player can see or hear: a pulse, a sound, a particle, a number, a light change, a line of copy. A weak model does not need more features to hit this. It needs the details in this manual.

---

## 1. Reference DNA

Steal the **mechanics of feeling**, never the content. For each reference below, the last column is the only part you copy: a rule small enough for a 3–8 minute browser game.

| Reference | What it is | What makes it feel professional | Small-scope rule to take |
| --- | --- | --- | --- |
| **Disfigure** | Minimalist top-down arena shooter on Steam: survive waves in a dark arena, choose upgrades between waves, fight bosses | Near-black field with bright actors and particles makes every threat readable; every hit has sound, shake and sparks; an upgrade choice after each wave creates "one more wave"; retry is instant | High-contrast actors on a dark field, the full feedback stack on every hit, a 3-card choice between waves, Retry focused on results |
| **Fortnite** | Epic's free-to-play battle royale: 100 players drop from a Battle Bus, loot and build, outrun the storm, last one standing | First 30 seconds teach the whole loop by doing; rarity colour code (grey to gold) reads at a glance; audio tells you what is near before you see it (chest hum, footsteps, storm); stylised saturated look reads at distance; emotes give personality; seasons give a reason to come back | Colour-code value and rarity; give every important object a sound you can identify with your eyes closed; UI with personality; a "fresh start" hook (daily seed) for return visits |
| **Warframe** | Digital Extremes' free-to-play co-op sci-fi looter-shooter: fast Warframes, mission nodes, crafting, mods | Movement is the toy: bullet-jump chains, rolls and aim-glide turn plain travel into expression; reward cadence pays something at the end of every mission; visible progress (blueprints, foundry timers, mod ranks); each Warframe has an identity | Make traversal itself fun (dash cancels, momentum, trail); pay the player at the end of every 30–60 s beat (even one pickup or a score pip); show a progress bar to the next unlock |
| **Hades** | Supergiant's isometric action roguelike: escape the Underworld with Olympian boons; death returns you to the House | Every death advances story and permanent progress, so failure never feels wasted; boons give each run a build identity; art, voice and music are one voice; God Mode makes it finishable | Results screen always gives something new (one line, one goal, one coin); 2–3 choice cards between waves; a persistent unlock track |
| **Celeste** | Maddy Makes Games' precision platformer: single-screen rooms, air dash, climb, instant respawn | Respawn under half a second; forgiving input (coyote time, jump buffer); each room teaches exactly one idea in a safe space; strawberries reward mastery without gating progress | Retry ≤ 1.5 s, one new hazard per room, an optional collectible for mastery, an assist option that is visible but not forced |
| **Vampire Survivors** | poncle's auto-attacking arena survival game: move, collect gems, pick a level-up, snowball | Power ramp feels amazing: pickup magnetism, a screen of particles, a cascade of sounds, a level-up every few seconds | Auto-fire the basic verb so one input is enough; magnet pickups; a choice card on every level-up; make the power ramp visible |
| **Balatro** | LocalThunk's poker roguelike deckbuilder: beat blinds by scoring chips × mult with jokers | One rule, big numbers; every score counts up with shake and sound; the target and your current score are always visible; the shop is a clean 3–4 choice decision | Animate every score count (700 ms), show target vs current, make multipliers land with a pop and a sound |
| **SUPERHOT** | SUPERHOT Team's first-person shooter where time moves only when you move | One visual rule (white world, red enemies, black weapons) obeyed by everything; instantly readable and instantly describable | Write a one-sentence style rule in ART_BIBLE.md and reject any asset that breaks it |
| **Dead Cells** | Motion Twin's roguelite action-platformer: fast biomes, permanent unlocks, timed doors | Speed is rewarded with real doors and loot; every run unlocks something; restarting is one key press | Timed bonus doors, permanent unlocks, instant restart |
| **Coffee Talk** | Toge Productions' visual novel about a late-night coffee shop: brew drinks, listen to stories | Low mechanical scope, high mood: one screen, a consistent lo-fi soundtrack, soft transitions, warm copy | Mood carries a small game: one screen can feel finished with ambient sound, soft transitions and careful copy |

### 1.1 Disfigure — feedback density and the dark field

- The arena is dark and low-detail. Actors, bullets and pickups are the brightest things on screen, so the eye never works to find the danger.
- Every impact uses several channels at once: hit flash, particles, knockback, sound and shake. None of them is subtle on its own; together they make hits feel heavy.
- A choice between waves (one of a few upgrades) is a tiny decision that resets attention and pulls the player to the next wave. It costs one card screen and adds a lot of "one more".
- Death is a beat, not a punishment: a short reaction, a results screen, a focused Retry.

**Take:** high-contrast actors on a dark field, full-stack feedback on every hit, a 3-card choice between waves, a fast retry.
**Do not take:** its exact neon look, enemy designs, names, upgrade list or UI layout.

### 1.2 Fortnite — clarity at speed, sound as information, personality

- The first minute teaches by doing: skydive, land, open a chest, pick up a weapon, read rarity colour. Text is minimal.
- Rarity colour is a whole system the player learns in ten seconds: grey, green, blue, purple, gold. Colour does the sorting so text does not have to.
- Audio is information: you hear a chest before you see it, a storm before it hurts, footsteps before the player appears. Visual and sound cues agree.
- The look is saturated and stylised. Silhouettes read at 200 m. Nothing looks like a photo.
- Personality lives in the UI and the emotes: short, playful lines, bold type, one clear button. A small game can borrow the attitude without copying the words.

**Take:** teach in the first 10 seconds, colour-code value, give every important object a signature sound, and give the menu a voice.
**Do not take:** its characters, map, dances, item names, season model, fonts or logo style.

### 1.3 Warframe — movement as the toy, reward cadence, visible progress

- Movement is the core fun: chaining a bullet jump into a roll into an aim-glide turns the walk from A to B into play. Travel has expression.
- Every mission pays: credits, resources, mods, blueprints. Even a 60-second mission moves a bar somewhere.
- Progress is visible: foundry timers, mod ranks, mastery rank, a star chart with nodes lit. The player always knows what the next unlock is.
- Each Warframe has a clear identity, so choosing one changes how the game feels, not only its numbers.

**Take:** make travel fun (dash cancel, momentum, trail), pay the player something at every beat, always show the next unlock. For a 3–8 minute run, "next unlock" is a medal, a best score or a local goal.
**Do not take:** its economy, grind, crafting timers, currencies, shop, mission count or art.

### 1.4 What does NOT transfer to a small, offline game

| Reference pattern | Why it fails in a small game | What to do instead |
| --- | --- | --- |
| Seasons, battle passes, live events | Need a live team, a big audience and months of content | A local goals list (3–5 trials) and a daily seeded run |
| 100-player multiplayer, matchmaking | Needs servers and a population | Single-player score attack; ghost/near-miss feedback against your own best |
| Rotating cosmetic shops, multiple currencies | Needs trust, volume and payment systems; easily looks predatory | No shop. One price or free. Content is complete without purchases |
| 100+ weapons, open worlds, 100-hour grind | Cannot be finished or verified at small scope | One signature mechanic, 3–5 enemy types, 3–8 minutes, strong replay |
| Cinematic cutscenes and long voice-over | Costly, hard to make, and delay the fun | One-line hook on the title, one tip in How to play, in-world storytelling in the art |
| Licensed crossovers or "inspired by <game>" branding | Legal risk and looks derivative | Original name, original world, original assets. Never name a real game in store copy |

**The transfer test — ask four questions of every borrowed idea:** Does it work for one player? On one screen? In under 8 minutes of gameplay? With zero servers and zero purchases? If any answer is no, it stays out.

---

## 2. The presentation anchors

Presentation anchors are the visible proofs of intent. A game with them looks like a product before a single mechanic is judged. Build all nine. Each recipe is small enough for one task card.

| Anchor | What the player sees | Pass signal |
| --- | --- | --- |
| A1 Logo / wordmark | A designed title mark, not a plain heading | Crop the title to 400×160 px: it is still readable and looks like a logo |
| A2 Animated title screen | A live, moving scene behind the menu + one-line hook + Play | Two frames 1 s apart differ, and the first frame shows gameplay promise |
| A3 Boot and loading | A branded boot state, never a blank or white page | First painted frame ≤ 300 ms, or logo + progress shown |
| A4 Scene wipes | A 250–400 ms transition between screens | No hard cut anywhere in a 5-minute playtest |
| A5 Camera intro | A 350–600 ms camera settle when a run starts | Control is with the player ≤ 600 ms after Enter; retry intro ≤ 150 ms |
| A6 HUD arrival | Staggered HUD + objective banner | At 1 s the HUD is in, the goal is readable, the banner is up |
| A7 Results ritual | Count-up, best compare, medal, next goal, Retry | Full sequence ≤ 1.8 s, skippable, Retry already focused |
| A8 Store-ready key art | Title-free key art + capsule crop | Readable at 200 px wide; title added as type, not generated letters |
| A9 Credits with character | A warm one-line thank-you + licenses | Every font, tool, sound and AI note is listed; Back focused |

### A1. Logo and wordmark

- **Type:** title in the display face at 56–88 px on desktop (`clamp(44px, 8vw, 88px)`), one or two lines. Never the body font at default weight.
- **Mark:** add one graphic element that belongs to the world: a glyph, a keyhole, a clock hand, an underline rule, a small emblem beside the first letter. Use the accent colour only there.
- **Treatment:** weight 700–800, letter spacing +0.02–0.06 em, a 2–3 px hard shadow or 1 px offset outline in ink, optional 6° rotation on a badge line. Add a tagline under it: ≤ 8 words, body font, 13–15 px.
- **Motion:** a glint sweep across the letters every 6–8 s (400 ms, white at 30% alpha); stop under reduced motion.
- **Bake nothing into key art.** The title is HTML/canvas type over the art, so it stays crisp and editable.
- **Proof:** screenshot the title screen; crop the title to 400×160 px; it must still look like a logo.

### A2. Animated title screen with a live hook

- **Background:** the real game world runs behind the menu as a harmless attract scene: the arena idles, embers rise, foes drift without attacking, the 3D world turns slowly. If a live scene is too heavy, animate the key art with a 6–10 s slow drift/zoom (scale 1.0→1.06) plus particles.
- **Layer order:** art (0) → vignette (1) → title + hook + buttons (2). The menu panel over the playfield uses 45–70% ink opacity or a strong text shadow so text contrast stays ≥ 4.5:1.
- **Content:** logo (A1), hook line (≤ 8 words, verb-first), **Play** as the only primary button, secondary row: How to play · Settings · Credits, and a best-score chip (D11).
- **Idle attract:** after 15 s with no input, start a 10 s auto-play loop (scripted input through the game systems) and stop on any key or pointer. Nice-to-have; never block on it.
- **Proof:** two title screenshots 1 s apart differ; title contrast passes on the busiest frame.

### A3. Boot and loading

- Inline the palette and the title in the HTML so the first painted frame is the game's ink colour, never white. Target ≤ 300 ms to first paint.
- If the ready state takes > 300 ms: show logo + one-line hint + a progress bar that appears at 1 s. No spinner alone for longer than 1 s.
- On failure (missing asset, WebGL off): show plain words and a Reload button (see ui-ux.md).
- **Proof:** record time from navigation start to `window.__aq3.ready`; screenshot the loading state if it lasts > 300 ms.

### A4. Scene transitions (wipes)

- Full-screen scene changes (Title → Play → Results → Retry) use a 250–400 ms wipe: an ink panel slides or fades in (180 ms), the scene switches under it, the panel fades out (180 ms). A radial ink iris or a diagonal accent sweep with the logo glyph looks intentional; a plain 1-frame cut does not.
- Quick UI panels (Pause, Settings) use 180–220 ms fade + 8 px rise; closing uses 120–160 ms.
- The wipe never eats input for more than 450 ms. Restart skips the wipe (≤ 150 ms) so the retry loop stays fast.
- Reduced motion: replace the sweep with a 120 ms fade.
- **Proof:** 3 frames of one transition (start, mid, end) and a playtest log with zero hard cuts.

### A5. Camera intro

- On the first run and on Retry: start camera at zoom 1.10–1.15 (2D) or 1–2 m back along the view direction (3D), ease to normal over 350–600 ms with ease-out-cubic. The player may move at the same moment; do not lock control to show off.
- On Retry the intro is ≤ 150 ms so the player is back in control quickly.
- Under reduced motion, start at normal zoom.
- **Proof:** two frames 300 ms apart show the change; time-to-control recorded ≤ 600 ms (first run), ≤ 1.5 s (retry).

### A6. HUD arrival and objective banner

- At run start: HUD clusters fade and slide 6 px into place, staggered 60 ms apart, ending at 180 ms. Hide the HUD on the title; show it only in play.
- An objective banner (centre-top, 1.8 s) states the goal in ≤ 6 words: "Survive 5 waves", "Reach the beacon". It eases in 250 ms, holds 1.2 s, eases out 250 ms, then the short goal docks into the HUD.
- Wave or round banners repeat the same motion and a matching sound.
- **Proof:** screenshot at 1 s shows banner + HUD; banner gone by 2.5 s.

### A7. The results ritual ("one more run")

The results screen is a 2-second ceremony. Copy this timeline exactly; it is the strongest retention tool a small game has.

| Time | Event | Numbers |
| --- | --- | --- |
| 0.0 s | Outcome triggers; input locks on the game, not on menus | slow-mo 0.35–0.6 s, stinger starts |
| 0.5 s | Dim + slight blur behind the panel; outcome banner slides in ("Dawn breaks" / "Night fell") | opacity 0→1 200 ms, translateY 10→0 px |
| 0.8 s | Score counts up from 0 (or from old best when lower) to final | 700 ms, ease-out-cubic, tick sound every ~30 ms |
| 1.1 s | Best compare: if beaten, "NEW BEST" stamp; else "Best: <n>" with the gap | stamp: scale 1.4→1.0 over 220 ms ease-out-back, 10–16 particles, chime |
| 1.3 s | Medal/rank stamp (Gold / Silver / Bronze or S/A/B) + one useful stat | 350 ms pop, 120 ms after the best check |
| 1.5 s | Next-goal line + bar: "Next: 1,500 for Silver" | current → target progress bar, 300 ms fill |
| 1.8 s | **Retry** is focused; Enter/Space/R work; Title is secondary | restart to control ≤ 1.5 s |

- Skippable: after 0.3 s any click/Enter/Space completes the animation instantly, then Enter retries.
- Sound: one win stinger or lose stinger; ticking during count-up; one chime for a best; no other chatter.
- The lose screen never says just "Game Over". Say what happened in world words and show the closest goal ("3 waves short of Dawn").
- **Proof:** screenshots at 0.4 s, 1.0 s and 2.0 s; `playtest.json` records `newBest`, `medal`, `retryMs`.

### A8. Store-ready key art and capsule

- One text-free key art at 1280×720 (or 1920×1080 master), generated with the host image tool per store-and-release.md, saved under `docs/`. It shows the hero doing the signature verb, in the game's palette, with negative space for the title.
- Title added as type for the README hero and capsule. Make a capsule crop (16:9, e.g. 920×430 master) where the hero and one accent shape still read at 200 px wide.
- Must match the in-game hero and palette. If the store art shows a hero the game does not have, regenerate.
- **Proof:** key art + capsule files exist; view both at 200 px wide.

### A9. Credits with character

- A short credits screen: one warm line ("Made by one tired lighthouse keeper and a lot of embers."), then rows for art tool, music/SFX tool, fonts and licenses, library credits, and an AI-generation note. **Back** focused on open.
- One click from Title; never buried behind Settings.
- **Proof:** screenshot; CREDITS.md matches the list.

---

## 3. The detail catalogue

Sixty micro-details, grouped by where the player meets them. **Priority:** `MUST` = a real game without it looks unfinished (ship blocker if missing without a listed reason); `SHOULD` = most games need it; `NICE` = add if scope allows. Each row has one exact spec and one proof that counts as evidence in the checklist (section 7). Values match game-feel.md; full-screen wipes use 250–400 ms (the 0.2 s transition in game-feel.md is the floor for quick UI fades).

### 3.1 Menus and UI (D01–D12)

| ID | Detail and exact spec | Priority | Evidence |
| --- | --- | --- | --- |
| D01 | Button hover/focus lift: hover = brightness 1.08 + translateY(−1 px) over 80 ms; keyboard focus = 2 px accent ring, 2 px offset; zero layout shift and no `outline: none` | MUST | 2 frames 100 ms apart; CSS shows both states |
| D02 | Button press: scale 0.96 for 70 ms, release ease-out-back over 140 ms, click sound on press; Space/Enter give the same press on the focused button | MUST | frames at press and release; 1 click counted in audio probe |
| D03 | UI sounds on every control: click on press, softer back sound on Back/Esc, tick per slider step, quiet hover tick for keyboard focus only (≤ −18 dBFS) | MUST | silent-button audit: 0 silent controls |
| D04 | Primary button signature: idle pulse ring (scale 1.00→1.04→1.00 over 900 ms every 2.4 s) or sheen every 4 s; off under reduced motion | SHOULD | title frames 1.2 s apart differ; reduced-motion run shows none |
| D05 | Screen enter/exit: in = opacity 0→1 + translateY 8→0 px over 180–220 ms ease-out-cubic; out = 120–160 ms ease-in-cubic; same direction on every screen | MUST | timestamps/two frames per screen |
| D06 | Focus management: opening a screen focuses its primary button; Esc/Back returns focus to the opener; Tab order matches visual order; Enter/Space activate | MUST | keyboard-only playtest log, 0 dead stops |
| D07 | Settings live feedback: volume slider plays a preview tick per change, toggles slide the knob 120 ms + click, every change writes storage immediately | MUST | change → reload → values kept (playtest JSON) |
| D08 | Title logo motion: glint sweep across the wordmark every 6–8 s (400 ms); pointer parallax ≤ 6 px, 5 s ease; off under reduced motion | SHOULD | 2 title frames show the sweep |
| D09 | HUD entrance: clusters fade/slide 6 px in, staggered 60 ms apart, done by 180 ms; HUD hidden on Title | MUST | run-start frame at 200 ms + at 1 s |
| D10 | HUD count pulse: changed number scales 1.15→1.0 over 120 ms; gain flashes accent for 100 ms, loss flashes white 70 ms; tabular numerals | MUST | 2 frames 120 ms apart; CSS `tabular-nums` |
| D11 | Title best chip: "Best: <score> · <medal>" or "No runs yet"; updates straight after a run | MUST | title screenshots before/after a scored run |
| D12 | Footer: version, sound-credit line ("Sound on · click to enable"), mute state, Credits link; fits at 500 px wide | SHOULD | 500×693 screenshot, no overflow |

### 3.2 First 10 seconds (D13–D20)

| ID | Detail and exact spec | Priority | Evidence |
| --- | --- | --- | --- |
| D13 | One-line hook on Title: ≤ 8 words, verb-first ("Hold the lantern until dawn") | MUST | title screenshot |
| D14 | First-run How to play: auto-shown once before the first run; ≤ 3 cards (Goal / Controls / One tip); Start is the last button; skippable with Esc | MUST | cleared storage → Play path log + screenshot |
| D15 | Contextual hints: one at a time, ≤ 64 chars, bottom-centre, appears ≤ 0.5 s after spawn, fades 300 ms; shown only while that verb has been used ≤ 1 time and never after 20 s | MUST | hint list in design + playtest frames |
| D16 | First kill ≤ 5 s of control: first target in reach within 1.5 s, dies in 1 hit (or 2 quick hits), full feedback stack on it | MUST | measured seconds in playtest JSON |
| D17 | First reward ≤ 10 s: a pickup drops or a score pip lands by 10 s, with fly-in and tick | MUST | measured seconds + screenshot |
| D18 | Round count-in: "3 · 2 · 1 · GO" at 350 ms each with tick sounds, or a 300 ms "GO!" banner; control unlocks on GO | SHOULD | 3 frames + state `playing` at GO |
| D19 | Visible goal at entry: objective banner or a clear world goal ("Survive 5 waves", "Collect 12 shards") visible at t = 1 s, then docked in the HUD | MUST | screenshot at 1 s + HUD label |
| D20 | Controls match: How to play and Pause list the real keys/buttons for every supported device | MUST | side-by-side table of bindings vs UI, 0 mismatches |

### 3.3 Verbs, combat and feedback (D21–D34)

| ID | Detail and exact spec | Priority | Evidence |
| --- | --- | --- | --- |
| D21 | Feedback card complete: every verb has animation + particle/VFX + sound + camera or HUD response; empty cells say "none" with a reason; numbers from game-feel.md section 1 | MUST | feedback card in GAME_DESIGN.md, 0 empty cells without reason |
| D22 | Hit confirm: enemy hit flash 70 ms, 3–5 sparks, ≤ 6 damage numbers on screen, hit-stop 40–90 ms, hit sound with ±4–6% random pitch | MUST | frame at +70 ms; screenshot counts sparks/numbers |
| D23 | Kill confirm: 150–300 ms death reaction (flash, burst of 8–14 particles, shrink or knockback) before removal; kill chime; score pip flies to HUD over 250 ms | MUST | frames at 0 and +150 ms; audio probe counts chime |
| D24 | Combo/streak (if the design has one): appears at ≥ 2; increment pop 1.2→1.0 over 100 ms; bar drains over the 2.0 s window; callouts at 5/10/20 ("x5!"); break plays a drop note + bar flash | SHOULD | combo run screenshot + state `combo` |
| D25 | Pickup juice: magnet 64 px, fly-in 150–220 ms, 4–6 rising sparks, arpeggio pitch +2 semitones per combo step (cap +12), HUD pulse 1.15→1 over 120 ms | MUST | pickup frames; decoded cue count |
| D26 | Low-health state: at < 25% HP or 1 hit left — corner vignette pulses 0→0.35 alpha at 1.2 Hz, heartbeat loop, HP number turns danger colour, music low-passed to 800 Hz; all restore above the threshold | MUST | low-HP screenshot; filter value in code; reduced-motion check |
| D27 | Defeat sequence: 0.35 s slow-mo (time scale 0.25→1.0), flash, lose stinger, 200 ms dim, then results; never an instant cut to black | MUST | 3 frames + stinger cue in audio probe |
| D28 | Victory sequence: 0.6 s slow-mo or freeze frame, 20–30 ember/confetti particles, fanfare 1.2–2.0 s, dim, then results | MUST | 3 frames + fanfare cue |
| D29 | Spawn telegraph: ground mark or smoke for 0.45 s (heavy 0.9 s) with a sound cue; no damage possible during it; never closer than 80 px to the player | MUST | frame sequence + timing constant in TUNING |
| D30 | Enemy wind-up: 0.35–0.6 s visible anticipation (pose/colour change + sound) before any hit lands; damage lands on animation contact, not before | MUST | 3 frames across the wind-up |
| D31 | Idle life: player breathes ±1–2 px at 0.5–1 Hz and blinks every 2–5 s; enemies sway ±1 px; menu actors idle too | MUST | 2 frames 1 s apart differ |
| D32 | Near-miss (action games): a threat passing within 12 px gives 2–3 white sparks + soft whoosh; optional 30 ms micro-slow, never more | SHOULD | frame + cooldown cap (≥ 0.5 s between triggers) |
| D33 | Floating score: +N floats 24 px up over 500 ms and fades ease-out; pooled; max 8 floats at once | MUST | mid-float screenshot; pool cap in code |
| D34 | Signature moment: one per game (ultimate, wave clear, boss break, ring pass) — 200 ms zoom to 1.03, 120–180 ms hit-stop, unique sound, accent flash; the frame you put on the store page | MUST | hero screenshot `03-hero.webp` + timing in code |

### 3.4 World and ambient motion (D35–D41)

| ID | Detail and exact spec | Priority | Evidence |
| --- | --- | --- | --- |
| D35 | Ambient layer: ≥ 1 non-gameplay motion layer — 12–24 dust motes, embers, snow or fireflies drifting 4–12 px/s, below actor value and behind gameplay | MUST | 2 frames 1 s apart differ; particle count in code |
| D36 | Depth/parallax: 2D = 2–3 layers at 0.25× / 0.5× / 1× scroll, motion ≤ 6% of screen width; 3D = fog + 2 readable landmark distances | SHOULD | values in TECHNICAL_PLAN.md + screenshot |
| D37 | Light flicker: key lights (fire, neon, lamp) vary 2–4% intensity at 3–7 Hz plus ±1 px sprite position; static under reduced motion | SHOULD | sampled intensity values; reduced-motion run |
| D38 | Dust and trails: footstep dust 2–3 particles every 0.25 s; dash leaves 4–6 afterimages for 0.2 s; landing puff 4–6 particles | MUST | frames of dash and landing |
| D39 | World reacts: ≥ 2 reactions (grass bends, embers rise on dash, enemies squish on spawn, props shake near a hit) | SHOULD | list + one frame per reaction |
| D40 | Dynamic music: for the final 25% (or elite/boss spawn) open a low-pass from 800 Hz to 20 kHz over 1.5 s, add a stem, or raise music 2 dB with a layer; resolve on win/lose | MUST | audio graph/filter log + 2 `state()` reads (intensity 0→1) |
| D41 | Vignette + grain: static corner vignette ≤ 25% darkness; grain ≤ 4% opacity; both off or halved under reduced motion | SHOULD | settings run + screenshot |

### 3.5 Results, meta and retention (D42–D50)

| ID | Detail and exact spec | Priority | Evidence |
| --- | --- | --- | --- |
| D42 | Results ritual: the A7 timeline — count-up 700 ms, best compare, medal, next goal, Retry focused; total ≤ 1.8 s; skippable after 0.3 s | MUST | frames at 0.4/1.0/2.0 s; `retryMs` in JSON |
| D43 | Next-goal line: one line + bar with current → target ("Next: 1,500 for Silver"); always shown after win and lose | MUST | results screenshots for win and lose |
| D44 | New-best moment: when a run beats the best — "NEW BEST" stamp (scale 1.4→1.0, 220 ms), 10–16 accent particles, unique chime; mid-run the HUD flashes "New best!" once when passed | MUST | title best chip changes; 2 frames + chime count |
| D45 | Run stat: one useful stat besides score (kills, accuracy, best combo, time) in the game's own words | SHOULD | results screenshot |
| D46 | Goals/trials: 3–5 local challenges ("Reach x10 combo", "Clear without dashing"); saved; medal badge on Title when done | SHOULD | storage keys + Title screenshot |
| D47 | Daily run: seeded by date (e.g. `YYYYMMDD`); same seed for the same date, separate best chip; one button on Title | SHOULD | two dates → different seeds; same date → identical layout |
| D48 | Share line: "Copy result" copies "I scored 1,240 in <Game> — <url>" and shows "Copied" for 1.2 s; zero network calls | NICE | clipboard value in playtest JSON |
| D49 | Retry loop: Enter/Space/R or click on results reaches control in ≤ 1.5 s; skip logo/intro (≤ 150 ms) | MUST | `retryMs` ≤ 1500 in JSON |
| D50 | Safe persistence: settings, best, medals under `aq3.<slug>.*`; corrupt JSON resets to defaults without a crash or console error | MUST | corrupt-storage playtest: 0 errors, defaults loaded |

### 3.6 Audio micro-details (D51–D55)

| ID | Detail and exact spec | Priority | Evidence |
| --- | --- | --- | --- |
| D51 | Silent-button audit: every button, slider step, toggle and link plays a cue; 0 silent controls in the audit table | MUST | audit table: n/n controls wired |
| D52 | Ducking: win/lose/pause stingers duck music 3 dB over 0.4 s and restore over 0.6 s | SHOULD | gain values in audio code + probe log |
| D53 | Variation: frequent SFX use 2–3 samples or ±4–6% random pitch; no machine-gun identical hits | SHOULD | cue-sheet rows with variation noted |
| D54 | Stingers: win 1.2–2.0 s, lose 0.8–1.5 s, pause whoomp 0.2 s, new-best chime 0.5 s, low-health heartbeat loop | MUST | cue sheet rows + decoded buffers in probe |
| D55 | Seamless music: loop 40–60 s, seam gap ≤ 50 ms, 0.5 s fade-in on first gesture, 0.4 s fade on results; nothing plays before unlock | MUST | ffprobe duration + playback log |

### 3.7 Presentation edges (D56–D60)

| ID | Detail and exact spec | Priority | Evidence |
| --- | --- | --- | --- |
| D56 | Boot/loading: first paint ≤ 300 ms in the game's ink colour; if ready > 300 ms show logo + hint + progress bar after 1 s; error state in plain words + Reload | MUST | ready time in JSON; loading/error screenshots |
| D57 | Reduced motion: removes shake, FOV kick, flashes > 20%, parallax, logo sweep and flicker; essential feedback (70 ms hit flash, count-up) stays | MUST | reduced-motion run: 3 screenshots + `state().reducedMotion` |
| D58 | Touch and narrow: playable at 500×693; controls ≥ 44 px with ≥ 8 px gaps; pause and mute always visible; no overflow or scrollbars | MUST | 500×693 screenshot in play + touch playtest log |
| D59 | Credits character: one warm line, then fonts, tools, sound and AI-generation notes with licenses; Back focused; reachable in one click from Title | SHOULD | Credits screenshot + CREDITS.md match |
| D60 | Copy proofread: zero TODO/lorem/placeholder text; buttons 1–2 verb words; consistent world words; no ALL-CAPS sentences; title ≤ 24 characters | MUST | text search output + 4 screenshots |

---

## 4. First 10 seconds, last 10 seconds

These two windows decide whether a player stays and whether they press Retry. Build both as fixed beats, like the results ritual.

### 4.1 The first 10 seconds after pressing Play

| Time | What the player gets | Rules |
| --- | --- | --- |
| 0.0 s | Click sound + 250–400 ms wipe; input accepted at once | No dead press, no second confirmation |
| 0.2–0.6 s | Camera intro (A5) ends; HUD staggers in (D09); goal banner (D19) | Control is enabled by 0.6 s at the latest |
| 0.6–1.0 s | First hint appears: one verb, ≤ 64 chars ("Space — jump. Hold for height.") | One hint only; no modal, no tutorial pause |
| 1.5–3.0 s | First target appears with telegraph; reachable within 1.5 s | The first target is slow, clear, and dies in 1 hit |
| 3.0–5.0 s | First kill with full feedback stack (D22, D23) + micro goal "Kill 1 / 3" ticks | First kill ≤ 5 s after control |
| 5.0–8.0 s | First reward drops and flies in (D17); second beat starts | First reward ≤ 10 s; hint for the second verb only after the first is used |
| 8.0–10.0 s | Player has moved, hit, and collected; music is in; ≥ 4 distinct cues heard | No death before 15 s on a first run; no menu after Play |

**Never in the first 10 seconds:** a text wall, a cutscene longer than 1.5 s, a settings dialog, an empty screen, a harmless enemy that stays for 10 s, or a tutorial that locks control.

**Measure and record** (in `POLISH_LOG.md`): time to control, time to first kill, time to first reward, time to first death (first run). Targets: ≤ 0.6 s, ≤ 5 s, ≤ 10 s, ≥ 15 s.

### 4.2 The last 10 seconds of a run (win or lose)

| Time | What happens | Rules |
| --- | --- | --- |
| 0.0 s | Outcome triggers; 0.35–0.6 s slow-mo; stinger starts; input to the game stops | World keeps moving (particles, slow-mo) — never a hard freeze |
| 0.3–0.8 s | Flash or vignette pulse; outcome banner slides in ("Dawn breaks" / "Night fell") | Banner ≤ 4 words, in the game's voice |
| 0.8–1.5 s | Results panel: count-up, NEW BEST stamp, medal, stat, next-goal bar | The A7 timeline; skippable after 0.3 s |
| 1.8 s | Retry focused; Enter/Space/R restart; Title secondary | Screen reader announces outcome once (aria-live) |
| 1.8–2.3 s | (If Enter) 150 ms wipe, intro ≤ 150 ms, control restored | Retry to control ≤ 1.5 s total |

**Never at the end of a run:** an unskippable credit roll, a dead "Loading…", a results screen without the best score, Retry not focused, the same screen for win and lose, or a silent transition.

**Measure and record:** results total time (target ≤ 1.8 s), retry-to-control (≤ 1.5 s), outcome stinger present (yes/no), best score visible (yes/no).

---

## 5. Pacing and escalation

A 3–8 minute game lives or dies on its shape. Flat is the most common failure: the same enemies at the same rate with the same music until a bar empties. Shape means something new at every quarter, a breather after every push, and a finish that feels earned.

### 5.1 The default run shape (3–8 minutes)

| Share of run | Beat | What the player does | Difficulty | Music / visual layer |
| --- | --- | --- | --- | --- |
| 0–10% (0–20 s) | **Hook and teach** | One verb, one slow target, one reward | Lowest; death not possible before 15 s on a first run | Music in; calm base layer; hint 1 |
| 10–25% | **First flow** | Repeats the verb against 2 patterns; first combo | Low; 0–1 deaths for a new player in the first quarter | Base loop; no filter |
| 25–50% | **Add a twist** | Second enemy or hazard, first real decision | Medium; one new thing introduced alone | Music keeps base; one new visual accent |
| 50–75% | **Pressure** | Patterns combine; elites or a wave spike; mini-climax at ~65% | Medium-high; one 5–10 s breather after the spike | Elite banner + sound; low-pass starts to lift at 50% |
| 75–95% | **Climax** | Final wave, boss phase or last surge; signature moment fires | Highest for 25–40 s, then a short 3–5 s pause | Music at full intensity (D40); accent lighting; callouts |
| 95–100% | **Resolution** | Win or lose; slow-mo, stinger, results ritual | Zero | Stinger, dim, results |

```text
Intensity
  ^                         ##
  |                  ##    ####
  |           ##    ####  ######
  |     ##   ####  ###### ######
  | ##  #### ##### ##### ######
  +----|-----|-----|-----|------|--> time
    hook  flow  twist pressure climax   (breathers between bursts)
```

### 5.2 Rhythm rules that apply to every genre

- **Push and breathe:** 20–40 s of rising pressure, then 5–10 s of recovery (pickups, a short lull, a friendly sound). Never more than 45 s without a breather.
- **One new thing at a time:** introduce an enemy, hazard or rule alone; let the player see it twice; only then combine it with an older one.
- **Spikes are announced:** every third wave (or every mini-climax) has a 0.4 s banner + horn, a colour change, and a 15–25% jump in threat — never a 2× jump.
- **The death must be nameable:** if the first-time player dies, they can say what hit them. Fix unfair deaths before raising difficulty.
- **Finish on a high:** the last 25% is the most intense part; never end on the easiest wave or on a long empty walk.
- **Landmarks and goals:** in level-based games, a new silhouette or landmark every 8–12 s of travel, and the goal visible or pointed to at least every 15 s. Optional risk/reward pickups sit 3–5 s off the main path.
- **No dead time:** nothing longer than 10 s without a choice, a threat, a reward or a landmark. If a cutscene or travel stretch is longer, let the player skip it.

### 5.3 Default ramps to copy

**A. Five-wave arena (3–6 min)** — the safest complete shape for a 2D action game:

| Wave | Spawn | New element | Expected first-run result |
| --- | --- | --- | --- |
| 1 | 6 slow enemies, one at a time | Teach the main verb; 1 pickup drop | Clear with 0–1 deaths, 2+ combo |
| 2 | 8 enemies incl. 2 fast | First pattern recognition | Clear, take 0–1 hits |
| 3 | 10 enemies + 1 elite (0.9 s telegraph, banner) | Elite: 3-hit kill, drops big pickup | Clear with 1 hit; breather after |
| 4 | 12 enemies + 1 hazard | Combined pressure | 1–2 hits; heal drop at wave start |
| 5 | 14 enemies + boss/final surge (2 attacks, 2 phases) | Signature moment; music full | Win or lose close; 3–8 min total |

**B. Level or room chain (12–16 rooms, 3–6 min)** — for platformers and mini-adventures:

| Room role | Count | What it does |
| --- | --- | --- |
| Teach | 3–4 | One new rule in a safe room; unavoidable success |
| Practice | 3–4 | Same rule with slight variation; first optional collectible |
| Twist | 2–3 | Combine with an old rule; one failure is cheap (respawn ≤ 0.5 s) |
| Test | 2–3 | A short gauntlet that needs the room's whole idea |
| Breather | 1–2 | Short, pretty, no danger; sound and view change |
| Finale | 1 | Final test mixing the last two ideas; ends on a win screen and a time |

**C. 3D collectathon or flight course (3–6 min)**

| Zone | Share | New element | Landmark |
| --- | --- | --- | --- |
| 1 Take-off | First 20% | Steering, the main pickup (3–4 in a guiding trail) | Start island + beacon visible on the horizon |
| 2 Skills | Next 30% | One gate/ring, one hazard or wind, first off-path cluster | Tall spire or arch visible from zone 1 |
| 3 Surge | 25–50% | Faster route: boost ring, falling or moving hazard, elite pickups | Colour-shifted sky or lighting; music layer opens |
| 4 Finale | Last 25% | Dense cluster near the goal, one last risk | Beacon glows stronger as pickups remain low; win + rank |

### 5.4 What must change at 25 / 50 / 75 %

| Progress | Must be different from the first quarter | Check |
| --- | --- | --- |
| 25% | A second threat or pattern exists; the player has made one real choice (upgrade card, path, risk) | Screenshot at 25% differs in content from the 10% screenshot |
| 50% | Difficulty is visibly higher (count, speed or elite); music or lighting has started to lift; new pickup or reward exists | Enemy count or wave table shows the step; `state()` shows intensity > 0 |
| 75% | A spike was announced and survived; the arena, sky or hazard reads different from the start; a breather happened | Banner screenshot; colour/sky comparison |
| 95% | Final surge or boss with its own sound and banner; signature moment fired at least once | Hero screenshot exists |

### 5.5 Anti-pacing list

- Three identical waves in a row with no new element and no larger count.
- A difficulty jump over 25% between consecutive beats (unless the player chose a harder path).
- A boss whose only change is a bigger health bar.
- More than 10 s of walking, waiting or dialogue with no input and no reward.
- Music that never changes from start to finish; silence during the climax.
- A win that arrives with no slow-mo, no sound and no results ceremony.
- A run shorter than 2 minutes or longer than 10 minutes without a strong replay reason.

### 5.6 Verify pacing

1. Fill the ramp table in `GAME_DESIGN.md` with real numbers before building it.
2. Run the playtest; log the state at every quarter (time, score, enemies, wave, HP). Put the four rows in `studio/POLISH_LOG.md`.
3. Take four screenshots at 10%, 35%, 65% and 90% of a run; they must show visible change (enemy count, lighting, UI banners, arena state).
4. Measure total run length; target 3–8 minutes for a first win path and a 30–90 s retry loop.

---

## 6. The 12 weak-model musts and the three-pass polish protocol

### 6.1 The 12 weak-model musts

If context is short, the model is weak or time is tight, do these twelve first. They give the largest jump in perceived quality per line of code. Every one maps to details in section 3 and has a proof you must show.

| # | Must | Exact numbers | Maps to | Proof |
| --- | --- | --- | --- | --- |
| 1 | Designed logo, not a plain heading | Display face 56–88 px + one glyph/rule in accent + shadow; glint every 6–8 s | A1, D08 | 400×160 crop still reads as a logo |
| 2 | Live title + ambient layer | Attract scene or slow-drift art, plus 12–24 ambient particles in play | A2, D35 | Two frames 1 s apart differ on title and in play |
| 3 | Scene wipes, never hard cuts | 250–400 ms ink/accent wipe; 180–220 ms panel fades | A4, D05 | 3 transition frames; 0 hard cuts in playtest |
| 4 | Button states + UI sounds | Hover 80 ms, press 70 ms, focus ring 2 px; click/back/tick on every control | D01–D03 | Silent-button audit 0 missed |
| 5 | Complete feedback cards | Every verb: animation + particles + sound + camera/HUD; hit-stop 40–90 ms; flash 70 ms | D21, D22 | Filled card; +70 ms hit frame |
| 6 | Kill confirmation | 150–300 ms death reaction, 8–14 particles, chime, score pip flies 250 ms | D23 | Frames at 0/+150 ms; chime in probe |
| 7 | Results ritual | Count-up 700 ms, NEW BEST stamp 220 ms, medal, next goal, Retry focused, total ≤ 1.8 s | A7, D42–D44, D49 | Frames 0.4/1.0/2.0 s; `retryMs` ≤ 1500 |
| 8 | First 10 seconds teach by doing | Control ≤ 0.6 s, first kill ≤ 5 s, first reward ≤ 10 s, hint ≤ 64 chars | D14–D19 | Measured seconds in JSON |
| 9 | Low-health state | < 25% HP: vignette to 0.35 alpha at 1.2 Hz, heartbeat loop, music low-pass 800 Hz | D26 | Low-HP screenshot + code values |
| 10 | Win and lose are ceremonies | 0.35–0.6 s slow-mo, stinger (win 1.2–2 s, lose 0.8–1.5 s), 200 ms dim, then results | D27, D28, D54 | 3 frames per outcome; stinger cues decoded |
| 11 | Dynamic music | Final 25% opens low-pass 800 Hz→20 kHz over 1.5 s or adds a stem (+2 dB) | D40 | Filter/stem log + state intensity 0→1 |
| 12 | Instant retry | Results → control ≤ 1.5 s; skip logo and long intros | D49 | `retryMs` measured and logged |

### 6.2 The three-pass polish protocol

Run these as three separate task cards after the first time all gates pass (qa-gates.md requires two polish passes; this protocol runs three, in order). Each pass follows the same law: **screenshot before → name the three worst visible problems → fix only those → screenshot after → log it.** A pass that changes no pixels or sounds is not a pass.

| Pass | Goal | Time box | Proof you keep |
| --- | --- | --- | --- |
| **P1 Readability** | The game reads in one second on every screen | 30–60 min | `qa-out/polish-1-before.png`, `polish-1-after.png` |
| **P2 Feedback** | Every verb and event answers loudly and in time | 60–90 min | `polish-2-hit.png`, `polish-2-kill.png`, `polish-2-results.png`, `playtest.json` |
| **P3 Character** | The game has a voice, motion and a reason to return | 45–75 min | `polish-3-title.png`, `polish-3-hero.png`, `polish-3-narrow.png` |

**P1 — Readability pass.**
1. Take a gameplay screenshot at 1440×900 and 500×693 in the middle of a busy moment and a title screenshot. Save as `polish-1-before.png`.
2. Squint at each (blur or shrink to 5%). Write the three worst visible problems, ranked by player impact. Typical: player blends into the background; HUD text is small or lost on bright art; background is too detailed or too bright; the title looks like plain text; a screen has unstyled controls.
3. Fix only those three. Usual fixes: raise actor value contrast and add a rim/outline, lower background values to 10–35%, add a dark backing under HUD text, cut background particles in the gameplay band, replace the plain title with A1, enlarge body text (≥ 13 px, HUD 16–22 px).
4. Re-take the same screenshots as `polish-1-after.png`. Verify: player found in ≤ 1 s, goal readable at 1 s, text contrast ≥ 4.5:1, no overflow at 500 px. Re-check gates G3 and G6.

**P2 — Feedback pass.**
1. Open the feedback card (game-feel.md section 1) and the detail catalogue D21–D34, D38, D51. For every verb, enemy attack, pickup, hit, kill, hurt, win and lose, tick which channels exist: animation, particles, sound, camera, HUD.
2. List every missing channel and every timing that breaks the numbers (hit-stop 40–90 ms, flash 70 ms, kill reaction 150–300 ms, telegraph 0.45 s, wind-up 0.35–0.6 s, screen shake trauma 0.2/0.45/0.8).
3. Add the missing channels and fix the worst three timings. Check hit-stop pauses the simulation but not audio; shake respects reduced motion; shake cap 12 px.
4. Capture `polish-2-hit.png` (+70 ms after a hit), `polish-2-kill.png`, `polish-2-results.png` (during the count-up). Measure input-to-first-reaction (< 100 ms) and retry-to-control (≤ 1.5 s) in `playtest.json`. Re-check gates G4 and G5.

**P3 — Character pass.**
1. Review title, play, results and narrow screenshots together. Ask: would a stranger remember this game tomorrow? If not, what is missing: logo treatment, live title, ambient motion, music change, copy voice, results ceremony, next-goal line, key art?
2. Fix the three weakest anchors from A1, A2, A7, A8, A9 and details D08, D31, D37, D39, D40, D44, D46, D59, D60. Add copy in the game's own voice: hook ≤ 8 words, outcome ≤ 4 words, next-goal line concrete with a number.
3. Re-take `polish-3-title.png`, `polish-3-hero.png`, `polish-3-narrow.png`. Confirm: title frames differ over 1 s; music intensity changes at 75%; results show NEW BEST (after a beaten score) and a next goal; 0 placeholder strings.
4. Re-score the ten AQ-3 scorecard criteria from qa-gates.md. Target average ≥ 4.0, no criterion below 3. Re-check G0 and G8, then run `studio.mjs check`.

**Pass rules.**
- Never start a pass by refactoring code. Code changes are allowed only to serve a visible or audible fix.
- Three problems per pass, ranked. Do not fix seven shallow things; fix the top three properly.
- Keep the before screenshot. If before and after look the same at a glance, the pass does not count — look again.
- Under reduced motion, re-take one screenshot to confirm the game still reads without shake, flicker or parallax.
- Every pass ends with a `POLISH_LOG.md` row (section 7.3) and an updated `QA_REPORT.md` evidence line.

---

## 7. The commercial polish checklist (P01–P60)

Sixty checks, one per detail in section 3. A check counts only with the evidence in the last column — a screenshot, a measured number, a log line or a search output. Copy this table into `studio/POLISH_LOG.md` (or keep it under section 7.1 there) and tick as you verify.

| # | Check | Evidence that counts |
| --- | --- | --- |
| P01 | Button hover/focus visible in 80 ms; no layout shift | Hover/focus frames; CSS shows both states |
| P02 | Press scale 0.96 + click on press; keyboard press matches | Press/release frames; click counted in audio probe |
| P03 | Every control has a click/back/tick cue | Silent-button audit: 0 silent |
| P04 | Primary button signature motion, off in reduced motion | Title frames 1.2 s apart; static reduced-motion frame |
| P05 | Screens enter 180–220 ms / leave 120–160 ms, same direction | Two frames per screen or timestamps |
| P06 | Focus opens on primary; Esc returns focus; Tab order visual | Keyboard-only log, 0 dead stops |
| P07 | Settings preview sound/motion and save immediately | Change → reload → value persists |
| P08 | Logo glint every 6–8 s + parallax ≤ 6 px, off in reduced motion | 2 title frames show the sweep |
| P09 | HUD staggers in by 180 ms; hidden on Title | Run-start frame at 200 ms |
| P10 | Count pulse 1.15→1 over 120 ms + colour flash | 2 frames 120 ms apart |
| P11 | Title chip shows best/medal or "No runs yet" | Before/after run screenshots |
| P12 | Footer has version, sound line, Credits link at 500 px | 500×693 screenshot, no overflow |
| P13 | Hook ≤ 8 words, verb-first | Title screenshot |
| P14 | First-run How to play: auto once, ≤ 3 cards, skippable | Cleared-storage run log |
| P15 | One hint at a time, ≤ 64 chars, never after 20 s | Hint list + 2 frames |
| P16 | First kill ≤ 5 s after control | Measured seconds in playtest JSON |
| P17 | First reward ≤ 10 s | Measured seconds + screenshot |
| P18 | Count-in or GO banner; control unlocks on GO | 3 frames + state `playing` at GO |
| P19 | Goal visible at 1 s, then docked in HUD | Screenshot at 1 s |
| P20 | Controls in How to play and Pause match real bindings | Comparison table, 0 mismatches |
| P21 | Feedback card complete for every verb | Filled card, 0 unexplained gaps |
| P22 | Hit: flash 70 ms, 3–5 sparks, ≤ 6 numbers, hit-stop 40–90 ms, pitch ±4–6% | +70 ms hit frame; code values |
| P23 | Kill: 150–300 ms reaction, 8–14 particles, chime, pip flies 250 ms | Frames 0/+150 ms; chime cue |
| P24 | Combo counter, callouts at 5/10/20, break feedback (if combo exists) | Combo screenshot + `state().combo` |
| P25 | Pickup: magnet 64 px, 150–220 ms fly-in, sparks, pitch ladder, HUD pulse | Pickup frames |
| P26 | Low health: vignette 0.35 at 1.2 Hz, heartbeat, low-pass 800 Hz, restores | Low-HP screenshot + code values |
| P27 | Lose: 0.35 s slow-mo, stinger, 200 ms dim, results | 3 frames + stinger cue |
| P28 | Win: 0.6 s slow-mo, 20–30 particles, fanfare 1.2–2 s, results | 3 frames + fanfare cue |
| P29 | Spawn telegraph 0.45 s (0.9 s heavy), no damage during, 80 px clear | Frames + TUNING value |
| P30 | Enemy wind-up 0.35–0.6 s with pose/sound; damage on contact | 3 frames across wind-up |
| P31 | Idle life: player breathe/blink, enemy sway | 2 frames 1 s apart differ |
| P32 | Near-miss sparks + whoosh, cooldown ≥ 0.5 s | Frame + cooldown value |
| P33 | Floating +N rises 24 px over 500 ms; pool cap 8 | Mid-float screenshot; pool cap in code |
| P34 | Signature moment: zoom 1.03, hit-stop 120–180 ms, unique sound | `03-hero.webp` + timing in code |
| P35 | Ambient layer: 12–24 particles, 4–12 px/s | 2 frames 1 s apart differ; count in code |
| P36 | Parallax 0.25×/0.5×/1× or 3D fog + 2 landmark distances | Values in TECHNICAL_PLAN.md + screenshot |
| P37 | Light flicker 2–4% at 3–7 Hz, static in reduced motion | Sampled intensity values |
| P38 | Step dust, 4–6 dash afterimages for 0.2 s, landing puff | Dash + landing frames |
| P39 | ≥ 2 world reactions (grass, embers, squish, props) | List + 1 frame each |
| P40 | Music lifts at 75% (low-pass 800 Hz→20 kHz 1.5 s, stem or +2 dB) and resolves | Filter/stem log + state intensity 0→1 |
| P41 | Vignette ≤ 25%, grain ≤ 4%, off or halved in reduced motion | Screenshot + settings run |
| P42 | Results total ≤ 1.8 s, skippable after 0.3 s | Frames 0.4/1.0/2.0 s; `retryMs` |
| P43 | Next-goal line + bar on win and lose | 2 results screenshots |
| P44 | NEW BEST stamp 220 ms + 10–16 particles + chime; mid-run notice once | Frames + chime count |
| P45 | One useful stat besides score | Results screenshot |
| P46 | 3–5 local trials saved; badge on Title | Storage keys + Title screenshot |
| P47 | Daily run seeded by date; separate best chip | Two dates differ; same date identical |
| P48 | Copy result copies the share line; "Copied" 1.2 s; no network | Clipboard value in playtest JSON |
| P49 | Retry to control ≤ 1.5 s via Enter/Space/R | `retryMs` ≤ 1500 in JSON |
| P50 | Corrupt storage resets to defaults, 0 errors | Corrupt-storage playtest log |
| P51 | Silent-button audit complete | Audit table: n/n controls wired |
| P52 | Stingers duck music 3 dB over 0.4 s, restore 0.6 s | Gain values + probe log |
| P53 | Frequent SFX vary by sample or ±4–6% pitch | Cue-sheet rows with variation |
| P54 | Win, lose, pause, new-best, heartbeat stingers exist and decode | Cue list + decoded count in probe |
| P55 | Music loop 40–60 s, seam ≤ 50 ms, fades, unlock on first gesture | ffprobe duration + playback log |
| P56 | First paint ≤ 300 ms or logo + progress at 1 s; error state has Reload | Ready time in JSON + screenshots |
| P57 | Reduced motion removes shake/FOV/parallax/flicker/sweep, keeps core feedback | Reduced-motion screenshots + state |
| P58 | 500×693 playable, targets ≥ 44 px, pause/mute visible, no overflow | Narrow screenshot + touch log |
| P59 | Credits: warm line, licenses, AI note, Back focused, one click from Title | Screenshot + CREDITS.md match |
| P60 | Copy proofread: 0 placeholders, title ≤ 24 chars, world words consistent | Text search output + 4 screenshots |

### 7.1 Scoring and release rule

- **Count:** 43 MUST, 16 SHOULD, 1 NICE. `MUST` IDs: every P except P04, P08, P12, P18, P24, P32, P36, P37, P39, P41, P45, P46, P47, P52, P53, P59 (SHOULD) and P48 (NICE).
- **Ship threshold:** all 43 MUST items ticked with evidence, total ≥ 52/60, and every unticked item listed in one line under `Known limits` in README.md. A MUST item without evidence blocks release the same way a failing gate does.
- **Below threshold:** pick the three lowest-cost unticked MUST items, fix them, re-verify, re-run `studio.mjs check`. Do not ship on a promise.
- **Where it lands:** reference the checklist score in the `G4 Game feel` and `G3 Art direction` evidence rows of `QA_REPORT.md` (for example "polish 54/60, MUST 43/43; POLISH_LOG.md rows P1–P3").

### 7.2 `studio/POLISH_LOG.md` — the log of every polish pass

Every pass and every batch of checklist fixes goes into `studio/POLISH_LOG.md`. This file is how a weak model proves polish happened and how the next session resumes without guessing. Copy this template:

```markdown
# Polish Log — <Game Title>

- Date started: <YYYY-MM-DD> · Passes done: <n> (P1 Readability, P2 Feedback, P3 Character)
- Checklist: <done>/60 · MUST <done>/43 · Open gaps: <none / list>
- Before/after screenshots: `qa-out/polish-*.png`

## Passes

| Date | Pass | What was weak (seen in screenshot/playtest) | What changed (files/systems) | Evidence (before → after) | Result |
| --- | --- | --- | --- | --- | --- |
| <YYYY-MM-DD> | P1 Readability | <top 3 problems, ranked> | <the 3 fixes and where> | qa-out/polish-1-before.png → polish-1-after.png | <what now reads, gates re-checked> |
| <YYYY-MM-DD> | P2 Feedback | <top 3 missing channels or timings> | <the 3 fixes and values> | qa-out/polish-2-hit.png, -kill.png, -results.png | <measured numbers, gates re-checked> |
| <YYYY-MM-DD> | P3 Character | <top 3 weak anchors> | <the 3 fixes and copy> | qa-out/polish-3-title.png, -hero.png, -narrow.png | <scorecard average, gates re-checked> |

## Measurements

| Measure | Target | Observed | Where |
| --- | --- | --- | --- |
| Time to control after Play | ≤ 0.6 s | <n> s | playtest.json |
| Time to first kill | ≤ 5 s | <n> s | playtest.json |
| Time to first reward | ≤ 10 s | <n> s | playtest.json |
| Input to first visible reaction | < 100 ms | <n> ms | playtest.json |
| Results full sequence | ≤ 1.8 s | <n> s | playtest.json |
| Retry to control | ≤ 1.5 s | <n> s | playtest.json |
| FPS at 1440×900 (5 s average) | ≥ 55, target 60 | <n> | playtest.json |
| Polished scorecard (10 criteria) | ≥ 4.0, none < 3 | <n>/5 | QA_REPORT.md |

## Checklist copy

Paste the P01–P60 table here with the final ticks and evidence, or link the filled copy in `QA_REPORT.md`.
```

A filled example (three rows from a fictional clock-tower platformer):

```markdown
| 2026-01-04 | P1 Readability | Hero blended into brass gears; HUD lost on bright clock face; title was plain text | Hero outline + value raised; dark HUD backing; wordmark with clock-hand glyph | qa-out/polish-1-before.png → polish-1-after.png | Player found in < 1 s; G3, G6 re-passed |
| 2026-01-04 | P2 Feedback | Hits had sparks but no hit-stop; kills vanished instantly; dash was silent | 60 ms hit-stop on hits, 180 ms death reaction + chime, dash whoosh + 5 afterimages | qa-out/polish-2-hit.png, -kill.png; retryMs 900 | G4, G5 re-passed |
| 2026-01-05 | P3 Character | Static title; music flat all run; no next-goal line; results plain | Attract scene + glint; low-pass opens at 75%; next-goal bar; NEW BEST stamp | qa-out/polish-3-title.png, -hero.png, -narrow.png | Scorecard 4.4/5; 54/60; G0, G8 re-passed |
```

### 7.3 Rules for the log

- Write the row right after the pass, not at the end of the project. Evidence that is not written down did not happen.
- No vague words ("better", "more juice", "polished UI"). Say the number, the frame, or the file.
- One row per pass or batch of up to three fixes. Long lists hide unfinished work.
- Leave unticked items unticked and name them under Open gaps. A real gap is safe; a false tick is a lie discovered by the next reviewer.
- Re-run `node <skill>/scripts/studio.mjs check .` after the last edit and copy its PASS line into `QA_REPORT.md`.

---

## 8. When it still feels like a demo — diagnosis and copy-paste cards

### 8.1 Diagnosis table

| What the player or reviewer says | Likely cause | Fix (details) |
| --- | --- | --- |
| "It looks like a prototype." | Plain title, default fonts, no live background, flat colour field | A1, A2, D08, D35: designed wordmark, live title, 12–24 ambient particles |
| "The menus feel dead." | No hover/press motion, no sounds, instant screen swaps | D01–D05, D51: 80 ms hover, 70 ms press, click on every control, 180–220 ms screen motion |
| "I hit things but it doesn't feel like much." | Missing hit-stop, flash, particles or pitch variation | D22, D23, D34: hit-stop 40–90 ms, flash 70 ms, 3–5 sparks, chime, ±4–6% pitch |
| "I don't know what I'm supposed to do." | No goal at entry, no hint, too much text | D14, D15, D19: ≤ 3 cards, one hint ≤ 64 chars, goal banner 1.8 s, docked HUD goal |
| "The first 20 seconds are empty." | Slow spawn, no reward, no music | D16, D17, D55: first kill ≤ 5 s, first reward ≤ 10 s, music in at once |
| "It's the same the whole way through." | No ramp, no breather, flat music | Section 5 ramp table; D40; new element at 25/50/75% |
| "The ending is flat." | Instant cut to results, no slow-mo, no count-up, Retry unfocused | D27, D28, A7, D44, D49: 0.35–0.6 s slow-mo, stinger, 200 ms dim, count-up 700 ms |
| "I don't want to play again." | No best compare, no next goal, slow retry, no medal | A7, D43, D45, D46, D49: NEW BEST stamp, next-goal bar, Retry focused, retry ≤ 1.5 s |
| "It's fine but I can't remember it." | Generic copy, no signature moment, no ambient layer, default palette | A1, A2, D34, D35, D60: world words, one hero moment, ambient motion, own palette |
| "It looks noisy / I can't find the player." | Background too bright, too many particles in the play band, no value plan | P1 readability pass: actor values 50–80%, plate 10–35%, glow ≤ 2 layers, particles leave the play band |
| "It runs badly in busy moments." | Uncapped particles, allocations every frame | Pool particles, cap 300, pre-render sprites, quality toggle (G7) |
| "The narrow view is broken." | Fixed-width panels, tiny touch targets | D58 and ui-ux.md section 10: 500×693 screenshot, targets ≥ 44 px, ≥ 8 px gaps |
| "Every screen sounds different." | Mixed fonts, mixed button styles, mixed panel radii | One button system, two fonts max, one panel fill/border/radius (ui-ux.md, art-direction.md) |

### 8.2 Copy formulas

Short lines that sound like a game, not a template. Fill the blanks with the game's own nouns.

| Use | Formula | Example |
| --- | --- | --- |
| Title hook | <Verb> the <world thing> until <outcome> | "Hold the lantern until dawn." |
| Outcome (win) | <World image of success> | "Dawn breaks." |
| Outcome (lose) | <World image of failure> | "Night fell." |
| Hint | <Key> — <verb>. <One consequence>. | "Space — jump. Hold for height." |
| Next goal | Next: <number> for <medal> | "Next: 1,500 for Silver" |
| New best | New best — <score> | "New best — 1,240" |
| How-to tip | <One secret that changes how they play> | "Dash through attacks — you cannot be hit mid-dash." |
| Credits line | <Warm one-liner in the world's voice> | "Made by one tired lighthouse keeper." |

Rules: ≤ 8 words for the hook, ≤ 4 for the outcome, ≤ 64 characters for a hint; verbs first; no "Are you ready?"; no exclamation marks in a row; never name another game in player-facing text.

### 8.3 Task cards to paste into `studio/TASK_BOARD.md`

For a weak model, add these cards to M4 and M6. One card = one detail group = one verify step. Do not merge cards.

```markdown
- [ ] P-01 · Logo + title anchors: wordmark (A1), live title/attract scene (A2), hook (D13), best chip (D11). Verify: 2 title frames 1 s apart differ; 400×160 crop reads as a logo.
- [ ] P-02 · Scene motion: 250–400 ms wipes (A4), panel fades (D05), camera intro (A5), HUD arrival + banner (A6, D09, D19). Verify: run-start frames at 200 ms and 1 s; 3 transition frames.
- [ ] P-03 · UI feel: hover/press/focus states (D01, D02), primary pulse (D04), UI sounds (D03, D51). Verify: silent-button audit 0 missed; 2 frames 100 ms apart.
- [ ] P-04 · First 10 seconds: How to play auto once (D14), hints (D15), first kill ≤ 5 s (D16), first reward ≤ 10 s (D17), count-in (D18). Verify: seconds recorded in playtest.json.
- [ ] P-05 · Hit and kill: hit confirm (D22), kill confirm (D23), floating score (D33), combo (D24 if in design). Verify: frames at +70 ms and +150 ms; 3–5 sparks, 8–14 particles.
- [ ] P-06 · Low health + outcomes: low-HP state (D26), lose sequence (D27), win sequence (D28), stingers + ducking (D54, D52). Verify: low-HP screenshot; 3 frames per outcome; cue probe.
- [ ] P-07 · Results ritual: A7 timeline, count-up 700 ms, NEW BEST stamp (D44), medal, next goal (D43), stat (D45), Retry ≤ 1.5 s (D49). Verify: frames 0.4/1.0/2.0 s; retryMs.
- [ ] P-08 · World life: ambient layer (D35), idle life (D31), trail/dust (D38), reactions (D39), flicker (D37), vignette/grain (D41). Verify: 2 frames 1 s apart differ; reaction list.
- [ ] P-09 · Audio lift: dynamic music at 75% (D40), seamless loop (D55), variation (D53), heartbeat/stingers (D54). Verify: filter/stem log; ffprobe loop length; state intensity 0→1.
- [ ] P-10 · Meta: trials (D46), daily seed (D47), safe persistence + corrupt-storage test (D50), share line (D48). Verify: storage keys; reload test; two-date seed test.
- [ ] P-11 · Edges: boot/loading (D56), reduced motion (D57), 500×693 touch (D58), credits (D59), copy proofread (D60). Verify: narrow, reduced-motion and credits screenshots.
- [ ] P-12 · Polish pass P1 Readability: before → top 3 → fix → after; row in POLISH_LOG.md. Verify: after screenshot differs; G3, G6 re-passed.
- [ ] P-13 · Polish pass P2 Feedback: card audit, top 3 channel/timing fixes, hero frames; row in POLISH_LOG.md. Verify: playtest.json latency and retry; G4, G5 re-passed.
- [ ] P-14 · Polish pass P3 Character: anchors, copy voice, music, results personality; row + Measurements table + P01–P60 checklist. Verify: 43/43 MUST, ≥ 52/60; studio.mjs check PASS.
```

---

## Sources and verification

AQ-3 borrows principles, not content. The games below are named as public references for design analysis only. No affiliation or endorsement is implied, and none of their art, names, characters, music, UI or code may be copied into a game.

- **Disfigure** — minimalist top-down arena shooter on Steam: https://store.steampowered.com/search/?term=Disfigure
- **Fortnite** — Epic Games: https://www.fortnite.com · overview: https://en.wikipedia.org/wiki/Fortnite
- **Warframe** — Digital Extremes: https://www.warframe.com · overview: https://en.wikipedia.org/wiki/Warframe
- **Hades** — Supergiant Games: https://www.supergiantgames.com/games/hades · overview: https://en.wikipedia.org/wiki/Hades_(video_game)
- **Celeste** — https://www.celestegame.com · overview: https://en.wikipedia.org/wiki/Celeste_(video_game)
- **Vampire Survivors** — poncle: https://poncle.itch.io/vampire-survivors · overview: https://en.wikipedia.org/wiki/Vampire_Survivors
- **Balatro** — Playstack / LocalThunk: https://www.playbalatro.com · overview: https://en.wikipedia.org/wiki/Balatro
- **SUPERHOT** — SUPERHOT Team: https://superhotgame.com · overview: https://en.wikipedia.org/wiki/Superhot
- **Dead Cells** — Motion Twin: https://dead-cells.com · overview: https://en.wikipedia.org/wiki/Dead_Cells
- **Coffee Talk** — Toge Productions: https://togeproductions.com · overview: https://en.wikipedia.org/wiki/Coffee_Talk

**Verification note.** The web lookup tools were unavailable while this manual was written, so the descriptions in section 1 come from public store pages, Wikipedia summaries and widely published design analysis, trimmed to qualitative, observable traits (loop, feedback, reward cadence, presentation). No sales figures, player counts, dates, prices or studio claims are stated. The timings and thresholds in sections 2–7 are AQ-3 defaults chosen to fit `game-feel.md` and common practice; they are not measurements taken from those games. Before quoting a fact about any named game in store copy or a README, check it on the linked page.

---

## Done when

- [ ] Section 1's DNA rules and the "does not transfer" table were read at M1; the chosen rules appear in `studio/GAME_DESIGN.md` or `studio/ART_BIBLE.md` as concrete features (not as names of other games in player-facing text).
- [ ] All nine presentation anchors (A1–A9) exist and have their proof screenshots; the title crop reads as a logo and the first two title frames differ.
- [ ] Every verb, enemy attack, pickup, hit, kill, hurt, win and lose has a complete feedback card (D21) with the numbers from game-feel.md.
- [ ] The results ritual follows the A7 timeline (count-up 700 ms, best compare, medal, next goal, Retry focused, total ≤ 1.8 s) and Retry reaches control in ≤ 1.5 s.
- [ ] The first 10 seconds hit their targets (control ≤ 0.6 s, first kill ≤ 5 s, first reward ≤ 10 s, no death before 15 s on a first run) and the last 10 seconds hit theirs (slow-mo, stinger, dim, results, retry).
- [ ] The run has a shape: a ramp table with real numbers, visible change at 25/50/75%, at least one announced spike, a breather, and a 3–8 minute first-win path.
- [ ] The 12 weak-model musts (section 6.1) are all done, or the gap is written under Known limits.
- [ ] Three polish passes (P1 Readability, P2 Feedback, P3 Character) ran in order with before/after screenshots, and each row is in `studio/POLISH_LOG.md` with a number, frame or file as evidence.
- [ ] `studio/POLISH_LOG.md` has the Passes table, the Measurements table (time to control, first kill, first reward, reaction, results, retry, fps, scorecard), and the filled P01–P60 checklist.
- [ ] Checklist: 43/43 MUST ticked with evidence, total ≥ 52/60; every unticked item has a one-line Known limit; score written into `QA_REPORT.md` G3 and G4 evidence.
- [ ] Reduced-motion screenshots exist for any motion-heavy anchor, and no anchor relies on motion to be understood.
- [ ] `node <skill>/scripts/studio.mjs check .` prints PASS after the final edit, and the scorecard average is ≥ 4.0 with no criterion below 3.

