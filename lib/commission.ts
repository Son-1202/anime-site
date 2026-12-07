'use client';
// POST the commission form to the Cloudflare Worker (worker/src/index.ts) as multipart/form-data.
// XMLHttpRequest instead of fetch so upload progress can drive <sakuga-progress>.
// NEXT_PUBLIC_FORM_MOCK=1 simulates a successful send for local runs (no Worker needed).

export const ENDPOINT = '/api/commission/'; // trailing slash: Next (trailingSlash) would 308-redirect; the Worker accepts both

const TOO_BIG = 'Your files are too large to send this way. Send the brief without them, then email the files to me.';

export type SubmitResult =
  | { ok: true; id: string }
  | { ok: false; status: number; errors?: Record<string, string>; error?: string };

function mock(onProgress: (frac: number) => void): Promise<SubmitResult> {
  return new Promise((resolve) => {
    let p = 0;
    const step = () => {
      p = Math.min(1, p + 0.25);
      onProgress(p);
      if (p < 1) setTimeout(step, 150);
      else setTimeout(() => resolve({ ok: true, id: `MOCK-${Math.random().toString(36).slice(2, 8).toUpperCase()}` }), 250);
    };
    setTimeout(step, 150);
  });
}

export function submitCommission(fd: FormData, onProgress: (frac: number) => void): Promise<SubmitResult> {
  // inlined at build time: without the flag this branch is dead and the mock never runs
  if (process.env.NEXT_PUBLIC_FORM_MOCK === '1') return mock(onProgress);
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', ENDPOINT);
    xhr.responseType = 'json';
    xhr.setRequestHeader('accept', 'application/json');
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && e.total > 0) onProgress(e.loaded / e.total);
    };
    xhr.onload = () => {
      const body = (xhr.response ?? {}) as { ok?: boolean; id?: string; errors?: Record<string, string>; error?: string };
      if (xhr.status >= 200 && xhr.status < 300 && body.ok) {
        onProgress(1);
        resolve({ ok: true, id: String(body.id ?? '') });
      } else if (xhr.status === 422 && body.errors) {
        resolve({ ok: false, status: 422, errors: body.errors });
      } else {
        resolve({ ok: false, status: xhr.status, error: body.error ?? (xhr.status === 413 ? TOO_BIG : 'Request failed') });
      }
    };
    xhr.onerror = () => resolve({ ok: false, status: 0, error: 'Network error' });
    xhr.ontimeout = () => resolve({ ok: false, status: 0, error: 'Timed out' });
    xhr.timeout = 120_000;
    xhr.send(fd);
  });
}

/* ---------- direct uploads (Vercel) ----------
 * Vercel refuses request bodies over ~4.5 MB, so there the form gets one-time upload links from
 * /api/commission/uploads/, PUTs each file straight to Workdesk, and posts only the upload ids.
 * The Cloudflare Worker accepts large bodies, so it keeps the files in the form post. */

export const UPLOADS_ENDPOINT = '/api/commission/uploads/';
export const directUploads = () => process.env.NEXT_PUBLIC_DEPLOY_TARGET === 'vercel' && process.env.NEXT_PUBLIC_FORM_MOCK !== '1';

/** The type the server checks against; some browsers leave it empty for HEIC and PDF. */
export function fileType(f: File): string {
  if (f.type) return f.type;
  if (/\.pdf$/i.test(f.name)) return 'application/pdf';
  if (/\.hei[cf]$/i.test(f.name)) return 'image/heic';
  return '';
}

export type UploadLinks =
  | { ok: true; uploads: { id: string; url: string }[] }
  | { ok: false; status: number; errors?: Record<string, string>; error?: string };

export async function requestUploads(files: File[]): Promise<UploadLinks> {
  try {
    const res = await fetch(UPLOADS_ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ files: files.map((f) => ({ name: f.name, type: fileType(f), size: f.size })) }),
    });
    const j = (await res.json().catch(() => ({}))) as { uploads?: { id: string; url: string }[]; errors?: Record<string, string>; error?: string };
    if (res.ok && Array.isArray(j.uploads) && j.uploads.length === files.length) return { ok: true, uploads: j.uploads };
    if (res.status === 422 && j.errors) return { ok: false, status: 422, errors: j.errors };
    return { ok: false, status: res.status, error: j.error ?? 'Request failed' };
  } catch {
    return { ok: false, status: 0, error: 'Network error' };
  }
}

/** PUT one file to its upload link; XHR so progress can drive <sakuga-progress>. */
export function putFile(url: string, file: File, onProgress: (frac: number) => void): Promise<{ ok: boolean; status: number; error?: string }> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url);
    xhr.responseType = 'json';
    xhr.setRequestHeader('content-type', fileType(file));
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && e.total > 0) onProgress(e.loaded / e.total);
    };
    xhr.onload = () => {
      const body = (xhr.response ?? {}) as { ok?: boolean; error?: string };
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(1);
        resolve({ ok: true, status: xhr.status });
      } else resolve({ ok: false, status: xhr.status, error: body.error ?? `error ${xhr.status}` });
    };
    xhr.onerror = () => resolve({ ok: false, status: 0, error: 'network error' });
    xhr.ontimeout = () => resolve({ ok: false, status: 0, error: 'timed out' });
    xhr.timeout = 300_000;
    xhr.send(file);
  });
}
