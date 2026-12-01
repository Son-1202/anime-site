# Commission API (Cloudflare Worker)

One Worker serves the whole site:
- **Static pages:** the Next.js export in `./out`, served through the `ASSETS` binding.
- **Form API:** `POST /api/commission`.

Config: `/wrangler.jsonc` · code: `worker/src/` · DB schema: `worker/schema.sql`.

## What a submission does
1. **Honeypot.** If the hidden `website` field is filled, the Worker returns a fake success and stores nothing.
2. **Validation.** At least one service; speed `standard|rush`; a known budget; a `YYYY-MM-DD` deadline; a brief of at least 10 characters; a name; a valid email.
3. **Files.** Up to 5, each ≤10 MB, images or PDF only.
4. **Rate limit.** 5 requests per minute per IP.
5. **Turnstile check.** Skipped when `TURNSTILE_SECRET` is not set (local dev only).
6. **Storage.** Files go to R2 under `<id>/…`, and a row goes into D1 `commissions`.
7. **Notification.** An email goes to `NOTIFY_TO` via Email Routing, and an optional POST goes to `AGENT_WEBHOOK_URL`, the hook for your agent pipeline. If a notification fails, the client still gets a success, because the request is already stored.
8. **Response.** `{ ok: true, id: "C261201-9E2826" }`. On errors: `422 { errors: { field: msg } }`, plus 403, 413, 415 or 429.
9. **Cleanup.** A daily cron deletes reference files older than 90 days, as promised on `/privacy`.

## Form contract (what the site posts)
`multipart/form-data` with these fields: `service` (repeatable: `mascot|room|upscale|character|web`), `speed`, `budget`, `deadline`, `brief`, `name`, `email`, `contact`, `refs` (files, repeatable), `website` (honeypot, must be empty), and `cf-turnstile-response` (added by the Turnstile widget).

## Local dev
```bash
cd worker && npm install
```
```bash
npx wrangler d1 execute commissions --local -c ../wrangler.jsonc --file=schema.sql
```
```bash
npm run dev
```
The dev server runs on http://localhost:8787 and serves `../out`, so build the site first. Locally, R2, D1 and email are simulated: emails are written to `.eml` files and the path is printed in the log.

Checks:
```bash
npm run typecheck && npm test
```

## One-time Cloudflare setup (with Son)
1. Buy the domain in Cloudflare Registrar. Then turn on **Email Routing** and verify `son@1202design.com` as a destination address.
2. Create the D1 database, copy the printed `database_id` into `wrangler.jsonc`, then apply the schema:
   ```bash
   npx wrangler d1 create commissions
   ```
   ```bash
   npx wrangler d1 execute commissions --remote -c ../wrangler.jsonc --file=schema.sql
   ```
3. Create the R2 bucket:
   ```bash
   npx wrangler r2 bucket create commission-refs
   ```
4. **Turnstile:** create a widget for the domain. Put the *site key* in the site env (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`), then store the secret:
   ```bash
   npx wrangler secret put TURNSTILE_SECRET -c ../wrangler.jsonc
   ```
5. Set `NOTIFY_FROM` to `forms@<your-domain>` in `wrangler.jsonc`. It must be on the Email Routing domain.
6. Optional agent hook:
   ```bash
   npx wrangler secret put AGENT_WEBHOOK_URL -c ../wrangler.jsonc
   ```
7. Deploy, from the repo root after `npm run build` has produced `out/`:
   ```bash
   npx wrangler deploy -c wrangler.jsonc
   ```
8. Turn on **Web Analytics** for the domain in the Cloudflare dashboard.

Never commit secrets. Only the placeholder IDs and public vars live in `wrangler.jsonc`.
