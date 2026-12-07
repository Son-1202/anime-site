/**
 * Vercel only (see next.config.ts): hands the browser one-time upload links for its reference files.
 *
 * Vercel Functions refuse request bodies over ~4.5 MB, so on Vercel the form does not post files here. Instead:
 *   1. the browser POSTs the file list ({files:[{name,type,size}]}) to this route,
 *   2. this route asks Workdesk for one upload link per file (signed with WORKDESK_INTAKE_SECRET),
 *   3. the browser PUTs each file straight to Workdesk, then posts the form with the upload ids only.
 * Contract: Son-1202/workdesk docs/INTAKE.md. Env: WORKDESK_INTAKE_URL + WORKDESK_INTAKE_SECRET.
 */
import { checkUploadMeta, json } from '@/shared/commission';
import { mintUploads } from '@/shared/workdesk';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 15;

const OFFLINE = 'File uploads are unavailable right now. Send the brief without files, then email them to me.';

export async function POST(req: Request): Promise<Response> {
  const url = process.env.WORKDESK_INTAKE_URL;
  const secret = process.env.WORKDESK_INTAKE_SECRET;
  if (!url || !secret) return json({ ok: false, error: OFFLINE }, 503);

  // Same-origin only: the page that asks must be this site.
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? '';
  const origin = req.headers.get('origin');
  if (origin) {
    let ok = false;
    try {
      ok = new URL(origin).host === host;
    } catch {
      ok = false;
    }
    if (!ok) return json({ ok: false, error: 'Not allowed' }, 403);
  }
  if (Number(req.headers.get('content-length') ?? '0') > 20_000) return json({ ok: false, error: 'Could not read the file list' }, 413);

  let body: { files?: unknown };
  try {
    body = (await req.json()) as { files?: unknown };
  } catch {
    return json({ ok: false, error: 'Could not read the file list' }, 400);
  }
  const m = checkUploadMeta(body?.files);
  if (m.error) return json({ ok: false, errors: { refs: m.error } }, 422);

  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || null;
  const r = await mintUploads({ url, secret }, m.files, ip);
  if (r.ok) return json({ ok: true, uploads: r.uploads.map((u) => ({ id: u.id, url: u.url })) }, 201);
  if (r.status === 422 && r.errors?.refs) return json({ ok: false, errors: { refs: r.errors.refs } }, 422);
  if (r.status === 429) {
    return json({ ok: false, error: 'Too many uploads from your connection in the last hour. Try again later, or email the files to me.' }, 429);
  }
  console.error('upload links failed', r.status, r.error);
  return json({ ok: false, error: OFFLINE }, 503);
}

export function GET(): Response {
  return json({ ok: false, error: 'Method not allowed' }, 405);
}
