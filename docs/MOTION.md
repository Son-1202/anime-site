# MOTION.md — sakuga motion spec (Phase 1 draft)

> Engine: **GSAP 3.15** (ScrollTrigger, SplitText, ScrambleText, DrawSVG, Flip, CustomEase) + **Lenis** smooth scroll. Controls: **sakuga-vfx** (`<sakuga-button|tabs|slider|progress|input|toast>`). Optional: **Aura Clash** `<aura-button>` / `<aura-dropzone>`, client-only and gated. Iris wipe and speed lines are **our own** (react-manga-effects is abandoned; see RESEARCH.md).
> ✅ = prototyped in `design/preview/index.html`.

## 0. Principles: what makes it feel "sakuga"

1. **Timing on twos.** Effect layers (speed lines, grain, sweep) update at about 12–15 fps on purpose, while transforms stay at 60 fps. The contrast reads as hand-drawn.
2. **Anticipation → smear → impact → settle.** Every big beat has a 1-frame impact (invert flash) plus a short shake, then an overshoot settle.
3. **Hold the pose.** After an impact, hold for 150–400 ms before the next beat, so motion never feels mushy.
4. **One hero beat per viewport.** Only one big effect plays at a time; everything else is subtle.
5. **Content never waits.** Text is readable within ~1 s of entering the viewport. Effects decorate; they never gate.

## 1. Easing library (CustomEase)

| Name | Curve | Use |
|---|---|---|
| `slam` | `M0,0 C0.18,0 0.32,1.32 0.52,1.12 0.68,0.96 0.8,1.02 1,1` | Letters and stickers landing (fast in, 12–30% overshoot, tiny rebound) |
| `snap` | `M0,0 C0.7,0 0.2,1 1,1` | HUD lines drawing in; tab switches |
| `expo.out` (built-in) | — | Panels, cut-ins, Flip layout |
| `power2.in` (built-in) | — | Iris/slash wipe progress (slow open, fast finish) |
| `back.out(2.2)` (built-in) | — | Spring-lag thumb (before/after), small pops |
| `sine.inOut` (built-in) | — | Idle loops (breathing) |
| `CustomWiggle` "shake" | 6 wiggles, `easeOut` | Screen shake (Phase 2 replaces the keyframe shake) |

Durations: micro 120–180 ms · UI 250–450 ms · hero beats 500–900 ms · page intro ≤ 2.5 s total.

## 2. Per-component spec

