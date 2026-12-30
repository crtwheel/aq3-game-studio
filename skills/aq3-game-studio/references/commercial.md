**Use when:** you reach M7 (Ship) or you want the game to earn money; the user writes `AQ3 SELL`, "how do I sell this", "how do I get wishlists", "how do I make money from my game", or asks about price, store pages, capsules, trailers, clips, launch, or monetisation; you are choosing what game to build next and want one with a real market.
**Read this with:** store-and-release.md (package, README, screenshots, capsule, trailer, publishing), playbooks.md (`AQ3 MAKE`, `AQ3 POLISH`, `AQ3 SHIP`), qa-gates.md (G8 and the scorecard), art-direction.md (capsule and key art), weak-model-protocol.md (one card at a time).

# Commercial guide — how a small AQ-3 game earns

> **No skill, model or checklist can guarantee sales or revenue.** Most games earn little. This manual cannot promise money. It does two things: it keeps you from making the mistakes that sink small games, and it gives a small browser, itch.io or Steam game the best realistic chance to find players and earn. Every number here is a conservative rule of thumb from public platform rules, postmortems and marketing talks. Fees and store specs change. Check the linked pages before you publish a price or upload art.

## 1. The honest truth

### What sells and what does not

| Sells | Does not sell |
| --- | --- |
| A clear hook a stranger can repeat in one sentence | "A game about <theme>" with no verb or twist |
| A readable capsule and first screenshot (the thumbnail test) | Generic key art, a logo with no scene, a wall of text |
| Controls that feel good in the first 10 seconds | 20 minutes of story before the fun starts |
| One signature mechanic done well | Five half-built systems |
| A game that makes 10-second moments people want to share | A private, quiet experience with no peaks |
| A complete, finished, polished small game | A big unfinished one |
| A page that is live early with clips pointing at it | Launching to zero followers on day one |
| A specific, findable genre ("cozy fishing", "short horror", "idle alchemy") | A genre nobody searches for, or a clone with a new coat of paint |
| Price that fits the content ($2.99–$9.99 for a small premium game) | $15+ for a 20-minute first game |

### Realistic outcomes for a first small game

These are rough, conservative planning ranges. Treat them as orders of magnitude, not promises.

| Scenario | What happened | Typical units | Typical net to you (USD) |
| --- | --- | --- | --- |
| Silent launch | No page until launch, no audience, no clips | 0–100 | $0–$100 |
| Modest effort | Page up 2–3 months, 1,000 wishlists, a few clips, no creator coverage | 100–400 | $150–$1,200 |
| Solid launch | Strong hook, 3,000–8,000 wishlists, demo + Next Fest, steady clips | 800–4,000 | $2,000–$18,000 |
| Breakout | 20,000+ wishlists, creator or streamer coverage, word of mouth | 10,000+ | $40,000+ (rare) |

- Industry surveys of Steam (VG Insights, SteamSpy, GameDiscoverCo, How To Market A Game postmortems) commonly find the **median** Steam game earns only a few thousand dollars or less over its whole life, and many earn under $1,000. On itch.io most games earn $0–$100. Free browser games with ads or tips usually earn near zero until traffic is large.
- The games that beat the median share three traits: a **hook** that shows in the thumbnail, a **page that went up months early**, and **clips or creators** that sent people to it. AQ-3 can build the first; the playbooks and checklists here build the rest.
- Plan a **portfolio**: three finished, clip-able small games in a year beat one big unfinished game. Each game feeds the next with an audience, a store page and a lesson.
- Set the goal for game one honestly: **ship, finish, learn, and put a real page and clips in front of people.** Revenue is a lagging result. Do not make promises to the user about income.

### What AQ-3 controls and what it does not

| AQ-3 controls | AQ-3 cannot control |
| --- | --- |
| Completeness, polish, feel, audio, art coherence, accessibility | Market taste, trends, timing |
| Store copy, screenshots, capsule, trailer, clips, press kit | Store algorithms and featuring decisions |
| Designing the game to have clip-able peaks | Whether a streamer notices it |
| Honest scope and a finished vertical slice | Refund abuse, negative reviews, piracy |
| Price and discount structure | Luck |

## 2. Pick a sellable idea

Do this **before** M1 on a new game, or right now for an existing one. Write the score into `studio/GAME_BRIEF.md` under "Commercial check".

### The greenlight score (0–2 per line, 16 total)

| # | Question | 0 | 1 | 2 |
| --- | --- | --- | --- | --- |
| 1 | Hook in one line: "<verb> <thing> to <goal>, but <twist>" | No twist or verb | Twist exists, hard to say | A stranger can repeat it after one hearing |
| 2 | Thumbnail test: does a capsule frame make you want to click? | Generic | OK scene, no focal point | Clear hero action, bold shape and color, readable at 200 px wide |
| 3 | Proven genre with buyers (see niche table) | No comparable games | Niche exists, small | Clear hungry audience and search words |
| 4 | Clip moment: is there a 10-second peak a player can reach in 3 minutes? | None | Exists but slow to reach | Obvious, repeatable, loud, funny or impressive |
| 5 | Scope fit: one signature verb, 3–8 minute loop, one biome | Needs 3+ systems | Tight but risky | Starter can be extended into it |
| 6 | Asset risk: can one coherent look be made with the tools here? | Needs models/animation you cannot make | Possible with extra passes | Fits a proven AQ-3 look, palette and budget |
| 7 | Price fit: does content match $2.99–$9.99 premium or free + cosmetic? | A full 20-hour game | 1-hour game at best | 20–60 minutes that feels worth $3–$7 |
| 8 | Findable keywords: what do people type/search? | Nothing fits | One generic word | 3+ specific words ("cozy fishing", "short horror", "incremental") |

