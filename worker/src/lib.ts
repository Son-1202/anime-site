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

export const SERVICES = ['mascot', 'room', 'upscale', 'character', 'web'] as const;
export const BUDGETS = ['< $25', '$25–75', '$75–200', '$200+', 'Not sure'] as const;
export const SPEEDS = ['standard', 'rush'] as const;
export const MAX_FILES = 5;
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/heic', 'application/pdf'];

export type Commission = {
  services: string[];
  speed: string;
  budget: string;
  deadline: string;
  brief: string;
  name: string;
  email: string;
  contact: string;
};

export const json = (body: unknown, status = 200, headers: HeadersInit = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...headers } });

/** Pure validation, exported for unit tests. Returns the clean record or a list of field errors. */
export function validate(fd: FormData): { ok: true; data: Commission } | { ok: false; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const str = (k: string, max: number) => String(fd.get(k) ?? '').trim().slice(0, max);
  const services = fd.getAll('service').map(String).filter((s) => (SERVICES as readonly string[]).includes(s));
  const speed = str('speed', 20) || 'standard';
  const budget = str('budget', 20);
  const deadline = str('deadline', 10);
  const brief = str('brief', 5000);
  const name = str('name', 120);
  const email = str('email', 200);
  const contact = str('contact', 200);

  if (!services.length) errors.service = 'Pick at least one service.';
  if (!(SPEEDS as readonly string[]).includes(speed)) errors.speed = 'Unknown delivery option.';
  if (budget && !(BUDGETS as readonly string[]).includes(budget)) errors.budget = 'Unknown budget option.';
  if (deadline && !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) errors.deadline = 'Use the date picker.';
  if (brief.length < 10) errors.brief = 'Tell me a bit more (10+ characters).';
  if (!name) errors.name = 'Add your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'Add a valid email.';

  return Object.keys(errors).length
    ? { ok: false, errors }
    : { ok: true, data: { services, speed, budget, deadline, brief, name, email, contact } };
}

/** Validate uploaded files; returns usable File objects or an error string. */
export function checkFiles(fd: FormData): { files: File[]; error?: string } {
  const files = fd.getAll('refs').filter((f): f is File => typeof f === 'object' && f !== null && 'arrayBuffer' in f && (f as File).size > 0);
  if (files.length > MAX_FILES) return { files: [], error: `Up to ${MAX_FILES} files.` };
  for (const f of files) {
    if (f.size > MAX_FILE_BYTES) return { files: [], error: `${f.name} is over 10 MB.` };
    if (!ALLOWED_TYPES.includes(f.type)) return { files: [], error: `${f.name}: images or PDF only.` };
  }
  return { files };
}

const safeName = (n: string) => n.replace(/[^\w.\-]+/g, '_').slice(-80) || 'file';

/** Plain-text email (RFC 5322). Header values are sanitised against CR/LF injection. */
export function buildEmail(env: Pick<Env, 'NOTIFY_FROM' | 'NOTIFY_TO'>, id: string, c: Commission, fileKeys: string[]): string {
  const h = (v: string) => v.replace(/[\r\n]+/g, ' ').trim();
  const subject = `New commission ${id}: ${c.services.join(', ')}${c.speed === 'rush' ? ' [RUSH 12h]' : ''}`;
  const body = [
    `Request ID: ${id}`,
    `Services:   ${c.services.join(', ')}`,
    `Delivery:   ${c.speed === 'rush' ? 'RUSH 12h (+50%)' : 'Standard 24–72h'}`,
    `Budget:     ${c.budget || '—'}`,
    `Deadline:   ${c.deadline || 'flexible'}`,
    `Name:       ${c.name}`,
    `Email:      ${c.email}`,
    `Contact:    ${c.contact || '—'}`,
    '',
    'Brief:',
    c.brief,
    '',
    `Reference files (R2 bucket, prefix ${id}/):`,
    ...(fileKeys.length ? fileKeys.map((k) => `  - ${k}`) : ['  (none)']),
  ].join('\r\n');
  return [
    `From: 1202 Studio Forms <${h(env.NOTIFY_FROM)}>`,
    `To: ${h(env.NOTIFY_TO)}`,
    `Reply-To: ${h(c.name)} <${h(c.email)}>`,
    `Subject: ${h(subject)}`,
    `Message-ID: <${id}@${h(env.NOTIFY_FROM.split('@')[1] ?? 'forms.local')}>`,
    `Date: ${new Date().toUTCString()}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: 8bit',
    '',
    body,
  ].join('\r\n');
}

async function verifyTurnstile(secret: string | undefined, token: string, ip: string | null): Promise<boolean> {
  if (!secret) return true; // not configured (local dev) → skip
  if (!token) return false;
  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
  const j = (await r.json()) as { success?: boolean };
  return !!j.success;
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
  const id = `C${d.toISOString().slice(2, 10).replace(/-/g, '')}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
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

