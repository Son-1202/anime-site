# PHASE 2 PLAN — build (starts only after Son replies **APPROVED**)

## 0. Decisions so far (Son, 2026-12-01)

| # | Topic | Decision |
|---|---|---|
| 1 | Direction | **Hybrid** (day/night episodes) |
| 2 | Mascot | **Option 3A** (chibi tech gear) without the backpack, plus a **pet robot assistant** on his shoulder; pet variant P1/P2/P3 to pick |
| 3 | Positioning | **Small rush jobs**, fulfilment automated with AI agents; not big projects. **Prices approved:** mascot $49 · room $3/img · upscale $3/photo · character $39 · landing page $199 · 12h rush +50% · 10+ images −20% |
| 4–5 | Form + analytics | **Cloudflare** (see §1) |
| 6 | Payments | **Wise · PayPal · MoMo · Alipay** (manual payment details sent with each quote; no checkout on the site) |
| 7 | Portfolio | Son provides real projects later; labelled placeholders until then |
| 8 | Contact | son@1202design.com · socials: **X, Instagram** |
| 9 | Repo / domain | Keep this repo; **buy a new domain on Cloudflare** together during setup |
| 10 | Credits | OK to spend on finals (≈150; see §4) |
| 11 | Hero video | Recommendation: **no video in v1** (§3) |
| — | Form submit | Single **"SEND IT!"** sakuga button; **"Hold to send" (Aura Clash) removed** and the library dropped from the stack |
| — | Language / region | **English only, US/EU focus. No Vietnamese page and no Vietnam-specific references** (removed nón lá robot, HCMC mentions, Shopee/Zalo/MoMo) |

## 1. Stack (updated: all-Cloudflare, no Vercel)

| Need | Choice | Notes |
|---|---|---|
| Framework | Next.js App Router + TypeScript + Tailwind v4, **static export** (`output: 'export'`) | The site is one page plus case studies, so no server rendering is needed. Static export removes the Next-on-Workers adapter risk. next-intl is dropped (EN only). |
| Hosting | **Cloudflare Workers static assets** (or Pages) + custom domain | Free tier covers this traffic; preview deployments per branch. |
| Form backend | **Cloudflare Worker** `/api/commission` | Validates input → **Turnstile** (invisible, free) → uploads refs to **R2** → logs the request in **D1** → emails son@1202design.com via **Email Routing `send_email`** binding. Needs the domain's DNS on Cloudflare with Email Routing on, and the destination address verified. |
| Auto-reply / agent hook | Same Worker posts the request to a webhook | Hook for your agent pipeline: auto-quote, auto-start rush jobs. Phase 2b. |
| Analytics | **Cloudflare Web Analytics** | Free, cookieless, so no consent banner is needed for EU visitors. |
| Spam / abuse | Turnstile + per-IP rate limit (Workers Rate Limiting binding) + 10 MB / 5 files cap | |

## 2. Task breakdown

| # | Workstream | Owner | Depends on | Output |
|---|---|---|---|---|
| 0 | Lock the remaining answers (§5) | Son + PM | — | Updated docs |
| 1 | **Final assets** (Higgsfield) | sub-agent "assets" | mascot pick | `public/assets/**` + MANIFEST entries |
| 2 | Scaffold: Next.js static export + TS + Tailwind v4, tokens → CSS vars + `@theme`, `next/font` (latin), content in `content/services.json` + `content/work/*.mdx` | PM | 0 | Repo skeleton, CI (lint, typecheck, build) |
| 3 | Motion core: `useGSAP` provider, Lenis↔ScrollTrigger, CustomEase registry, shared effects canvas, `useReducedMotion`, sakuga client-only wrappers (button, tabs, slider, progress) | PM | 2 | `lib/motion/*`, `components/fx/*` |
| 4 | Sections: Hero → Marquee → Services (+5 demos) → Work (+case pages) → Process → About → FAQ → Form → Footer | sub-agent "sections" (worktree), PM review | 2, 3 (+1) | `components/sections/*` |
| 5 | Cloudflare Worker: form API, Turnstile, R2, D1, email; `wrangler.toml`; secrets via `wrangler secret` (never committed) | PM | 0, 4 | Working submit + success/fail |
| 6 | Preloader + section wipes + polish (last, per brief) | PM | 4 | — |
| 7 | SEO: metadata, OG images, sitemap.xml, robots, JSON-LD (ProfessionalService + Offer per service) | sub-agent "seo" | 4 | — |
| 8 | **QA**: Playwright (Chromium/WebKit/Firefox), mobile emulation, reduced motion, axe, Lighthouse CI (desktop ≥90/100, mobile ≥80), broken links | sub-agent "qa" | 4–7 | QA report + fixes |
| 9 | Deploy to a Cloudflare preview URL → send the URL + fill-in checklist. **Publishing needs Son's OK.** | PM | 8 | Preview URL |

