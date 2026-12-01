# Asset Manifest — 1202 Studio

Every generated asset with model, settings, reference media and job ID, so it can be regenerated or used as a reference later.
Higgsfield job IDs can be passed back as `medias[].value` (role `image_references`) for consistency.

## Reference uploads (style-only; never reproduce their characters/logos/text)

| File | Higgsfield media_id |
|---|---|
| references/ref-01-outlaw-poster.png | `d534c62e-71bd-4a3b-b240-467338773e32` |
| references/ref-02-studio01.jpeg | `44a6280a-aeb0-4cf0-a4e2-c3983062a123` |
| references/ref-03-mechoryn.png | `993d7ed9-d64d-486d-8689-0e8446208314` |
| references/ref-04-dikshant.png.jpg | `d38511b0-36f0-4fca-9a15-a7ea49cf4ddb` |

## Phase 1 — drafts (2026-11-30) · total spend 9.0 credits (399.04 → 390.04)

Seeds: the Higgsfield API does not return seeds for these models. Regenerate from the job ID (as a reference) plus the prompt.

| # | File (design/drafts/) | Model · settings | Refs | Job ID | Cost |
|---|---|---|---|---|---|
| 0 | mascot-a-bit1202.png | nano_banana_2 · 1k · 1:1 | — | `8935f135-fb51-4e2e-934b-124e4841af94` | 1.5 |
| 1 | mascot-b-volt.png | nano_banana_2 · 1k · 1:1 | — | `ad7f423e-be8d-4f60-bcf5-f350e6505dd4` | 1.5 |
| 2 | mascot-c-sonkun.png | nano_banana_2 · 1k · 1:1 | — | `33ec686d-4b12-4d99-87b8-0b267b32fea5` | 1.5 |
| 3 | service-room-redecor.png | gpt_image_2_6 · low · 1k · 4:5 | ref-03 | `e7446bc1-ad13-4abe-b351-48c791b93cca` | 0.75 |
| 4 | service-character-design.png | gpt_image_2_6 · low · 1k · 4:5 | ref-01 | `2cedd83a-3a24-4b83-b5ed-281237eda868` | 0.75 |
| 5 | sfx-katakana-sheet.png (+ `-clean`) | gpt_image_2_6 · low · 1k · 1:1 · background transparent | — | `60b834a9-7ef3-4e45-8b13-9dd3d116945b` | 0.75 |
| 6 | hero-a-light-v1-rejected-dark.png | gpt_image_2_6 · low · 1k · 16:9 | job 0 + ref-02 | `031185cd-598a-4885-9c07-41c7a8599e9e` | 0.75 |
| 7 | hero-b-dark.png | gpt_image_2_6 · low · 1k · 16:9 | job 0 + ref-01 | `441e8a58-0226-48c4-b18a-be7ae175cb11` | 0.75 |
| 8 | hero-a-light.png | gpt_image_2_6 · low · 1k · 16:9 · background opaque | job 0 + ref-02 | `4bfcd8f2-ecd4-4e09-999b-52d36d95c354` | 0.75 |

Notes
- #6 was rejected because the model rendered a dark vignette, which is wrong for Direction A. #8 fixes it by putting "ENTIRE background flat paper-grey, no dark areas" first in the prompt.
- #5: the transparent PNG has a semi-transparent dark glow. It was cleaned by zeroing alpha below 235 (`sfx-katakana-sheet-clean.png`), then cut into `design/preview/assets/sfx-*.webp`. For Phase 2, vectorize the lettering or regenerate each word on its own.
- Preview WebPs in `design/preview/assets/` are resized copies made with PIL (quality 78–85).

### Prompts (verbatim)

