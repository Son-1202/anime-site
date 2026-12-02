import { describe, it, expect } from 'vitest';
import { estimate, estimateLines } from '../../shared/pricing';
import { validate, clientEmail, emailSubject, emailText } from '../../shared/commission';

describe('estimate', () => {
  it('flat service', () => {
    expect(estimate(['mascot'], 'standard').total).toBe(49);
  });
  it('rush adds 50%', () => {
    const e = estimate(['mascot'], 'rush');
    expect(e.rush).toBe(24.5);
    expect(e.total).toBe(73.5);
  });
  it('per-unit services multiply by quantity, no bulk under 10', () => {
    const e = estimate(['room'], 'standard', { room: 2 });
    expect(e.total).toBe(6);
    expect(e.bulk).toBe(0);
  });
  it('bulk 10+ units takes 20% off the per-unit lines only', () => {
    const e = estimate(['upscale', 'mascot'], 'standard', { upscale: 11 });
    expect(e.subtotal).toBe(82);
    expect(e.bulk).toBe(-6.6);
    expect(e.total).toBe(75.4);
  });
  it('bulk counts units across per-unit services, rush applies after the discount', () => {
    const e = estimate(['room', 'upscale'], 'rush', { room: 4, upscale: 6 });
    expect(e.bulk).toBe(-6);
    expect(e.rush).toBe(12);
    expect(e.total).toBe(36);
  });
  it('clamps bad quantities to 1..100', () => {
    expect(estimate(['upscale'], 'standard', { upscale: -3 }).total).toBe(3);
    expect(estimate(['upscale'], 'standard', { upscale: 1e9 }).lines[0].qty).toBe(100);
  });
  it('prints a breakdown ending with the estimate', () => {
    const lines = estimateLines(estimate(['upscale'], 'rush', { upscale: 10 }));
    expect(lines.at(-1)).toContain('Estimate: $36');
  });
});

const fd = () => {
  const f = new FormData();
  f.append('service', 'upscale');
  f.append('service', 'web');
  f.append('qty_upscale', '12');
  f.append('qty_web', '5');
  f.append('brief', 'Visit http://spam.example now, totally legit');
  f.append('name', 'Hanh <a href=x>L</a>');
  f.append('email', 'hanh@example.com');
  return f;
};

describe('commission + estimate', () => {
  it('reads quantities only for per-unit services', () => {
    const r = validate(fd());
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.qty).toEqual({ upscale: 12 });
  });
  it('puts the estimate in the notification subject and body', () => {
    const r = validate(fd());
    if (!r.ok) throw new Error('invalid');
    expect(emailSubject('C1', r.data)).toContain('est. $227.80');
    expect(emailText('C1', r.data, [], 'Files:')).toContain('Estimate: $227.80');
  });
  it('client email has the ID and estimate but never echoes the brief or markup', () => {
    const r = validate(fd());
    if (!r.ok) throw new Error('invalid');
    const m = clientEmail('C261202-ABC123', r.data, { replyHours: 12, payment: 'Wise', site: 'https://www.1202studio.com' });
    expect(m.subject).toContain('C261202-ABC123');
    expect(m.text).toContain('$227.80');
    for (const part of [m.text, m.html]) {
      expect(part).not.toContain('spam.example');
      expect(part).not.toContain('<a href=x>');
    }
    expect(m.text.startsWith('Hi Hanh,')).toBe(true);
  });
});
