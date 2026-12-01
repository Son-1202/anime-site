/**
 * 1202 Studio — Worker entry: static site (env.ASSETS) + POST /api/commission.
 * All logic lives in lib.ts (workerd only allows handler exports from the entry module).
 */
import { handleCommission, json, type Env } from './lib';

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === '/api/commission' || url.pathname === '/api/commission/') return handleCommission(req, env);
    if (url.pathname.startsWith('/api/')) return json({ ok: false, error: 'Not found' }, 404);
    return env.ASSETS.fetch(req);
  },
  /** Daily cron: delete reference files older than 90 days (privacy policy promise). */
  async scheduled(_e: ScheduledController, env: Env): Promise<void> {
    const cutoff = Date.now() - 90 * 24 * 3600 * 1000;
    let cursor: string | undefined;
    do {
      const list = await env.REFS.list({ cursor, limit: 1000 });
      const old = list.objects.filter((o) => o.uploaded.getTime() < cutoff).map((o) => o.key);
      if (old.length) await env.REFS.delete(old);
      cursor = list.truncated ? list.cursor : undefined;
    } while (cursor);
  },
} satisfies ExportedHandler<Env>;