**#0 mascot A — BIT-1202**
> Original mascot character concept, NOT based on any existing franchise. Name: "BIT-1202". A small chibi courier robot (2.5 heads tall) whose helmet is shaped like a Vietnamese non la conical hat with thin circuit-trace lines and a tiny antenna tipped with a glowing square. Face is a rounded black CRT visor screen showing two cute pixel eyes and a smile. Chunky streetwear: oversized cyan bomber jacket with a '1202' patch, navy cargo shorts, big hot-pink chunky sneakers. Holding a stylus like a sword. Energetic pose, peace sign. Anime streetwear illustration, bold confident ink lineart, flat cel shading with subtle halftone dots, limited palette: navy ink #1B2440, peach #FFB38A, cyan #3FD3DA, hot pink #FF3D7F, off-white. Full body, 3/4 view, plain light paper-grey background #E4E6E1 with a big peach circle behind, a few handwritten margin scribbles, small stars and lightning doodles, technical line annotation callouts. Clean, readable silhouette, mascot-friendly.

**#1 mascot B — VOLT**
> Original mascot character concept, NOT based on any existing franchise. Name: "VOLT". A cheeky electric fox spirit mascot, chibi proportions, standing upright. Its fluffy tail ends in a two-prong power plug and a coiled cable; small lightning-bolt shaped ear tips; wears an oversized navy hoodie with a '1202' chest print and tiny round tech goggles pushed up on its head. Sparks crackle around its paws. Mischievous grin, one fang. Anime streetwear illustration, bold confident ink lineart, flat cel shading with subtle halftone dots, limited palette: navy ink #1B2440, amber #FFB020, hot magenta #FF2E88, cyan #3FD3DA, off-white. Full body, 3/4 view, plain light paper-grey background #E4E6E1 with a big peach circle behind, scribbled doodles (stars, crown, lightning), handwritten margin note. Clean readable silhouette, mascot-friendly.

**#2 mascot C — SON-KUN**
> Original mascot character concept, NOT based on any existing franchise. Name: "SON-KUN". A chibi avatar of a young Vietnamese creative-technologist: messy black hair, big expressive eyes, confident grin, wearing an oversized peach techwear jacket covered in sticker patches, a cyan scarf, wireless headphones around the neck, and holding a glowing drawing tablet. A tiny round helper drone with one camera eye floats beside him. Pose: pointing forward at the viewer like 'let's go!'. Anime streetwear illustration, bold confident ink lineart, flat cel shading with subtle halftone dots, limited palette: navy ink #1B2440, peach #FFB38A, cyan #3FD3DA, hot pink #FF3D7F, off-white. Full body, 3/4 view, plain light paper-grey background #E4E6E1 with a big peach circle behind, scribbled doodles (stars, crown, lightning, smiley), handwritten margin note. Clean readable silhouette, mascot-friendly.

**#3 service — room redecor**
> Use the reference ONLY for illustration style, line weight, palette and poster-card layout language; do NOT copy its character, helmet, logos or text. Service card illustration for 'AI ROOM REDECORATION'. Split composition with a diagonal slash: left half a plain, messy small apartment bedroom drawn in grey sketch lines (BEFORE), right half the same room redesigned in full color — cozy Japanese-Scandinavian decor, plants, warm lamp, wood shelves, LED strip (AFTER). Small HUD label tags '01 BEFORE' and '02 AFTER', a few price-tag stickers floating, a dotted measuring annotation line. Anime streetwear illustration, bold ink lineart, flat cel shading, halftone accents, palette navy #1B2440, peach #FFB38A, cyan #3FD3DA, hot pink #FF3D7F, paper-grey #E4E6E1. No people. Clean, readable.

**#4 service — character design**
> Use the reference ONLY for HUD/poster layout language, texture and amber-magenta duotone; do NOT copy any character, face, title, logo or text from it. Service card illustration for 'AI CHARACTER DESIGN': an ORIGINAL anime girl character (short silver bob with a cyan streak, mechanic jumpsuit tied at the waist, wrench on shoulder, confident smirk) shown as a character-select stats card: big portrait inside a HUD frame with corner brackets, a small radar reticle, stat bars labeled 'SPD', 'STR', 'CHARM', a barcode and serial micro-text 'OC-1202-07', vertical decorative katakana 'キャラクター' on the side. Dark near-black background #0E0D12, amber #FFB020 and magenta #FF2E88 duotone, cyan accent, halftone and scratched print texture. Anime cel shading, bold lineart.

