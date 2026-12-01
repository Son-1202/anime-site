# SITEMAP.md — sections, copy draft (EN only), CTAs

> **Audience: US / EU clients. English only. No Vietnam-specific references** (decided by Son, 2026-12-01).
> Positioning: **small AI-powered jobs, delivered fast** (24–72h, 12h rush), with fulfilment automated by agents.
> Prices marked *(proposed)* are drafts waiting for Son's OK.
> Scene column: ☀ day (Direction A), ☾ night (Direction B). See DESIGN.md §1c.

## Routes

| Route | Purpose |
|---|---|
| `/` | One-page storefront (all sections below) |
| `/work/[slug]` | Case-study page (deep-linkable; also opens as a modal from the grid) |
| `/services/[slug]` | Optional SEO landing per service (Phase 2b; same component as the detail panel) |
| `/404` | Mascot "this page got lost" |
| `/thanks` | Form success fallback (no-JS submit) |
| `/privacy` | Short privacy note (form data, cookieless analytics) |

---

## 00 · Preloader / cut-in ☾ (once per session, ≤2.5s, skippable)

SFX ドン! (decorative) · line "1202 STUDIO PRESENTS" · Skip ⏭ (also Esc / click / any key).

## 01 · Hero ☀

| | Copy |
|---|---|
| Eyebrow | AI ART & WEB STUDIO · RUSH JOBS IN 24–72H |
| Brush line | Hey, I'm **Son** |
| Headline | WE DRAW YOUR WORLD. |
| Sub | Mascots, characters, room makeovers, photo restoration and landing pages. Small jobs shipped fast: AI-powered, hand-finished, usually in 24–72 hours. |
| CTA primary | Start a commission → (`#commission`) |
| CTA secondary | View work (`#work`) |
| Annotation (hand) | "yes, that's me →" (points at the mascot) |
| Chips | ⚡ 24–72h delivery · ⏱ 12h rush available · ✦ From $3 |

## 02 · Marquee band ☀

`MASCOTS ／ CHARACTERS ／ ROOMS ／ UPSCALE ／ WEBSITES ／`. The band is `aria-hidden`; a visually hidden list carries the same words for screen readers.

## 03 · Services ☀ — "EP.01 / WHAT I MAKE"

Title **SERVICES.** · Sub: *Pick a power-up. Every order includes revisions and commercial usage rights.*

| # | Card title | One-liner | Price *(proposed)* | Standard delivery | Demo in panel |
|---|---|---|---|---|---|
| 01 | AI MASCOT CREATION | A brand mascot with personality: concept, turnaround, expressions, optional animated loop. | from **$49** | 48h | Evolution: sketch → color → sheet → loop |
| 02 | AI ROOM REDECORATION | Send a photo of your room, get redesigned renders plus a shopping list (Amazon / IKEA / eBay). | from **$3 / image** | 24h | Before/after drag slider |
| 03 | AI PHOTO UPSCALING | Upscale and restore low-res or old photos without the plastic look. | from **$3 / photo** | 24h | Zoom-lens compare |
| 04 | AI CHARACTER DESIGN | Original characters (OCs) for games, VTubers, stories and brands. | from **$39** | 48–72h | Character-sheet carousel + stats HUD |
| 05 | LANDING PAGE SPRINT | A fast, animated landing page or portfolio, live in 72 hours. You're looking at the proof. | from **$199** | 72h | Device mockup + live links |

**Rush add-on:** 12-hour delivery **+50%** *(proposed)*. **Bulk:** 10+ images get −20% *(proposed)*.

**Detail panel template:** title · demo · *What you get* · *Delivery* · *Revisions* · *From $X* · CTA **"Commission this →"**, which jumps to the form with the service preselected.

Deliverables:
- 01 Mascot: 3 concepts → 1 refined; turnaround (front/side/back); 6 expressions; transparent PNG set; optional 2–4s loop (GIF/WebP/MP4).
- 02 Room: 2–3 renders per photo; style board; shopping list with links and estimated total; 1 free style change.
- 03 Upscale: up to 4×; face/detail restoration; optional colorization; JPG/PNG/TIFF.
- 04 Character: concept + full body; turnaround; 4 expressions + palette; lore/stats card; VTuber-ready layered file (quoted separately).
- 05 Landing page: design + build; responsive + motion; SEO basics; deploy on the client's domain; 14-day support.

