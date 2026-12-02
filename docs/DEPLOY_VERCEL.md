# Deploy on Vercel (interim, until Cloudflare is ready)

The same code deploys to both hosts. `next.config.ts` detects Vercel (`VERCEL=1`) and switches modes:

| | Vercel (now) | Cloudflare (later, the target) |
|---|---|---|
| Build | Normal Next.js build | Static export → `out/` |
| Form API | `app/api/commission/route.vercel.ts` (Vercel Function) | `worker/` (Cloudflare Worker) |
| Request record | The notification email, with reference files attached | D1 row + R2 files + email |
| Email sending | Resend (free tier) | Cloudflare Email Routing |
| Upload limit | **4 MB total** (Vercel caps request bodies at 4.5 MB) | 5 × 10 MB |
| Spam check | Honeypot; Turnstile once keys exist | Honeypot + rate limit + Turnstile |
| Analytics | None (privacy page says so) | Cloudflare Web Analytics |

The privacy page text changes with the host automatically.

## One-time setup (about 10 minutes)

1. **Resend** (sends you the form emails): sign up at resend.com **with son@1202design.com**. Until a domain is verified, Resend only delivers to the account's own address, which is exactly what we need. Then create an API key: *API Keys → Create*, with *Sending access* permission.
2. **Vercel**: go to vercel.com/new and choose *Import Git Repository*, then select `son-1202/anime-site`. If you're asked to install the Vercel GitHub app, allow access to this repo.
   - Framework preset: **Next.js** (auto-detected). Keep the default build settings and root directory.
   - **Environment Variables:** add `RESEND_API_KEY` = the key from step 1.
   - Optional variables:
     - `NOTIFY_TO` (defaults to son@1202design.com).
     - `RESEND_FROM` (e.g. `1202 Studio <forms@1202studio.com>` once the domain is verified in Resend). While it is set, each client also gets a "Got your request" email with their request ID and the price estimate; set `CLIENT_CONFIRM=0` to turn that off.
     - `TURNSTILE_SECRET` (the site key lives in `lib/turnstile-hosts.ts`).
     - `AGENT_WEBHOOK_URL`.
   - Click **Deploy**.
3. **Production branch:** `main` (Vercel's default). `vercel.json` pins the framework to Next.js; if the dashboard ever shows a 404 with only `/robots.txt` working, check *Settings → Build and Deployment → Framework Preset* = Next.js and that *Output Directory* has no override.
4. Test it: open the URL, send a real request through **SEND IT!**, and check son@1202design.com for the email.

If `RESEND_API_KEY` is missing, the form shows "The form is offline right now. Please email me instead." with your email link, so nobody hits a dead end.

## Moving to Cloudflare later
No code changes are needed:
1. Follow `worker/README.md` and `docs/LAUNCH_CHECKLIST.md` §2.
2. Point the domain at Cloudflare.
3. Delete the Vercel project.

`route.vercel.ts` is simply ignored by the Cloudflare build.

## Local commands
```bash
npm run build
```
```bash
DEPLOY_TARGET=vercel npx next build
```
```bash
RESEND_API_KEY=… DEPLOY_TARGET=vercel npx next start
```
The first command does the Cloudflare static export to `out/`, the second a Vercel-mode build, and the third runs the Vercel mode locally.