**#5 SFX sheet**
> Sticker sheet of hand-inked Japanese manga sound-effect lettering (onomatopoeia), each word isolated with generous spacing on a transparent background, for use as web UI stickers. Words (katakana, exactly as written): 'ドン!' (huge impact), 'ゴゴゴ' (menacing rumble, stacked vertically), 'バーン!' (burst), 'シュッ' (fast swoosh), 'キラッ' (sparkle), 'ズバッ' (slash). Style: bold brush-ink manga lettering, thick black outline with a white inner stroke, fills in hot pink #FF3D7F, cyan #3FD3DA, amber #FFB020 and navy #1B2440, small speed lines and impact sparks attached, slightly skewed dynamic angles. Each word clearly separated in a 3x2 grid. No background, no extra text.

**#7 hero B — dark**
> Hero key art illustration for a website (NO readable text, NO logos). Image 1 is our mascot BIT-1202 (chibi robot with Vietnamese conical non la hat with circuit lines, black CRT visor face with pixel eyes, bomber jacket with '1202' patch, sneakers) — keep his design. Image 2 is ONLY a reference for the dark HUD poster language, scratched print texture, halftone and amber/magenta duotone; do NOT copy any character, face, title or text from it. Scene: night, mascot in a low heroic three-quarter pose on the right 60% of the frame, rim-lit in magenta, jacket recolored amber, a big radar reticle and target circle behind him, thin HUD frame brackets, barcodes and tiny serial-number marks, a holographic sticker accent, speed lines radiating from behind; left 40% is near-black #0E0D12 empty space for a headline. Amber #FFB020 + magenta #FF2E88 duotone with cyan pixel eyes as the only cool accent. Anime cel shading, bold ink lineart, film grain and halftone.

**#8 hero A — light (final draft)**
> BRIGHT DAYTIME LIGHT-THEMED hero illustration. The ENTIRE background is flat light paper-grey #E4E6E1 (like newsprint paper) — absolutely no dark areas, no black, no vignette, no glow. NO text, NO UI, NO logos. Image 1 is our mascot BIT-1202 (chibi robot, Vietnamese conical non la hat with circuit lines, black CRT visor face with cyan pixel eyes, cyan bomber jacket with '1202' patch, navy shorts, hot pink sneakers) — keep his design exactly. Image 2 is ONLY a style reference for the light paper background, big peach circle and thin technical line annotations; do NOT copy its character. Composition: mascot leaping toward the viewer in a dynamic foreshortened anime pose, stylus thrust forward, placed in the right 60% of the frame over a large flat peach #FFB38A circle; thin navy technical callout lines with small arrows, crosshair reticles, little stars, lightning doodles, a handwritten-style squiggle; left 40% is empty light paper-grey for a headline. Bold navy ink lineart, flat cel shading, halftone dots, palette navy #1B2440, peach, cyan #3FD3DA, hot pink #FF3D7F.

