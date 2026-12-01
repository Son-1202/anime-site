# DESIGN.md — 1202 Studio design system (Phase 1 draft)

> Status: **proposal, waiting for Son's APPROVED.** · 2026-12-01: Hybrid confirmed; English only (US/EU); no Vietnam-specific references; mascot = Son's own anime avatar (options A/B/C in review). Clickable preview: `design/preview/index.html`.
> Drafts: `design/drafts/` · Asset log: `assets/MANIFEST.md`

## 0. Concept in one line

**"Day / Night episodes."** The page plays like an anime opening. Light "day" scenes (Direction A, Mecha Streetwear) sell the brand and services. Dark "night" episodes (Direction B, HUD Space Western) carry the proof and the action: portfolio, process and the commission form. A hard cut (iris wipe or diagonal slash) marks each switch. The mascot **BIT‑1202** is the recurring character in every scene.

**Recommendation: Hybrid.** A light-only site reads as "nice studio template"; a dark-only site reads as "gamer". Alternating them gives the memorable "this is an anime OP" moment and keeps long reading (services, FAQ) on the higher-legibility light background.

---

## 1. Color tokens

All pairs checked against WCAG 2.1 (ratio shown). "Deco" = decorative only, never for body text.

### 1a. Direction A — Mecha Streetwear (light / "day")

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `--paper` | `#E4E6E1` | page background (newsprint grey) | — |
| `--paper-hi` | `#F2F3EF` | cards, inputs | — |
| `--ink` | `#1B2440` | text, lines, primary button fill | 12.2:1 on paper ✅ |
| `--ink-muted` | `#4A5470` | secondary text, captions | 6.0:1 ✅ |
| `--peach` | `#FFB38A` | hero circle, category block, highlights | ink on peach 8.8:1 ✅ |
| `--cyan` | `#3FD3DA` | marquee band, category block, tags | ink on cyan 8.4:1 ✅ |
| `--pink` | `#FF3D7F` | the **square accent dot**, stickers, hover | 2.7:1 on paper → **deco only**; ink on pink 4.5:1 ✅ |
| `--pink-text` | `#C2185B` | pink used *as text* (links and inline emphasis) | 4.7:1 ✅ |

### 1b. Direction B — HUD Space Western (dark / "night")

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `--void` | `#0E0D12` | background | — |
| `--void-hi` | `#17151D` | cards, HUD panels | — |
| `--bone` | `#F3E9D8` | text (warm off-white, print feel) | 16.1:1 ✅ |
| `--bone-muted` | `#A79F92` | captions, micro-text | 7.4:1 ✅ |
| `--amber` | `#FFB020` | HUD lines, headlines, primary CTA fill | 10.6:1 ✅ · void on amber 10.6:1 ✅ |
| `--magenta` | `#FF2E88` | duotone shadow, rim light, active state | 5.5:1 ✅ |
| `--cyan` | `#3FD3DA` | the one cool accent (mascot eyes, focus ring) | 10.6:1 ✅ |
| `--lime` | `#D4FF3A` | ref‑04 doodle energy: scribbles, stars, "NEW" stickers | 16.7:1 ✅ |
| `--violet` | `#8F6BFF` | doodle secondary, brush underline | 5.3:1 ✅ |
| `--holo` | `linear-gradient(115deg,#9ff 0%,#f9f 35%,#ff9 65%,#9ff 100%)` | holographic sticker accent (one per screen max) | deco |

### 1c. Hybrid mapping (recommended)

| Band | Theme | Section |
|---|---|---|
| Ep.00 | night | Preloader cut‑in |
| Ep.01 | **day** | Hero → Marquee → Services |
| Ep.02 | **night** | Selected Work (portfolio) → Process "episode list" |
| Ep.03 | **day** | About → FAQ |
| Ep.04 | **night** | Commission form → Footer |

Implementation: each band is `<section data-scene="day|night">`; the tokens are re‑declared under `[data-scene=night]` as **semantic aliases** (`--bg`, `--fg`, `--fg-muted`, `--accent`, `--accent-2`, `--line`, `--surface`), so components never use raw palette names. The nav bar swaps theme with the band under it (an IntersectionObserver sets `data-scene` on `<header>`). `cyan` is the bridge color present in both scenes, and **pink (day) ↔ magenta (night)** are deliberately near-twins so the switch feels like the same show at a different time of day.

---

## 2. Typography

English only (no Vietnamese subset needed any more). All families are Google Fonts; load the `latin` subset only.

