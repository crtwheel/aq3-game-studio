# UI/UX and Accessibility

**Use when:** you plan screens, the HUD, menus, onboarding, controls, touch layout or settings; before the first UI exists; when reviewing a screenshot for gate G6.
**Read this with:** SKILL.md, game-feel.md, art-direction.md, qa-gates.md, 2d-web-playbook.md, 3d-web-playbook.md.

The interface is part of the game. A great playfield behind a default menu still reads as unfinished. Build menus and HUD as real HTML over the canvas, with a small design system of your own.

## 1. Screen inventory

Every game ships these screens. A missing screen is an unfinished edge (Gate G0). Mark a screen "n/a" in the design only when it truly does not apply.

| Screen | Purpose | Must have | Exits |
| --- | --- | --- | --- |
| Title | first impression, identity | logo/title, one-line hook, Play (primary), How to play, Settings, best score if any, sound credit, version | Play → game; How to play; Settings; Credits |
| How to play | teach in 60 seconds | 3 cards max: goal, controls (real keys/buttons), one tip; Leave out deep strategy | Back → title or pause; "Start" on first run |
| HUD | live state during play | 3–4 clusters: goal/vitals, wave or timer, score/combo, contextual hint; mute and pause always reachable | Pause |
| Pause | stop fairly, change options | Resume (focused), Restart, How to play, Settings, Quit to title; dim or blur the game; simulation frozen | Resume, Restart, Title |
| Settings | player comfort and mix | Master, Music, SFX volume; Screen shake; Reduced motion; Quality (3D); Reset/back; values saved | Back → previous screen |
| Game over / Win | explain result, invite retry | outcome title, score + best, one useful stat, Retry (primary), Change settings or title | Retry, Title |
| Credits | respect licenses, provenance | fonts, tools (pixelfx, Forge), AI generation note, music/sound source, license names | Back |
| Loading | no blank screen | logo or game mark, short hint, progress bar or % after 1 s | Auto → title |
| Error / unsupported | recover, not dead-end | what failed in plain words, Reload button, fallback advice | Reload |

Default flow: Boot → Title → (How to play on first run) → Play → Pause ↔ Settings / How to play → Results (Win or Game over) → Retry or Title.

## 2. UI as real HTML over the canvas

Render menus, HUD text and dialogs as DOM over the canvas. DOM gives you focus, keyboard support and screen readers for free.

- Use real `<button>` elements for every action. Never `div` with `onclick`.
- Screens are `<section role="dialog" aria-modal="true" aria-labelledby="...">` when modal, with one visible heading (`h1` on Title, `h2` elsewhere).
- Hidden screens are `hidden` (or removed from the DOM). Never leave focusable buttons under the title screen.
- When a screen opens, move focus to its primary button. When it closes, return focus to the element that opened it (or to the canvas wrapper).
- `Escape` pauses during play and closes Settings, How to play or Credits. `Enter` or `Space` activates the focused button. Tab order follows visual order. Do not build a keyboard trap; `Tab` must cycle out of a dialog through its controls only.
- Scene transitions (Title ↔ Play ↔ Results) hide all inactive dialogs and move focus once. Do not animate focus.
- Avoid inline focus styles removed by `outline: none`; style `:focus-visible` with a 2 px accent ring and 2 px offset.
- During play, `keydown` shortcuts must not fire when the event target is an input, button or select (`isTypingTarget` guard), and the game must ignore the key that closed the pause menu.
- The HUD is `aria-hidden="true"` visually rendered, with a separate `role="status" aria-live="polite"` region for sparse announcements: wave start, low health, win, lose. Announce at most once every 2 seconds, never every score tick.

Canvas accessibility:

```html
<div id="stage" role="img" aria-label="Emberwake playfield. Hold the last campfire until dawn.">
  <canvas id="game" width="480" height="270" aria-hidden="true"></canvas>
</div>
```

The canvas itself gets `aria-hidden="true"`; the wrapper carries the label. If the game is fully playable by keyboard, document the keys in the label and in How to play.

## 3. HUD economy

