# SITEMAP.md — sections, copy draft (EN / VI), CTAs

> Single-page site plus a few routes. EN is the default (`/`), VI lives at `/vi`. Prices are **placeholders**: `$__` marks a number Son must supply.
> Scene column: ☀ day (Direction A), ☾ night (Direction B). See DESIGN.md §1c.

## Routes

| Route | Purpose |
|---|---|
| `/` · `/vi` | One-page storefront (all sections below) |
| `/work/[slug]` · `/vi/work/[slug]` | Case-study page (deep-linkable; also opens as a modal from the grid) |
| `/services/[slug]` | Optional SEO landing per service (Phase 2b; the detail panel is the same component) |
| `/404` | "BIT‑1202 got lost" page with a mascot |
| `/thanks` | Form success fallback (no‑JS submit) |
| `/privacy` | Short privacy note (form data, analytics) |

---

## 00 · Preloader / cut-in ☾ (once per session, ≤2.5s, skippable)

| | EN | VI |
|---|---|---|
| SFX (deco) | ドン! | ドン! |
| Line | 1202 STUDIO PRESENTS | 1202 STUDIO HÂN HẠNH GIỚI THIỆU |
| Skip | Skip ⏭ (also Esc / click / any key) | Bỏ qua ⏭ |

## 01 · Hero ☀

| | EN | VI |
|---|---|---|
| Eyebrow | AI ART & WEB STUDIO — HO CHI MINH CITY | STUDIO AI ART & WEB — TP. HỒ CHÍ MINH |
| Brush line | Hey, I'm **Son** | Chào, mình là **Sơn** |
| Headline | WE DRAW YOUR WORLD. | VẼ NÊN THẾ GIỚI CỦA BẠN. |
| Sub | Mascots, characters, room makeovers, photo restoration and websites, made with AI and finished by hand. High quality, fast, budget‑friendly. | Mascot, nhân vật, thiết kế lại phòng, phục hồi ảnh và website, tạo bằng AI và hoàn thiện thủ công. Chất lượng cao, nhanh, giá dễ chịu. |
| CTA primary | Start a commission → (`#commission`) | Đặt commission → |
| CTA secondary | View work (`#work`) | Xem dự án |
| Annotation (hand) | "same robot, many worlds →" | "một robot, nhiều thế giới →" |
| Stat chips | ⚡ 48h first draft · 🌏 Clients in 6+ countries · ✦ From $__ | ⚡ Bản nháp trong 48h · 🌏 Khách từ 6+ quốc gia · ✦ Từ $__ |

## 02 · Marquee band ☀ (cyan)

`MASCOTS ／ CHARACTERS ／ ROOMS ／ UPSCALE ／ WEBSITES ／` (EN). VI: `MASCOT ／ NHÂN VẬT ／ PHÒNG ／ NÂNG CẤP ẢNH ／ WEBSITE ／`. Decorative copy is `aria-hidden`; a visually-hidden list holds the real text.

## 03 · Services ☀ — "EP.01 / WHAT I MAKE"

Section title: **SERVICES.** / **DỊCH VỤ.** Sub: *Pick a power-up. Every order includes revisions and commercial usage rights.* / *Chọn "kỹ năng" bạn cần. Mọi đơn đều có chỉnh sửa và quyền sử dụng thương mại.*

