/**
 * Commission form contract shared by both backends:
 *   - Cloudflare Worker   worker/src/lib.ts                  (target host)
 *   - Vercel route        app/api/commission/route.vercel.ts (interim host)
 * Runtime-neutral: uses only web-standard FormData / File / fetch / crypto.
 */
import { usd, clampQty, bundledPricing, type Estimate, type Pricing } from './pricing';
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
  /** Quantity per per-unit service (room photos, photos to restore), from form fields `qty_<service>`. */
  qty: Record<string, number>;
  /** Selected add-ons as `<service>:<addon>`, only for services that were picked. */
  addons: string[];
  /** Room redecoration details (empty unless the room service is picked). */
  roomSize: string;
  roomKeep: string;
};

export type FieldErrors = Record<string, string>;

/** Pure validation. Returns the clean record or a list of field errors. `p`: the price list in force (live on Vercel). */
export function validate(fd: FormData, p: Pricing = bundledPricing): { ok: true; data: Commission } | { ok: false; errors: FieldErrors } {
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
  const qty: Record<string, number> = {};
  for (const id of p.UNIT_SERVICES) if (services.includes(id)) qty[id] = clampQty(fd.get(`qty_${id}`) ?? 1);
  const posted = fd.getAll('addon').map(String);
  const addons = p.ADDONS.filter((a) => services.includes(a.service) && posted.includes(a.key)).map((a) => a.key);
  const room = services.includes('room');
  const roomSize = room ? str('room_size', 80) : '';
  const roomKeep = room ? str('room_keep', 500) : '';

  if (!services.length) errors.service = 'Pick at least one service.';
  if (!(SPEEDS as readonly string[]).includes(speed)) errors.speed = 'Unknown delivery option.';
  if (budget && !(BUDGETS as readonly string[]).includes(budget)) errors.budget = 'Unknown budget option.';
  if (deadline && !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) errors.deadline = 'Use the date picker.';
  if (brief.length < 10) errors.brief = 'Tell me a bit more (10+ characters).';
  if (!name) errors.name = 'Add your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'Add a valid email.';

  return Object.keys(errors).length
    ? { ok: false, errors }
    : { ok: true, data: { services, speed, budget, deadline, brief, name, email, contact, qty, addons, roomSize, roomKeep } };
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

/* ---------- direct uploads (Vercel: files go straight to Workdesk, see shared/workdesk.ts) ---------- */

export type UploadMeta = { name: string; type: string; size: number };
export const UPLOAD_ID_RE = /^up_[A-Za-z0-9_-]{6,64}$/;
export const UPLOAD_LOST = "A reference file didn't finish uploading. Please add it again.";

/** Validate the list of files the browser wants upload links for (same limits as checkFiles). */
export function checkUploadMeta(v: unknown): { files: UploadMeta[]; error?: string } {
  if (!Array.isArray(v) || v.length === 0) return { files: [], error: 'No files to upload.' };
  if (v.length > MAX_FILES) return { files: [], error: `Up to ${MAX_FILES} files.` };
  const files: UploadMeta[] = [];
  for (const x of v as Record<string, unknown>[]) {
    const name = typeof x?.name === 'string' ? x.name.replace(/[\r\n]+/g, ' ').trim().slice(-200) : '';
    const type = typeof x?.type === 'string' ? x.type : '';
    const size = Number(x?.size);
    if (!name || !Number.isInteger(size) || size <= 0) return { files: [], error: 'Could not read the file list.' };
    if (size > MAX_FILE_BYTES) return { files: [], error: `${name} is over 10 MB.` };
    if (!ALLOWED_TYPES.includes(type)) return { files: [], error: `${name}: images or PDF only.` };
    files.push({ name, type, size });
  }
  return { files };
}

/** Upload ids (and display names) posted with the form after a direct upload. */
export function checkUploads(fd: FormData): { uploads: { id: string; name: string }[]; error?: string } {
  const ids = fd.getAll('upload').map(String);
  const names = fd.getAll('upload_name').map(String);
  if (ids.length > MAX_FILES) return { uploads: [], error: `Up to ${MAX_FILES} files.` };
  if (ids.some((id) => !UPLOAD_ID_RE.test(id))) return { uploads: [], error: UPLOAD_LOST };
  return { uploads: ids.map((id, i) => ({ id, name: headerSafe(names[i] ?? '').slice(-200) || id })) };
}

export const safeName = (n: string) => n.replace(/[^\w.\-]+/g, '_').slice(-80) || 'file';

/** C<yymmdd>-<6 hex>, e.g. C261201-9E2826 */
export function newRequestId(d = new Date()): string {
  return `C${d.toISOString().slice(2, 10).replace(/-/g, '')}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
}

/** Strip CR/LF so values can't inject email headers. */
export const headerSafe = (v: string) => v.replace(/[\r\n]+/g, ' ').trim();

export const estimateOf = (c: Commission, p: Pricing = bundledPricing): Estimate => p.estimate(c.services, c.speed, c.qty, c.addons);

export function emailSubject(id: string, c: Commission, p: Pricing = bundledPricing): string {
  return headerSafe(`New commission ${id}: ${c.services.join(', ')}${c.speed === 'rush' ? ` [RUSH ${p.catalog.rush.hours}h]` : ''} · est. ${usd(estimateOf(c, p).total)}`);
}

/** Plain-text summary used as the notification email body. */
export function emailText(id: string, c: Commission, fileLines: string[], filesHeading: string, p: Pricing = bundledPricing): string {
  return [
    `Request ID: ${id}`,
    `Services:   ${c.services.join(', ')}`,
    `Delivery:   ${c.speed === 'rush' ? p.RUSH_LABEL.toUpperCase() : 'Standard 24–72h'}`,
    `Budget:     ${c.budget || '—'}`,
    `Deadline:   ${c.deadline || 'flexible'}`,
    `Name:       ${c.name}`,
    `Email:      ${c.email}`,
    `Contact:    ${c.contact || '—'}`,
    ...(c.services.includes('room') ? [`Room size:  ${c.roomSize || '—'}`, `Keep:       ${c.roomKeep || '—'}`] : []),
    '',
    'Estimate (what the client saw):',
    ...p.estimateLines(estimateOf(c, p)),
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

/* ---------- confirmation email to the client ---------- */

const escapeHtml = (v: string) => v.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);
/** First name only, no links: the client's address is unverified, so the email must not echo free text someone could abuse. */
const greetingName = (name: string) => (name.split(/\s+/)[0] ?? '').replace(/[^\p{L}\p{M}'-]/gu, '').slice(0, 30);

export type ClientEmail = { subject: string; text: string; html: string };

/**
 * "Got it" email to the client: request ID, what they picked and the estimate. It deliberately leaves out the brief
 * and any other free text (the address is unverified, so this must not work as a relay for someone else's message).
 */
export function clientEmail(id: string, c: Commission, opts: { replyHours: number; payment: string; site: string }, p: Pricing = bundledPricing): ClientEmail {
  const e = estimateOf(c, p);
  const hi = greetingName(c.name);
  const delivery = c.speed === 'rush' ? p.RUSH_LABEL : 'Standard 24–72h';
  const subject = headerSafe(`Got your request ${id} · 1202 Studio`);
  const text = [
    `Hi${hi ? ` ${hi}` : ''},`,
    '',
    `Thanks for your request. Your reference is ${id}.`,
    `I'll reply within ${opts.replyHours}h with a final quote and any questions. Nothing is charged until you approve it.`,
    '',
    `Services: ${e.lines.map((l) => (l.addon ? `+ ${l.title}` : l.title)).join(', ')}`,
    `Delivery: ${delivery}`,
    `Deadline: ${c.deadline || 'flexible'}`,
    '',
    'Estimate:',
    ...p.estimateLines(e),
    '',
    `Payment after you approve the quote: ${opts.payment}.`,
    'To add files or details, reply to this email.',
    '',
    'Son · 1202 Studio',
    opts.site,
  ].join('\r\n');

  const row = (k: string, v: string, strong = false) =>
    `<tr><td style="padding:6px 0;color:#4a5470">${escapeHtml(k)}</td><td style="padding:6px 0;text-align:right;${strong ? 'font-weight:700;' : ''}">${escapeHtml(v)}</td></tr>`;
  const rows = [
    ...e.lines.map((l) => row(l.unit ? `${l.title} (${l.qty} × ${usd(l.price)})` : l.addon ? `+ ${l.title}` : l.title, usd(l.subtotal))),
    ...(e.bulk ? [row('Bulk discount', `−${usd(-e.bulk)}`)] : []),
    ...(e.rush ? [row(`Rush ${p.catalog.rush.hours}h`, `+${usd(e.rush)}`)] : []),
    ...(e.minimum ? [row(`Minimum order ${usd(p.MIN_ORDER)}`, `+${usd(e.minimum)}`)] : []),
    row('Estimate', usd(e.total), true),
  ].join('');
  const html = `<!doctype html><html><body style="margin:0;background:#e4e6e1;font-family:Arial,Helvetica,sans-serif;color:#1b2440">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#e4e6e1;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#f2f3ef;border:2px solid #1b2440;padding:24px">
<tr><td style="font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:#c2185b;font-weight:700">Request received</td></tr>
<tr><td style="padding:8px 0 4px;font-size:24px;font-weight:700">${escapeHtml(id)}</td></tr>
<tr><td style="padding:8px 0 16px;font-size:15px;line-height:1.5">Hi${hi ? ` ${escapeHtml(hi)}` : ''}, thanks for your request. I'll reply within ${opts.replyHours}h with a final quote and any questions. Nothing is charged until you approve it.</td></tr>
<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:15px;border-top:1px solid #c9ccc4;border-bottom:1px solid #c9ccc4">${rows}</table></td></tr>
<tr><td style="padding:12px 0 0;font-size:13px;color:#4a5470;line-height:1.5">Delivery: ${escapeHtml(delivery)} · Deadline: ${escapeHtml(c.deadline || 'flexible')}<br>Estimates use the "from" prices on the site; the final quote may differ once I've read your brief.<br>Payment after you approve the quote: ${escapeHtml(opts.payment)}.</td></tr>
<tr><td style="padding:16px 0 0;font-size:15px">To add files or details, just reply to this email.<br><br>Son · <a href="${escapeHtml(opts.site)}" style="color:#c2185b">1202 Studio</a></td></tr>
</table></td></tr></table></body></html>`;
  return { subject, text, html };
}
