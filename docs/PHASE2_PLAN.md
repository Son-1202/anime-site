# PHASE 2 PLAN — build (starts only after Son replies **APPROVED**)

## 1. Task breakdown

| # | Workstream | Owner | Depends on | Output |
|---|---|---|---|---|
| 0 | Lock decisions: direction, mascot, prices, form/analytics providers, domain | Son + PM | — | Updated DESIGN/SITEMAP |
| 1 | **Final assets** (Higgsfield, after the credit OK) | sub-agent "assets" | 0 | `public/assets/**` + MANIFEST.md entries |
| 2 | Scaffold: Next.js App Router + TS + Tailwind v4, tokens → CSS vars + `@theme`, fonts (next/font, VI subsets), next-intl (`/` EN, `/vi`), content in JSON/MDX (`content/services.*.json`, `content/work/*.mdx`) | PM | 0 | Repo skeleton, CI (lint, typecheck, build) |
| 3 | Motion core: `useGSAP` provider, Lenis↔ScrollTrigger bridge, CustomEase registry, shared effects canvas, `useReducedMotion`, sakuga/aura client-only wrappers (`next/dynamic`, ref + `addEventListener`) | PM | 2 | `lib/motion/*`, `components/fx/*` |
| 4 | Sections, in order: Hero → Marquee → Services (+5 demos) → Work (+case pages) → Process → About → FAQ → Form → Footer | sub-agent "sections" in a worktree, reviewed by PM | 2, 3 (+1 for art) | `app/[locale]/page.tsx` + `components/sections/*` |
| 5 | Form backend (provider TBD) + upload handling + spam protection (honeypot + rate limit / Turnstile) | PM | 0, 4 | Working submit + success/fail states |
| 6 | Preloader + section wipes + polish (built last, per brief) | PM | 4 | — |
| 7 | SEO: metadata per locale, hreflang, OG images (Higgsfield art + text), sitemap.xml, robots, JSON-LD (ProfessionalService + Offer per service) | sub-agent "seo" | 4 | — |
| 8 | **QA**: Playwright smoke (Chromium/WebKit/Firefox), mobile emulation (iPhone 15, Pixel 8), reduced motion, axe a11y, Lighthouse CI (desktop ≥90/100, mobile ≥80), broken links, VI overflow screenshots for every section | sub-agent "qa" | 4–7 | QA report + fixes |
| 9 | Deploy: new GitHub repo under Son-1202 (or keep this one), Vercel preview → send URL + fill-in checklist | PM (needs Son's OK to publish) | 8 | Preview URL |

Parallelism: workstreams 1 and 2–3 run at the same time; 4 splits across 2 worktree sub-agents (day sections / night sections) once the tokens and motion core land. Every sub-agent updates `docs/PROGRESS.md`.

## 2. Higgsfield credit estimate for finals

Balance now **390 credits** (Phase 1 used 9). Quotes come from `estimate_*_cost` on 2026-11-30. "Tries" includes retries for consistency.

| Asset | Model · settings | Unit | Tries | Credits |
|---|---|---|---|---|
| BIT‑1202 turnaround sheet | Seedream 5.5 · 2k · transparent (or `/character-sheet` preset) | 1.5 | 3 | 4.5 |
| BIT‑1202 expression sheet (8 visor faces) | Seedream 5.5 · 2k | 1.5 | 2 | 3 |
| BIT‑1202 poses ×4 (hero leap, slam, wave/404, celebrate) | GPT Image 2.6 · high · 2k · transparent | 2 | 6 | 12 |
| Hero key art A + B finals | GPT Image 2.6 · high · 2k | 2 | 4 | 8 |
| Mobile 9:16 extensions of the heroes | FLUX.2 Pro Outpaint | ~2* | 2 | ~4 |
| Parallax layers (Image Decompose granular + remove_background) | — | ~3* | 2 | ~6 |
| Service illustrations ×5 | GPT Image 2.6 · high · 2k | 2 | 10 | 20 |
| Mascot-evolution demo (sketch / color / sheet / 24-frame GIF loop) | GPT Image 2.6 (GIF medium) + reuse sheets | 1–2 | 6 | 8 |
| Room-redecor demo (3 restyles of one real room photo) | Seedream 5.5 edit · 2k | 1.5 | 3 | 4.5 |
| Photo-upscale demo (1 old photo) | Topaz generative / Bytedance upscale | ~5* | 2 | ~10 |
| 2 original OCs (concept + sheet) | Nano Banana 2 → Seedream 5.5 | 1.5 | 8 | 12 |
| SFX lettering, 8 single words | GPT Image 2.6 · high · 1k · transparent | ~1 | 8 | ~8 |
| Logo + 6 HUD/icon vectors | Recraft V4.1 vector (palette-locked) | 2.5 | 10 | 25 |
| OG images (EN, VI + 5 services) | GPT Image 2.6 · high · 2k | 2 | 7 | 14 |
| **Images subtotal** | | | | **≈ 139** |
| Hero loop, 5s silent, seamless (start = end frame) | Kling 4.0 i2v 1080p (18.75) after 2 Kling 4.0 Flash drafts (7.5 each) | — | — | **≈ 34** *(optional)* |
| 2 service teaser clips (mascot, character) | Kling 4.0 Flash drafts + Kling 4.0 1080p finals | — | — | **≈ 52** *(optional, recommend v1.1)* |

\* = no quote yet (preset or app pricing); it will be quoted before running.

**Recommended Phase 2 spend: ~175 credits** (all images plus the hero loop), leaving ~215 in reserve. With teasers it is ~227.
**Why not Seedance 2.5 for the hero loop:** the quote is 96 credits at 1080p for 6 s (42 at 720p) against 18.75 for Kling 4.0 at 1080p, and the brief's "start = end frame" loop is supported by both. I'd draft both on cheap settings and pick one. The other option is **no video** (layered parallax + sprite idle), which is lighter on LCP and mobile data. That is my default suggestion, with the loop as an enhancement for desktop only.

## 3. Open questions for Son (one message)

1. **Direction:** approve **Hybrid** (day/night episodes), or A or B only?
2. **Mascot:** approve **BIT‑1202** (nón lá robot)? Keep VOLT / SON‑KUN as secondary (e.g. SON‑KUN on About)?
3. **Prices ("from $X")** for: Mascot, Photo upscale, Character design, Website. Is room redecor "from $2 / image" right? Any rush fee and extra-revision price?
4. **Form provider:** Formspree (fastest, free tier with file uploads on paid) · **Resend + Vercel Blob** (my pick: own the data, file uploads, branded email) · Tally embed (least code, least on-brand) · Google Sheet via Apps Script.
5. **Analytics:** Vercel Web Analytics (simplest) · **Plausible** or Umami (privacy-friendly, no cookie banner) · GA4 (needs a consent banner for EU).
6. **Payments in FAQ:** PayPal / Wise / bank transfer / MoMo, which ones?
7. **Portfolio:** can you share 6–9 real projects (images + 1-line result each)? Until then I'll use generated placeholders that are clearly labelled.
8. **Contact + socials:** email, and which of Instagram / X / Behance / LinkedIn / Facebook / Zalo / Discord / WhatsApp to show.
9. **Repo and domain:** keep building in `son-1202/anime-site` or create a new repo? Domain (e.g. `1202.studio`)?
10. **Credits:** OK to spend **~175** (or ~227 with teasers) of the 390 credits on finals?
11. **Hero video loop:** yes (desktop only) or no (parallax only)?
