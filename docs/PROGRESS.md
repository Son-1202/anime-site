# PROGRESS

_Last updated: 2026-12-01 · Phase: **2 — BUILD (steps 1–8 done; step 9 deploy waits on Son's Cloudflare account + domain)**_ · Site code: see `README.md`

## Phase 1 — done ✅
- Rev 1–4: research, design system, motion spec, sitemap (EN only), drafts, clickable preview (https://claude.ai/artifact/Bccn7431NHi4cLPBMdhGeg)
- Decisions: Hybrid direction · mascot = Son 3A (chibi tech gear, no backpack) + **P3 Helper-bot** pet on his shoulder · rush-job pricing approved · payments Wise/PayPal/MoMo/Alipay · socials X + Instagram · all-Cloudflare stack · no hero video · **form submit = single "SEND IT!" sakuga button (Aura Clash removed)**
- Higgsfield spend in Phase 1: 27 credits (balance ≈372)

## Phase 2 — in progress
- [x] Step 0: asset contract (`docs/ASSETS.md`)
- [x] Step 1: final assets: mascot set (hero/wave/celebrate/rush, turnaround, expressions, bot idle/working/loop), 5 service illustrations, demos (room ×3 aligned, photo restore aligned, mascot evolution, 2 OCs), SFX stickers, OG, favicons, grain. 35.75 credits (balance 336.79). Staged in `assets/web/`
- [x] Step 2: Next.js 16.4 static export (`output: 'export'`) + TS + Tailwind v4 (theme + utilities, no Preflight so the preview CSS ports 1:1), tokens and day/night scene aliases in `app/globals.css`, `next/font` (Big Shoulders replaces the renamed Big Shoulders Display; Dela Gothic One is a 4 KB self-hosted kana subset via `next/font/local` instead of 95 KB of CSS), content in `content/{services,work,faq,site}.json`, `<Picture>` AVIF/WebP from `lib/assets.ts`, final assets copied to `public/assets/`. (Case studies stay in `work.json` + the panel; no MDX/`/work/[slug]` pages yet.)
- [x] Step 3: motion core in `lib/motion/*` + `components/motion/*`: GSAP plugin/ease registry, Lenis↔ScrollTrigger only when motion is allowed, font/resize refresh, reduced-motion hook, flash/shake/thump, sakuga lazy loader + JSX typings (button, tabs, slider, progress)
- [x] Step 4: sections hero → marquee → services (+5 panel demos) → work (sakuga-tabs + Flip, case panel) → process → about → FAQ → form → footer; 404 (son-wave) and `/privacy`. Form posts the Worker contract via XHR with upload progress; `NEXT_PUBLIC_FORM_MOCK=1` for local runs; Turnstile renders only with a site key
- [x] Step 5: Cloudflare Worker form API (`worker/`, `wrangler.jsonc`): validation, honeypot, rate limit, Turnstile, R2, D1, Email Routing, agent webhook, 90-day cleanup cron. 10 unit tests pass; verified end to end with `wrangler dev` (local R2/D1/email)
- [x] Step 6: preloader (once per session, skippable, speed lines, ドン!, iris), iris/slash wipes, heading drops, reveals, marquee velocity, cut-in toast with request id. QA so far: lint/typecheck/build clean; Playwright Chromium smoke 38/38 (no console errors, 1440 + 390 screenshots, no h-scroll at 390, reduced motion, panel focus/Esc, filter, mock submit, touch targets ≥44px)
- [x] Step 7: SEO / OG for v1 ( metadata, OG/Twitter with `brand/og.png`, canonical, sitemap.xml, robots.txt, ProfessionalService + Offer JSON-LD; per-service SEO pages deferred to v1.1)
- [x] Step 8: QA in Chromium (see `docs/QA.md`): Lighthouse desktop 96/100/100/100; mobile ≈82 (79–89)/100/100/100; 0 console errors, 0 crashes, no horizontal scroll; a11y fixes plus the CSS-driven intro landed. Safari, Firefox and real devices are still to check
- [x] Step 9a: **Interim Vercel deploy prepared** (2026-12-01, Son's request): `next.config.ts` switches modes on `VERCEL`; Vercel Function `app/api/commission/route.vercel.ts` sends the request by email via Resend (files attached, 4 MB cap) using the same validation as the Worker (`shared/commission.ts`); the privacy page text follows the host. Tested: Vercel-mode build + `next start` + browser submit → email payload OK; no-key fallback 503; Cloudflare export unchanged; Worker 11/11. Steps for Son: `docs/DEPLOY_VERCEL.md`
- [x] Step 9a live (2026-12-01): Vercel project imported from `main`; first deploy 404'd because the project was detected as a static site, so `vercel.json` now pins `framework: nextjs`. Live at https://anime-site-zeta-dusky.vercel.app (home, /privacy, 404 OK). Form live (2026-12-02): `RESEND_API_KEY` added; test request C261202-592A11 with attachment delivered to son@1202design.com
- [x] UI round 1 (2026-12-01, on the branch, awaiting Son's approval): hero copy + stage layout (spotlight disc, 3 service cards, sticker, mascot moved into the container); Hallmark polish (nutlope/hallmark v2, depth polish): ink/lime focus rings (were 1.43:1), SVG icons instead of emoji and glued arrows, transform-only nav underline, overflow clip, disabled-field state, colour literals lifted to tokens, headline overlap, 11px minimum text. Kept by request: tracked mono HUD labels, the logo's square dot. Linter: 79 → 31 FAIL (30 of them the kept labels), 104 → 1 REFLEX
- [ ] Step 9b: Cloudflare deploy (final). Domain 1202studio.com bought; D1, R2, Turnstile, Email Routing created via API (2026-12-02). **Waiting on Son:** connect the repo in Workers Builds (`docs/DEPLOY_CLOUDFLARE.md`); a session cannot upload static assets through its proxy

## Blocked / waiting on Son
- Cloudflare account + domain purchase (for deploy and form email)
- Portfolio items (6–9 projects)