**Threshold: 12 or more to build; 10–11 only after fixing the lowest lines; below 10 or any 0 on line 1 or 4 = run `AQ3 PITCH` and pick a stronger idea.** Record the score and the lowest line so the next pass knows what to fix.

### Market-tested niches for small games

Pick one. Use its loop and content expectations, then apply your theme and art.

| Niche | What buyers expect | Price band | Minimum content | Clip moment | Main risk |
| --- | --- | --- | --- | --- | --- |
| Cozy catch / garden / café | No harsh fail, steady unlocks, warm audio, a journal | $2.99–$7.99 | 6–8 catch types, 3 upgrades, journal, day→dusk mood shift | Perfect chain catch or rare catch card reveal | Too slow; feels empty without progression |
| Short horror / analog scare | 5–20 minutes, one strong scare rule, heavy audio, content note | $2.99–$4.99 (or free with tip) | 1 location, 3–5 build-ups, 1 monster rule, 1 great scare | The scare itself, or the chase escape | Flat lighting and cheap look; no warning text |
| Incremental / idle | Numbers go up fast, prestige, offline progress, milestones | Free, or $2.99–$4.99 full version | 3 generator tiers, 1 prestige, 6–10 upgrades, milestones | A huge number popping or a ceiling shattering | Shallow maths; no offline progress |
| Survivors-like / arena roguelite | 10–20 minute runs, auto or simple attack, level-up picks, a meta unlock | $3.99–$7.99 | 1 arena, 3 weapons, 3 enemy types + elite, 3–5 minute win, meta unlocks | Screen-clearing level-up power spike | Derivative look; performance with many enemies |
| Precision platformer | Tight control, instant retry, fair hazards, timed medals | $3.99–$7.99 | 12–16 rooms, 3 hazard types, coyote time + buffer, timer | A clean impossible-looking run or a 0.1 s near miss | Feel is hard to tune; too few rooms |
| Physics party / one-button chaos | Funny failure, instant retry, shareable moments | Free web, or $2.99–$4.99 | 1–3 modes, 5 levels, retry under 0.5 s, a funny ragdoll or crash | The funniest fail, replayed in slow motion | Jank feels broken instead of funny |
| Puzzle / word / daily grid | One clean rule, daily seed, streak, a shareable result card | Free + $2.99–$4.99 | 15–30 handcrafted levels, or a daily generator + archive | "Solved in 12 moves" share card | Difficulty curve; thin content |
| 3D glider / endless racer / cozy flight | Smooth motion, vistas, medals, photo-worthy skies | Free web + tips, or $2.99–$4.99 | 1 map, 3 medal times, boost, best time, clear landmarks | A long boosting line through rings at sunset | Motion sickness, frame rate, empty world |

### Red flags — stop and reshape

- "It's like <famous game> but…" with nothing else. A clone with a new skin has no hook and no search traffic of its own.
- Two or more signature mechanics, three biomes, a story campaign, or "and then you unlock…" in the first sentence.
- The fun starts after an intro, tutorial level or grind. The first 10 seconds must show the verb.
- A look that needs realistic humans, lip-sync, many animations or licensed music.
- Online multiplayer, accounts, leaderboards with servers — anything that needs a backend or strangers at the same time.
- A name that is hard to spell, hard to search, or already a trademark. Use two short common words or one made-up word plus a clear genre word.
- Nothing that makes a 10-second clip. If the peak moment cannot be stated in one line, the idea is not ready.
- Anything that copies a protected character, logo, level, name or soundtrack (see section 9).

### Make it clip-able by design

Write the game's **Peak Moment** into `GAME_BRIEF.md` before building:

- **One peak every 2–3 minutes of play**: wave clear, combo ×10, escape at 1 HP, huge number, chain reaction, perfect run, rare catch.
- **A "result face"**: the win/lose/score card must look good enough to screenshot and share.
- **A reaction trigger**: a startle, a laugh, a gasp, a "no way" save.
- **A repeatable setup**: the same peak can happen in the first 3 minutes so clips are easy to record.
- **Strong readable motion**: big silhouettes, bright projectiles, particles at the point of impact, camera kick capped by `game-feel.md`.

## 3. The commercial package

Every release that wants to earn produces these files. `store-and-release.md` covers how to make them; this section fixes **what** and **where**.

