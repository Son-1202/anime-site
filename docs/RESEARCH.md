# RESEARCH — motion libraries for 1202 Studio

Phase 1 (design only). Sources: local clones of `finktheartist/sakuga-vfx` (HEAD `58e1fae`, 2026-11-28) and `finktheartist/aura-clash-ui` (HEAD `5097316`, 2026-11-28), plus the npm registry (checked 2026-11-30).

**How this was checked:** I read the READMEs, `llms.txt`, `SKILL.md`, the per-component READMEs and the JS source (sakuga `core.js` and component heads; aura `src/runtime.js`, `src/engine/*`, `src/controls/*`, `styles.css`). Sizes come from `stat`/`gzip -9`. **I did not run either library in a browser.** The sandbox refused a headless-Chrome smoke test, so every runtime claim below comes from reading source and still has to be confirmed in the static preview.

---

## TL;DR

| | Sakuga VFX | Aura Clash UI |
|---|---|---|
| Look | White paper, two-tone cel effects, manga lettering (ドン!, ズザッ) | Fighting-game: WebGL2 auras/beams, lightning, katakana SFX, sound |
| Weight | ~45 KB raw / ~19 KB gz per control; toggle 506 KB | ~210–300 KB raw / ~60–90 KB gz per control; all 12 = 467 KB / 144 KB gz |
| Load | Classic `<script src>`, works on `file://` | `<script type="module">` only, so **http(s) only** in Chrome |
| Theming | `--sk-*` CSS vars (page `:root` wins) | Presets only: theme `paper/dark`, element `arcane/thunder/solar`, motion `smooth/twos`. Page CSS vars can't reach it |
| Reduced motion | Built in: effects off, state changes kept | **None** (0 hits for `prefers-reduced-motion`). We must gate it |
| Sound | None | **On by default**; fetches 30 WAVs (8.9 MB) on first sound |
| Forms | Value controls are form-associated (`ElementInternals`) | Not form-associated |
| Verdict | **Primary kit.** Reuse as-is, themed with `--sk-*` | **Accent kit.** 2–3 hero moments, lazy-loaded, muted, gated |

---

## 1. Sakuga VFX (`<sakuga-*>`)

### 1.1 Elements

