/**
 * Commission form contract shared by both backends:
 *   - Cloudflare Worker   worker/src/lib.ts                  (target host)
 *   - Vercel route        app/api/commission/route.vercel.ts (interim host)
 * Runtime-neutral: uses only web-standard FormData / File / fetch / crypto.
 */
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

export type FieldErrors = Record<string, string>;

/** Pure validation. Returns the clean record or a list of field errors. */
export function validate(fd: FormData): { ok: true; data: Commission } | { ok: false; errors: FieldErrors } {
  const errors: FieldErrors = {};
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
export function checkFiles(fd: FormData, maxTotalBytes = Infinity): { files: File[]; error?: string } {
  const files = fd
    .getAll('refs')
    .filter((f): f is File => typeof f === 'object' && f !== null && 'arrayBuffer' in f && (f as File).size > 0);
  if (files.length > MAX_FILES) return { files: [], error: `Up to ${MAX_FILES} files.` };
  let total = 0;
  for (const f of files) {
    if (f.size > MAX_FILE_BYTES) return { files: [], error: `${f.name} is over 10 MB.` };
    if (!ALLOWED_TYPES.includes(f.type)) return { files: [], error: `${f.name}: images or PDF only.` };
    total += f.size;
  }
  if (total > maxTotalBytes) {
    return { files: [], error: `Files are too large to upload right now (max ${Math.floor(maxTotalBytes / 1e6)} MB in total). Send the brief without them and email the files instead.` };
  }
  return { files };
}

export const safeName = (n: string) => n.replace(/[^\w.\-]+/g, '_').slice(-80) || 'file';

/** C<yymmdd>-<6 hex>, e.g. C261201-9E2826 */
export function newRequestId(d = new Date()): string {
  return `C${d.toISOString().slice(2, 10).replace(/-/g, '')}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
}

/** Strip CR/LF so values can't inject email headers. */
export const headerSafe = (v: string) => v.replace(/[\r\n]+/g, ' ').trim();

export function emailSubject(id: string, c: Commission): string {
  return headerSafe(`New commission ${id}: ${c.services.join(', ')}${c.speed === 'rush' ? ' [RUSH 12h]' : ''}`);
}

/** Plain-text summary used as the notification email body. */
export function emailText(id: string, c: Commission, fileLines: string[], filesHeading: string): string {
  return [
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
    filesHeading,
    ...(fileLines.length ? fileLines.map((k) => `  - ${k}`) : ['  (none)']),
  ].join('\r\n');
}

/** Cloudflare Turnstile server check. Skipped (true) when no secret is configured. */
export async function verifyTurnstile(secret: string | undefined, token: string, ip: string | null): Promise<boolean> {
  if (!secret) return true;
  if (!token) return false;
  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
  const j = (await r.json()) as { success?: boolean };
  return !!j.success;
}

export const json = (body: unknown, status = 200, headers: HeadersInit = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...headers } });