(#6 used the same prompt as #8 minus the first sentence and the `background: opaque` setting.)

## Phase 1 rev 2 — mascot from Son's photo (2026-12-01) · 4.5 credits (390.04 → 385.54)

BIT‑1202 (#0) and the nón lá hero art (#6–#8) are **retired**: no Vietnam-specific references. They stay in `design/drafts/` for history only and must not be used on the site.

| Ref upload | media_id |
|---|---|
| references/avatar.jpeg (Son's own photo, used with his permission as the mascot reference) | `3848c67c-81a5-4ca4-bf57-e52574a52afc` |

| # | File (design/drafts/) | Model · settings | Refs | Job ID | Cost |
|---|---|---|---|---|---|
| 9 | son-mascot-a-chibi-operator.png | nano_banana_2 · 1k · 1:1 | avatar + ref-02 | `ad05ac0b-0bb3-473a-9f16-5511cf39587f` | 1.5 |
| 10 | son-mascot-b-rush-mode.png | nano_banana_2 · 1k · 1:1 | avatar + ref-04 | `3d6cce95-0db4-4906-8aee-3adafb02d8b3` | 1.5 |
| 11 | son-mascot-c-agent-summoner.png | nano_banana_2 · 1k · 1:1 | avatar + ref-03 | `2adbebe0-8c1c-4dd0-914a-fb14460e9194` | 1.5 |

Shared identity lock in all three prompts: "short dark hair with soft bangs, thin round gold wire-frame glasses, black knit beanie with tiny rainbow embroidery, oversized black hoodie with drawstrings, one white wireless earbud … No text, no logos, no cultural or national symbols."
Option-specific prompt text:
- **A Chibi Operator:** chibi 2.5 heads; peace sign; typing on a floating holographic keyboard; cube-shaped AI agent bot with a cursor face; paper-grey background + peach circle. (Model added garbled annotation text; the final version must say "no text".)
- **B Rush Mode:** ~4 heads; sprinting toward the viewer; glowing stylus + stopwatch; holographic task cards with check marks; speed lines; near-black background with amber/magenta rim light and lime doodles.
- **C Agent Summoner:** ~3 heads; hand in pocket, open palm summoning 3 orbiting bots (paintbrush, camera lens, code brackets); glasses reflect code; paper-grey background + cyan block.
Web copies: `design/preview/assets/son-{a,b,c}.webp` (900px).

## Phase 1 rev 3 — avatar in Son's three reference styles (2026-12-01) · 9 credits (385.54 → 376.54)

Style references (style only; never copy characters, logos, symbols, text or signatures from them). ref1–3 are fan art of an existing franchise; ref6 carries an artist signature.

| Ref | media_id |
|---|---|
| references/Characters/ref1.jpg | `abee8b66-86b3-4524-8665-558e6e3087c6` |
| references/Characters/ref2.jpg | `99fadc60-9ae1-41b1-9f8c-d1211f713209` |
| references/Characters/ref3.jpg | `6a60b8df-b5d8-4654-a48f-ed24783e2b24` |
| references/Characters/ref4.jpg | `7e9bb47f-4ee6-4582-8d57-efb8d63e4570` |
| references/Characters/ref5.jpg | ❌ rejected by Higgsfield content moderation (not usable) |
| references/Characters/ref6.jpg | `4412cb5e-a2cd-4934-8a61-be1c640eb849` |
| references/Characters/ref7.jpg | `af487f78-60d0-4dc1-a675-6fd59aa274bf` |
| references/Characters/ref8.jpg | `944a5a21-b782-4422-8bfa-e8e89be05bc3` |
| references/Characters/ref9.jpg | `7f18f434-fd2d-4279-b057-e590116276bb` |

All jobs: nano_banana_2 · 1k · 3:4 · refs = avatar (`3848c67c-…`) + that style's refs · 1.5 credits each. Prompts share the identity lock (dark hair with soft bangs, round gold wire glasses, black beanie with small rainbow embroidery, oversized black hoodie, white earbud) plus "Do NOT copy any character, logo, text or signature from the style references".

| # | File (design/drafts/) | Style refs | Job ID | Prompt gist |
|---|---|---|---|---|
| 12 | s1a-doodle-cyan.png | ref1–3 | `b581b046-7e73-4f93-84a0-a8e1d382ad0c` | Chibi doodle poster, hands in pocket, "SON" bubble graffiti, cyan background, work doodles, bubbles "RUSH JOB!", "SHIP IT!", "AI POWERED" (one garbled "RISK" bubble to remove in the final) |
| 13 | s1b-doodle-yellow.png | ref1–3 | `65527588-3439-453b-939b-cb70686be5eb` | Same style, peace sign + glowing stylus, "1202" lettering, yellow background, "24H!", "NEW DROP", "LET'S GO!" |
| 14 | s2a-moody-portrait.png | ref4, ref6 | `4f93b483-e70c-4900-9231-36b400eedbc2` | 90s cel half-body portrait, glasses glint, navy/ice blue, red "1202" patch |
| 15 | s2b-techwear-fullbody.png | ref4, ref6 | `cf31f02d-437d-42ec-8df3-973063524a3b` | Full-body techwear coat, giant stylus slung on back, orange/teal brush strokes on paper (model added a katana; remove it in the final) |
| 16 | s3a-chibi-gear.png | ref7–9 | `be0b23b3-926a-4ba1-a9a8-c50df7ae2609` | Chibi game-design sheet, utility vest, orange tech backpack with a robot buddy, peach cloud |
| 17 | s3b-chibi-robot-buddy.png | ref7–9 | `ba17d298-5de0-4eb6-9d12-2d01fdae6e0a` | Chibi + white TV-head robot sidekick, fist bump, dark background with pink glow |
Web copies: `design/preview/assets/son-{1a,1b,2a,2b,3a,3b}.webp`.

## Phase 1 rev 4: chosen mascot 3A + pet assistant (2026-12-01) · 4.5 credits

Model: **seedream_5_5** · 2k · 3:4 · edit of job #16 (`be0b23b3-926a-4ba1-a9a8-c50df7ae2609`, option 3A) as the only reference. Each prompt keeps face, outfit, pose, style and background identical, removes the backpack, antenna and cables, and restyles the shoulder robot as a pet assistant.

| # | File (design/drafts/) | Job ID | Pet |
|---|---|---|---|
| 18 | 3a-pet-1-cat.png | `140e8f39-4c12-4542-b509-bbaf5c4af875` | Round white-orange bot, cat-ear antennas, waving, curly cable tail |
| 19 | 3a-pet-2-puppy.png | `1030a5d9-bc2f-4c7c-95ff-92a453486729` | Chubby puppy-bot, floppy ear panels, leaning on his cheek |
| 20 | 3a-pet-3-helper.png | `4eddb2d0-bb4f-4bb3-a167-fa20aaf7ac1c` | Original bot, bigger, propeller antenna, mini stylus, floating holo checklist |

Use the chosen job ID as the identity reference for every Phase 2 mascot asset (turnaround, expressions, poses, idle loop).
Close-up sheet: `design/drafts/3a-pet-closeups.png` (PIL crop). Web copies: `design/preview/assets/son-p{1,2,3}.webp`.

## Phase 2 — final assets (2026-12-01) · 35.75 credits (372.54 → 336.79)

Identity reference for all mascot finals: job #20 `4eddb2d0-bb4f-4bb3-a167-fa20aaf7ac1c` (3A + P3 Helper-bot).
Source PNGs are not committed (too large); they can be re-downloaded from the job IDs. The web versions are in `assets/web/` (built by `scripts/optimize-assets.py`; demo pairs aligned by `scripts/align-pair.py`) and are copied to `public/assets/` per `docs/ASSETS.md`.

| Output | Model · settings | Job ID | Notes |
|---|---|---|---|
| mascot/son-hero | image_background_remover on #20 | `1be90127-af29-4a9c-b8be-79d9a8c8bd63` | Cutout of the approved P3 image |
| mascot/son-wave | seedream_5_5 · 2k · 3:4 · transparent | `3ca0c4be-6539-47ca-b0fe-41d31a9bff79` | Wave hello, bot waves too |
| mascot/son-celebrate | seedream_5_5 · 2k · 1:1 · transparent | `be9b0164-5660-4432-ae42-35dca1c53a5d` | Jump + fist pump, bot loops |
| mascot/son-rush | seedream_5_5 · 2k · 3:4 · transparent | `29ec85dc-4bbe-4f70-8b52-410e78d222b4` | Sprint with glowing stylus, bot flies along |
| mascot/sheet-turnaround | seedream_5_5 · 2k · 16:9 | `ca3898a5-f105-4b87-8200-880d425b6f43` | Front / side / back |
| mascot/sheet-expressions | seedream_5_5 · 2k · 16:9 | `16eea84f-e345-4576-b392-0f46ff933777` | 6 faces (grin, wink, glint ×2, surprised, sleepy) |
| mascot/bot-idle | seedream_5_5 · 2k · 1:1 · transparent | `4420753e-038c-4cf9-b9ec-365f9c124391` | Helper-bot waving |
| mascot/bot-working | seedream_5_5 · 2k · 1:1 · transparent | `44a9ccb1-74b1-4ac4-a114-23c253e379ad` | Helper-bot ticking a holo checklist |
| mascot/bot-loop-sprite | gpt_image_2_6 · medium · GIF 256² · 12 frames · 80 ms | `21791b04-ca95-442a-bdae-35786d252c65` | Paper background keyed out → 12-frame strip 3072×256 |
| services/mascot | gpt_image_2_6 · high · 2k · 4:3 · ref-03 | `a681d85c-cbd9-4207-8a49-1bb9140d1a97` | Coffee-bean mascot sketch → color → sheet (also cropped into demos/mascot-evo-1..3) |
| services/room | gpt_image_2_6 · high · 2k · 4:3 · ref-03 | `7f067fb5-b9d7-4949-83cf-e238ad7a0759` | Sketch/color diagonal split |
| services/upscale | gpt_image_2_6 · high · 2k · 4:3 · ref-03 | `acbe76d5-2173-41b4-a116-889d29378013` | Old photo + restoring lens |
| services/character | gpt_image_2_6 · high · 2k · 4:3 · ref-01 | `5e7896db-bdfe-49d1-b283-bfeb56b55150` | Original courier-girl OC in HUD stats card (also demos/oc-1) |
| services/web | gpt_image_2_6 · high · 2k · 4:3 · ref #20 | `3f271556-3e33-445b-b089-75d7967bae0b` | Laptop + phone with the mascot, bot with stopwatch |
| demos/room-before | gpt_image_2_6 · medium · 2k · 4:5 | `ab3de71d-3e9b-4820-9813-6378d482f29e` | Plain rental bedroom "client photo" (generated stand-in) |
| demos/room-after-1 (Japandi) | seedream_5_5 edit · 2k | `9648e5bd-ac22-4931-bcfb-4698771015fb` | Centre-cropped to 4:5 to match the before photo |
| demos/room-after-2 (creator den) | seedream_5_5 edit · 2k | `84f6198d-2964-4e8e-bacb-61735d6bda9e` | same |
| demos/room-after-3 (Scandi) | seedream_5_5 edit · 2k | `3aa132fc-8794-4d13-adc7-0f0c708da12e` | same |
| demos/upscale-lo | gpt_image_2_6 · medium · 1k · 1:1 | `7e4d8ca8-7dd8-4180-9bf0-ee08a95ba0f3` | Damaged 1970s seaside-street scan (generated stand-in) |
| demos/upscale-hi | seedream_5_5 edit · 2k (restore) | `843c66ac-61b7-4fd8-b589-4c172260a6ca` | Homography-aligned to the original (813 inliers) |
| demos/oc-2 | gpt_image_2_6 · high · 2k · 4:5 · ref-03 | `bca97cdb-f430-48e9-be67-6e0c420e3403` | Original "Mochi" cloud-spirit VTuber sheet |
| sfx/{don,gogogo,baan,shu,kira,zuba} | gpt_image_2_6 · high · 2k · 3:2 · transparent | `f9d2242c-38ac-4d1d-96f0-4a8e1ffc20d4` | Sheet cut into 6 stickers (400px) |
| brand/og.png | composed in PIL (Anton, JetBrains Mono, Sedgwick Ave Display) + son-hero | — | 1200×630, exact text |
| brand/favicon-32/192, apple-touch-icon | crop of bot-idle head | — | — |
| textures/grain.png | PIL random noise 128² | — | — |

Honesty note: the room photo and the damaged photo are **generated stand-ins** so the demos show the real Seedream edit/restore pipeline. Replace them with real client work (with permission) when available, and label the demos "example" on the site until then.