- At most **3–4 clusters**. Default layout: top-left = goal or vitals; top-centre = wave/timer (optional); top-right = score and best; bottom-centre = a fading contextual hint ("Shift — dash") for the first 20 s only.
- Keep 5% safe margin from screen edges; scale with `clamp()`; stay readable at 500 px wide.
- Text on the playfield needs a backing: soft dark gradient, translucent panel (40–70% opacity) or text shadow. Never raw text over animated bright art.
- Never show: debug fps or coordinates (put them behind a hidden toggle), the full controls list during play, two counters of the same thing, or more than one currency unless the design needs it.
- Counters animate when they change (scale 1.15 → 1 over 120 ms) and use `font-variant-numeric: tabular-nums`.
- Pause and mute buttons stay reachable at all times on touch. On desktop, `Esc` pauses and `M` toggles mute.
- Boss and threat bars stay near the threat or at top-centre; give them a name only if the name has meaning.

## 4. Typography

- Two font families maximum: one display face for titles and the logo, one UI face for everything else. A monospace face may replace the UI face for numbers only.
- Allowed sources: bundled open-licensed fonts (OFL) in `assets/fonts/` with their license in `CREDITS.md`, or a deliberate system stack (`ui-sans-serif, system-ui, …`). Never fetch Google Fonts at runtime.
- Pixel games: a pixel font at integer multiples only (8/16/24/32 px), or a pixel display face plus a clean UI sans for paragraphs.
- Desktop scale (1440×900): caption 12–13, body 14–16, button 15–16, HUD 16–22, card title 20–24, screen title 36–56. Use `clamp()` so narrow screens stay legible: body never below 13 px.
- Line height 1.35–1.5 for paragraphs, 1.1–1.2 for titles. Letter spacing +0.04–0.08 em on all-caps labels only.
- Weight contrast, not colour contrast, separates hierarchy (600–700 title, 400–500 body).
- Limit measures: 60–75 characters per line; cards of text centered only for one-line hooks, otherwise left-aligned.

## 5. Colour and contrast

- Text contrast: at least 4.5:1 for body text, 3:1 for large text (≥ 24 px or ≥ 19 px bold) and UI component borders. Check with a contrast calculator; cream on deep navy (`#fff3d6` on `#0b1026`) is about 15:1.
- Never use pure black text on pure white or the reverse; use the art-bible ink and paper colours.
- State colours: focus = accent ring, primary = accent fill with dark text, danger = the single danger hue, success = a green/teal that is never also the danger hue, disabled = 40% opacity plus `disabled` attribute.
- Colour never carries meaning alone: pair it with a shape, icon, label or sound (danger = red + spikes + alarm; pickup = amber + spark + chime).
- Panels: one fill, one border, one radius scale, one shadow. Titles use the display face; values use tabular numerals.
- Range sliders and toggles must be styled to match the palette and show keyboard focus; keep a visible focus ring on inputs.

## 6. Buttons and targets

- Variants: primary (one per screen), secondary, ghost/icon. Sizes: small 36 px, default 44 px, large 52 px; primary buttons at least 44 px tall on touch (48 px recommended).
- Pointer target minimum 44×44 px; 8 px minimum gap between adjacent actions; icon-only buttons need `aria-label` and `title`.
- States: default, hover (slight brightness lift), active (scale 0.97 for 80 ms), focus-visible ring, disabled. Every state is visible within 100 ms.
- Every click and slider step plays a short UI sound when audio is unlocked (see audio-direction.md).
- No dead buttons and no hover-only affordances: anything a mouse can hover must also be reachable by keyboard and tap.
- Avoid confirmations for reversible actions; use a confirm dialog only for "Quit to title" during a run or overwriting a best score, and focus the safe option by default.

## 7. Copy rules

- Write in plain, short, active sentences: "Hold the last fire until dawn." Not "In this game, you will be tasked with…".
- Buttons are 1–2 words, verbs: Play, Resume, Retry, How to play, Settings, Quit to title, Back. Title screen has one clear primary action.
- Title ≤ 24 characters; card title ≤ 32; card body ≤ 220 characters; hint ≤ 64.
- Sentence case for buttons and headings ("How to play", "Quit to title"). No ALL CAPS sentences. No exclamation marks in a row.
- No lorem ipsum, no placeholder text, no "coming soon", no "TBD". Not even in a first build.
- Error text says what happened and what to do: "WebGL could not start. Turn on hardware acceleration or try another browser. [Reload]".
- Use the world's own words for its things (Ember, Warmth, Kindle) and keep them consistent across HUD, how-to-play and results.

## 8. Onboarding

