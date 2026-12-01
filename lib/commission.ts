'use client';
// POST the commission form to the Cloudflare Worker (worker/src/index.ts) as multipart/form-data.
// XMLHttpRequest instead of fetch so upload progress can drive <sakuga-progress>.
// NEXT_PUBLIC_FORM_MOCK=1 simulates a successful send for local runs (no Worker needed).

export const ENDPOINT = '/api/commission/'; // trailing slash: Next (trailingSlash) would 308-redirect; the Worker accepts both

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
        resolve({ ok: false, status: xhr.status, error: body.error ?? 'Request failed' });
      }
    };
    xhr.onerror = () => resolve({ ok: false, status: 0, error: 'Network error' });
    xhr.ontimeout = () => resolve({ ok: false, status: 0, error: 'Timed out' });
    xhr.timeout = 120_000;
    xhr.send(fd);
  });
}
