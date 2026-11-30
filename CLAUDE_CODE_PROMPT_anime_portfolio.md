# ONE-SHOT PROMPT — Anime Portfolio & Commission Site (1202 Studio)

> Paste everything below the line into Claude Code (PM session). Before running, copy the 4 reference images into `./references/` (ref-01-outlaw-poster.png, ref-02-studio01.png, ref-03-mechoryn.png, ref-04-dikshant.png).

---

## ROLE

You are the lead (PM) for this build. You plan, spawn sub-sessions/agents for focused work when useful, keep context lean, and ask me (Son) only when a decision is genuinely mine. You work in **two hard-gated phases**:

- **PHASE 1 — DESIGN.** Research, design system, motion spec, low-cost draft visuals, and a clickable static design preview. Then **STOP** and wait for me to reply `APPROVED` (or give feedback).
- **PHASE 2 — BUILD.** Only after `APPROVED`: final assets, production code, QA, deploy.

**Do not write production app code, install the production stack, or generate final-quality (expensive) assets before I approve the design.** If you're unsure whether something belongs to Phase 1 or 2, it belongs to Phase 2.

---

## 1. PROJECT BRIEF

**Who:** Son — founder of **1202 Studio**, based in Ho Chi Minh City, Vietnam. Background: double degree in Electrical Engineering & IT. Runs an IT company (web apps, software design, digital transformation) and takes affordable creative/tech commissions for international clients.

**Goal of the site:** a personal portfolio + commission storefront that (1) makes people remember me in 5 seconds because it looks like an anime opening, and (2) converts visitors into commission requests.

**Audience:** foreign clients first (US/EU/SEA), Vietnamese second. **Bilingual EN (default) / VI.** Positioning: high-quality, fast, budget-friendly.

**Commission services (5):**

| # | Service | What the client gets | Demo format on site |
|---|---|---|---|
| 1 | **AI Mascot Creation** | Brand mascot: concept, turnaround sheet, expressions, optional animated loop | Mascot evolution: sketch → color → sheet → animated GIF |
| 2 | **AI Room Redecoration** | Redesigned renders of the client's own room photo + a shopping list (Shopee / Taobao / eBay links) | Before/after drag slider |
| 3 | **AI Photo Upscaling** | Upscale + restore low-res / old photos | Before/after zoom-lens comparison |
| 4 | **AI Character Design** | Original characters (OC) for games, VTubers, stories, brands | Character sheet carousel with stats-card HUD |
| 5 | **Website Development** | Landing pages, portfolios, web apps (this site is the proof) | Device mockups + live links |

Pricing: show "from $X" per service — **use placeholders and ask me for real numbers** (known: room redecor ≈ $2–5 per image).

**Sections (proposed — refine in Phase 1):**
1. Preloader / opening cut-in (katakana SFX + iris wipe, skippable, ≤2.5s, shown once per session)
2. Hero — "I'm Son" key art with mascot, oversized display type, CTA "Start a commission" + "View work"
3. Marquee band — `MASCOTS / CHARACTERS / ROOMS / UPSCALE / WEBSITES /`
4. Services — 5 cards, each opens a detail panel with demo, deliverables, turnaround, price, CTA
5. Selected Work / Portfolio — filterable grid (by service), case-study modal
6. Process — 4 steps (Brief → Draft → Revise → Deliver) styled as an anime "episode list"
7. About — Son + 1202 Studio, skills/tools row, short story
8. FAQ — revisions, turnaround, payment, usage rights of AI output
9. Commission form — service picker, budget, deadline, reference upload, contact (form provider TBD — ask me)
10. Footer — socials, language switch, "Built by 1202 Studio"

---

## 2. ART DIRECTION — ANIME

Study every image in `./references/` before designing. Use them for **style only**: layout language, color, texture, type energy. **Never reproduce any copyrighted character, logo, title, or artwork from them** (ref-01 is an existing anime poster — borrow only its HUD/poster layout language). All characters on the site must be original (our mascot + generated OCs).

What to extract from each reference:

