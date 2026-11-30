# PROGRESS

_Last updated: 2026-11-30 · Phase: **1 — DESIGN (complete, waiting for APPROVED)**_

## Done
- [x] Studied the 4 references and uploaded them to Higgsfield (media IDs in `assets/MANIFEST.md`)
- [x] `docs/RESEARCH.md`: sakuga-vfx, Aura Clash, GSAP 3.15, Lenis, react-manga-effects (abandoned), Arwes, React Bits, OGL; licences; decision table; lead verification notes
- [x] `docs/DESIGN.md`: tokens for A / B / Hybrid with WCAG ratios, type system (all fonts verified for Vietnamese; Caveat swapped for Pangolin), grid, HUD kit, textures, mascot rules, band rules, mobile rules
- [x] `docs/MOTION.md`: 22 component specs, easing library, reduced motion, perf budget
- [x] `docs/SITEMAP.md`: routes and every section's EN/VI copy and CTAs
- [x] Draft visuals (9 jobs, 9 credits): 3 mascots, hero A (retry) + B, 2 service cards, SFX sheet → `design/drafts/`
- [x] `design/preview/index.html`: clickable static preview with A/B/Hybrid toggle, EN/VI, motion toggle, 390px mobile frame; prototypes preloader cut-in, hero impact, card HUD draw, iris + slash wipes, Flip filter, before/after, lens, cut-in toast. Verified in headless Chromium: no console errors, no horizontal scroll at 390px.
- [x] `docs/PHASE2_PLAN.md`: tasks, sub-agent split, credit estimate, questions

## Next
- Son reviews the preview → APPROVED or feedback (iterate on Phase 1 if needed)
- Then Phase 2, step 0: lock decisions and the credit OK

## Blocked / waiting on Son
- Prices, form provider, analytics provider, portfolio items, socials, domain/repo, credit OK (see PHASE2_PLAN §3)

## How to view the preview
Open `design/preview/index.html` directly in a browser (works from `file://`; Google Fonts needs internet). To also try the optional Aura Clash hold-to-send button: `cd design/preview && python3 -m http.server 8000` and open `http://localhost:8000`.