| # | Element | Trigger | Choreography (duration · ease) | Sakuga technique | Reduced-motion fallback | Perf notes |
|---|---|---|---|---|---|---|
| 1 ✅ | **Preloader cut-in** | First visit per session (`sessionStorage`) | 0.0 speed lines on (canvas, 15 fps) → 0.1 "1202 STUDIO PRESENTS" ScrambleText (0.7 s, katakana charset) → 0.55 ドン! sticker scale 3.2→1, rot −24°→−6° (0.22 s `power4.in`) → 0.77 **impact**: invert flash 50 ms + 8px shake + optional thump → 0.8 breathing hold → 1.6 **iris close** `circle(150%)→circle(0%)` 0.65 s `power3.inOut` → page. **Total ≤ 2.3 s.** | Focus lines, impact frame, lettering slam, iris | Static logo card 0.6 s then fade out (0.3 s). No flash, no shake. | One canvas; rAF stops when done. Sticker is a 22 KB WebP. Skip: button, click, Esc/Enter/Space. Never blocks the LCP image (hero art preloads underneath). |
| 2 ✅ | **Hero headline** | After preloader (or on load) | SplitText chars: `yPercent −140→0`, random rot ±25°, `opacity 0→1`, 0.55 s `slam`, stagger 35 ms → accent square spins in (0.3 s `back.out(4)`) → **impact**: flash + 4px shake of hero section + thump | Smear-in drop, impact frame, screen shake | Text visible immediately, no split | Split only the 2 headline lines; `revert()` on language switch. `will-change` only during the tween. |
| 3 ✅ | **Hero art** | Load + pointer | Intro scale 1.12→1, x +6% (1.1 s `expo.out`). Idle "breathing" `scaleY 1.012 / scaleX .996` yoyo 2.2 s `sine.inOut`. Pointer: decorative SVG layers move with `quickTo` at depths ±30–55px; art tilts `rotationY ±4° / rotationX ±3°` (perspective 1400). | Layered parallax, idle loop | Static art, no tilt | Phase 2: layers come from **Image Decompose** (mascot / FX / BG) as AVIF; idle = a 12-frame sprite of the visor blinking. Pointer listeners only on fine pointers. |
| 4 ✅ | **Primary CTA** | Hover / press / hold | Day: CSS offset-shadow lift (−2px) and press squash `scaleY .92`. Form submit uses `<sakuga-button>` (squash → impact frame → ドン! → spring tall; `done()` lands a check). Optional `<aura-button>` hold-to-charge "HOLD TO SEND" (served pages only). | Squash/stretch, impact frame, charge | Plain button, colour change only | Sakuga's page canvas sits at z-index 2147483000; keep modals below it or remove the canvas on open. |
| 5 ✅ | **Marquee band** | Always | `translate3d` loop at base 60 px/s; adds `|scroll velocity| × 0.6` (cap 900 px/s), decays ×0.92 per frame. Band skewed −1.2°. | Speed reacts to camera move | Static row | One ticker callback; text duplicated ×4; container `overflow:clip`. |
| 6 ✅ | **Service card hover** | `pointerenter` / `focus` | 4 HUD corner brackets DrawSVG 0→100% (0.32 s `snap`, stagger 50 ms); card pulse scale 1.015 yoyo (0.18 s `slam`); price sticker "peels" (rot 6°→−4°, translate −4/−6, scale 1.08, CSS 0.25 s); radial **speed lines** behind (conic-gradient, `steps(3)` spin) | HUD assemble, sticker peel, focus lines | Brackets shown instantly, no speed lines | Phase 2 moves speed lines to the **shared effects canvas** (one canvas, draws only the hovered card's rect). |
| 7 ✅ | **Service detail panel** | Card click | Sheet clip-path wipe from the right (0.45 s `expo.out`); children stagger x 40→0 (0.4 s, 40 ms). Focus is trapped; Esc closes; focus returns to the card. | Slash reveal | Instant open | Lenis is stopped while open. |
| 8 ✅ | **Before/after slider** | Drag on image or `<sakuga-slider>` | Divider follows the target via `quickTo` (0.45 s `back.out(2.2)`), giving a spring-lag thumb. The sakuga slider adds a cloud, シュッ and a crescent on release. | Spring lag, overshoot | Divider follows 1:1 | Keyboard via the slider (native range underneath). `clip-path: inset()` only, no re-layout. |
| 9 ✅ | **Upscale zoom lens** | Pointer move | Lens background 2× follows the pointer (no easing, for precision). | — | Same (it's functional) | Phase 2: two AVIFs, the hi-res one lazy-loaded on first hover. |
| 10 ✅ | **Stats / power level** | Panel open, form change | Bars fill cell-by-cell (`scaleX`, 50 ms stagger); numbers ScrambleText 0.5–0.9 s, digits charset. | Power-up meter | Final values shown | `<sakuga-progress>` is used for the upload; the HUD stat bars are ours. |
| 11 ✅ | **Section transition → night (iris)** | Scroll (scrub 0.4) | `.wipe` layer `clip-path: circle(0vmax at 50% 0%) → circle(140vmax at 50% 0%)` with `power2.in` over the section's "top 92% → top 18%". Content and HUD ornaments fade/rise in over the last 40%. | Iris wipe | No clip; section just appears | Only `clip-path` + `opacity` + `transform`. Max 3 scene switches per page. |
| 12 ✅ | **Section transition → day (slash)** | Scroll | Same, with `polygon` diagonal slash `(0 0,0 0,−40% 100%,−40% 100%) → (0 0,140% 0,100% 100%,−40% 100%)` | Diagonal slash wipe | No clip | — |
| 13 ✅ | **Portfolio filter** | `<sakuga-tabs>` `change` | `Flip.getState` → toggle `hidden` → `Flip.from` 0.55 s `expo.out`, absolute, stagger 30 ms; entering tiles `scale .85 rot −3° → 1` (`back.out(2)`); leaving fade 0.25 s. Tabs do the stance-switch themselves. | Stance switch, layout morph | Instant filter | Tabs read `<option>`s once, so re-create the element on language change (done). |
| 14 ✅ | **Section headings** | Enter viewport (once) | SplitText chars `yPercent 110→0`, 0.45 s `slam`, stagger 20 ms, then `revert()` | Letter drop | Static | `once:true`. |
| 15 ✅ | **Card / list reveals** | `ScrollTrigger.batch` | y 50→0, rot −1.5°→0, opacity, 0.6 s `slam`, stagger 70 ms | Pose-to-pose settle | Static | Batch, once. |
| 16 ✅ | **Charge-on-type textarea** | `input` | Power bar width = chars/240 (0.25 s); every 18 chars a magenta glow pulse; "MAX!" at 100%. Phase 2 option: `<sakuga-input>` for single-line fields (no textarea support upstream). | Charging aura | Bar updates, no pulse | Throttled to input events. |
| 17 ✅ | **Reference dropzone ("forge")** | File chosen or dropped | Drop zone glows on dragover; on files: shake 3px + `<sakuga-progress>` fills with the real upload progress (storm cloud, ゴゴゴ, ドン! on done). Optional `<aura-dropzone>` on served pages. | Forging / power-up | Progress bar without FX | Aura's dropzone isn't form-associated, so mirror its files into a hidden input. |
| 18 ✅ | **Submit → cut-in toast** | Valid submit | Panel slides in from the right with skew −12°→0 (0.32 s `expo.out`) → flash → バーン! sticker slams (0.25 s `slam`) → 14 star particles burst (0.9–1.3 s `power3.out`) → hold 3.4 s → exits right. `aria-live=polite` text duplicates the message. | Cut-in, lettering, particles | Static toast, 4.2 s | Particles are DOM-light (14 SVG nodes, removed on complete). Phase 2: mascot celebration sprite in the toast. |
| 19 ✅ | **Language switch (flash-step)** | EN/VI click | Segment control skew −20°→0 (0.3 s `slam`) + flash; content swaps; headline re-plays the short drop (15 ms stagger). Phase 2 option: `<sakuga-toggle>` (506 KB, so only if lazy-loaded) or our own 2-frame "flash-step" ghost. | Flash step | Instant swap | — |
| 20 | **Sound toggle** | Header icon | Off by default. When on: synthesized WebAudio thumps on impacts (no files). Phase 2 may add 3–4 tiny Opus SFX (< 15 KB each). Aura's WAVs are **not** shipped (licence unclear, 8.9 MB). | — | — | AudioContext is only created after a user gesture. |
| 21 | **Mascot states** (Phase 2) | Loader / empty / 404 / success | Visor-face sprite swaps (idle `:)`, impact `>_<`, success `♥`); 12–24-frame WebP sprite sheets from GPT Image 2.6 GIF output. | Limited animation | Static face | Sprite ≤ 80 KB each, `steps()` CSS animation. |
| 22 | **Cursor reticle** (Phase 2, night bands only) | Pointer over night bands, fine pointer | Small HUD reticle follows with lag (`quickTo` 0.3 s); locks on to tiles with a bracket snap. | HUD target lock | Hidden | Hidden on touch. |

## 3. Reduced motion

- Honour `prefers-reduced-motion: reduce` (the preview also has a manual toggle). **State changes stay; effects go:** no flash, shake, speed lines, splits, wipes, parallax, idle loops, or particles. Panels and toasts appear instantly. The preloader becomes a 0.6 s static card.
- sakuga-vfx handles reduced motion internally. **Aura Clash does not**, so it is never loaded under reduced motion.
- Flashes: the invert flash lasts 1 frame (≤ 50 ms) and never repeats more than **3 times per second** (WCAG 2.3.1). Large flashes happen only on user-initiated or one-off events.

## 4. Performance budget

| Budget | Target |
|---|---|
| JS (gz) for motion | GSAP core + 6 plugins ≈ 55 KB, Lenis 5 KB, sakuga ×4 ≈ 80 KB (lazy, per section). Aura (144 KB gz) is lazy and only for hold-to-send, if kept. |
| Canvases | **1 shared** effects canvas (`position:fixed`, DPR ≤ 2) plus sakuga's own. Pause when the tab is hidden or the canvas is offscreen. |
| Long tasks | none > 50 ms during scroll |
| Animated properties | `transform`, `opacity`, `clip-path`, `filter` (flash only). Never `top/left/width/height` in loops (the textarea charge bar is the one `width` exception: replace with `scaleX` in Phase 2). |
| Lazy init | Every effect is created inside `ScrollTrigger` `onEnter`/IntersectionObserver; heavy custom elements are imported on first viewport entry. |
| Fonts | `font-display: swap`; preload Anton + Be Vietnam Pro 400 only; the rest load lazily. ScrollTrigger refreshes on `document.fonts.ready`. |
| LCP | Hero art AVIF < 200 KB, `fetchpriority=high`, not hidden behind the preloader's paint (the preloader is a fixed overlay; the hero paints underneath). |
| Mobile | Parallax and cursor effects off on coarse pointers; speed-line count halved; marquee capped at 400 px/s. |