- **ref-01 (space-western poster):** dark poster grid, HUD frames, radar/target reticles, barcode + serial-number micro-text, vertical Japanese text, halftone + scratched print texture, holographic sticker accent, amber/magenta duotone.
- **ref-02 (Studio 01):** oversized condensed sans headline, square accent dot after headlines, technical line annotations around the character, handwritten margin notes, light paper-grey background, peach circle behind hero.
- **ref-03 (Mechoryn):** same system extended to a full long-scroll page; colored category blocks (cyan / peach / white), sticker-style tags, numbered sections `01 02 03`, cyan + hot-pink + navy palette.
- **ref-04 (Dikshant):** playful, energetic portfolio energy — brush-script name, doodles (stars, crowns, lightning, smileys), neon lime + violet on dark, rounded cards, wave/scribble decorations.

**Deliver two directions in Phase 1, then recommend one:**
- **Direction A — "Mecha Streetwear" (light):** paper-grey base, navy ink, peach/cyan/hot-pink accents (ref-02/03).
- **Direction B — "HUD Space Western" (dark):** near-black base, amber + magenta, HUD frames, print grain (ref-01), with ref-04 doodle energy.
- **Recommended hybrid to test:** light Direction A for hero/services, dark Direction B "episode" bands for portfolio/process/form — the page alternates like day/night scenes.

**Type system (verify every font supports Vietnamese diacritics):** condensed display (e.g. Anton / Big Shoulders Display), body (e.g. Be Vietnam Pro), HUD mono (e.g. JetBrains Mono / Space Mono), handwritten annotations (e.g. Caveat or similar), Japanese accent font for katakana SFX only (e.g. Dela Gothic One). Katakana is decorative; never carry meaning only in Japanese.

**Mascot:** design an original 1202 Studio mascot (my brand avatar) that appears in hero, loaders, empty states, 404, form success. Propose 3 mascot concepts in Phase 1.

---

## 3. MOTION — ANIME / SAKUGA FEEL

Primary references (study the source, reuse where the license allows — both are MIT):
- **Aura Clash UI** — https://aura-clash-ui.vercel.app/gallery/ · repo `github.com/finktheartist/aura-clash-ui` — WebGL2 shaders + Canvas2D sakuga lines + inked katakana SFX, as custom elements (button hold-release, beam-clash slider, power-level progress, flash-step toggle, stance-switch tabs, charge-on-type input, cut-in notification, forging file dropzone, lightning-cleave copy button, implode-detonate hold-to-confirm).
- **Sakuga VFX** — `github.com/finktheartist/sakuga-vfx` — dependency-free `<sakuga-*>` custom elements (button, toggle, slider, checkbox, radio, input, tabs, progress, rating, toast, tooltip) with squash/overshoot, smears, impact frames, lettering. Install per component: `npx shadcn add finktheartist/sakuga-vfx/<name>`; theme via `--sk-*` CSS variables; there is also an agent skill: `npx skills add finktheartist/sakuga-vfx`. Note: the author only tested headless Chromium — we must test Safari/Firefox/mobile ourselves.

Additional sources (I researched these; you may find better — log what you pick and why):
- **GSAP 3.13+** — now 100% free incl. commercial use and all former Club plugins: ScrollTrigger, SplitText, ScrambleText, DrawSVG, MorphSVG, MotionPath, Flip, CustomEase/CustomWiggle. Use as the main choreography engine.
- **Lenis** — smooth scrolling synced with ScrollTrigger.
- **react-manga-effects** — IrisWipe transitions + SpeedLines (focus lines).
- **Arwes** (`github.com/arwes/arwes`) — sci-fi frame/HUD assemble animations + UI "bleeps"; use as reference or for frame components (note: not compatible with React strict mode — prefer borrowing techniques).
- **React Bits** (`github.com/DavidHDev/react-bits`) — animated text/background components to cherry-pick.
- Optional: **OGL** or **three.js** for one WebGL hero shader (halftone / chromatic aberration / energy aura) if Aura Clash shaders don't fit.

**Motion mapping (starting point):**