- Three cards maximum in How to play, in this order: **Goal** (one sentence), **Controls** (keys rendered as `<kbd>` chips plus pointer/touch equivalents), **One tip** (the highest-value secret: "Dash through attacks — you cannot be hit mid-dash").
- On the first run, offer the cards automatically from the Title screen with "Start" as the last action; allow skipping at any time. Never show a tutorial mid-fight.
- Teach by doing: the first wave spawns one slow enemy, the contextual hint teaches the main attack, the second hint appears only when that verb has been used once.
- Show input hints for the device in use: keyboard chips on desktop after the first key press, touch labels on touch devices, gamepad glyph names (A/B/X/Y, LB/RB) after a gamepad press.
- Repeat the full control list in Pause, always for all supported devices.

## 9. Settings that must exist

| Setting | Control | Default | Behaviour |
| --- | --- | --- | --- |
| Master volume | range 0–100, step 5 | 80 | affects all buses; save on change |
| Music volume | range 0–100, step 5 | 60 | live preview; persists |
| SFX volume | range 0–100, step 5 | 80 | preview click on change; persists |
| Screen shake | toggle | on | 0 shake and 0 FOV kick when off |
| Reduced motion | toggle | follow `prefers-reduced-motion` | removes shake, kick, flashes > 20%, camera sweeps |
| Quality | High / Low (3D, or busy 2D) | High | Low: DPR 1, fewer particles, no shadows or half-res |
| Reset best score | button with confirm | — | clears only the best score key |

Persist settings under one `localStorage` key (`aq3:<game>:settings`) as JSON. Load before the first frame; apply volumes to audio buses immediately. A setting that does nothing is a bug. The first pointer or key gesture unlocks audio; if audio is locked, show a small "click to enable sound" hint and never block play.

## 10. Touch controls

- Layout: the left 40% of the lower screen is the movement stick zone; the right lower corner holds the action cluster, 2×2 maximum. Pause and mute sit top-right, at least 44 px.
- Virtual stick: dynamic origin at the touch point, radius 56–64 CSS px, deadzone 0.15, drawn only while active. Do not require finding a fixed pad.
- Action buttons: visible size 52–64 px, hit area ≥ 56 px, gap 12 px, `touch-action: none`, `user-select: none`, no 300 ms click delay. Primary action is the largest and sits lowest-right.
- Show touch controls only on coarse pointers (`@media (pointer: coarse)`), or after the first `pointerdown` of type touch. Never show them on desktop.
- Prevent browser gestures on the stage: `touch-action: none` on the canvas and pad, `overflow: hidden` on `body`, `viewport-fit=cover`, and respect `env(safe-area-inset-*)`.
- Auto-aim or generous aim assist on touch (within 25° of facing). Never require pixel-precise taps during action.
- Keep the playfield visible: the pad zone is translucent and does not cover the focal point (put HUD top, controls bottom).
- Portrait phones: either design a layout that works, or show a non-blocking "Rotate for the full view" hint; never show a broken layout.
- Test at 500×693 with touch emulation: the playfield, HUD and all buttons must remain reachable.

## 11. Gamepad and keyboard defaults

Gamepad (standard mapping): left stick or D-pad = move/steer; A / Cross = confirm and primary attack; B / Circle = dash or cancel; X / Square = special; Y / Triangle = secondary action; LB/RB or bumpers = cycle goal/lane where needed; Start = pause; Back/Select = how to play from Pause. Deadzone 0.2 on sticks. Show gamepad glyphs only after a gamepad button event; keep keyboard chips otherwise.

Keyboard defaults (document all in How to play): `WASD` and arrow keys move; `Space` or `J` / left click attacks; `Shift` or `K` / right click dashes; `E` or `Q` special; `Esc` or `P` pauses; `R` restarts from results (hold 0.5 s during play if used); `M` mutes. Never use a browser-reserved combo (`Ctrl+W`, `Ctrl+T`, `F5` reload, `Alt+F4`). Call `preventDefault()` only on keys the game uses.

## 12. Responsive rules and breakpoints

Test and screenshot at these sizes. Record results in `studio/QA_REPORT.md`.

| Size | Class | Rules |
| --- | --- | --- |
| 1440×900 | desktop reference | full layout, HUD in corners, cards max-width 560 px |
| 1280×720 | laptop | same layout; canvas letterboxed |
| 1024×768 | small laptop | panels max-width 480 px; HUD fonts may drop one step |
| 768×1024 | tablet portrait | title and pause panels centred, single column |
| 500×693 | narrow preview / phone landscape-ish | HUD clusters shrink via `clamp()`; dialogs fit 92vw and 90vh with internal scroll; no horizontal scroll; buttons ≥ 44 px |
| 390×844 | phone portrait (if mobile is claimed) | rotate hint or portrait layout; touch controls on |