| Tag | Key attributes | Props / methods | Events | Our need |
|---|---|---|---|---|
| `<sakuga-button>` | `variant="secondary"`, `type="submit"`, `disabled`; text inside = label | `done(hold=1.8)`, `impact()`, `disabled` | native `click` | **sakuga-button**, CTA fallback |
| `<sakuga-toggle>` | `label` (a11y name only), `checked`, `name`, `value`, `disabled` | `checked`, `flip()` | `change` | sound toggle (heavy, see below) |
| `<sakuga-slider>` | `value min max step` (50/0/100/1), `label`, `unit` (`%`), `name`, `disabled` | `value` (string), `valueAsNumber` | `input`, `change` | **before/after** (spring-lag teardrop thumb) |
| `<sakuga-checkbox>` | `checked`, `name`, `value`, `disabled`; text = label | `checked` | `change` | form opt-ins |
| `<sakuga-radio>` | `label`, `value`, `name`, `disabled`; `<option>` children | `value` | `change` | budget / tier pick |
| `<sakuga-input>` | `label`, `placeholder`, `value`, `type` (text/email/search/url/tel/password), `autocomplete`, `name`, `disabled` | `value` | `input`, `change` | **charge-on-type input** (dust per key) |
| `<sakuga-tabs>` | `label`, `selected` (index); `<option value>` children | `selected`, `value` | `change` (`detail: {index,value,label}`) | **stance-switch portfolio filter** |
| `<sakuga-progress>` | `label`, `value` (0–1), `done-label`, `demo` (don't ship) | `set(n, instant?)`, `reset()`, `value`, `done` | `sakuga:done` (once) | upload progress; stats (partial fit) |
| `<sakuga-rating>` | `label`, `value` 0–5, `name`, `disabled` | `value` | `change` | testimonials (optional) |
| `<sakuga-toast>` | `duration` (2.6 s), `message` | `show(text)`, `hide()`, `open` | – | small confirmations |
| `<sakuga-tooltip>` | `text`, `label`; children replace “?” | `show()`, `hide()`, `open` | – | price-help hints |

Parts: `sakuga-button::part(button)`, `sakuga-checkbox::part(label|box)`, `sakuga-input::part(input)`. Nothing else is exposed.

### 1.2 Theming: `--sk-*` (defaults from `core.js`, injected as `:where(:root){…}`, so specificity is 0 and the page wins)

| Var | Default | Used for |
|---|---|---|
| `--sk-card` | `#fff` | control surface |
| `--sk-ink` | `#1d1a4a` | text and outlines |
| `--sk-dim` | `#8580b0` | muted text |
| `--sk-soft` | `#b8b3ff` | hard offset-shadow tint |
| `--sk-pri` | `#8f8df7` | slider/radio/rating/toast fill |
| `--sk-pri-ink` | `#1d1a4a` | text on primary |
| `--sk-on-pri` | `#fff` | light text on primary |
| `--sk-acc` | `#ff5fa8` | accents: wedges, check, **focus ring** |
| `--sk-track` | `#c9cbe0` | tracks |
| `--sk-fill` | `var(--sk-acc)` | progress fill |
| `--sk-tick` | `var(--sk-ink)` | checkbox tick |
| `--sk-r` / `--sk-bw` | `15px` / `3.2px` | radius / border width |
| `--sk-sh` | `6px 7px 0 var(--sk-soft)` | hard shadow |
| `--sk-btn-sh`, `--sk-btn-line`, `--sk-alt-sh`, `--sk-alt-line` | from `--sk-sh` / `--sk-ink` | primary/secondary button shadow and outline |
| `--sk-input-width`, `--sk-slider-width`, `--sk-progress-width` | 230 / 230 / 280 px | sizes |

- **The effects palette is JS, not CSS:** `SakugaFX.P = { fill:'#ffffff', shade:'#b8b3ff', line:'#5a4fd8', accent:'#ff5fa8', ink:'#1d1a4a', sfx:['#1d1a4a','#ffffff'] }`. It is read at draw time, so `Object.assign(SakugaFX.P, {...})` after the first script loads should recolour puffs, bursts and lettering. This is **unofficial**: the SKILL says to restyle only via `--sk-*`. `slider.js` also hard-codes `#5a4fd8/#b8b3ff/#fff` for its cumulus.
- **Fonts are fixed in each shadow root** (button: italic 800 “Avenir Next”/“Nunito”; progress: “Marker Felt”/“Comic…”). They don't inherit the page font. Only `::part()` can change them, and only on button, checkbox and input.
- **Toggle art is painted frames.** `--sk-*` doesn't reach them.

### 1.3 Use with no build step

- One **classic** script per component (`<script src>`). The files are IIFEs and need no `type=module`. **`core.js` is not required**: each file embeds the core (~40 KB) between `// >>> sakuga core` markers. The first file loaded sets `window.SakugaFX` and the rest reuse it, so they share one canvas and one loop.
- **No external assets.** The lettering is traced SVG paths inside the core. The toggle sprite sheet is a base64 WebP inside `toggle.js`. `art/words/*.webp` and `toggle/frames.webp` are build sources only and are **not needed at runtime**. No relative-path assumptions, so `file://` works.
- Safe in `<head>` or `<body>`. `<option>`-based elements (tabs, radio) wait for `DOMContentLoaded`.

```html
<style>:root{ --sk-ink:#14121f; --sk-acc:#ff3b5c; --sk-pri:#ff3b5c; --sk-soft:#ffc2cc; --sk-r:10px }</style>
<script src="vendor/sakuga-vfx/button.js"></script>
<script src="vendor/sakuga-vfx/tabs.js"></script>
<sakuga-button id="cta">Commission</sakuga-button>
<sakuga-tabs label="Filter work"><option value="all">All</option><option value="illu">Illustration</option><option value="char">Character</option></sakuga-tabs>
<script>
  cta.addEventListener('click', () => setTimeout(() => cta.done(), 600));
  document.querySelector('sakuga-tabs').addEventListener('change', e => filter(e.detail.value));
</script>
```

### 1.4 Sizes (bytes)

| File | raw | gzip -9 |
|---|---:|---:|
| button.js | 46,708 | 19,178 |
| slider.js | 47,685 | 19,242 |
| tabs.js | 46,072 | 18,954 |
| progress.js | 52,529 | 20,868 |
| input.js | 44,609 | 18,186 |
| toast.js | 45,403 | 18,695 |
| checkbox / radio / rating / tooltip | 44,584 / 44,922 / 45,040 / 44,964 | ~18.4–18.6 K each |
| **toggle.js** (43 frames inline) | **506,161** | **362,692** |
| core.js (reference only) | 40,894 | 16,695 |

Every file repeats the core, so 6 components cost ~280 KB raw / ~115 KB gz. If Phase 2 bundles them, consider stripping the duplicate cores (the build script stamps them in and could be adapted). That is an optimisation, not a must.

### 1.5 Rendering, a11y, motion

- **Rendering:** Canvas2D. One **shared fixed full-viewport canvas** (`canvas.sakuga-fx`, `z-index:2147483000`, `pointer-events:none`, DPR capped at 2.5). Optional per-component “back layer” canvas reaches 160 px past the control (`button` burst, `progress`, 5-star burst). Controls move on CSS transforms driven by springs. One shared rAF clock that stops when idle.
- **Gotchas:** the effects canvas sits **above everything**, including our preloader, modals and sticky nav. Back-layer bursts get clipped by `overflow:hidden` parents.
- **Reduced motion:** `matchMedia('(prefers-reduced-motion: reduce)')` is live-tracked. All effects are dropped and the springs and state changes stay. The toggle skips to its last frame.
- **Sound:** none.
- **A11y:** real `<button>`/`<input>` inside an open shadow root. `delegatesFocus` is on for button, checkbox, input, slider, toggle and tooltip. Roles: toggle `role=switch` + `aria-checked`; tabs `tablist/tab` + `aria-selected`, arrows wrap, Home/End (**no `aria-controls`**: give panels `role=tabpanel` yourself); progress `role=progressbar` + `aria-valuenow`; rating `radiogroup`; toast `role=status`; tooltip `aria-describedby`, Esc closes. Focus ring uses `--sk-acc`. **Form-associated** (`ElementInternals`): checkbox, input, radio, rating, slider, toggle. Input does **not** pass `required/pattern` (no validity), and there is no textarea.
- **Limits:** tabs don't scroll (overflow on narrow screens); slider is horizontal only and effects need a fast drag; toast is one line, one at a time; toggle needs 89 px of margin above for its splash.

---

## 2. Aura Clash UI (`<aura-*>`)

### 2.1 Elements

| Tag | Attributes (read **once** at connect) | Props / methods | Events | Our need |
|---|---|---|---|---|
| `<aura-button>` | `label` (or text), `disabled` | `fire(power 1–1.5)`, `disabled` | `click` on release | **hold-to-charge CTA** |
| `<aura-hold>` | `label` | `progress`, `state`, `reset()` | `aura-confirm` | must-hold confirm (destructive) |
| `<aura-slider>` | `value` 0–100, `label` | `value`, `set(n)` | `change` (`detail`), `input` | – (beam clash, wrong semantics) |
| `<aura-meter>` | `value` 0–100, `label` | `value`, `set(0–1)`, `level` 0–3, `replay()` | none | **power-level stats** (showcase) |
| `<aura-toggle>` | `label` (visible caption, e.g. TURBO), `checked` | `checked`, `set(on)` | `change` (`detail`) | **flash-step** look reference |
| `<aura-tabs>` | `tabs="A\|B\|C"`, `panels="…\|…\|…"` | `selected` 0–2, `select(i)` | `change` | ✗ **exactly 3 tabs**, built-in panel |
| `<aura-input>` | `placeholder`, `label`, `value` | `value`, `focus()`, `type(text)` | `aura-submit` (Enter), `input` | single “quick ask” field |
| `<aura-radio>` | `label`, `value` | `value`, `pick(name)` | `change` | ✗ fixed Flame/Volt/Gale |
| `<aura-checkbox>` | `items="a\|b\|c"` | `checked`, `setRow(i,on)` | `change` | ✗ 3-row parry chain |
| `<aura-toast>` | `heading`, `message` | `arrive(text)`, `dismiss()`, `open` | `aura-dismiss` | **cut-in toast** |
| `<aura-dropzone>` | `label`, `accept`, `multiple` | `files`, `reset()` | `aura-files` (`detail` = FileList); click opens picker | **forging reference upload** |
| `<aura-copy>` | `text` | `text`, `reset()` | `aura-copy` | copy email/handle |

All controls also take `demo` (shows preset chips; hidden otherwise), `status` (commentary line) and `featured` (larger idle). Every control dispatches `aura-status`.

### 2.2 Theming

- **No page-overridable CSS vars and no `::part`.** Vars (`--bg`, `--ink`, `--el-pri`, `--font-anime`…) are declared on `.ac-body` **inside** each shadow root.
- Page-wide JS API: `AuraClash.setTheme('paper'|'dark')`, `setElement('arcane'|'thunder'|'solar')`, `setMotion('smooth'|'twos')` (12 fps “on twos”), `AuraClash.muted`, `AuraClash.sounds(url)`, `AuraClash.field(true)` (WebGL glass backdrop that paints the page bg), `AuraClash.on(fn)`.
- Pre-script: `<html data-aura-theme="dark" data-aura-element="solar" data-aura-motion="twos">`.
- **`solar`** (`#ff3454` crimson, `#ffbe2e` gold, `#7a0c26` deep) is the closest preset to a red/black poster palette. Custom colours would mean mutating `AuraClash.ELEMENTS.*` (shaders and canvas only; the CSS stays preset), which is a hack.
- Lettering font `--font-anime`: “Noto Sans CJK JP Black”, “Noto Sans JP”, Arial Black. **Not loaded by the library.** Load Noto Sans JP 900 on the page (document `@font-face` applies inside shadow roots).

### 2.3 Use with no build step

- **ES modules only** (`import.meta.url`, `export {AuraClash}`). A classic script is a syntax error. **Chrome blocks module scripts on `file://`**, so the preview must be served (`python3 -m http.server`, `npx serve`).
- One bundle `aura-clash.js` defines all 12. Or use the per-control `<name>/<name>.js`, but **each per-control file carries the whole runtime and engines** (~55 KB gz of duplication). Rule: **1 control → single file; ≥3 → the bundle.**
- **Sounds:** resolved relative to the script. Bundle → `./sounds/`, per-control → `../sounds/`. Override with `AuraClash.sounds('/path/')`. With `muted = true` nothing is fetched. Missing files fall back to **procedural Web-Audio synthesis** (a 404 per file in the console).
- No other assets: shaders, SVG lettering and CSS are all inline.

```html
<html lang="en" data-aura-theme="dark" data-aura-element="solar">
…
<aura-button label="Commission me">Commission me</aura-button>   <!-- inner text = fallback until defined (no <slot>, so it hides after upgrade) -->
<aura-dropzone label="Drop reference images" accept="image/*" multiple></aura-dropzone>
<aura-toast heading="REQUEST SENT"></aura-toast>
<script type="module">
  const ok = matchMedia('(prefers-reduced-motion: no-preference)').matches
          && !!document.createElement('canvas').getContext('webgl2');
  if (ok) {
    const { AuraClash } = await import('./vendor/aura-clash-ui/aura-clash.js');
    AuraClash.muted = true;                       // default is ON. Unmute only via our sound toggle
  }
  document.querySelector('aura-dropzone')?.addEventListener('aura-files', e => console.log(e.detail));
</script>
```

### 2.4 Sizes (bytes)

| File | raw | gzip -9 |
|---|---:|---:|
| **aura-clash.js** (all 12) | **467,180** | **143,898** |
| button.js | 211,401 | 59,924 |
| hold.js | 233,820 | 67,636 |
| meter.js | 222,133 | 64,002 |
| toggle.js | 223,685 | 63,783 |
| input.js | 213,103 | 60,622 |
| toast.js | 215,230 | 61,040 |
| **dropzone.js** | **304,571** | **90,256** |
| slider / tabs / radio / checkbox / copy | 222,883 / 212,474 / 212,272 / 222,738 / 250,805 | 60–73 K |
| sounds/*.wav (30 files) | 8.9 MB total (64 KB–707 KB each) | WAV, uncompressed |

### 2.5 Rendering, a11y, motion

- **Rendering:** one **shared offscreen WebGL2 context** (`SharedGL`) renders the auras, flames, beams, vortex and burst modes. Its output is blitted into per-control 2D canvases. The dropzone (`sakuga-gl`), copy (`thunder-gl`) and glass field each create **their own** WebGL2 context. Canvas2D `VfxCanvas` handles lightning, slashes, shards and debris. Inked SVG/DOM handles the katakana. IntersectionObserver pauses layers that are off-screen.
- **Spill:** effects reach ~200 px past each control. `flashHot` lifts the control to `z-index:6`. The runtime injects `:where(html,body){overflow-x:clip}` globally.
- **Reduced motion: not handled anywhere.** We must not load Aura when the user asks for reduced motion (swap to plain or sakuga controls). `setMotion('twos')` is a style setting, not a reduced-motion mode.
- **Sound:** `muted=false` by default. The AudioContext is created on the first effect after a gesture, which then **fetches all 30 WAVs (8.9 MB)** at once. `aura-button` crackles every 150 ms while held. **Our default must be muted** (`AuraClash.muted = true` right after import).
- **A11y:** real `<button>`/`<input>` inside the shadow root. Toggle `role=switch`; tabs `tablist` with keys; meter `role=progressbar` with `tabindex=0` and keys; toast `role=status aria-live=polite`; dropzone `role=button tabindex=0` (Enter/Space opens the picker); hidden `aria-live` announcer per control. `aura-button`: Enter/Space fires at power 1.0 immediately, so **no keyboard charge**. A tap still fires, so hold is optional and the CTA is OK. `aura-hold`: keyboard hold works. **No form association anywhere.** Default `aria-label`s are flavour text (“Drop file to cast transmutation spell”) unless you set `label`.
- **Leak:** `registerAura()` adds layers to a module-level `Set` and **never removes them**. The rAF tick runs forever after the first aura. With SPA navigation (Next.js), every mount adds layers.
- **Hard-coded art:** the toast's cut-in eye-glint SVG (cyan/gold) ignores the element preset.

---

## 3. Shared concerns

### 3.1 React 19 / Next.js App Router

- **React 19 supports custom elements:** on the client it sets props as **properties** when the property exists on the element, otherwise attributes. SSR emits attributes. Booleans and strings are fine. Objects/functions need refs.
- **Events:** wrap with `ref` + `addEventListener`. `sakuga:done` (colon) and `aura-files` can't be written cleanly as JSX `on*` props. Don't rely on React's `onChange` for these elements.
- **SSR:** both libraries touch `window`, `document`, `matchMedia` and `customElements` at evaluation time, so they must load **client-only**: a `"use client"` wrapper with `useEffect(() => { import('…') }, [])`, or `next/script` for sakuga files in `/public`. Tags render server-side as inert unknown elements; they upgrade on the client with no light-DOM hydration mismatch (shadow content only). Reserve layout space so there's no CLS.
- **Aura + bundlers:** `new URL(SOUNDS, import.meta.url)` uses a variable, so webpack/turbopack won't rewrite it. Always call `AuraClash.sounds('/sfx/aura/')` (or stay muted). Keep Aura as a lazy dynamic import, never in the first-load JS.
- **Read-once attributes:** Aura reads attributes only at connect. Sakuga observes some (value/disabled/label/checked/selected). Tabs and radio read `<option>`s once. To change them, **re-key** the React element, or call methods/props.
- **Strict Mode** (on by default in App Router): dev double-mount is harmless for sakuga (it detaches its frame callback on disconnect). Aura re-adds its instance, but its layers leak (2.5). Mount Aura controls in few places, test memory over client navigations, and consider full-page reloads for Aura-heavy routes.
- **TypeScript:** declare `JSX.IntrinsicElements` entries for the `sakuga-*`/`aura-*` tags we use.

### 3.2 Browser caveats (both authors: Chromium only, no Safari, Firefox, real phone or screen reader)

- Safari **< 16.4**: no `ElementInternals`. Sakuga calls `attachInternals()` unguarded, so form-associated sakuga controls would throw. Aura falls back from `adoptedStyleSheets`. Target Safari ≥ 16.4 or feature-gate.
- WebGL2: Safari 15+, but iOS caps live contexts. Aura can use up to 3–4 (shared, dropzone, copy, glass). Without WebGL2, `SharedGL` returns early (what users see is unverified), so gate on `getContext('webgl2')`.
- iOS Low Power Mode caps rAF at 30 fps. AudioContext needs a gesture (handled, but only after unmute).
- `overflow-x: clip` needs Safari 16+. `:where()` needs Safari 14+.
- To test in Phase 2: Safari macOS/iOS, Firefox, Android Chrome at 390 px, VoiceOver/NVDA on tabs, toggle and dropzone.

### 3.3 Licenses

| Item | License | Obligation / risk |
|---|---|---|
| sakuga-vfx code | MIT © 2026 Justin Finkelman | Keep notice. **Component files have no copyright header**, so ship `LICENSE` beside them (or add a header comment when vendoring) |
| sakuga lettering + toggle frames | covered by repo MIT; AI-generated (GPT Image via Higgsfield) | Low. No separate asset licence in the repo |
| aura-clash-ui code | MIT © 2026 Justin Finkelman | Keep `LICENSE`. Bundle banner says “MIT” + repo URL |
| aura `sounds/*.wav` | no separate licence; README says “generated with ElevenLabs” | **Low–medium:** commercial rights depend on the author's ElevenLabs plan. Mitigation: don't ship them (synth fallback), or generate our own |
| aura shaders | include Ashima/Gustavson simplex-noise (`mod289/snoise`, MIT) with no notice | Courtesy credit in `THIRD_PARTY_NOTICES.md` |

---

## 4. Extra libraries (npm-verified 2026-11-30)

| Package | Version / licence / last publish | Weekly dl | Verdict |
|---|---|---|---|
| `gsap` | 3.15.1 · “Standard no-charge license” (Webflow) · 2026-11-30 | 7.95 M | **USE**: main choreography engine |
| `@gsap/react` | 2.1.2 · same · peer `gsap ^3.12.5`, `react >=17` | 1.50 M | **USE**: `useGSAP()` (scoped, auto-cleanup, strict-mode-safe) |
| `lenis` | 1.3.29 · MIT · 2026-11-27 | 2.42 M | **USE**: smooth scroll + ScrollTrigger |
| `react-manga-effects` | 0.1.8 · MIT · last publish 2025-12-25 | **5** | **DON'T DEPEND**: rebuild |
| `@arwes/react` | 1.0.0-next.25020502 · MIT · 2025-02-05 · peer `react: 18` | 465 | **BORROW TECHNIQUES ONLY** |
| React Bits (DavidHDev, copy-paste) | **MIT + Commons Clause** | n/a | **CHERRY-PICK** with care |
| `ogl` | 1.0.11 · **Unlicense** (public domain, *not* MIT) · 2025-01-27 | 0.97 M | **USE** if we need a custom hero shader |
| `three` | 0.187.0 · MIT | 38.1 M | Overkill for one fullscreen shader |

**GSAP 3.13+**
- Everything ships in the public npm tarball. I confirmed in 3.15.1: `ScrollTrigger, SplitText, ScrambleTextPlugin, DrawSVGPlugin, MorphSVGPlugin, MotionPathPlugin, Flip, CustomEase, CustomWiggle, CustomBounce, ScrollSmoother, InertiaPlugin, Physics2D, GSDevTools`.
- Sizes (min / gz): core 73 KB / 28.4 KB; ScrollTrigger 44.7 / 18.0; SplitText 8.0 / 3.7; ScrambleText 11.7 / 4.0; DrawSVG 4.4 / 2.2; MorphSVG 21.2 / 9.6; Flip 25.6 / 9.7; CustomEase 7.1 / 3.7; CustomWiggle 2.3 / 1.2; MotionPath 22.0 / 9.7.
- **The licence is not OSI.** Use is free on any website, including commercial ones. Text of the one restriction: *Prohibited Uses* = “use of GSAP Products in tools that allow users to build visual animations without code … that competes with Webflow's visual animation building capabilities.” A portfolio and commission site is fine. Webflow may revoke the licence for non-compliance.
- Always register plugins (`gsap.registerPlugin(...)`). Respect reduced motion with `gsap.matchMedia()`.

**Lenis**
- Wiring: `lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t*1000)); gsap.ticker.lagSmoothing(0)`. React: `lenis/react` (`ReactLenis`). Peers are optional.
- Disable smoothing under reduced motion. Sakuga and Aura effects are positioned in page coordinates and follow scroll fine. ScrollSmoother (now free) is the alternative, but it needs wrapper markup.

**react-manga-effects**
- Exists, but it is a toy: 4 versions published in one day (2025-12-24/25), nothing for ~11 months, 5 downloads a week, 23 KB unpacked, one maintainer. It provides only `IrisWipe` and `SpeedLines`.
- **Rebuild both.** IrisWipe = `clip-path: circle(r at x y)` tweened by GSAP (or the View Transitions API with a clip-path keyframe). SpeedLines = Canvas2D radial or parallel strokes (or `SakugaFX.lines` / SVG). That is ~2–4 KB and fully themeable. MIT, so reading its source for reference is fine.

**Arwes**
- Peer dep is React 18 only and it is still a `next` prerelease. Its docs say Strict Mode is unsupported, and Next App Router turns Strict Mode on.
- **Borrow:** the frame “assemble” draw (SVG path draw → DrawSVG), the staggered decipher text (→ ScrambleText) and the bleep sound pattern (short UI SFX, muted by default).

**React Bits**
- Copy-paste components (shadcn/jsrepo CLI). The licence lets us use them in our site, **but we may not redistribute the components themselves** (alone, in a bundle or ported), and the copyright notice must be kept.
- Keep any copied file's header. Prefer GSAP-native equivalents; many React Bits pieces pull in `gsap`, `motion`, `ogl` or `three`.
- Candidates only if needed: a text-split/scramble variant, a noise or halftone background.

**OGL vs three.js (one hero shader)**
- OGL: thin WebGL wrapper (~423 KB unpacked source; a fullscreen-triangle program tree-shakes to a few KB gz). Unlicense.
- three.js: a fullscreen quad still pulls in ~100 KB+ gz.
- **Pick OGL**, or raw WebGL2 like Aura, for a halftone / chromatic-aberration / energy-aura pass.
- Experimental option: `AuraClash.AuraLayer` + `registerAura` are exposed on the runtime and could put a `kiAura` around the hero. Unsupported API, and it carries the leak noted in 2.5.

---

## 5. Libraries that don't work as described (log)

1. **aura-tabs** is not a general stance-switch tab list: it has **exactly 3 tabs** (hard-coded `tab-1..3`) and its own panel text. It can't serve a 4–6-category portfolio filter. → Use `sakuga-tabs`.
2. **Aura Clash has no `prefers-reduced-motion` handling** (0 matches in src and bundles). → We gate the load ourselves.
3. **Aura sound defaults ON** and pulls 8.9 MB of WAV on first play. → Mute by default; omit or re-encode the sounds.
4. **Aura can't be themed with page CSS vars** (vars are scoped inside the shadow root; no parts). → Use the `solar` preset + dark theme, or rebuild.
5. **Aura controls aren't form-associated.** → Bridge `aura-files` into a hidden `<input type=file>` with `DataTransfer`.
6. **Aura WebGL layers are never unregistered** (leak on SPA navigation).
7. **Aura needs http(s)** (ES module), so a `file://` preview won't run it in Chrome.
8. **react-manga-effects** is effectively abandoned (see 4).
9. **Arwes**: React 18 peer, no Strict Mode.
10. **OGL licence is Unlicense**, not MIT. More permissive, so no problem; recorded for accuracy.
11. **Sakuga effects palette is JS-only** (`SakugaFX.P`). `--sk-*` themes the controls, not the puffs and bursts.

---

## 6. Decision table

| Component need | Source | Mode | Why | Risk |
|---|---|---|---|---|
| Primary CTA (hold-to-charge) | `<aura-button>` (hero only) → fallback `<sakuga-button>` | **Wrap** (lazy, muted, RM/WebGL2 gate) | Tap fires; hold charges with rings and sparks; release gives a 2-frame impact + ドゴォン!. Matches the brief | 60 KB gz single file; preset colours only; 200 px spill; no keyboard charge; iOS untested |
| Generic buttons / secondary CTAs | `<sakuga-button>` (+ `variant=secondary`) | **Reuse as-is** + `--sk-*` | 19 KB gz, a11y-solid, `done()` check after async success | Fixed font (use `::part(button)`); burst clipped by `overflow:hidden` |
| Before/after slider (spring-lag thumb) | Our `BeforeAfter` on `SakugaFX.Spring` + `lines/puff` | **Rebuild (reuse core)** | `sakuga-slider` is a 230 px value control with a bubble, not a full-height image divider. Reuse its spring + teardrop stretch idea. A native `<input type=range>` underneath gives a11y | Medium build effort. Fallback: `sakuga-slider` (`--sk-slider-width:100%`, `unit=""`) under the image, driving `clip-path` on `input` |
| Portfolio filter (stance-switch tabs) | `<sakuga-tabs>` + GSAP **Flip** on the grid | **Reuse as-is** | N options, keyboard, `change.detail.value` | No overflow scroll: keep ≤4–5 labels or wrap in an x-scroll container on mobile; options read once |
| Stats (power level) | GSAP **ScrambleText** counters + our CSS bar (LV markers); optional single `<aura-meter>` showcase | **Rebuild** (+ optional reuse) | `sakuga-progress` is a loader (cloud, ゴゴゴゴ, “Complete ✓”) with percent semantics. Stats like “120+ pieces” aren't percentages | aura-meter is a focusable progressbar: set `label`, consider `aria-hidden` on decoration |
| Upload progress (references) | `<sakuga-progress>` | **Reuse as-is** | Real progress; `set(loaded/total)`, `sakuga:done` | 280 px + 70 px above / 110 px below |
| EN/VI language switch (flash-step) | Our `<a hreflang>` pair, segmented, with flash-step afterimage (CSS/GSAP) | **Rebuild** (borrow aura-toggle technique) | Language is navigation, not a boolean (SEO + next-intl routing). `sakuga-toggle` is 506 KB with an 89 px splash margin; `aura-toggle` has a caption and 64 KB gz | Low |
| Sound toggle | Our `role=switch` button (same flash-step style) → controls `AuraClash.muted` + our SFX | **Rebuild** | 506 KB `sakuga-toggle` is too heavy for a header icon | Default **OFF**, persisted in localStorage |
| Charge-on-type input (form fields) | `<sakuga-input>` (single-line) + our textarea with `SakugaFX.puff` at caret | **Reuse + small rebuild** | Form-associated, dust per key, 18 KB gz | No `required/pattern`/validity, so validate in our form layer; no textarea; 230 px default (`--sk-input-width`) |
| “Quick ask” single field (optional) | `<aura-input>` | Wrap | Ki aura + combo counter + Enter finisher | Enter = `aura-submit` (fine for one-field forms only); not form-associated |
| Forging file dropzone (reference upload) | `<aura-dropzone>` | **Wrap** | Pentagon glyphs on drag; lasers + crystal “verified” on drop. Strong signature moment | 90 KB gz alone (or part of the bundle); own WebGL2 context; bridge `aura-files` → hidden file input; validate type/size ourselves; label is flavour text unless set |
| Cut-in toast (form submit) | Preview: `<aura-toast>`. Phase 2: our brand cut-in (mascot eye strip, GSAP + clip-path, `role=status`) | **Reuse in preview → rebuild** | Aura's cut-in art is hard-coded (cyan eye); the brand needs our mascot | aura-toast is in-flow (not fixed): position it ourselves |
| Small confirmations (copied, saved) | `<sakuga-toast>` | Reuse as-is | Light, `role=status` | One line, no stack |
| Tooltips / budget radio / opt-in checkbox / rating | `<sakuga-tooltip>`, `<sakuga-radio>`, `<sakuga-checkbox>`, `<sakuga-rating>` | Reuse as-is | Form-associated, consistent look | Radio is one column only |
| Iris-wipe page transition | GSAP + `clip-path: circle()` (optionally View Transitions) | **Rebuild** | ~2 KB; react-manga-effects abandoned | Low |
| Speed / focus lines | Canvas2D (or `SakugaFX.lines`) / SVG | **Rebuild** | Themeable, tiny | Low |
| Card hover HUD frame draw | GSAP DrawSVG (Arwes-style assemble) | **Rebuild** | Arwes is incompatible with Strict Mode | Low |
| Headline impact / scramble text | GSAP SplitText + ScrambleText + CustomEase/CustomWiggle | Reuse (lib) | Free plugins, 4–8 KB gz each | Licence is non-OSI (fine for us) |
| Smooth scroll | Lenis + ScrollTrigger | Reuse (lib) | MIT, standard pairing | Disable under reduced motion |
| Hero shader (halftone / aura) | OGL (or raw WebGL2) | Rebuild on lib | Small, Unlicense | GPU cost on mobile: gate and pause off-screen |

**Budget target (Phase 2):** first-load motion JS ≤ ~90 KB gz (GSAP core + ScrollTrigger + SplitText + Lenis + 3–4 sakuga files). Load Aura (≤144 KB gz bundle) **lazily**: when the CTA, dropzone or form scrolls near, and only if `no-preference` + WebGL2.

---

## 7. Static preview plan (`design/preview/`)

Copy these **unmodified** files from the clones (keep each upstream `LICENSE`):

```
design/preview/vendor/
  sakuga-vfx/LICENSE            ← sakuga-vfx/LICENSE
  sakuga-vfx/button.js          ← sakuga-vfx/button/button.js     46,708 B
  sakuga-vfx/tabs.js            ← sakuga-vfx/tabs/tabs.js         46,072 B
  sakuga-vfx/slider.js          ← sakuga-vfx/slider/slider.js     47,685 B
  sakuga-vfx/input.js           ← sakuga-vfx/input/input.js       44,609 B
  sakuga-vfx/progress.js        ← sakuga-vfx/progress/progress.js 52,529 B
  sakuga-vfx/toast.js           ← sakuga-vfx/toast/toast.js       45,403 B
  aura-clash-ui/LICENSE         ← aura-clash-ui/LICENSE
  aura-clash-ui/aura-clash.js   ← aura-clash-ui/aura-clash.js    467,180 B
```

- Total ≈ 750 KB raw / ~260 KB gz.
- **Skip** `sakuga-vfx/toggle.js` (506 KB) and `aura-clash-ui/sounds/` (8.9 MB). With no sounds the preview stays muted; unmuting falls back to synthesized sound (30 console 404s, harmless).
- Add `design/preview/vendor/THIRD_PARTY_NOTICES.md` listing both MIT notices + the simplex-noise credit.

**Include snippet** (end of `<body>`; sakuga works on `file://`, Aura only when served):

```html
<html lang="en" data-aura-theme="dark" data-aura-element="solar">
<head>
  <style>
    :root { /* placeholder brand tokens: replace from DESIGN tokens */
      --sk-ink:#14121f; --sk-card:#fffaf2; --sk-pri:#ff3b5c; --sk-pri-ink:#14121f; --sk-on-pri:#fff;
      --sk-acc:#ff3b5c; --sk-soft:#ffc2cc; --sk-track:#e3dccf; --sk-r:10px; --sk-bw:3px;
      --sk-slider-width:100%; --sk-input-width:100%; }
    aura-button:not(:defined), aura-dropzone:not(:defined) { /* styled fallback while undefined / gated off */ }
  </style>