| # | Card title EN / VI | One-liner EN | One-liner VI | Price | Turnaround | Demo in panel |
|---|---|---|---|---|---|---|
| 01 | AI MASCOT CREATION / TẠO MASCOT AI | A brand mascot with personality: concept, turnaround, expressions, optional animated loop. | Mascot thương hiệu có cá tính: concept, turnaround, biểu cảm, có thể kèm animation lặp. | from $__ | 3–5 days | Evolution scrubber: sketch → color → sheet → GIF |
| 02 | AI ROOM REDECORATION / THIẾT KẾ LẠI PHÒNG | Send a photo of your room, get redesigned renders plus a shopping list (Shopee / Taobao / eBay). | Gửi ảnh phòng, nhận bản thiết kế mới cùng danh sách mua sắm (Shopee / Taobao / eBay). | from $2 / image *(≈$2–5; confirm)* | 24–48h | Before/after drag slider |
| 03 | AI PHOTO UPSCALING / NÂNG CẤP & PHỤC HỒI ẢNH | Upscale and restore low-res or old photos without the plastic look. | Tăng độ phân giải, phục hồi ảnh cũ, mờ mà vẫn tự nhiên. | from $__ | 24h | Zoom-lens compare |
| 04 | AI CHARACTER DESIGN / THIẾT KẾ NHÂN VẬT | Original characters (OCs) for games, VTubers, stories and brands. | Nhân vật gốc (OC) cho game, VTuber, truyện và thương hiệu. | from $__ | 3–7 days | Character-sheet carousel + stats HUD |
| 05 | WEBSITE DEVELOPMENT / PHÁT TRIỂN WEBSITE | Landing pages, portfolios and web apps. You're looking at the proof. | Landing page, portfolio, web app. Trang bạn đang xem chính là minh chứng. | from $__ | 1–3 weeks | Device mockups + live links |

**Detail panel template** (per service): title · demo · *What you get* (deliverables list) · *Turnaround* · *Revisions* (`2 rounds included` / `2 lần chỉnh sửa`) · *From $__* · CTA **"Commission this →" / "Đặt dịch vụ này →"**, which jumps to the form with the service preselected.

Deliverables draft:
- 01 Mascot: 3 concepts → 1 refined; turnaround sheet (front/side/back); 6 expressions; PNG + transparent; optional 2–4s animated loop (GIF/WebP/MP4).
- 02 Room: 2–3 redesigned renders per photo; style board; shopping list with links and estimated total; one free style change.
- 03 Upscale: up to 4× resolution; face/detail restoration; colorization (optional); JPG/PNG/TIFF.
- 04 Character: concept + full-body; turnaround; 4 expressions; color palette; short lore card (stats card); optional VTuber-ready layered PSD (quote).
- 05 Website: design + build (Next.js); responsive; bilingual option; SEO basics; deploy on your domain; 30-day support.

## 04 · Selected Work ☾ — "EP.02 / SELECTED WORK"

| | EN | VI |
|---|---|---|
| Title | SELECTED WORK. | DỰ ÁN TIÊU BIỂU. |
| Filter (stance tabs) | ALL · MASCOTS · CHARACTERS · ROOMS · UPSCALE · WEBSITES | TẤT CẢ · MASCOT · NHÂN VẬT · PHÒNG · ẢNH · WEBSITE |
| Tile meta | `01 · CLIENT / YEAR · SERVICE` + title + ↗ | same |
| Modal | Hero image/video · Brief · What we did · Result (+metric) · Gallery · "Want one like this? →" | "Muốn một bản như thế này? →" |
| Empty filter | BIT‑1202: "Nothing here yet. Be the first!" | "Chưa có dự án nào. Bạn là người đầu tiên nhé!" |

Content: 6–9 items to start (Son to provide; drafts used as placeholders).

## 05 · Process ☾ — "episode list"

Title: **HOW IT WORKS.** / **QUY TRÌNH.**

| Ep | EN title · line | VI title · line | Time |
|---|---|---|---|
| EP.01 | BRIEF: Tell me what you need, share references, pick a budget. | BRIEF: Kể mình nghe nhu cầu, gửi tham khảo, chọn ngân sách. | Day 0 |
| EP.02 | DRAFT: First concepts within 48h, often sooner. | BẢN NHÁP: Concept đầu tiên trong 48h, thường sớm hơn. | Day 1–2 |
| EP.03 | REVISE: Two rounds of changes included. | CHỈNH SỬA: Bao gồm 2 lần chỉnh sửa. | Day 2–5 |
| EP.04 | DELIVER: Final files, usage rights, and a little thank-you. | BÀN GIAO: File hoàn chỉnh, quyền sử dụng và một lời cảm ơn nhỏ. | Final |

