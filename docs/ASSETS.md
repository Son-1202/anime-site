# ASSETS.md — Phase 2 asset contract

The site code references **only these paths**. Until a final exists, the build uses the listed placeholder (a Phase 1 draft), so code and art can be built in parallel. Finals replace placeholders in place: same path, same aspect ratio.
All images ship as **AVIF + WebP** (`<picture>`), at the responsive widths listed. **File naming:** `<path>-<width>.avif` and `<path>-<width>.webp` for each width, plus `<path>.webp` (largest) as the fallback `src`. Finals are staged in `assets/web/` and copied to `public/assets/`. Every generation is logged in `assets/MANIFEST.md`.

Identity reference for every mascot asset: **job `4eddb2d0-bb4f-4bb3-a167-fa20aaf7ac1c`** (3A + P3 Helper-bot) plus `references/avatar.jpeg`.

## Mascot (Son + Helper-bot)

| Path (`public/assets/…`) | Content | Ratio · widths | Placeholder |
|---|---|---|---|
| `mascot/son-hero.webp` | Son, hero pose (hands on hips, confident), Helper-bot on shoulder, **transparent** | 3:4 · 480/800/1200 | `design/drafts/3a-pet-3-helper.png` |
| `mascot/son-wave.webp` | Son waving hello (About, 404), transparent | 3:4 · 400/800 | same |
| `mascot/son-celebrate.webp` | Son jumping with a fist pump, bot doing a loop (form success), transparent | 1:1 · 400/800 | same |
| `mascot/son-rush.webp` | Son sprinting with a stylus, bot flying beside him (night hero / rush badge), transparent | 3:4 · 480/800/1200 | same |
| `mascot/sheet-turnaround.webp` | Front / side / back turnaround (About, mascot demo) | 16:9 · 1200 | — |
| `mascot/sheet-expressions.webp` | 5 faces: grin, wink, focused glint, surprised, sleepy | 16:9 · 1200 | — |
| `mascot/bot-idle.webp` | Helper-bot alone, idle, transparent | 1:1 · 256/512 | crop of the placeholder |
| `mascot/bot-working.webp` | Helper-bot typing on a holo checklist (loader, "working on it"), transparent | 1:1 · 256/512 | same |
| `mascot/bot-loop-sprite.webp` | 12-frame sprite strip, propeller spin + blink (loader) | 12×(256×256) | — |

## Services (5 cards + demos)

| Path | Content | Ratio | Placeholder |
|---|---|---|---|
| `services/mascot.webp` | Card art: mascot creation | 4:3 | `design/preview/assets/mascot-b.webp` |
| `services/room.webp` | Card art: room before/after split | 4:3 | `design/preview/assets/svc-room.webp` |
| `services/upscale.webp` | Card art: pixel → crisp split | 4:3 | `design/preview/assets/upscale-hi.webp` |
| `services/character.webp` | Card art: OC stats card | 4:3 | `design/preview/assets/svc-character.webp` |
| `services/web.webp` | Card art: landing page on devices | 4:3 | `design/preview/assets/son-p3.webp` |
| `demos/room-before.webp` · `demos/room-after-1..3.webp` | Room photo + 3 restyles (Japandi, creator den, Scandi), all 4:5 and aligned | 4:5 | `design/preview/assets/room-*.webp` |
| `demos/upscale-lo.webp` · `demos/upscale-hi.webp` | Old/low-res photo + restored | 1:1 | `design/preview/assets/upscale-*.webp` |
| `demos/mascot-evo-1..3.webp` | Sketch → color → turnaround (stage 4 "loop" uses `mascot/bot-loop-sprite.webp`). Mixed aspect ratios: render with `object-fit: contain` | ~2:3 / 3:4 / 4:3 | — |
| `demos/oc-1.webp` · `demos/oc-2.webp` | 2 original OC sheets | 4:5 | `design/preview/assets/svc-character.webp` |

## Brand + UI

| Path | Content | Format | Placeholder |
|---|---|---|---|
| `brand/logo.svg` | "1202 / STUDIO." wordmark with the square dot | SVG (Recraft vector, or hand-built in code) | HTML text |
| `brand/favicon-32.png` · `favicon-192.png` · `apple-touch-icon.png` | Helper-bot head | PNG | — |
| `brand/og.png` | Open Graph 1200×630: Son + bot + headline | PNG | — |
| `sfx/don.webp` … `sfx/zuba.webp` | Katakana lettering stickers (6–8), transparent | WebP | `design/preview/assets/sfx-*.webp` |
| `textures/grain.png` | 256px tileable noise | PNG | inline SVG noise |
| ~~`textures/scratches.webp`~~ | Dropped; night bands use CSS lines + grain | — | — |

## Not generated (decided)
- Hero video loop: **no** for v1 (PHASE2_PLAN §3).
- Aura Clash sounds/shaders: **removed**.

## Status (2026-12-01)
All finals above are generated and staged in `assets/web/` (≈9.5 MB including both formats and all widths). The hero LCP image `mascot/son-hero-800.avif` is well under 200 KB.