```text
<game>/
  studio/STORE_PAGE.md          all store copy: title, logline, description, tags, controls
  studio/MARKETING.md           tag list, 5 clip scripts, outreach template, posting log, metrics
  docs/store/
    capsule-main.webp           1232×706  (16:9 key art + HTML title; check current Steam specs)
    capsule-vertical.webp       748×896   (portrait key art for Steam)
    capsule-header.webp         460×215   (Steam header)
    capsule-small.webp          462×174   (Steam small capsule)
    capsule-library.webp        600×900   (Steam library)
    capsule-itch.webp           630×500   (itch.io cover)
    01-hook.webp … 05-ui.webp   5 screenshots, 1920×1080 (1600×900 OK), < 400 KB each
    trailer.mp4                 30–60 s, 1080p, H.264 + AAC, muted-readable
    clip-01.mp4 … clip-05.mp4   1080×1920 vertical, 10–20 s, captions burned in
    press-kit/
      readme.txt                fact sheet: title, logline, price, date, links, contact
      logo.png                  1024×1024 transparent title mark
      keyart.webp              text-free key art 1920×1080
      01..03 gameplay.webp     three best screenshots
```

- **One source of truth.** `studio/STORE_PAGE.md` feeds the README, the itch page and the Steam page. If two differ on controls, features or price, fix one.
- **No text in generated art.** Add titles as HTML/canvas type over key art, then export the capsules.
- **Truth rule.** Everything on the page must be in the build. "3 enemy types" means exactly three in the build. No "coming soon", no "Season 1" promises.

### Store copy structure

| Part | Limit / size | Rule |
| --- | --- | --- |
| Title | 2–4 words | Searchable and memorable; include the genre word if the name is abstract (e.g. "Lumen: Cozy Fishing") |
| Logline | ≤ 15 words, ≤ 160 characters | Hero, verb, twist. No adjectives without a noun |
| Short description | ≤ 300 characters (Steam hard limit) | First sentence = what you do; second = the twist; third = the promise ("no install, plays in your browser") |
| About / description | 120–220 words | Hook paragraph → 3–5 bold feature bullets with numbers → one line on controls → one line on audio/art → honest content length |
| Feature bullets | 3–5 | Outcomes backed by facts: "3 enemies, 5 waves, a 3-minute sunrise win", not "immersive gameplay" |
| Tags | 15–20 | 3–4 genre tags, 3–4 mechanics, 3–4 mood/theme, 2–3 format/accessibility (see below) |
| Screenshots | 5+ | 01 hook moment, 02 core loop, 03 escalation, 04 signature/hero moment, 05 results or UI |
| Trailer | 30–60 s | See `store-and-release.md` beats; first frame is the best moment, works muted |
| Price | one number | Fit the table in section 4; show launch discount as a strikethrough on Steam only |

