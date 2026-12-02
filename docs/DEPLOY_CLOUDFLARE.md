# Deploy on Cloudflare (final hosting, 1202studio.com)

Cloudflare builds and deploys the site from GitHub on every push to `main` (Workers Builds).

## Already created (2026-12-02)
- Domain **1202studio.com** (Cloudflare Registrar), Email Routing on, destination son@1202design.com verified.
- D1 database `commissions` (`0d7839ad-cad1-4be9-a9ad-06dc3335473e`, schema applied), R2 bucket `commission-refs`.
- Turnstile widget "1202studio.com commission form" (site key in `next.config.ts`; secret goes in the Worker secret `TURNSTILE_SECRET`).
- `wrangler.jsonc`: Worker `studio-1202` on the custom domain `1202studio.com`, sender `forms@1202studio.com`.

## Connect the repo (once)
Cloudflare dashboard → **Workers & Pages → Create → Import a repository** → GitHub → `Son-1202/anime-site`.

| Setting | Value |
|---|---|
| Project / Worker name | `studio-1202` (must match `wrangler.jsonc`) |
| Production branch | `main` |
| Build command | `npm ci && npm run build` |
| Deploy command | `cd worker && npm ci && npm run deploy` |
| Root directory | leave empty |

Why not deploy from a cloud session: the session's network proxy replaces the `Authorization` header on
api.cloudflare.com, which breaks wrangler's static-asset upload (it authenticates with a one-time upload token).
API calls that use the account token itself (D1, R2, secrets, DNS) work fine from a session.

## Later
- Retire Vercel once 1202studio.com is verified: delete the Vercel project. `route.vercel.ts` is ignored by this build.
- Optional: `AGENT_WEBHOOK_URL` as a Worker secret for the agent pipeline.
