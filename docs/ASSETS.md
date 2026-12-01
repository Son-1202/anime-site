# ASSETS.md — Phase 2 asset contract

The site code references **only these paths**. Until a final exists, the build uses the listed placeholder (a Phase 1 draft), so code and art can be built in parallel. Finals replace placeholders in place: same path, same aspect ratio.
All images ship as **AVIF + WebP** (`<picture>`), at the responsive widths listed. Every generation is logged in `assets/MANIFEST.md`.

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
| `demos/room-before.webp` · `demos/room-after-1..3.webp` | Real room photo + 3 restyles (Seedream edit) | 4:5 | `design/preview/assets/room-*.webp` |
| `demos/upscale-lo.webp` · `demos/upscale-hi.webp` | Old/low-res photo + restored | 1:1 | `design/preview/assets/upscale-*.webp` |
| `demos/mascot-evo-1..4.webp` | Sketch → color → sheet → loop poster | 1:1 | — |
| `demos/oc-1.webp` · `demos/oc-2.webp` | 2 original OC sheets | 4:5 | `design/preview/assets/svc-character.webp` |

## Brand + UI

| Path | Content | Format | Placeholder |
|---|---|---|---|
| `brand/logo.svg` | "1202 / STUDIO." wordmark with the square dot | SVG (Recraft vector, or hand-built in code) | HTML text |
| `brand/favicon.svg` + `favicon-32.png` + `apple-touch-icon.png` | Helper-bot head | SVG/PNG | — |
| `brand/og.png` | Open Graph 1200×630: Son + bot + headline | PNG | — |
| `sfx/don.webp` … `sfx/zuba.webp` | Katakana lettering stickers (6–8), transparent | WebP | `design/preview/assets/sfx-*.webp` |
| `textures/grain.png` | 256px tileable noise | PNG | inline SVG noise |
| `textures/scratches.webp` | Print scratches overlay (night bands) | WebP | none |

## Not generated (decided)
- Hero video loop: **no** for v1 (PHASE2_PLAN §3).
- Aura Clash sounds/shaders: **removed**.