Rules: `html, body { height: 100%; margin: 0; overflow: hidden; }`; the stage scales the game canvas inside a flex/grid wrapper; UI overlays use `position: fixed`; dialogs use `max-height: 90dvh; overflow: auto;`. No fixed pixel widths wider than 92vw. Check that `document.documentElement.scrollWidth <= innerWidth` at every size.

## 13. Motion sensitivity and flashing

- Respect `prefers-reduced-motion: reduce` from the first frame (CSS media query plus a JS check) and mirror it with the in-game toggle.
- Under reduced motion: no camera shake, no FOV kick, no zoom punches, no parallax sweeps, no full-screen flash over 20% opacity, transitions ≤ 120 ms, particles reduced by half.
- Never flash more than 3 times per second (WCAG 2.3.1). No large full-screen white flash; keep hit flashes to the actor and keep bright area under 25% of the screen.
- No automatic camera sweeps or auto-scrolling text on the Title screen. Background animation must be subtle and pausable by the reduced-motion setting.
- Looping background motion (snow, fire) may stay, but drop its speed and count under reduced motion.

## 14. Loading and error states

- Show a loading screen (mark, title, hint) immediately, not a blank canvas. If loading takes longer than 1 second, show a progress bar or percentage; it must reach 100% and hand off to the Title screen.
- Decode audio and images before starting the game loop, or stream them with a visible loading state; never start with missing sprites.
- If WebGL2 fails in 3D: show a styled panel ("AQ-3 needs WebGL 2…") with a Reload button and a hint to enable hardware acceleration. Do the same for a failed image or audio load, and log the failing asset path to the console.
- Never auto-restart in a loop. Never show an unhandled exception to the player; catch boot errors and present the error screen.

## 15. Generic AI UI — banned

- Unstyled default buttons, default blue range sliders, native checkbox lists, system-blue links.
- Purple-blue gradient panels with blurred glass over a mismatched game; emoji as icons; three or more fonts; letter-spaced all-caps paragraphs.
- Walls of centred text on the title screen; "Coming soon", "Settings coming soon", or any dead menu item.
- Tiny grey 11 px labels on a dark playfield; low-contrast HUD; HUD that covers the player or the boss.
- Inconsistent padding or radii (pick one 4/8/12 px scale and use it).
- Missing focus rings; dialogs without headings; buttons with no accessible name; click-only menus.
- Timers or scores that keep running while paused; pause screens that do not freeze the simulation.

## 16. UI review checklist

- [ ] Every screen in the inventory exists and can be reached and left without a mouse.
- [ ] Title screen: one glance tells the game's identity, one primary action, best score visible after the first run.
- [ ] HUD has at most three or four clusters, is readable at 500 px wide and over bright playfield moments.
- [ ] Every button works, shows focus/hover/active/disabled states, has ≥ 44 px target and plays a click sound.
- [ ] Pause freezes the simulation and timers; Resume returns focus to the canvas; Escape closes dialogs.
- [ ] Settings all work live and persist after a reload; Master/Music/SFX sliders change audible volume.
- [ ] How to play fits in three cards, shows real keys for the active device, and is reachable from Title and Pause.
- [ ] Touch controls appear on touch, are reachable, and leave the focal point visible; 500×693 layout has no clipping or page scroll.
- [ ] Reduced motion, Screen shake off and Quality Low each visibly change the game.
- [ ] Canvas has an aria-label; live region announces wave, win and loss; every dialog has role, aria-modal and a labelled heading.
- [ ] Loading and error screens exist; WebGL failure shows a styled message with Reload.
- [ ] No text anywhere is placeholder, lorem, "TBD" or "coming soon".

## 17. Done when

- [ ] The screen inventory table is complete for this game and every listed screen exists in the build.
- [ ] A screenshot at 1440×900 and at 500×693 shows clean layout, no overflow, readable text and reachable controls.
- [ ] Keyboard-only navigation works from boot through Play, Pause, Settings, Results and back.
- [ ] Touch layout was tested in emulation or on a device; pointer coarse media query matches it.
- [ ] All settings persist and change real behaviour; reduced motion, shake and quality are verified.
- [ ] Contrast, focus rings, aria labels, live region and the tab order were checked in the browser.
- [ ] No banned UI pattern appears in the final build.