| Element | Effect |
|---|---|
| Preloader | Katakana SFX slam (ドン!) + speed lines + iris wipe reveal |
| Hero headline | SplitText chars drop with overshoot, impact frame (1-frame invert flash), screen shake 4px |
| Hero art | Layered parallax (mascot / mid / background layers), idle breathing loop, cursor-reactive tilt |
| Primary CTA | Aura Clash hold-to-charge button OR `<sakuga-button>` squash + burst |
| Marquee band | Infinite scroll, speeds up with scroll velocity |
| Service cards | Hover: HUD frame draws in (DrawSVG), sticker peel, speed lines behind |
| Section transitions | Iris wipe / diagonal slash wipe between light and dark bands |
| Numbers / stats | ScrambleText + power-level progress (`<sakuga-progress>`) |
| Before/after demos | Slider with spring-lag thumb (sakuga slider feel) |
| Portfolio filter | `<sakuga-tabs>` stance switch + Flip layout animation |
| Form | Charge-on-type inputs, forging file dropzone for references, cut-in toast on submit, mascot celebration |
| Language switch | Flash-step toggle |

**Rules:** 60fps target; animate only transform/opacity/filters on GPU; one shared effects canvas; lazy-init effects when in viewport; full `prefers-reduced-motion` fallback (state changes stay, effects off); no motion blocks reading for more than ~1s; sound effects off by default with a toggle.

---

## 4. GRAPHICS — HIGGSFIELD MCP

Use the Higgsfield MCP for all generated images, video and animation. Before generating: call `models_explore` (list/get) to confirm current models and parameters — the list below was valid when this prompt was written; prefer newer equivalents if they exist. Upload the 4 reference images once (`media_upload`) and reuse their media IDs as `image_references` for style.

**Model plan (optimized for quality vs. credits):**

| Asset | Model | Why / settings |
|---|---|---|
| Mascot & OC concepts (exploration) | **Nano Banana 2** | Best for new illustrated/cartoon characters; fast; supports refs. 1k for drafts. |
| Mascot & OC character sheets (turnaround, expressions) | **Seedream 5.5** (or the `/character-sheet` preset via `get_preset_instructions`) | Built for character sheets and edits that keep untouched parts identical → consistency. Transparent PNG supported. |
| Hero key art, section illustrations, posters with text | **GPT Image 2.6** | Default high-quality model: up to 16 style refs, text rendering, `background: transparent`, up to 4k. Drafts at `quality: low/1k`, finals at `high` + `2k`. |
| Katakana SFX lettering, stickers, badges | **GPT Image 2.6** (transparent PNG) | Same approach the sakuga-vfx author used for its lettering. Then vectorize if needed. |
| Mascot idle loops / small sprite animations | **GPT Image 2.6 `output_format: gif`** (frame_count up to 64) | Native animated GIF/sprite frames — cheap, light, no video needed. Convert to WebP/APNG sprite sheet. |
| Logo, icons, HUD vector ornaments | **Recraft V4.1** `model_type: vector` (palette locked via `colors`) | Clean SVG-like brand assets. Alt: **Ideogram Vector** to vectorize a raster. |
| Parallax layers from one key art | **Image Decompose** (`granular`) + **remove_background** | Splits art into layers for scroll/cursor parallax. |
| Extend art to wide/mobile crops | **Outpaint** / **FLUX.2 Pro Outpaint** | Same art for 16:9 desktop and 9:16 mobile. |
| Hero background video loop (5–8s, silent) | **Seedance 2.5** `mode: omni_reference`, start_image = end_image = key art for a seamless loop, `generate_audio: false` | Default video model, strong continuity. Use `draft: true` (480p) first, finalize the approved draft at 1080p. |
| Short anime action clips (service teasers) | **Kling 4.0** image-to-video (keyframes) | Good motion with ordered keyframes. Use **Kling 4.0 Flash** or **Grok Video 1.5 Lite** for cheap drafts. |
| Video upscale | **Bytedance Video Upscale** `preset: aigc` | Tuned for AI-generated footage. |
| Service demo — Room redecor | **Seedream 5.5** edit on a stock/own room photo | Keeps room geometry, changes decor → honest before/after. |
| Service demo — Photo upscale | **Topaz** (`topaz_image_generative`, variant Redefine/Wonder) or **Bytedance Image Upscale** | Real upscale result for before/after. |