| Role | Family | | Notes |
|---|---|---|---|
| Display (headlines) | **Anton** 400 | ✅ | Ultra-condensed grotesk matching ref‑02/03 energy. UPPERCASE, `letter-spacing:-0.01em`, `line-height:.88`. |
| Display alt / numerals | **Big Shoulders Display** 800–900 | ✅ | Section numbers `01 02 03`, stats, prices, the "08 PROGRAM" HUD numbers. |
| Body / UI | **Plus Jakarta Sans** 400/500/600/700 | ✅ | Geometric, friendly, tall x-height (replaces Be Vietnam Pro). |
| HUD mono / micro-text | **JetBrains Mono** 400/700 | ✅ | Serial numbers, barcodes captions, labels, `// comments`. |
| Handwritten annotations | **Pangolin** 400 | ✅ | Marker-style. Caveat is now an option too (Vietnamese support no longer needed). |
| Brush / signature | **Sedgwick Ave Display** | ✅ | Only for "Son" in the hero and the sign-off (ref‑04 brush energy). Permanent Marker was rejected (latin only). |
| Katakana SFX (decorative) | **Dela Gothic One** | ✅ (+JP) | Only for decorative katakana. Generated SFX stickers are preferred for big moments. **Never carries meaning:** katakana is always `aria-hidden="true"`, and its meaning is repeated in English. |

### Type scale (fluid, `clamp()`; mobile 360 → desktop 1440)

| Token | Size | Family | Use |
|---|---|---|---|
| `--fs-mega` | `clamp(64px, 13vw, 208px)` | Anton | Hero headline |
| `--fs-h1` | `clamp(48px, 7.5vw, 120px)` | Anton | Section titles ("SELECTED WORK.") |
| `--fs-h2` | `clamp(32px, 4.2vw, 64px)` | Anton | Card titles, panel titles |
| `--fs-h3` | `clamp(22px, 2.2vw, 32px)` | Big Shoulders 800 | Sub-heads, prices |
| `--fs-body-l` | `clamp(17px, 1.3vw, 20px)` | Plus Jakarta Sans | Lead paragraph |
| `--fs-body` | `16px` | Plus Jakarta Sans | Body text (`line-height 1.6`) |
| `--fs-label` | `12px` / `+0.14em` tracking | JetBrains Mono UPPERCASE | HUD labels, eyebrow text |
| `--fs-micro` | `10px` | JetBrains Mono | Serials and barcodes (deco, `aria-hidden`) |
| `--fs-note` | `clamp(18px, 1.6vw, 24px)` | Pangolin | Handwritten margin notes (rotated −6°…−10°) |

**Signature detail:** every display headline ends with the **square accent dot** (`.` rendered as a 0.18em pink/magenta square, ref‑02). One per headline, never in body copy.

**Overflow rule:** headlines use `text-wrap: balance`; every display container is tested with the longest real copy at 360px.

---

## 3. Grid, spacing, radii

- **Grid:** 12 columns, max width 1440, gutter `clamp(16px, 2vw, 28px)`, page margin `clamp(16px, 4vw, 56px)`. Mobile uses 4 columns with a **16px side gutter**.
- **Spacing scale (4‑pt):** `4 8 12 16 24 32 48 64 96 128 192`. Section vertical rhythm: `clamp(96px, 12vw, 192px)`.
- **Radii:** day scenes are *square* (`0`, `2px` on inputs), like streetwear tags. Night scenes use HUD cut corners (`clip-path` 12px chamfer) instead of radius. ref‑04 rounded cards (`20px`) only for **doodle stickers and chips**.
- **Borders:** `1.5px solid var(--line)` as the standard line; `3px` for the primary frame; HUD lines are `1px` amber at 70% opacity.
- **Elevation:** no soft shadows. Use offset "print" shadows: `6px 6px 0 var(--ink)` (day) or a `0 0 0 1px` amber outline plus a magenta 4px offset (night).

---

## 4. HUD frame kit (SVG, inline, `currentColor`)

All pieces are 1px‑stroke SVGs, drawn in with DrawSVG on reveal (see MOTION.md). Built once as `<symbol>`s.

| Piece | Description | Used in |
|---|---|---|
| `hud-corners` | 4 L‑brackets (16px arms) | service cards, portfolio tiles, form panel |
| `hud-frame-chamfer` | Rectangle with cut top‑right and bottom‑left corners + tick marks | night panels, service detail |
| `hud-reticle` | Crosshair circle with 4 ticks | hero, cursor-follow on night bands |
| `hud-radar` | Concentric rings + rotating sweep wedge | portfolio header, process |
| `hud-barcode` | Generated bars + serial (`1202-OC-07`) | card footers (aria-hidden) |
| `hud-statbar` | Segmented power bar (10 cells) | character service, stats |
| `hud-serial` | Mono micro-text strings (`XGP15A-II` style; **our own strings only**) | edges of night bands |
| `hud-vtext` | Vertical katakana / romaji strip | night band edges (aria-hidden) |
| `tag-sticker` | Rotated label with a "peel" corner | prices, NEW, categories |
| `annot-line` | Thin leader line ending in a dot plus a handwritten note | hero, About |