**Tag starter sets** (pick real tags from the store's list, never invent them):
- Cozy catch: Cozy, Relaxing, Cute, Casual, Singleplayer, 2D, Colorful, Stylized, Short, Score Attack, Fishing, Wholesome, Atmospheric.
- Precision platformer: Precision Platformer, Platformer, 2D, Difficult, Time Attack, Fast-Paced, Controller, Keyboard, Short, Score Attack, Indie, Stylized.
- Survival arena: Action Roguelike, Arena Shooter, Bullet Hell, Top-Down, Score Attack, Fast-Paced, 2D, Pixel Art, Replay Value, Singleplayer.
- Short horror: Horror, Psychological Horror, Short, First-Person or 2D, Atmospheric, Dark, Mystery, Singleplayer, Multiple Endings, Indie.
- Idle: Incremental, Idle, Clicker, Casual, Strategy, Time Management, Numbers, Relaxing, Singleplayer, Free to Play (if free).
- 3D flight: 3D, Flight, Relaxing, Exploration, Time Attack, Stylized, Atmospheric, Colorful, Procedural, Short.

### Steam page checklist

- [ ] "Coming Soon" page is live **at least 3 months before release** (6+ is better). Do not wait for the finished game.
- [ ] Short description ≤ 300 characters; About section has 3–5 numbered/bulleted features and one GIF.
- [ ] 5+ screenshots at 1280×720 or larger, 16:9, no debug UI, no console, first shot is the hook moment.
- [ ] Capsules uploaded in every size the current Steamworks spec lists; the small capsule still reads at thumbnail size.
- [ ] Trailer uploaded (30–60 s, muted-readable); no logo-only cold open.
- [ ] Tags set (15–20 real tags); genre and "features" (Single-player, Steam Achievements, Full controller support) match the build.
- [ ] Price set in USD plus the regional price table reviewed (default conversions are usually fine; do not set absurd regional prices).
- [ ] Launch discount 10–15%, lasting about 7 days.
- [ ] AI-generated content disclosed in the Steamworks content survey (see section 9).
- [ ] Age/content questionnaire (IARC) completed honestly.
- [ ] Demo build uploaded and set to release before the wishlist push and Next Fest.
- [ ] Store page reviewed at 100% browser zoom and at phone width: no clipped text, no empty media slots.

### itch.io page checklist

- [ ] Project kind = "HTML" with the zip (index.html at zip root); viewport 1280×720; fullscreen button on.
- [ ] "Mobile friendly" ticked **only** if touch controls were tested.
- [ ] Cover 630×500; 4–5 screenshots; short description ≤ 160 characters; tags filled (itch allows up to 10 tags).
- [ ] Pricing: "$3.00 USD or donate" (pay-what-you-want with a suggested price), or free with a tip jar; set a "pay what you want" minimum of $0 for reach on game one.
- [ ] Trailer link (YouTube) or a short embedded clip at the top of the page.
- [ ] Test the itch iframe on desktop and phone; confirm audio unlocks and keyboard focus works after clicking into the frame.
- [ ] Publish as **draft → test the secret URL → public**.

### Press and creator kit

Create `docs/store/press-kit/` with the files above and a plain-text `readme.txt` holding:

```text
<Title> — <genre> for <browser/Steam>
<One-line logline>
Release: <date> · Price: <$X.XX> · Launch discount: <X%>
Length: <20–60 min> · Platforms: <browser, Windows/Mac/Linux via Steam>
Screenshots: see this folder · Trailer/clips: <links>
Press contact: <name/email or "reply to this email">
Assets: all game art and audio are original or licensed; AI-generated assets are disclosed in CREDITS.md.
```

Outreach template (send to 10–20 small creators whose audience matches the niche; short, specific, no attachments):

```text
Subject: <Title> — <genre hook in 6 words>

Hi <name>,

I liked <specific video/stream of theirs> — the <specific thing> was great.
I made <Title>: <one-line hook>. It's a <genre> that takes <20 minutes> and is built for clips like <one-line peak moment>.
Free key / playable link: <link or key>. Clip and press kit: <link>.
Out this <day> at <$price>? No obligation — hope you enjoy it.

<Your name>
```

## 4. Wishlists and launch

Wishlists are the main early signal on Steam, and pages with a demo and clips collect them. Start the page early; a game that is not finished still sells the fantasy.

### Timeline

| When | Do | Evidence or file |
| --- | --- | --- |
| T−180 days | Greenlight score ≥ 12. Store page live in "Coming Soon" with capsule, 5 screenshots, short description, tags, 1 clip | `studio/STORE_PAGE.md` |
| T−120 days | Post 2–3 clips a week; link to the page in bio; note which clip format gets views | `studio/MARKETING.md` log |
| T−90 days | Playable demo; itch page with demo; collect emails or Discord follows if possible | demo folder + itch URL |
| T−60 days | Register for the next Steam Next Fest (each game can join **one** Next Fest, before release; deadline dates are strict) | Steamworks event page |
| T−30 days | Demo public; review page analytics (visits → wishlists); fix the weakest of capsule, first screenshot, logline | page conversion number |
| Next Fest week | Demo front and center; reply to every feedback comment daily; stream/answer questions if the store allows; count wishlists before/after | before/after wishlist count |
| T−7 days | Launch discount set (10–15%); press and creator outreach done; wishlist reminder post; countdown clip | outreach log |
| T−0 (Tue–Thu, 10:00 AM Pacific) | Press launch; post launch clip; post in relevant communities where self-promo is allowed; watch the store and reviews | launch post + first-day numbers |
| T+1 to T+7 | One clip or community post per day; answer every review; fix the top bug; patch within 72 hours if a real issue appears | `CHANGELOG.md`, review replies |
| T+14 | First postmortem; plan next update. Do not discount again immediately: Steam has a discount cooldown (about 30 days) after a discount ends | `docs/POSTMORTEM.md` |

### Wishlist and conversion rules of thumb

- **Plan with 8–10% of wishlists converting in launch week**, even though 10–20% is commonly reported. Hope for 15%, plan for 8%.
- **Total first-year sales are often 1.5–3× launch week.** For planning, use 2×.
- **7,000–10,000 wishlists before launch** is the common advice for reaching Steam's "Popular Upcoming" and getting a fair visibility round. Under 2,000 means a quiet launch.
- **Next Fest results vary widely**: some demos get a few hundred wishlists, strong ones get several thousand to tens of thousands. Treat Next Fest as the biggest single wishlist event, not a plan by itself.
- **Page conversion** (store visits → wishlists) of 5–15% is healthy; below 3% means the capsule, first screenshot, or title is weak.
- **Demo → wishlist** conversion of 15–30% of demo players is good.

### Pricing

| Route | Price | When to use |
| --- | --- | --- |
| Free web (hosted) + itch tip jar | $0, suggested $2–$3 | Reach and portfolio; do not expect income. Good for game one and for jams. |
| itch.io pay-what-you-want | $0 minimum, $3–$5 suggested | Small games, demos, bundles, niche audiences |
| Steam small premium | $2.99–$4.99 | 20–60 minutes, one loop, score/time chase; launch discount 10–15% |
| Steam fuller premium | $5.99–$9.99 | 1–3 hours of content, multiple modes or strong meta progression |
| Premium above $12 | — | Do not price a first small game here |

- Launch discount: 10–15% for 7–14 days. It lifts day-one conversion and is normal on Steam.
- Keep one price per game; no extra "deluxe" tier unless it is a real cosmetic/supporter pack (section 6).
- On itch, a "name your own price" with a $3 suggestion earns more goodwill than a hard $3 gate for tiny games.

### Launch week checklist

- [ ] Store page, demo and build all verified from a private window on the live URL.
- [ ] Launch discount live; price and regional price checked.
- [ ] Launch clip posted on every short-form platform with the store link in bio.
- [ ] 15+ creators contacted with keys and the 5-line pitch (track in `MARKETING.md`).
- [ ] A "Day 1 patch" plan: watch console/bug reports, fix the top issue, upload a patch within 72 hours.
- [ ] Reply to every review and community post for the first week; never argue.
- [ ] Record day-1 numbers in `MARKETING.md`: visits, wishlists, units, refunds, reviews, median playtime.

### Metrics: what to watch, what it means

| Metric | Healthy range | If it is low | If it is high |
| --- | --- | --- | --- |
| Store visits → wishlists | 5–15% | Capsule, first screenshot, logline or title is weak — fix in that order | Page sells better than the game |
| Wishlist → launch-week sales | 10–20% (plan 8%) | Price too high, bad timing, weak reviews, or a long gap since wishlisting | Strong hook and reviews |
| Refund rate (Steam) | under 10% | Over 15%: game shorter than the page promised, broken on some hardware, or misleading screenshots | — |
| Review rate | roughly 1–3% of buyers | Normal; ask happy players in patch notes to leave a review, never give rewards for reviews | — |
| Median playtime (paid) | 20–60 min for $3–$5 | Under 10 min: content is thinner than the price promises | Longer sessions mean the loop works |
| Clip views → page clicks | 0.2–1% typical | Hook not in the first second, no caption, link not in bio, wrong platform | A clip found a real audience — make three more like it |
| Discord/followers per 100 sales | 1–5 | — | — |

### If it does not sell

1. **Do not panic-delete or quietly give up.** A page and a game stay useful for sales, bundles and the next game.
2. **Fix the biggest page leak first**: capsule and first screenshot (thumbnail test), then the first 3 seconds of the trailer, then the logline.
3. **Post 10 more clips** in the best-performing format, each pointing to the page.
4. **Contact 20 more small creators**, not the giant ones; include a key and a 10-second clip link.
5. **Join a seasonal Steam sale** (the next one after the cooldown) at 25–40%; two seasonal sales usually teach you the real demand curve.
6. **Release the demo freely on itch.io** and link back to the paid Steam game — the funnel can pay off over months.
7. **Carry the lesson into game two.** Name the weak line from the greenlight score; answer it in the next brief.

## 5. Short-form content engine

Short vertical clips are the cheapest traffic a small game can get. They cost nothing but time, and they work best when the game was designed with peaks.

### Clip spec

- 1080×1920 (9:16), 15–20 s, H.264 MP4, ≤ 60 fps, ≤ 12 MB, captions burned in (large, bottom third, high contrast).
- **Hook in the first 1–2 seconds**: the peak is already happening at frame one. No logo, no intro, no menu.
- **Loop the end into the start** when you can: the last frame looks like the first, so it replays.
- Use the game's own music and SFX. **Never** add copyrighted music, memes you do not own, or another creator's footage.
- One idea per clip. No watermarks from editing apps; export clean.

### Five clip recipes

| # | Recipe | 0–1 s | 1–12 s | End card / text |
| --- | --- | --- | --- | --- |
| 1 | **The raw peak** | The biggest burst, combo or near-death moment mid-action | Keep the run going; slow it down 0.5× at the peak | "Play free in your browser → <title>" |
| 2 | **One mechanic in 3 beats** | Signature verb at its clearest | Beat, beat, beat with a 3-word caption each ("Dash through", "Hit the weak point", "Light the tower") | "<Title> — free demo" |
| 3 | **Fail → redemption** | The fail (funny, near-miss or unfair-looking) | Retry in under 5 s, then the clean clear | "One more run." |
| 4 | **Big number / combo** | Counter at 3 digits and climbing | Stampede of kills or catches, screen shaking, numbers popping | "<Title> — beat my score of <N>" |
| 5 | **Secret or before/after** | Normal play | A trick, hidden interaction or transformation most players miss | "Most players never find this." |

Text overlays: 3–8 words max, present tense, no hashtags burned into the video. Put 3–5 hashtags in the post description (#indiegame #gamedev plus niche tags like #cozygames, #horrorgame, #pixelart).

### Cadence

| Week | TikTok | YouTube Shorts | Instagram Reels | Also |
| --- | --- | --- | --- | --- |
| Launch −4 to −1 | 3 clips/week | 2/week | 2/week | Same files, re-uploaded without the TikTok watermark |
| Launch week | 1 clip/day | 1/day | 1/day | Pin the store link in bio; reply to every comment for the first hour |
| After launch | 2–3 clips/week | 2/week | 1–2/week | One "dev log" or "how I made" clip per week if it fits |

- Best posting window is usually the audience's evening; post at 6–9 PM local time for the main target country, then test.
- Reply to comments with a question in the first hour; engagement in the first hour widens reach.
- Track every post in `studio/MARKETING.md` (date, platform, recipe, views after 48 h, link clicks). After four weeks, keep the top two recipes and drop the rest.

### How to record clips with the studio tools

1. Serve the game locally: `node <skill-dir>/scripts/studio.mjs serve <game> --port 3000`.
2. Use Playwright (`recordVideo` on a 540×960 context scaled to 1080×1920, or 1080×1920 viewport) or the host browser's recording tool. Drive the game into the Peak Moment with real input or the `window.__aq3` hook; keep 15–25 s of footage.
3. Cut and caption with ffmpeg or the video editor tool:
   `ffmpeg -i raw.webm -vf "scale=1080:1920:flags=lanczos,drawtext=text='POV: 1 HP':fontsize=64:fontcolor=white:borderw=4:x=(w-tw)/2:y=h*0.72" -c:v libx264 -crf 20 -an clip-01.mp4`
   (Add the audio track back when music and SFX are part of the hook; never post silent gameplay if sound sells it.)
4. Save the five clips as `docs/store/clip-01.mp4` … `clip-05.mp4` and list them in `MARKETING.md` with the exact caption and post text.

### What not to do

- Do not post a menu, a loading screen, a logo, or 5 seconds of walking before the action.
- Do not buy followers, views, reviews or wishlists. It breaks store rules and poisons the metrics.
- Do not post fake gameplay or features that are not in the build.
- Do not spam the same clip ten times in one day; make variations instead.

## 6. Cosmetic monetisation and extras

For small games, the base game must be complete at its price. Extras come on top, never in place of content.

| Extra | Fits | How | Price |
| --- | --- | --- | --- |
| Cosmetic skins / palettes / trails | 2D and 3D games with a visible hero | Unlock code or link after purchase; change sprite/trail/UI palette | $1.99–$3.99 pack |
| Supporter pack | Free web games, itch releases | A thank-you bundle: 5 skins, wallpaper pack, name in credits | $3–$5 |
| Soundtrack | Games with strong music | MP3/FLAC zip + credits | $2.99–$4.99 |
| Art pack / wallpapers | Strong art direction | 6–10 4K art files | $2.99–$4.99 |
| "Deluxe" bundle | Steam | Base game + supporter pack | Base + $3–$5 |

### Payment rails for web and direct sales

Fees are rules of thumb at the time of writing; **check each site's pricing page** before you set one up. A **merchant of record (MoR)** handles sales tax and VAT for you.

| Rail | Rough fee | Handles tax? | Good for |
| --- | --- | --- | --- |
| itch.io (own project) | Creator-chosen share (commonly 10% by default) + processor fee | No — you handle tax on payouts | Selling the game, PWYW, tips |
| Lemon Squeezy | 5% + 50¢ per transaction | Yes (MoR) | Web games, supporter packs, license keys |
| Paddle | 5% + 50¢ per transaction | Yes (MoR) | Same; heavier onboarding |
| Gumroad | 10% flat | Yes (MoR) | Simple digital packs, pay-what-you-want |
| Stripe Payment Links | 2.9% + 30¢ (US cards) | No — you handle tax | Only if you already manage tax |
| Steam | 30% of adjusted gross (25% over $10M, 20% over $50M) | Yes (collects and remits VAT/sales tax) | Premium PC games |

- **Keep it simple for a browser game**: a plain "Support / unlock skins" link that opens the payment page, then shows the buyer a one-time code or download link. No accounts, no stored cards, no backend.
- On the page, state the price, what the buyer gets, and the refund policy in three lines.
- **Never** gate the main ending, the best weapon or core levels behind a purchase. Cosmetic only, or a full "supporter" bonus.
- **Avoid for all ages, especially kids**: loot boxes, paid random rewards, timed "buy now" pressure, pay-to-win, ads that track users, and anything that needs personal data. No gambling-like mechanics.
- **No ads** in a first small web game unless the host has real traffic; ad networks pay very little and cost load time, trust and privacy.

## 7. Revenue math

### Net per unit (Steam, conservative)

Assume average selling price = 85% of list (launch discount + regional pricing), Steam keeps 30%, refunds/chargebacks take 8%:

`net per unit ≈ list price × 0.85 × 0.70 × 0.92 = list price × 0.547`

| List price | Net per unit | Units for $500 | Units for $1,000 | Units for $5,000 |
| --- | --- | --- | --- | --- |
| $2.99 | ≈ $1.64 | 305 | 610 | 3,050 |
| $4.99 | ≈ $2.73 | 183 | 366 | 1,830 |
| $6.99 | ≈ $3.82 | 131 | 262 | 1,310 |
| $9.99 | ≈ $5.47 | 92 | 183 | 915 |

- Steam Direct fee: **$100 per game**, recouped (paid back) once the game reaches $1,000 USD adjusted gross revenue. Budget it as a cost of the first game.
- Steam keys sold on your own site or in bundles keep 100% minus that store's fees — but only after Steam approves the page.

### Net per unit (itch.io pay-what-you-want)

Assume $3 average price, 10% itch share, ~5% processor fee: `net ≈ $3 × 0.90 × 0.95 ≈ $2.55`.
- 40 units ≈ $100. 200 units ≈ $510. Most unmarketed itch games sell 0–30 units in their first month.

### Worked example: the first game

- 3,000 wishlists, 10% convert in launch week → **300 units** at $4.99 (net $2.73) → **≈ $820 net** in launch week.
- First-year total at 2× launch week → **≈ $1,640 net**.
- The $100 Steam fee is recouped once adjusted gross passes $1,000, so first-year take-home ends near **$1,640** including the recoup.
- To make **$5,000 net in year one** at $4.99 you need about 1,830 units first year, about 915 launch-week units, and about **9,000–11,000 wishlists**. That is a solid launch, not a typical first game.

### The traffic funnel (why clips alone rarely pay)

Conservative funnel: 10,000 short-form views → 0.2–1% click the link → 20–100 store visits → 10% wishlist → **2–10 wishlists** per 10,000 views. A clip with 100,000 views is a real event; ten clips with 1,000 views each are not. That is why the plan combines **many clips + a page that is open for months + Next Fest + creators**.

### Realistic first-game scenarios

| Outcome | Who gets it | Rough chance for a first serious AQ-3 game |
| --- | --- | --- |
| Earns under $200 | Page up late, few clips, generic hook | Common |
| Earns $200–$2,000 | Complete polished game, page 2–3 months early, regular clips | Normal good result |
| Earns $2,000–$15,000 | Hook scores ≥ 14, 5,000+ wishlists, demo + Next Fest, creators picked it up | Less common; needs real work |
| Earns $40,000+ | Breakout: streamer coverage, viral clip, trending genre | Rare |

Costs are small (hosting ~$0, Steam $100, tools) and time is the main investment. That is why a **portfolio of finished small games** is the sane strategy: each one raises the odds the next one lands.

## 8. `AQ3 SELL` playbook and the 14-day commercial checklist

Add this playbook to the trigger table (playbooks.md, `AQ3 SELL` / "sell my game", "get wishlists"):

1. Score the idea with the greenlight score (section 2). Write it in `studio/GAME_BRIEF.md`. Below 12: name the weak line and reshape before spending more.
2. Fill `studio/STORE_PAGE.md` from the template with real facts from the build.
3. Create `studio/MARKETING.md` from the template below.
4. Capture or cut: 5 screenshots, 30–60 s trailer, 5 vertical clips, capsules in every size, press kit.
5. Test the capsule and the first screenshot at 200 px wide: can you read the hero and the hook? Fix and re-export.
6. Run the Steam checklist or the itch checklist (section 3); put the page live or in draft.
7. Write the 20-creator outreach list into `MARKETING.md`; send the template.
8. Start the 14-day calendar; log every post and number.
9. At day 14 and day 28, read the metrics table; keep the best clip recipe and fix the biggest leak.
10. Write `docs/POSTMORTEM.md`, then pick the next idea with the greenlight score.

### 14-day calendar (run it before launch, or now if the game is already out)

| Day | Task | Output |
| --- | --- | --- |
| 1 | Greenlight score; pick 15–20 real store tags; write the one-line hook | `GAME_BRIEF.md` commercial check, tag list in `MARKETING.md` |
| 2 | Write the short description (≤ 300 chars) and the 120–220-word About copy | `STORE_PAGE.md` |
| 3 | Capture 5 screenshots (hook, loop, escalation, hero, results); compress under 400 KB | `docs/store/01..05.webp` |
| 4 | Build capsules in all sizes; title as type; thumbnail test at 200 px | `docs/store/capsule-*.webp` |
| 5 | Cut the 30–60 s trailer: best moment first, captions, muted-readable | `docs/store/trailer.mp4` |
| 6 | Write 5 clip scripts (one per recipe); record raw footage for all five | scripts in `MARKETING.md`, raw files in `.work/` |
| 7 | Edit and caption clips 1–3; build the press kit folder and `readme.txt` | `docs/store/clip-01..03.mp4`, `press-kit/` |
| 8 | Upload the page (Steam Coming Soon or itch draft); test the live/secret URL in a private window | live URL + bug list |
| 9 | Edit clips 4–5; fix page issues; write the outreach list (20 names) | `clip-04..05.mp4`, outreach table |
| 10 | Set price, launch discount, regional prices; check every checklist box | price recorded in `STORE_PAGE.md` |
| 11 | Send the first 10 outreach emails; post clip 1; log it | outreach log, post log |
| 12 | Send the next 10 emails; post clip 2; full QA of the store page and build | QA report G8 updated |
| 13 | **Launch** Tue–Thu morning: post clip 3, publish announcements, watch reviews | launch numbers in `MARKETING.md` |
| 14 | Patch the top bug, reply to every review/comment, post clip 4, record day-1 metrics | changelog, metrics table |

After day 14, for four weeks: 2–3 clips a week, 10 creator emails a week, 20 minutes a week updating the metrics table, one patch per real issue. Then the day-28 review.

### `studio/MARKETING.md` template

Copy this into the game and fill it. It is the single file a weak model needs to keep marketing on track.

```markdown
# Marketing — <Game Title>

Hook (one line): <hero, verb, twist>
Price: <$X.XX> · Launch discount: <X%> · Release date: <YYYY-MM-DD>
Store link: <url> · Itch link: <url> · Demo link: <url>
Peak moment: <the 10-second moment clips are built around>

## Store tags (15–20 real tags)
<tag, tag, tag…>

## Audience and keywords
<Who plays this? Which 3–5 words do they type? Which 5 creators cover this niche?>
| Creator | Link | Why them | Contacted (date) | Reply | Key sent |
| --- | --- | --- | --- | --- | --- |

## Clip scripts
| # | Recipe | 0–1 s (hook) | Middle beats | Overlay text | Caption / post text | Hashtags |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Raw peak | | | | | |
| 2 | One mechanic | | | | | |
| 3 | Fail → redemption | | | | | |
| 4 | Big number | | | | | |
| 5 | Secret / before-after | | | | | |

## Posting log
| Date | Platform | Clip # | Views 48 h | Link clicks | Note |
| --- | --- | --- | --- | --- | --- |

## Metrics
| Date | Store visits | Wishlists | Demo players | Units | Refunds | Reviews | Median playtime | Clip views (total) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

## What worked / what to change
- <three bullets after each review point>
```

### Commercial checklist (paste beside QA G8)

- [ ] Greenlight score ≥ 12, written in `GAME_BRIEF.md`.
- [ ] Store page copy in `STORE_PAGE.md`: title, ≤ 15-word logline, ≤ 300-char short description, 3–5 fact-backed bullets, 15–20 real tags.
- [ ] 5 screenshots, first one is the hook moment; capsule in every size; thumbnail test passed at 200 px.
- [ ] Trailer 30–60 s, hook in the first 3 seconds, captions, works muted.
- [ ] 5 vertical clips saved and logged with captions and post text.
- [ ] Press kit folder with fact sheet, logo, key art, 3 screenshots.
- [ ] Price fits section 4; launch discount set; regional prices checked.
- [ ] Steam or itch page checklist complete; AI disclosure and age questionnaire done.
- [ ] 20 creators listed; first 10 contacted before launch.
- [ ] 14-day calendar started; metrics logged on day 1, 7, 14, 28.
- [ ] If it does not sell: section 4 recovery list followed; postmortem written.

## 9. Legal and safety, short

This is not legal advice. Rules vary by country and store; check the current store terms and your local rules.

- **Own every asset or have a license.** Every file in `assets/manifest.json` has a source and license; third-party work is credited in `CREDITS.md`. No ripped sprites, music, fonts, sounds or logos.
- **No protected characters or lookalikes.** Do not copy the hero, logo, map, sound or name of Fortnite, Warframe, Disfigure or any other game. "Inspired by" does not make a copy legal. Use the genre and the feel, not the characters.
- **Do not name living artists or copyrighted characters in image or music prompts.** Prompt for style traits ("bold flat shapes, 3-color palette, chunky outline"), not names.
- **Disclose AI-generated content.** Steam requires developers to disclose AI content (pre-generated art/code/sound/text and any live-generated content) in the content survey, and may show a disclosure on the store page. itch.io and most stores expect honesty too. Record what was generated, with which tool, in `CREDITS.md` and the manifest.
- **Age ratings and content warnings.** Steam uses the free IARC questionnaire; answer it honestly (violence, fear, blood, gambling, online interaction). On itch, set the content warnings and the minimum age. Short horror needs a content note on the page and at boot ("flashing lights, jump scares").
- **Taxes.** Steam, itch payouts, and merchant-of-record rails (Lemon Squeezy, Paddle, Gumroad) handle VAT/sales tax in most cases; direct Stripe sales may make you responsible for VAT/sales tax. Keep your payout statements.
- **Refunds.** Steam grants refunds within 14 days of purchase and under 2 hours of playtime (pre-orders any time before release). Keep the page truthful so refunds stay low. State your refund policy on itch and direct sales.
- **Privacy.** No tracking scripts, no cookies, no accounts, no collecting children's data. Settings and scores stay in local storage. If you later add analytics or ads, update the privacy line and the age rules first.
- **Reviews and wishlists.** Never buy reviews, wishlists, followers or playtime. Never reward reviews or make fake accounts. Stores ban it, and players notice.

## Sources (check current figures before quoting)

Web access was not available when this manual was written (2026-12-29). The numbers above follow the platform docs and the standard indie-marketing sources below. Fees, specs and limits change; open these before you publish prices, upload capsules or quote statistics.

- Steam revenue share: https://partner.steamgames.com/doc/finance/revenueshare
- Steam refunds: https://store.steampowered.com/steam_refunds/
- Steam Direct fee: https://partner.steamgames.com/steamdirect
- Steam AI content disclosure: https://partner.steamgames.com/doc/gettingstarted/ai
- Steam store assets and capsule sizes: https://partner.steamgames.com/doc/store/assets
- Steam wishlists: https://partner.steamgames.com/doc/marketing/wishlist
- Steam Next Fest: https://partner.steamgames.com/doc/marketing/upcoming_events/nextfest
- Steam discount rules: https://partner.steamgames.com/doc/marketing/discounts
- itch.io pricing and revenue share: https://itch.io/docs/creators/pricing
- Lemon Squeezy fees: https://www.lemonsqueezy.com/pricing
- Paddle fees: https://www.paddle.com/pricing
- Gumroad fees: https://gumroad.com/pricing
- Stripe fees: https://stripe.com/pricing
- IARC age ratings: https://www.globalratings.com
- How To Market A Game (wishlists, Next Fest and launch data): https://howtomarketagame.com
- VG Insights / SteamDB / SteamSpy (market-size estimates): https://vginsights.com · https://steamdb.info · https://steamspy.com

## Done when

- [ ] The greenlight score is written in `GAME_BRIEF.md`, with a clear hook and a named Peak Moment.
- [ ] `studio/STORE_PAGE.md` is filled with title, logline, ≤ 300-character short description, fact-backed bullets, controls and 15–20 real tags.
- [ ] `docs/store/` holds 5 screenshots, every capsule size, a 30–60 s trailer, 5 vertical clips and a press kit.
- [ ] `studio/MARKETING.md` holds 5 clip scripts, a 20-creator outreach table, a posting log and the metrics table.
- [ ] Price, launch discount and route (free web / itch PWYW / Steam $2.99–$9.99) are chosen and recorded.
- [ ] Steam and/or itch checklists are complete, including AI disclosure and the age questionnaire.
- [ ] The 14-day calendar is started and metrics are logged at day 1, 7, 14 and 28.
- [ ] The report to the user says plainly that revenue is not guaranteed, and lists what was done, what is live and what is still unverified.