**Credit discipline:** call `balance` first; use `estimate_image_cost` / `estimate_video_cost` before every batch; Phase 1 = drafts only (low quality, 1k, 480p video drafts, max ~3 variations per asset); show me a credit estimate for all Phase 2 finals and get my OK before spending. Use batch tools + `jobs_wait` for parallel jobs. Save every prompt, seed, model and media ID to `assets/MANIFEST.md` so any asset can be regenerated.

**Asset pipeline:** download → `/public/assets/...` → convert to AVIF/WebP (images), WebM + MP4 H.264 (video, with poster frame), sprite sheets for loops → responsive sizes → lazy load. Hero LCP image < 200 KB.

---

## 5. TECH STACK (Phase 2)

- Next.js (App Router) + TypeScript + Tailwind CSS v4, static where possible
- GSAP (+ @gsap/react `useGSAP`), Lenis, sakuga-vfx & aura-clash-ui custom elements (wrapped for React), react-manga-effects
- i18n EN/VI (e.g. next-intl), content in JSON/MDX so I can edit services, prices and portfolio without touching components
- Commission form → ask me: Formspree / Resend / Tally / Google Sheet
- SEO + OG images (generate OG art with Higgsfield), sitemap, analytics (ask me which)
- GitHub user **Son-1202**, new repo, deploy on **Vercel**
- Targets: Lighthouse ≥ 90 perf / 100 a11y on desktop, ≥ 80 perf mobile; WCAG AA contrast; keyboard-navigable; works on Chrome, Safari, Firefox, iOS Safari, Android Chrome

---

## 6. PHASE 1 — DESIGN DELIVERABLES (then STOP)

1. **`docs/RESEARCH.md`** — what you learned from Aura Clash, Sakuga VFX and the extra libraries; license notes; which components we'll reuse vs. rebuild.
2. **`docs/DESIGN.md`** — design system: color tokens (both directions + hybrid), type scale, grid/spacing, radii, HUD frame kit, texture rules (grain, halftone, scratches), iconography, mascot rules, light/dark band rules, mobile layout rules.
3. **`docs/MOTION.md`** — per-component motion spec: trigger, duration, easing (CustomEase curves), sakuga technique, reduced-motion fallback, perf budget.
4. **`docs/SITEMAP.md`** — final section list with copy draft (EN + VI) and CTA for each.
5. **Draft visuals via Higgsfield (low cost):** 3 mascot concepts, 1 hero key-art draft per direction, 2 service-card illustration drafts, 1 katakana SFX sheet. Put them in `design/drafts/` with the manifest.
6. **`design/preview/index.html`** — a static, no-build, clickable hi-fi preview (one file + assets, open directly in a browser) showing: hero, marquee, services, one service detail, portfolio grid, form — at desktop and mobile widths, with 3–4 signature animations prototyped (preloader cut-in, hero headline impact, card hover HUD draw, iris-wipe transition). Include a toggle to switch Direction A / B / Hybrid.
7. **Phase 2 plan** — task breakdown, which parts go to sub-sessions, Higgsfield credit estimate for finals, open questions for me.

Then reply with a short summary + the list of questions, and **wait for `APPROVED`**. I may ask for revisions — iterate on Phase 1 until I approve.

---

## 7. PHASE 2 — BUILD (only after APPROVED)

1. Generate final assets per the approved direction (after I OK the credit estimate).
2. Scaffold the repo, design tokens, layout, i18n.
3. Build sections in order: hero → services (+ demos) → portfolio → process → about → FAQ → form → footer → preloader/transitions last.
4. Wire motion per `MOTION.md`; integrate sakuga/aura components with brand `--sk-*` colors.
5. QA: cross-browser, mobile, reduced motion, Lighthouse, a11y, broken links, VI text overflow.
6. Deploy to Vercel preview, send me the URL and a checklist of what I need to fill in (real prices, portfolio items, contact links).

---

## 8. WORKING RULES

- Ask me before: spending Higgsfield credits beyond the Phase 1 draft budget, adding paid services, choosing form/analytics providers, publishing anything.
- Group questions into one message instead of interrupting often.
- Keep `docs/PROGRESS.md` updated (done / next / blocked) so any new session can resume.
- Commit small, descriptive commits. Never commit secrets (.env).
- If a library doesn't work as described, say so, pick an alternative, and log it in RESEARCH.md.

Start now with Phase 1, step 1.
