# QA report: Phase 2 build (2026-12-01)

Tested setup: the production build (`npm run build` → `out/`) served by the real Worker (`wrangler dev`, with local R2, D1 and email). The browser is Playwright Chromium 1243.

## Results

| Check | Result |
|---|---|
| `npm run typecheck` / `npx eslint .` / `npm run build` | ✅ 0 errors |
| Worker unit tests (`worker/`, vitest) | ✅ 10/10 |
| End-to-end form submit → Worker → D1 row + R2 file + email | ✅ ("Request received! … Reference: C261201-…") |
| Console / page errors (desktop, mobile, reduced motion) | ✅ none |
| Horizontal scroll at 390px | ✅ none (`scrollWidth` = 390) |
| Throttled mobile loads (Moto G4, 4–6× CPU), 8 runs | ✅ 0 crashes |
| Preloader: plays once per session, Esc/click skip, reduced-motion fade, scroll unlocked after | ✅ |
| Build agent's smoke suite (panel focus trap and Esc, filter, form mock, 44px targets) | ✅ 38/38 |

### Lighthouse 12 (simulated throttling; mobile varies ±5 between runs)

| | Performance | Accessibility | Best practices | SEO | LCP |
|---|---|---|---|---|---|
| Desktop (target ≥90 / 100) | **95–96** ✅ | **100** ✅ | 100 | 100 | 1.1 s |
| Mobile (target ≥80) | **79–89, median ≈82** ✅ (borderline) | **100** ✅ | 100 | 100 | 3.5–4.9 s |
| Mobile without the intro (`?nointro`) | 90 | 100 | 100 | 100 | 3.3 s |

## Fixed during QA
- **Accessibility 93 → 100.** The hero headline now has a screen-reader copy, with the split letters hidden from screen readers (the old version put `aria-label` on spans). The service cards use their visible text as their name. The pink "Son" on the light band uses `--pink-text` (4.7:1).
- **Mobile LCP.** The opening cut-in is now **pure CSS**, so it starts at first paint instead of after JavaScript loads. Phones get a ~1.2 s quick cut over a dimmed, see-through backdrop. Desktop keeps the full ~2.25 s opaque opening. JavaScript only adds the speed-line canvas, the scrambled title, the sound and skip.
- **Mobile hero:** the label line no longer overlaps the mascot.
- **ESLint** was scanning the build agent's worktree (`.claude/`); that folder is now ignored.
- A "ChunkLoadError" seen during testing was a stale `wrangler dev` asset list after rebuilding. Restart `wrangler dev` after each `npm run build`. Production deploys are unaffected.

## Not yet tested (needs real devices or other engines)
- **Safari / iOS, Firefox, Android Chrome.** Only Chromium is available in this environment, and Playwright WebKit/Firefox aren't installed. Known risks to check:
  - sakuga-vfx needs ElementInternals (Safari ≥16.4).
  - `clip-path` wipes under scroll in Safari.
  - `getAnimations()` is used to detect the end of the intro. It's supported in Safari ≥13.1, and the code falls back to finishing immediately.
- **Screen readers** (VoiceOver / NVDA): manual pass recommended.
- **Real Cloudflare:** Turnstile, Email Routing delivery and R2/D1 bindings after the account and domain are set up.
