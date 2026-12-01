import { describe, it, expect, vi } from 'vitest';

vi.mock('cloudflare:email', () => ({
  EmailMessage: class { constructor(public from: string, public to: string, public raw: string) {} },
}));

const mod = await import('../src/lib');
const { validate, checkFiles, buildEmail, handleCommission } = mod;

const good = () => {
  const fd = new FormData();
  fd.append('service', 'mascot');
  fd.append('service', 'web');
  fd.append('speed', 'rush');
  fd.append('budget', '$25–75');
  fd.append('deadline', '2026-12-24');
  fd.append('brief', 'A cute mascot for my coffee brand, a bit chaotic.');
  fd.append('name', 'Ada');
  fd.append('email', 'ada@example.com');
  return fd;
};

describe('validate', () => {
  it('accepts a complete request', () => {
    const r = validate(good());
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.services).toEqual(['mascot', 'web']);
  });
  it('rejects unknown services, bad email, short brief', () => {
    const fd = new FormData();
    fd.append('service', 'hacking');
    fd.append('brief', 'hi');
    fd.append('name', 'x');
    fd.append('email', 'nope');
    const r = validate(fd);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(['brief', 'email', 'service']);
  });
  it('rejects a malformed deadline and unknown budget', () => {
    const fd = good(); fd.set('deadline', 'tomorrow'); fd.set('budget', '$1M');
    const r = validate(fd);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(['budget', 'deadline']);
  });
});

describe('checkFiles', () => {
  it('limits count, size and type', () => {
    const fd = new FormData();
    fd.append('refs', new File(['x'], 'a.exe', { type: 'application/x-msdownload' }));
    expect(checkFiles(fd).error).toMatch(/images or PDF/);
    const fd2 = new FormData();
    for (let i = 0; i < 6; i++) fd2.append('refs', new File(['x'], `${i}.png`, { type: 'image/png' }));
    expect(checkFiles(fd2).error).toMatch(/Up to 5/);
    const fd3 = new FormData();
    fd3.append('refs', new File([new Uint8Array(11 * 1024 * 1024)], 'big.png', { type: 'image/png' }));
    expect(checkFiles(fd3).error).toMatch(/over 10 MB/);
  });
});

describe('buildEmail', () => {
  it('strips CR/LF from header values (no header injection)', () => {
    const r = validate(good());
    if (!r.ok) throw new Error('bad fixture');
    const raw = buildEmail({ NOTIFY_FROM: 'forms@x.dev', NOTIFY_TO: 's@x.dev' }, 'C1', { ...r.data, name: 'Eve\r\nBcc: victim@x.dev' }, []);
    const headers = raw.split('\r\n\r\n')[0];
    expect(headers).not.toMatch(/^Bcc:/m);
    expect(headers).toMatch(/Subject: New commission C1: mascot, web \[RUSH 12h\]/);
  });
});

describe('handleCommission', () => {
  const env = () => {
    const put = vi.fn(async () => ({}));
    const run = vi.fn(async () => ({}));
    const send = vi.fn(async () => {});
    return {
      env: {
        ASSETS: {} as Fetcher,
        REFS: { put } as unknown as R2Bucket,
        DB: { prepare: () => ({ bind: () => ({ run }) }) } as unknown as D1Database,
        EMAIL: { send } as unknown as SendEmail,
        NOTIFY_FROM: 'forms@x.dev',
        NOTIFY_TO: 's@x.dev',
      },
      put, run, send,
    };
  };
  const post = (fd: FormData) => new Request('https://x.dev/api/commission', { method: 'POST', body: fd });

  it('stores, emails and returns an id', async () => {
    const e = env();
    const fd = good();
    fd.append('refs', new File(['png'], 'ref one.png', { type: 'image/png' }));
    const res = await handleCommission(post(fd), e.env);
    const body = (await res.json()) as { ok: boolean; id: string };
    expect(res.status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.id).toMatch(/^C\d{6}-[0-9A-F]{6}$/);
    expect(e.put).toHaveBeenCalledOnce();
    expect(e.run).toHaveBeenCalledOnce();
    expect(e.send).toHaveBeenCalledOnce();
  });
  it('returns 422 with field errors', async () => {
    const e = env();
    const res = await handleCommission(post(new FormData()), e.env);
    expect(res.status).toBe(422);
    expect(e.run).not.toHaveBeenCalled();
  });
  it('silently accepts honeypot submissions without storing them', async () => {
    const e = env();
    const fd = good(); fd.append('website', 'http://spam');
    const res = await handleCommission(post(fd), e.env);
    expect(res.status).toBe(200);
    expect(e.run).not.toHaveBeenCalled();
    expect(e.send).not.toHaveBeenCalled();
  });
  it('still succeeds when the email send fails', async () => {
    const e = env();
    e.send.mockRejectedValueOnce(new Error('smtp down'));
    const res = await handleCommission(post(good()), e.env);
    expect(res.status).toBe(200);
    expect(e.run).toHaveBeenCalledOnce();
  });
  it('routes both /api/commission and /api/commission/ through the entry', async () => {
    const { default: entry } = await import('../src/index');
    const e = env();
    for (const path of ['/api/commission', '/api/commission/']) {
      const res = await entry.fetch(new Request('https://x.dev' + path, { method: 'POST', body: good() }), e.env as never);
      expect(res.status).toBe(200);
    }
  });
  it('rejects GET', async () => {
    const res = await handleCommission(new Request('https://x.dev/api/commission'), env().env);
    expect(res.status).toBe(405);
  });
});