## 04 · Selected Work ☾ — "EP.02 / SELECTED WORK"

Title **SELECTED WORK.** · Filter tabs: ALL · MASCOTS · CHARACTERS · ROOMS · UPSCALE · WEBSITES · Tile: `01 · CLIENT / YEAR · SERVICE` + title + ↗ · Modal: hero media → brief → what I did → result (+ metric) → gallery → "Want one like this? →" · Empty filter: mascot says "Nothing here yet. Be the first!"
Content: 6–9 real projects from Son (coming later); clearly labelled placeholders until then.

## 05 · Process ☾ — "episode list"

Title **HOW IT WORKS.**

| Ep | Title · line | Clock |
|---|---|---|
| EP.01 | BRIEF: Tell me what you need and share references. Takes 2 minutes. | HOUR 0 |
| EP.02 | DRAFT: First result within 24h, often the same day. | HOUR 24 |
| EP.03 | REVISE: One or two rounds of changes, depending on the job. | HOUR 48 |
| EP.04 | DELIVER: Final files and full usage rights. | HOUR 72 |

## 06 · About ☀

| | Copy |
|---|---|
| Title | HI, I'M SON. |
| Story | Founder of 1202 Studio. Double degree in Electrical Engineering & IT. I run an IT company building web apps and automation, and 1202 Studio is where that engineering meets anime-grade art. I use AI agents to handle the repetitive parts, so small jobs ship in hours instead of weeks. |
| Tools row | Higgsfield · GPT Image · Seedream · Kling · Claude · Next.js · GSAP · Figma *(confirm)* |
| Stats (ScrambleText) | Jobs shipped `__` · Avg. delivery `__h` · Repeat clients `__%` |
| Note (hand) | "engineer brain, anime heart" |

## 07 · FAQ ☀

| Q | Answer draft |
|---|---|
| How fast is a rush job? | Standard delivery is 24–72 hours. Need it sooner? 12-hour rush is +50%. |
| How many revisions? | One or two rounds depending on the service (listed on each card). Extra rounds from $__. |
| How do I pay? | Small jobs are paid upfront; larger ones 50/50. PayPal, Wise or a card payment link. Clients in Vietnam can pay by bank QR. *(see question in PHASE2_PLAN)* |
| Can I use the art commercially? Who owns AI output? | Yes. You get full commercial usage rights to the final files. In some countries purely AI-generated images have limited copyright protection, so every piece is hand-edited and finished, and your photos are never used to train models. |
| Do you work with existing characters? | Your own characters and brand: yes. I don't recreate copyrighted characters from other franchises. |
| What do you need for a room redesign? | 1–3 well-lit photos, rough room size, budget and style. Product links are suggestions; prices may change. |

## 08 · Commission form ☾ — "EP.04 / START A COMMISSION"

| Field | Label | Type |
|---|---|---|
| Service | What do you need? | 5 sticker checkboxes |
| Speed | Delivery | Segmented: `Standard (24–72h)` · `Rush 12h (+50%)` |
| Budget | Budget | Segmented: `< $25` · `$25–75` · `$75–200` · `$200+` · `Not sure` |
| Deadline | Deadline | Date + "Flexible" |
| Brief | Tell me about it | Textarea (charge-on-type) |
| References | Reference files (optional) | Forging dropzone (images/PDF, ≤10 MB each, max 5) → Cloudflare R2 |
| Name / Email | Name · Email | required |
| Contact (opt.) | Discord / Telegram / WhatsApp | optional |
| Spam check | Cloudflare Turnstile (invisible) | — |
| Submit | Send it! → | |
| Success | Cut-in toast: "Request received! I'll reply within 12h and start right away." + mascot celebration | |
| Error | "Something broke. Email me at son@1202design.com instead." | |

## 09 · Footer ☾

`1202 STUDIO.` · "Engineer brain, anime heart." · socials *(Son to pick)* · son@1202design.com · sound toggle · "Built by 1202 Studio" · © 2026.
