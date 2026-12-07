/**
 * Forward a validated order to Workdesk (workdesk.1202studio.com/api/intake), the internal order desk.
 * Contract: Son-1202/workdesk docs/INTAKE.md. Multipart with the same field names as the site form plus
 * `request_id` (idempotent: a retry returns 200 created:false), signed with HMAC-SHA256:
 *   X-Workdesk-Timestamp: <unix s>
 *   X-Workdesk-Signature: sha256=hex(HMAC(secret, `${ts}.${hex(SHA256(body bytes))}`))
 * Best effort: callers log failures; the notification email remains the fallback record.
 */
import type { Commission, UploadMeta } from './commission';

const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

async function hmacHex(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data)));
}

/** X-Workdesk-Timestamp + X-Workdesk-Signature for these exact body bytes. */
async function signed(secret: string, body: ArrayBuffer): Promise<Record<string, string>> {
  const ts = Math.floor(Date.now() / 1000);
  const sig = await hmacHex(secret, `${ts}.${hex(await crypto.subtle.digest('SHA-256', body))}`);
  return { 'x-workdesk-timestamp': String(ts), 'x-workdesk-signature': `sha256=${sig}` };
}

export function workdeskForm(id: string, c: Commission, files: File[], ip: string | null, uploadIds: string[] = []): FormData {
  const fd = new FormData();
  fd.append('request_id', id);
  for (const s of c.services) fd.append('service', s);
  for (const [s, n] of Object.entries(c.qty)) fd.append(`qty_${s}`, String(n));
  for (const a of c.addons) fd.append('addon', a);
  fd.append('speed', c.speed);
  fd.append('budget', c.budget);
  fd.append('deadline', c.deadline);
  fd.append('brief', c.brief);
  fd.append('name', c.name);
  fd.append('email', c.email);
  fd.append('contact', c.contact);
  fd.append('room_size', c.roomSize);
  fd.append('room_keep', c.roomKeep);
  if (ip) fd.append('ip', ip);
  for (const f of files) fd.append('refs', f, f.name);
  for (const u of uploadIds) fd.append('upload', u);
  return fd;
}

export type WorkdeskResult = { ok: boolean; status: number; created?: boolean; error?: string; errors?: Record<string, string> };

export async function sendToWorkdesk(
  opts: { url: string; secret: string; timeoutMs?: number },
  id: string,
  c: Commission,
  files: File[],
  ip: string | null,
  uploadIds: string[] = [],
): Promise<WorkdeskResult> {
  try {
    // Serialise once so the signature covers exactly the bytes that are sent.
    const req = new Request(opts.url, { method: 'POST', body: workdeskForm(id, c, files, ip, uploadIds) });
    const body = await req.arrayBuffer();
    const res = await fetch(opts.url, {
      method: 'POST',
      body,
      headers: { 'content-type': req.headers.get('content-type') ?? 'multipart/form-data', ...(await signed(opts.secret, body)) },
      signal: AbortSignal.timeout(opts.timeoutMs ?? 8000),
    });
    const j = (await res.json().catch(() => ({}))) as { created?: boolean; error?: string; errors?: Record<string, string> };
    return { ok: res.ok, status: res.status, created: j.created, errors: j.errors, error: res.ok ? undefined : (j.error ?? `HTTP ${res.status}`) };
  } catch (e) {
    return { ok: false, status: 0, error: e instanceof Error ? e.message : String(e) };
  }
}

/* ---------- direct uploads (contract: Son-1202/workdesk docs/INTAKE.md) ---------- */

/** POST <intake>/uploads: the minting endpoint sits next to the intake URL. */
export const uploadsUrl = (intakeUrl: string) => `${intakeUrl.replace(/\/+$/, '')}/uploads`;

export type UploadTicket = { id: string; url: string; expires_at?: string };
export type MintResult =
  | { ok: true; uploads: UploadTicket[] }
  | { ok: false; status: number; error?: string; errors?: Record<string, string> };

/**
 * Ask Workdesk for one-time upload links, one per file, in the same order. The browser then PUTs each file straight
 * to Workdesk, so the files never pass through this (size-limited) function. Signed with the intake secret.
 */
export async function mintUploads(
  opts: { url: string; secret: string; timeoutMs?: number },
  files: UploadMeta[],
  ip: string | null,
): Promise<MintResult> {
  try {
    const body = new TextEncoder().encode(JSON.stringify({ files, ip })).buffer as ArrayBuffer;
    const res = await fetch(uploadsUrl(opts.url), {
      method: 'POST',
      body,
      headers: { 'content-type': 'application/json', ...(await signed(opts.secret, body)) },
      signal: AbortSignal.timeout(opts.timeoutMs ?? 8000),
    });
    const j = (await res.json().catch(() => ({}))) as { uploads?: UploadTicket[]; error?: string; errors?: Record<string, string> };
    const uploads = Array.isArray(j.uploads) ? j.uploads.filter((u) => typeof u?.id === 'string' && typeof u?.url === 'string') : [];
    if (res.ok && uploads.length === files.length) return { ok: true, uploads };
    return { ok: false, status: res.ok ? 502 : res.status, errors: j.errors, error: j.error ?? `HTTP ${res.status}` };
  } catch (e) {
    return { ok: false, status: 0, error: e instanceof Error ? e.message : String(e) };
  }
}
