# Launch checklist: what Son needs to fill in or do

## 1. Content (edit JSON, no code)
- [ ] `content/work.json`: replace the 8 sample tiles with 6–9 real projects (image, title, client/year, service, short result). Drop files into `public/assets/work/`.
- [ ] `content/site.json`:
  - [ ] Set `url` to the new domain.
  - [ ] Add the real X and Instagram profile links.
  - [ ] Confirm the email `son@1202design.com`.
- [ ] `content/services.json`: prices are set to the approved values. Edit there if they change.
- [ ] About stats (jobs shipped, average delivery, repeat clients): replace the "00" placeholders.
- [ ] `public/robots.txt` and the sitemap: set the domain (currently `https://1202design.com`).
- [ ] Room and photo demos use generated stand-ins labelled "Example". Swap in real client work once you have permission.

## 1b. Interim: Vercel (now)
- [ ] Follow `docs/DEPLOY_VERCEL.md`: a Resend account with son@1202design.com → API key → import the repo on Vercel with `RESEND_API_KEY` → deploy → send a test request.

## 2. Cloudflare (once, about 30 min, together)
- [ ] Create a Cloudflare account and turn on 2FA.
- [ ] Buy the domain in Cloudflare Registrar.
- [ ] Turn on Email Routing and verify `son@1202design.com`.
- [ ] Create the D1 database `commissions`, put its ID in `wrangler.jsonc`, and apply `worker/schema.sql`.
- [ ] Create the R2 bucket `commission-refs`.
- [ ] Create a Turnstile widget:
  - [ ] Site key → `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, set when building.
  - [ ] Secret → `wrangler secret put TURNSTILE_SECRET`.
- [ ] Set `NOTIFY_FROM` to `forms@<domain>` in `wrangler.jsonc`.
- [ ] Optional: set an `AGENT_WEBHOOK_URL` secret so your agent pipeline receives each request.
- [ ] Turn on Web Analytics.
- [ ] Deploy:
  ```bash
  npm run build
  ```
  ```bash
  npx wrangler deploy -c wrangler.jsonc
  ```

Step-by-step commands: `worker/README.md`.

## 3. Before going public
- [ ] Check the site on your iPhone/Safari, Firefox and an Android phone (see `docs/QA.md`, "Not yet tested").
- [ ] Send a real test commission and confirm the email arrives.
- [ ] Read `/privacy`: references are deleted after 90 days, and analytics are cookieless.
- [ ] Decide whether the opening cut-in should play on phones. With it, mobile Lighthouse is ≈82; without it, ≈90.
