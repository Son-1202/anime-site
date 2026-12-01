/**
 * 1202 Studio — commission form API logic (imported by index.ts).
 * Kept out of the entry module: workerd treats every named export of the entry as an entrypoint.
 * + static site host (Cloudflare Workers).
 *
 * Routes
 *   POST /api/commission  multipart/form-data from the site's form
 *   *                      everything else is served from the static export (env.ASSETS)
 *
 * Flow for a submission:
 *   honeypot → field validation → rate limit → Turnstile → files to R2 → row in D1
 *   → notification email to the studio (Email Routing send_email) → optional agent webhook
 *
 * Secrets / vars (see wrangler.toml and README):
 *   TURNSTILE_SECRET (secret)   NOTIFY_FROM, NOTIFY_TO (vars)   AGENT_WEBHOOK_URL (secret, optional)
 */
import { EmailMessage } from 'cloudflare:email';
import {
  validate, checkFiles, json, safeName, newRequestId, headerSafe, emailSubject, emailText, verifyTurnstile,
  MAX_FILES, MAX_FILE_BYTES,
  type Commission,
} from '../../shared/commission';

export interface Env {
  ASSETS: Fetcher;
  REFS: R2Bucket;
  DB: D1Database;
  EMAIL: SendEmail;
  RATE_LIMITER?: RateLimit;
  TURNSTILE_SECRET?: string;
  NOTIFY_FROM: string;
  NOTIFY_TO: string;
  AGENT_WEBHOOK_URL?: string;
  ALLOWED_ORIGINS?: string; // comma-separated; empty = same-origin only
}

export {
  SERVICES, BUDGETS, SPEEDS, MAX_FILES, MAX_FILE_BYTES, ALLOWED_TYPES, validate, checkFiles, json,
} from '../../shared/commission';
export type { Commission } from '../../shared/commission';

/** Raw RFC 5322 message for the Email Routing send_email binding. */
export function buildEmail(env: Pick<Env, 'NOTIFY_FROM' | 'NOTIFY_TO'>, id: string, c: Commission, fileKeys: string[]): string {
  const h = headerSafe;
  return [
    `From: 1202 Studio Forms <${h(env.NOTIFY_FROM)}>`,
    `To: ${h(env.NOTIFY_TO)}`,
    `Reply-To: ${h(c.name)} <${h(c.email)}>`,
    `Subject: ${emailSubject(id, c)}`,
    `Message-ID: <${id}@${h(env.NOTIFY_FROM.split('@')[1] ?? 'forms.local')}>`,
    `Date: ${new Date().toUTCString()}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: 8bit',
    '',
    emailText(id, c, fileKeys, `Reference files (R2 bucket, prefix ${id}/):`),
  ].join('\r\n');
}

function corsHeaders(req: Request, env: Env): Record<string, string> {
  const origin = req.headers.get('origin');
  const allowed = (env.ALLOWED_ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  if (origin && allowed.includes(origin)) return { 'access-control-allow-origin': origin, vary: 'origin' };
  return {};
}

export async function handleCommission(req: Request, env: Env): Promise<Response> {
  const cors = corsHeaders(req, env);
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { ...cors, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type' } });
  }
  if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405, cors);
  const ct = req.headers.get('content-type') ?? '';
  if (!ct.includes('multipart/form-data') && !ct.includes('application/x-www-form-urlencoded')) {
    return json({ ok: false, error: 'Unsupported content type' }, 415, cors);
  }
  const len = Number(req.headers.get('content-length') ?? '0');
  if (len > MAX_FILES * MAX_FILE_BYTES + 1_000_000) return json({ ok: false, error: 'Upload too large' }, 413, cors);

  let fd: FormData;
  try { fd = await req.formData(); } catch { return json({ ok: false, error: 'Could not read the form' }, 400, cors); }

  // Honeypot: real users never fill "website". Pretend success so bots learn nothing.
  if (String(fd.get('website') ?? '').trim()) return json({ ok: true, id: 'ok' }, 200, cors);

  const v = validate(fd);
  if (!v.ok) return json({ ok: false, errors: v.errors }, 422, cors);
  const f = checkFiles(fd);
  if (f.error) return json({ ok: false, errors: { refs: f.error } }, 422, cors);

  const ip = req.headers.get('cf-connecting-ip');
  if (env.RATE_LIMITER) {
    const { success } = await env.RATE_LIMITER.limit({ key: ip ?? 'anon' });
    if (!success) return json({ ok: false, error: 'Too many requests, try again in a minute.' }, 429, cors);
  }
  if (!(await verifyTurnstile(env.TURNSTILE_SECRET, String(fd.get('cf-turnstile-response') ?? ''), ip))) {
    return json({ ok: false, error: 'Spam check failed. Please reload and try again.' }, 403, cors);
  }

  const d = new Date();
  const id = newRequestId(d);
  const keys: string[] = [];
  for (const file of f.files) {
    const key = `${id}/${keys.length + 1}-${safeName(file.name)}`;
    await env.REFS.put(key, file.stream(), { httpMetadata: { contentType: file.type }, customMetadata: { original: file.name.slice(0, 200) } });
    keys.push(key);
  }
  const c = v.data;
  await env.DB.prepare(
    `INSERT INTO commissions (id, created_at, services, speed, budget, deadline, brief, name, email, contact, files, ip, status)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, 'new')`
  ).bind(id, d.toISOString(), c.services.join(','), c.speed, c.budget, c.deadline, c.brief, c.name, c.email, c.contact, JSON.stringify(keys), ip ?? '').run();

  // Notifications must not fail the user's submission: the request is already stored.
  const notify: Promise<unknown>[] = [];
  try {
    notify.push(env.EMAIL.send(new EmailMessage(env.NOTIFY_FROM, env.NOTIFY_TO, buildEmail(env, id, c, keys))));
  } catch (e) { console.error('email build failed', e); }
  if (env.AGENT_WEBHOOK_URL) {
    notify.push(fetch(env.AGENT_WEBHOOK_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, ...c, files: keys }) }));
  }
  const results = await Promise.allSettled(notify);
  results.forEach((r) => r.status === 'rejected' && console.error('notify failed', r.reason));

  return json({ ok: true, id }, 200, cors);
}