</head>
<body>
  …
  <script src="vendor/sakuga-vfx/button.js"></script>
  <script src="vendor/sakuga-vfx/tabs.js"></script>
  <script src="vendor/sakuga-vfx/slider.js"></script>
  <script src="vendor/sakuga-vfx/input.js"></script>
  <script src="vendor/sakuga-vfx/progress.js"></script>
  <script src="vendor/sakuga-vfx/toast.js"></script>
  <script>
    // optional, unofficial: recolour sakuga effects (read at draw time)
    Object.assign(SakugaFX.P, { line:'#14121f', shade:'#ffc2cc', accent:'#ff3b5c', ink:'#14121f' });
  </script>
  <script type="module">
    const ok = location.protocol !== 'file:'
      && matchMedia('(prefers-reduced-motion: no-preference)').matches
      && !!document.createElement('canvas').getContext('webgl2');
    if (ok) {
      const { AuraClash } = await import('./vendor/aura-clash-ui/aura-clash.js');
      AuraClash.muted = true;
      document.getElementById('sound')?.addEventListener('click', () => { AuraClash.muted = !AuraClash.muted; });
    } else {
      document.documentElement.classList.add('no-aura'); // CSS swaps aura-* for sakuga/plain fallbacks
    }
  </script>
</body>
```

- Serve the preview for the full experience: `cd design/preview && python3 -m http.server 8000`.
- On `file://`, Aura is skipped and only the sakuga parts animate. Say this on the preview page.
- A draft smoke-test page (not run) is at `/tmp/claude-0/-home-user-anime-site/88f60bc6-58aa-5bb7-a1d3-0c1e01562be2/scratchpad/preview-test/test.html`.