---

## 5. Texture rules

| Texture | How | Where | Budget |
|---|---|---|---|
| Paper grain | One 256px tiling noise PNG (≈6 KB), `mix-blend-mode:multiply`, 6% opacity | day bands | 1 fixed layer for the whole page |
| Print grain | Same noise, `screen`, 8% opacity, animated with `steps(2)` jitter at 12fps | night bands | 1 layer |
| Halftone | CSS `radial-gradient` dot pattern masked by a linear gradient | shadows of hero circle, card corners | CSS only |
| Scratches / dust | One 1200px transparent WebP (≈25 KB) | night bands only, 10–15% opacity | 1 image |
| Holo sticker | Animated gradient + `background-position` on pointer move | max 1 per viewport | CSS |
| Speed lines | Canvas2D, shared effects canvas | hover / transitions only | see MOTION.md |

Rule: **texture is never applied to text or to the form fields.**

---

## 6. Iconography

- Line icons, 1.5px stroke, square caps, 24px grid. Phosphor icons (MIT) "regular" weight as the base set, plus custom HUD glyphs.
- Doodles (ref‑04): hand-drawn SVG **stars, crown, lightning, smiley, swirl, arrow-squiggle**, in lime/violet at night and navy at day. Use 2–4 per viewport, never on top of text.
- Social icons are monochrome and inherit `currentColor`.

---

## 7. Mascot rules — **Son's anime avatar, option 3A + pet robot assistant** ✅ chosen 2026-12-01

**Chosen:** option **3A** (chibi tech-gear style from ref7–9) **without the backpack**. The tiny robot on his left shoulder is now his **pet assistant**. Three pet versions are drafted for Son to pick from:

| Pet | Draft | Character |
|---|---|---|
| **P1 Cat-bot** | `design/drafts/3a-pet-1-cat.png` | Cat-ear antennas, curly cable tail, waving at the viewer |
| **P2 Puppy-bot** | `design/drafts/3a-pet-2-puppy.png` | Chubby, floppy ear panels, leaning on Son's cheek |
| **P3 Helper-bot** | `design/drafts/3a-pet-3-helper.png` | The original bot, bigger, with a propeller antenna, a mini stylus and a floating holo checklist ("ready to help") |

Close-ups of the three pets: `design/drafts/3a-pet-closeups.png`.

**Locked design:** chibi ~3 heads tall · black beanie with rainbow embroidery · round gold wire glasses · white earbud · black hoodie · grey utility vest · black cargo shorts · orange/white chunky sneakers. The pet always sits on his left shoulder, or floats next to him in action poses. **The pet is the site's "AI agent" character:** it runs loaders, "working on it" states and the form success, while Son appears in the hero, About and 404.

### Earlier explorations (not chosen)

The mascot is Son himself, drawn as an anime character from his photo (`references/avatar.jpeg`): short dark hair with soft bangs, **round gold wire glasses**, **black knit beanie with small rainbow embroidery**, oversized black hoodie, one white wireless earbud. These five traits are the identity lock; every pose and expression must keep them. No region-specific symbols. (The earlier BIT‑1202 robot concept is retired.)

| Option | Draft | Personality | Best use |
|---|---|---|---|
| **A — Chibi Operator** | `design/drafts/son-mascot-a-chibi-operator.png` | Friendly, approachable; peace sign, typing on a holo keyboard, cube-bot "AI agent" sidekick | Light/day hero, form summary, favicon (head only) |
| **B — Rush Mode** | `design/drafts/son-mascot-b-rush-mode.png` | Fast, energetic shonen; sprinting with stylus + stopwatch, task cards flying | Dark/night hero, preloader slam, "rush" badge — sells the speed positioning best |
| **C — Agent Summoner** | `design/drafts/son-mascot-c-agent-summoner.png` | Calm, confident; summons 3 service bots (brush, camera, code) | About section, services intro — explains "AI agents do the work" visually |

### Round 2 — three reference styles (2026-12-01)

Son supplied 9 style references in `references/Characters/` (ref1–3, ref4–6, ref7–9). They are used **for style only**: ref1–3 are fan art of an existing franchise and ref6 carries an artist's signature, so no characters, logos, symbols or signatures from them may appear. ref5 was rejected by Higgsfield's content moderation; Style 2 used ref4 + ref6 plus a written description of ref5's look.