## 3. Recommendations for Q9 and Q11

**Q9: repo.** Keep building in **`son-1202/anime-site`**. The design docs, drafts, asset manifest and history are already here, and Cloudflare deploys from any repo. You can rename it later (GitHub redirects the old name). A new repo only adds a migration step.
**Domain:** your email is on **1202design.com**. If you already own that domain, use it for the site too (one domain for site + email, and Email Routing works out of the box). Otherwise buy the new one through **Cloudflare Registrar** (at-cost pricing, and DNS is already in the right place for the form email).

**Q11: hero video.** **No video for v1.** Use layered parallax plus a 12–24-frame sprite loop of the mascot (blink, glint, hoodie flutter).
- Faster first paint, which affects conversion and Lighthouse on mobile.
- No 2–5 MB download on phones.
- Saves ~34 credits.
- Still feels alive: the anime look comes from timing and impact frames, not from video.
- Revisit after launch: a 5s Kling 4.0 loop (~19 credits) on desktop only, if you still want it.

## 4. Higgsfield credit estimate for finals (balance 385.5 credits)

Phase 1 so far used 13.5 credits (9 first drafts + 4.5 for the avatar mascot options).

| Asset | Model · settings | Unit | Tries | Credits |
|---|---|---|---|---|
| Mascot turnaround sheet (chosen option, avatar photo as ref) | Seedream 5.5 · 2k (or `/character-sheet` preset) | 1.5 | 3 | 4.5 |
| Mascot expression sheet (5 faces) | Seedream 5.5 · 2k | 1.5 | 2 | 3 |
| Mascot poses ×4, transparent (hero, rush/slam, 404, celebrate) | GPT Image 2.6 · high · 2k · transparent | 2 | 6 | 12 |
| Mascot idle loop (12–24 frames) | GPT Image 2.6 GIF · medium | ~1 | 3 | ~3 |
| Hero key art day + night | GPT Image 2.6 · high · 2k | 2 | 4 | 8 |
| Mobile crops (outpaint) + parallax layers (decompose) | FLUX.2 Outpaint / Image Decompose | ~2–3* | 4 | ~10 |
| Service illustrations ×5 | GPT Image 2.6 · high · 2k | 2 | 10 | 20 |
| Demos: mascot evolution, room restyle ×3, photo upscale | GPT Image 2.6 / Seedream edit / Topaz | 1.5–5* | 8 | ~22 |
| 2 original OCs (concept + sheet) | Nano Banana 2 → Seedream 5.5 | 1.5 | 8 | 12 |
| SFX lettering ×8 words | GPT Image 2.6 · high · 1k · transparent | ~1 | 8 | ~8 |
| Logo + 6 HUD/icon vectors | Recraft V4.1 vector | 2.5 | 10 | 25 |
| OG images (home + 5 services) | GPT Image 2.6 · high · 2k | 2 | 6 | 12 |
| **Total (no video)** | | | | **≈ 140–150** |

\* = no quote yet (preset or app pricing); quoted before running.

## 5. Still open for Son

1. **Mascot:** ✅ 3A without the backpack, robot on the shoulder as a pet assistant. **Pick the pet: P1 Cat-bot, P2 Puppy-bot or P3 Helper-bot.** Then APPROVED → Phase 2.
2. **Domain:** we'll buy it on Cloudflare during setup. Have a name in mind? (Short, .com or .studio; check availability together.)
3. **Portfolio items:** send whenever ready (6–9 projects).

## 6. Domain + Cloudflare setup checklist (for later, with Son)

1. Create or log in to a Cloudflare account and enable 2FA.
2. Buy the domain in **Cloudflare Registrar** (at-cost pricing, auto-renew on).
3. **Email Routing**: forward `hello@<domain>` → son@1202design.com and verify the destination; this enables the form's `send_email` binding.
4. Create the **R2** bucket (`commission-refs`), **D1** database (`commissions`) and **Turnstile** site key.
5. Connect this GitHub repo to **Workers/Pages** for automatic preview deploys; add secrets with `wrangler secret put` (never committed).
6. Turn on **Web Analytics** for the domain.
