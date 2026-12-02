# Dry run: 8 test orders (2026-12-02)

Internal test only. Fictional clients ordered every service through the commission form; each job was fulfilled
to the deliverables on the site, rated by its client, and turned into fixes. Sample tiles stay unchanged.
Full report with deliveries (private): https://claude.ai/artifact/8hjP46YJfk8V5fk2MGujd3

## How it ran
- Form: the live site's Turnstile host is unreachable from the cloud test machine, so orders went through the same
  form UI and `route.vercel.ts` on a local Vercel-mode build (`next start`), with `RESEND_API_URL` pointed at a
  capture server. 8/8 accepted with request IDs; rush flag, reply-to and 5 attachments verified in the payloads.
- Fulfilment: Higgsfield (nano_banana_2 for concepts and stand-in client photos, seedream_5_5 for edits, restores
  and transparent PNGs, bytedance upscaler once for comparison). 66 credits (336.79 → 270.79), cap was 80.

## Orders
| # | Service | Bills | Credits | Rating | Main issue |
|---|---|---|---|---|---|
| O1 Kumo Coffee | Mascot | $49 | 7.5 | 4 | Wants SVG for cup printing |
| O2 Bytewise | Mascot, rush | $73.50 | 4.5 | 4 | Emoji mush at 32px; didn't know rush total |
| O3 VTuber | Character | $39 | 4.5 | 4 | Fake lettering on concept; no answer for layered PSD quote |
| O4 Dune Post | Character | $39 | 6 | 3 | Back view puts the mech arm on the wrong side, twice |
| O5 Studio apt | Room ×2 photos | $6 | 7.5 | 4 | First renders used a double bed that won't fit |
| O6 Gaming | Room ×1 photo | $3 | 4.5 | 4 | Two options changed "keep" items |
| O7 Old photos | Upscale ×11, bulk | $26.40 | 20 | 3 | AI restore alters faces/framing; 1 child photo blocked |
| O8 Lửa Ramen | Landing page | $199 | 1.5 | 5 | Needs to edit dates monthly |

## Fixes, by priority
1. **Decided 2026-12-02: no faithful mode** (Son). Was: photo restore: offer Faithful (upscale + clean-up) vs Full restore (AI repaint); client approves one before the batch.
2. **High:** state that some photos of children can't be AI-processed; check uploads at intake.
3. **High:** character QA: check left/right details across views; budget manual paint-over.
4. **Done 2026-12-02:** show an estimated price in the form, the success message and the email; send the client a confirmation email.
5. **Done 2026-12-02 (awaiting approval):** reprice rooms per photo (e.g. $9 with 2 renders) and sell the shopping list as an add-on; ask room size and must-keep items.
6. **Medium:** repeat the client's keep-list in every room prompt and check each render against it.
7. **Decided 2026-12-02:** VTuber layered-file line removed from the character service. Colorization still unpriced.
8. **Low:** SVG trace extra for print; preview emoji at 32/64px; "no lettering" in character prompts; ship sites with editable monthly content.