| Option | Style | Draft | Look |
|---|---|---|---|
| **1A** | Style 1: doodle poster (ref1–3) | `design/drafts/s1a-doodle-cyan.png` | Chibi, big round eyes, hands in pocket, "SON" bubble graffiti, cyan background packed with work doodles |
| **1B** | Style 1 | `design/drafts/s1b-doodle-yellow.png` | Same style, peace sign + glowing stylus, "1202" lettering, yellow background |
| **2A** | Style 2: moody streetwear (ref4–6) | `design/drafts/s2a-moody-portrait.png` | 90s cel-anime half-body portrait, glasses glint, navy + ice-blue, red "1202" patch |
| **2B** | Style 2 | `design/drafts/s2b-techwear-fullbody.png` | Full-body techwear coat, giant stylus on his back, orange/teal brush strokes (final must drop the extra sword) |
| **3A** | Style 3: chibi tech gear (ref7–9) | `design/drafts/s3a-chibi-gear.png` | Chibi game-character design, utility vest, orange tech backpack with a robot buddy |
| **3B** | Style 3 | `design/drafts/s3b-chibi-robot-buddy.png` | Chibi with a white robot sidekick (TV-screen face), dark background, pink glow |

**Recommendation:** pick **one character design** (A's chibi proportions read best at small sizes), then reuse B's pose and C's agent bots as *poses* of that same character. The agent cube-bot from A becomes the secondary mascot for loaders and empty states.

| Rule | Spec |
|---|---|
| Silhouette | Beanie + round glasses must be readable at 32px (favicon test) |
| Expressions | Grin (idle), wink (success), focused glint (rush/impact), surprised (error/404), sleepy (loading) |
| Palette | Hoodie stays near-black/navy in both scenes; accents switch day (peach/cyan/pink) ↔ night (amber/magenta/lime rim light) |
| Appearances | Hero, preloader, empty states, 404, form success, About |
| Don'ts | Never stretch; never place over body text; one mascot pose per viewport; keep it flattering and recognisably Son |
| Assets needed (Phase 2) | Turnaround + expression sheet (Seedream 5.5 / character-sheet preset, avatar photo as reference), 4 transparent poses, 1 idle loop (12–24 frames) |

---|---|
| Silhouette | Cone hat plus a round head must be readable at 32px (favicon test) |
| Face screen | Expressions are pixel-eye sprites: `:)` idle, `^^` happy, `>_<` impact, `o_o` surprise, `zZ` loading, `!!` error, `♥` success |
| Palette | Day: cyan jacket, navy shorts, pink sneakers. Night: jacket recolors **amber**, magenta rim light (as in hero‑B) |
| Appearances | Hero (key art + idle loop), preloader (slam pose), empty states, 404 ("BIT got lost"), form success (celebration), loader (zZ face) |
| Don'ts | Never stretch; never place over body text; never more than one mascot pose per viewport; never give him a human face |
| Assets needed (Phase 2) | Turnaround sheet + 8 expressions (Seedream 5.5 / character-sheet preset), 4 poses as transparent PNGs, 1 idle-loop GIF → WebP sprite |

---

## 8. Light / dark band rules

1. A band switch is always a **cut** (iris wipe for big scene changes, diagonal slash for minor ones). Never a gradient fade.
2. Each night band opens with an **episode card**: `EP.02 — SELECTED WORK` in mono plus a katakana strip, like an anime eyecatch.
3. Max **3** day↔night switches on the page (comfort; see MOTION.md).
4. Header theme follows the band under it; the sound toggle and CTA keep the same position.
5. Readability first: FAQ and long copy stay on day bands.

---

## 9. Layout and mobile rules

- **Breakpoints:** `sm 480`, `md 768`, `lg 1024`, `xl 1280`, `2xl 1536`.
- **Hero:** desktop puts the headline on the left 5 cols and key art on the right 7 cols (art bleeds off-canvas). Mobile puts art on top (outpainted 9:16 crop), the headline below, and CTAs as full-width stacked buttons (min height 52px).
- **Services:** desktop 5 cards as a 3+2 asymmetric grid (the first card is double width). Tablet uses 2 columns. Mobile uses a horizontal snap carousel with peeking (85% width) plus a counter `01/05`.
- **Service detail:** desktop is a right-hand slide-over panel (60vw). Mobile is a full-screen sheet; closing returns focus to the card.
- **Portfolio:** 3 / 2 / 1 columns, mixed aspect tiles (4:5, 1:1, 16:9) on desktop; uniform 4:5 on mobile.
- **Form:** two-column on desktop (form + mascot/HUD summary panel); single column on mobile with a sticky "Send" bar.
- **Touch targets** ≥ 44×44. No hover-only information; every hover effect also has a tap or focus state.
- **No horizontal page scroll** at 360px. Marquee and carousels clip inside `overflow-x: clip` containers.

---

## 10. Copy voice

Confident, playful, short. Anime flavour in *labels* (EP.01, POWER LEVEL, STANCE) but plain words in *actions* ("Start a commission", "See pricing"). Written for US/EU clients: speed and price are stated plainly ("24–72h", "from $49"). No region-specific references.