**Preview QA checklist:**
- Chrome, Safari and Firefox, at 1440 and 390 px.
- Turn on Reduced Motion in the OS: sakuga goes static and Aura is not loaded.
- Tab through the tabs, input and CTA. Check `new FormData(form)` contains the sakuga values.
- Make sure no sideways scroll appears.
- Make sure no effect covers the sticky nav or a modal in a way that hurts.

## 8. Lead verification notes (preview build, 2026-11-30)

The lead ran the preview in Playwright's bundled headless Chromium (the sub-agent's sandbox could not launch it):

- ✅ `button`, `tabs`, `slider` and `progress` from sakuga-vfx load as classic scripts from `file://` with **zero console errors**, and `--sk-*` overrides set per scene work.
- ⚠️ **New finding:** `<sakuga-tabs>` draws effects outside its box, which made the 390px mobile page **495px wide** (horizontal scroll), even inside an `overflow-x:auto` wrapper. Fix: `overflow-x: clip` on every page band. Phase 2 must keep that rule on all sections that contain sakuga elements.
- ✅ The GSAP 3.15.1 plugins used are SplitText, ScrambleText, DrawSVG, CustomEase, Flip and ScrollTrigger. They are vendored in `design/preview/vendor/gsap/` with the license note.
- ⚠️ ScrollTrigger + scrubbed `clip-path` wipe: the timeline must give the wipe tween the full duration (1.0) and overlap the content fade, or the wipe finishes in the first ~20% of the scroll and is never seen. Refresh triggers after `document.fonts.ready` too.
- Aura Clash `aura-button` is wired as an optional "HOLD TO SEND" only when the preview is served over http, with WebGL2 and motion on. Verified when served (headless Chromium + SwiftShader WebGL2): the element is defined and rendered, with no page errors (only GPU ReadPixels performance warnings).
- Not yet tested: Safari, Firefox, real iOS/Android, a screen reader. That is Phase 2 QA.

## 9. Decision update (2026-12-01)

- **Aura Clash UI removed from the project.** Son chose to keep only the "SEND IT!" sakuga button. The `design/preview/vendor/aura-clash-ui/` copy is deleted. No Aura code, shaders or sounds ship.
- sakuga-vfx shadow gotcha: `--sk-btn-sh` / `--sk-alt-sh` default to `var(--sk-sh)` resolved at `:root` (lavender), so overriding `--sk-sh` in a scene block does not change the button shadow. Set `--sk-btn-sh`, `--sk-alt-sh` and `--sk-btn-line` explicitly per scene.

**Local patch (2026-12-02):** `public/vendor/sakuga-vfx/progress.js` counted a hidden `<sakuga-progress>` (zero-size rect at 0,0) as on-screen and drew its idle sparkle at the top-left corner of the page. The visibility test now also requires `r.width > 0`. Re-apply this one-liner if the vendored file is ever updated.