## 06 · About ☀

| | EN | VI |
|---|---|---|
| Title | HI, I'M SON. | MÌNH LÀ SƠN. |
| Story | Founder of 1202 Studio in Ho Chi Minh City. Double degree in Electrical Engineering & IT. By day I run an IT company building web apps and digital transformation projects; 1202 Studio is where engineering meets anime-level art, for clients anywhere in the world. | Founder của 1202 Studio tại TP.HCM. Song bằng Kỹ thuật Điện & CNTT. Ban ngày mình điều hành công ty IT làm web app và chuyển đổi số; 1202 Studio là nơi kỹ thuật gặp nghệ thuật anime, phục vụ khách hàng khắp thế giới. |
| Tools row | Higgsfield · GPT Image · Seedream · Kling · Next.js · GSAP · Figma · Photoshop *(confirm)* | same |
| Stats (ScrambleText) | Projects shipped `__` · Countries `__` · Avg. first draft `48h` | Dự án `__` · Quốc gia `__` · Bản nháp `48h` |
| Note (hand) | "engineer brain, anime heart" | "đầu kỹ sư, tim anime" |

## 07 · FAQ ☀

| Q (EN) | Q (VI) | Answer draft (EN), VI to mirror |
|---|---|---|
| How many revisions? | Được chỉnh sửa mấy lần? | Two rounds included; extra rounds from $__ each. |
| How fast is delivery? | Bao lâu thì nhận được? | First draft in 24–48h for most services; see each service for full timing. Rush available. |
| How do I pay? | Thanh toán thế nào? | 50% deposit, 50% on delivery. PayPal / Wise / bank transfer (VN: chuyển khoản, MoMo). *(confirm)* |
| Can I use the art commercially? Who owns AI output? | Tôi có được dùng thương mại không? Bản quyền ảnh AI thuộc về ai? | Yes. You receive full commercial usage rights to final deliverables. Note: in some countries purely AI-generated images may have limited copyright protection; we hand-edit and finish every piece, and we never use your photos to train models. |
| Do you work with references / existing characters? | Có làm theo nhân vật có sẵn không? | Your own characters and brand: yes. We don't recreate copyrighted characters from other franchises. |
| What do you need for room redecoration? | Thiết kế phòng cần gì? | 1–3 well-lit photos, room size, budget and style. Links are suggestions; prices may change. |

## 08 · Commission form ☾ — "EP.04 / START A COMMISSION"

| Field | EN label | VI label | Type |
|---|---|---|---|
| Service | What do you need? | Bạn cần gì? | 5 sticker radio cards (multi-select allowed) |
| Budget | Budget | Ngân sách | Segmented: `< $50` · `$50–150` · `$150–500` · `$500+` · `Not sure` |
| Deadline | Deadline | Hạn chót | Date + "Flexible" checkbox |
| Brief | Tell me about it | Mô tả yêu cầu | Textarea (charge-on-type) |
| References | Reference files (optional) | File tham khảo (không bắt buộc) | Forging dropzone (images/PDF, ≤10 MB each, max 5) |
| Name / Email | Name · Email | Tên · Email | required |
| Contact (opt.) | Discord / Zalo / WhatsApp / Telegram | same | optional |
| Submit | Send it! → (hold-to-charge optional) | Gửi! → | |
| Success | Cut-in toast: "Request received! I'll reply within 24h." + mascot celebration | "Đã nhận yêu cầu! Mình sẽ phản hồi trong 24h." | |
| Error | "Something broke. Email me at __ instead." | "Có lỗi rồi. Gửi email cho mình tại __ nhé." | |

Provider: **TBD (question for Son)**.

## 09 · Footer ☾

`1202 STUDIO.` · tagline "Engineer brain, anime heart." / "Đầu kỹ sư, tim anime." · socials (Instagram, X, Behance, LinkedIn, Facebook, Zalo — confirm) · email · language switch EN/VI (flash-step toggle) · sound toggle · "Built by 1202 Studio" / "Được xây dựng bởi 1202 Studio" · © 2026.
