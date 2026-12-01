# 1202 Studio

Anime portfolio + commission site for 1202 Studio. One static page (plus `/privacy` and a 404) built with
Next.js 16 (App Router, static export), TypeScript, Tailwind CSS v4, GSAP 3.15 and Lenis, deployed on
Cloudflare. The commission form posts to a Cloudflare Worker (`worker/`).

## Run it

```bash
npm install
cp .env.example .env.local   # NEXT_PUBLIC_FORM_MOCK=1: the form fakes a successful send locally
npm run dev                  # http://localhost:3000
npm run build                # static export into out/
npm run preview              # serves out/ on http://localhost:4173
npm run lint                 # ESLint (Next core-web-vitals + TS)
npm run typecheck            # tsc --noEmit
```

`out/` is what Cloudflare serves (see `wrangler.jsonc` and `worker/README.md` for the Worker, R2, D1,
Turnstile and email setup). The site has no server code; `/api/commission` is handled by the Worker.

### Environment (build time, all public)

| Variable | Effect |
|---|---|
| `NEXT_PUBLIC_FORM_MOCK=1` | Form simulates success (progress + toast) without calling `/api/commission`. Never set in production. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Renders the Cloudflare Turnstile widget (script loads when the form nears the viewport) and sends `cf-turnstile-response`. Empty = no widget. |

## Edit content (no component changes needed)

| File | What it controls |
|---|---|
| `content/site.json` | Site URL, title/description, email, socials (X, Instagram), nav, hero copy, marquee words, process steps, About text/tools/stats, form copy and budget options, footer |
| `content/services.json` | The 5 services: title, one-liner, `price` (USD "from"), `unit` (`image`/`photo` or empty), delivery, revisions, card image, deliverables; rush and bulk rules |
| `content/work.json` | Filter categories and portfolio tiles (`placeholder: true` shows a "Sample" tag). `frame`: `plain`, `browser` or `pixel`; `fit`: `cover` or `contain` (transparent art) |
| `content/faq.json` | FAQ questions and answers |

Keep the budget strings in `site.json` identical to `BUDGETS` in `worker/src/lib.ts`, and service ids
identical to `SERVICES` there; the Worker rejects anything else.

## Images (asset contract)

All art lives in `public/assets/**` at the paths in **`docs/ASSETS.md`**. Responsive images are
`<path>-<width>.avif|webp` plus `<path>.webp`; `lib/assets.ts` lists each one's real pixel widths and size,
and `components/Picture.tsx` renders `<picture>` with AVIF + WebP `srcset`s (no Next image optimizer in a
static export). To swap art: overwrite the files at the same paths. A new aspect ratio or new widths only
need the matching entry in `lib/assets.ts`. Unregistered paths still work as a plain `<img>`.

The decorative katakana use a 4 KB subset of Dela Gothic One (OFL) in `app/fonts/`. After changing any
katakana in components or content, run `python3 scripts/subset-kana-font.py`.

## Where things are

```
app/                 layout (fonts, metadata, boot script), page, not-found, privacy, sitemap, globals.css (tokens + styles)
components/sections  Nav, Hero, Marquee, Services, Work, Commission (form), Static (Process, About, FAQ, Footer)
components/ui        UIProvider (panel + toast + form preselect), Panel, demos, CutIn
components/motion    MotionRoot (Lenis, anchors), Preloader, PageMotion (wipes, reveals)
lib/motion           GSAP registration + eases, flash/shake/thump, reduced motion, intro signal, scroll lock
lib/sakuga.ts        lazy loader for public/vendor/sakuga-vfx (MIT, LICENSE kept)
lib/commission.ts    XHR multipart POST to /api/commission (upload progress) + mock
worker/              Cloudflare Worker for the form (separate package)
design/, docs/       approved preview and Phase 1 design docs
```

## Motion and accessibility notes

- `prefers-reduced-motion: reduce`: no Lenis, wipes, splits, flashes, shakes, particles or loops; panels and
  toasts appear instantly; the preloader becomes a 0.6 s static card. All content stays visible.
- The preloader plays once per browser session (`sessionStorage`), is skippable (button, click, Esc, Enter,
  Space) and is decided before first paint by the inline script in `app/layout.tsx`. Add `?nointro` to skip it.
- Every band uses `overflow-x: clip`, because sakuga elements draw outside their boxes.
- Dialog: focus moves in, Tab is trapped, Esc/scrim close it, focus returns to the opener, the page behind is `inert`.

## Hosting
- **Now (interim): Vercel.** See `docs/DEPLOY_VERCEL.md`. The form API is `app/api/commission/route.vercel.ts` (Resend email).
- **Target: Cloudflare.** See `worker/README.md`. It uses the static export plus the Worker form API.
- Both use the same form contract and validation: `shared/commission.ts`.
