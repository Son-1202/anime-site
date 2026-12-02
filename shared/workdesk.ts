/**
 * Forward a validated order to Workdesk (workdesk.1202studio.com/api/intake), the internal order desk.
 * Contract: Son-1202/workdesk docs/INTAKE.md. Multipart with the same field names as the site form plus
 * `request_id` (idempotent: a retry returns 200 created:false), signed with HMAC-SHA256:
 *   X-Workdesk-Timestamp: <unix s>
 *   X-Workdesk-Signature: sha256=hex(HMAC(secret, `${ts}.${hex(SHA256(body bytes))}`))
 * Best effort: callers log failures; the notification email remains the fallback record.
 */
import type { Commission } from './commission';

const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

async function hmacHex(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data)));
}

export function workdeskForm(id: string, c: Commission, files: File[], ip: string | null): FormData {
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
  return fd;
}

export type WorkdeskResult = { ok: boolean; status: number; created?: boolean; error?: string };

export async function sendToWorkdesk(
  opts: { url: string; secret: string; timeoutMs?: number },
  id: string,
  c: Commission,
  files: File[],
  ip: string | null,
): Promise<WorkdeskResult> {
  try {
    // Serialise once so the signature covers exactly the bytes that are sent.
    const req = new Request(opts.url, { method: 'POST', body: workdeskForm(id, c, files, ip) });
    const body = await req.arrayBuffer();
    const ts = Math.floor(Date.now() / 1000);
    const sig = await hmacHex(opts.secret, `${ts}.${hex(await crypto.subtle.digest('SHA-256', body))}`);
    const res = await fetch(opts.url, {
      method: 'POST',
      body,
      headers: {
        'content-type': req.headers.get('content-type') ?? 'multipart/form-data',
        'x-workdesk-timestamp': String(ts),
        'x-workdesk-signature': `sha256=${sig}`,
      },
      signal: AbortSignal.timeout(opts.timeoutMs ?? 8000),
    });
    const j = (await res.json().catch(() => ({}))) as { created?: boolean; error?: string };
    return { ok: res.ok, status: res.status, created: j.created, error: res.ok ? undefined : (j.error ?? `HTTP ${res.status}`) };
  } catch (e) {
    return { ok: false, status: 0, error: e instanceof Error ? e.message : String(e) };
  }
}
