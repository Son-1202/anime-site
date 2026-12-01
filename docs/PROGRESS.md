# PROGRESS

_Last updated: 2026-12-01 · Phase: **2 — BUILD (approved by Son 2026-12-01)**_

## Phase 1 — done ✅
- Rev 1–4: research, design system, motion spec, sitemap (EN only), drafts, clickable preview (https://claude.ai/artifact/Bccn7431NHi4cLPBMdhGeg)
- Decisions: Hybrid direction · mascot = Son 3A (chibi tech gear, no backpack) + **P3 Helper-bot** pet on his shoulder · rush-job pricing approved · payments Wise/PayPal/MoMo/Alipay · socials X + Instagram · all-Cloudflare stack · no hero video · **form submit = single "SEND IT!" sakuga button (Aura Clash removed)**
- Higgsfield spend in Phase 1: 27 credits (balance ≈372)

## Phase 2 — in progress
- [x] Step 0: asset contract (`docs/ASSETS.md`)
- [x] Step 1: final assets: mascot set (hero/wave/celebrate/rush, turnaround, expressions, bot idle/working/loop), 5 service illustrations, demos (room ×3 aligned, photo restore aligned, mascot evolution, 2 OCs), SFX stickers, OG, favicons, grain. 35.75 credits (balance 336.79). Staged in `assets/web/`
- [ ] Step 2 (sub-agent, in progress): scaffold Next.js static export + tokens + fonts + content JSON
- [ ] Step 3: motion core (GSAP/Lenis/sakuga wrappers, reduced motion)
- [ ] Step 4: sections (hero → services → work → process → about → FAQ → form → footer)
- [x] Step 5: Cloudflare Worker form API (`worker/`, `wrangler.jsonc`): validation, honeypot, rate limit, Turnstile, R2, D1, Email Routing, agent webhook, 90-day cleanup cron. 10 unit tests pass; verified end to end with `wrangler dev` (local R2/D1/email)
- [ ] Step 6: preloader + wipes + polish
- [ ] Step 7: SEO / OG
- [ ] Step 8: QA (Chromium/WebKit/Firefox, mobile, reduced motion, axe, Lighthouse)
- [ ] Step 9: Cloudflare preview deploy (needs Son: account + domain)

## Blocked / waiting on Son
- Cloudflare account + domain purchase (for deploy and form email)
- Portfolio items (6–9 projects)
