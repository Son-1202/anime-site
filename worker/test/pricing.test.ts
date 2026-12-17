import { describe, it, expect } from 'vitest';
import { estimate, estimateLines, pricingFor, bundledPricing } from '../../shared/pricing';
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
    expect(e.total).toBe(18);
    expect(e.bulk).toBe(0);
  });
  it('add-ons are flat per order, only for picked services, and never bulk-discounted', () => {
    const e = estimate(['room'], 'standard', { room: 10 }, ['room:shopping']);
    expect(e.lines.map((l) => l.id)).toEqual(['room', 'room:shopping']);
    expect(e.bulk).toBe(-9);
    expect(e.total).toBe(90);
    expect(estimate(['mascot'], 'standard', {}, ['room:shopping']).total).toBe(49);
  });
  it('bulk 10+ units takes 10% off the per-unit lines only', () => {
    const e = estimate(['upscale', 'mascot'], 'standard', { upscale: 11 });
    expect(e.subtotal).toBe(82);
    expect(e.bulk).toBe(-3.3);
    expect(e.total).toBe(78.7);
  });
  it('bulk counts units across per-unit services, rush applies after the discount', () => {
    const e = estimate(['room', 'upscale'], 'rush', { room: 4, upscale: 6 });
    expect(e.bulk).toBe(-5.4);
    expect(e.rush).toBe(24.3);
    expect(e.total).toBe(72.9);
  });
  it('clamps bad quantities to 1..100', () => {
    expect(estimate(['upscale'], 'standard', { upscale: -3 }).lines[0].qty).toBe(1);
    expect(estimate(['upscale'], 'standard', { upscale: 1e9 }).lines[0].qty).toBe(100);
  });
  it('prints a breakdown ending with the estimate', () => {
    const lines = estimateLines(estimate(['upscale'], 'rush', { upscale: 10 }));
    expect(lines.at(-1)).toContain('Estimate: $40.50');
  });
  it('tops a small order up to the $15 minimum, after rush', () => {
    const e = estimate(['upscale'], 'standard', { upscale: 2 });
    expect(e.subtotal).toBe(6);
    expect(e.minimum).toBe(9);
    expect(e.total).toBe(15);
    expect(estimateLines(e)).toContain('  Minimum order $15: +$9');
    const r = estimate(['upscale'], 'rush');
    expect(r.rush).toBe(1.5);
    expect(r.minimum).toBe(10.5);
    expect(r.total).toBe(15);
  });
  it('no minimum on orders above it, on an empty order, or when the catalog sets 0', () => {
    expect(estimate(['mascot'], 'standard').minimum).toBe(0);
    expect(estimate([], 'standard').total).toBe(0);
    const off = pricingFor({ ...bundledPricing.catalog, minOrder: 0 });
    expect(off.MIN_ORDER).toBe(0);
    expect(off.estimate(['upscale'], 'standard').total).toBe(3);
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

describe('room details', () => {
  const room = () => {
    const f = new FormData();
    f.append('service', 'room');
    f.append('qty_room', '2');
    f.append('addon', 'room:shopping');
    f.append('addon', 'web:nope');
    f.append('room_size', '4 x 6 m');
    f.append('room_keep', 'single bed 100 cm on the left wall');
    f.append('brief', 'Japandi, calm, warm wood please');
    f.append('name', 'Thao');
    f.append('email', 'thao@example.com');
    return f;
  };
  it('keeps known add-ons and the room fields, and shows them to Son', () => {
    const r = validate(room());
    if (!r.ok) throw new Error('invalid');
    expect(r.data.addons).toEqual(['room:shopping']);
    expect(r.data.roomSize).toBe('4 x 6 m');
    const t = emailText('C1', r.data, [], 'Files:');
    expect(t).toContain('Keep:       single bed 100 cm on the left wall');
    expect(t).toContain('+ Shopping list: $9');
    expect(t).toContain('Estimate: $27');
    expect(t).not.toContain('Minimum order');
  });
  it('drops room fields when room is not picked', () => {
    const f = room();
    f.set('service', 'mascot');
    const r = validate(f);
    if (!r.ok) throw new Error('invalid');
    expect(r.data.roomKeep).toBe('');
    expect(r.data.addons).toEqual([]);
  });
  it('client email lists the add-on but not the room notes', () => {
    const r = validate(room());
    if (!r.ok) throw new Error('invalid');
    const m = clientEmail('C1', r.data, { replyHours: 12, payment: 'card (via PayPal) or Wise bank transfer', site: 'https://www.1202studio.com' });
    expect(m.text).toContain('+ Shopping list');
    expect(m.text).not.toContain('left wall');
  });
});

describe('commission + estimate', () => {
  it('reads quantities only for per-unit services', () => {
    const r = validate(fd());
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.qty).toEqual({ upscale: 12 });
  });
  it('puts the estimate in the notification subject and body', () => {
    const r = validate(fd());
    if (!r.ok) throw new Error('invalid');
    expect(emailSubject('C1', r.data)).toContain('est. $231.40');
    expect(emailText('C1', r.data, [], 'Files:')).toContain('Estimate: $231.40');
  });
  it('client email has the ID and estimate but never echoes the brief or markup', () => {
    const r = validate(fd());
    if (!r.ok) throw new Error('invalid');
    const m = clientEmail('C261202-ABC123', r.data, { replyHours: 12, payment: 'Wise', site: 'https://www.1202studio.com' });
    expect(m.subject).toContain('C261202-ABC123');
    expect(m.text).toContain('$231.40');
    for (const part of [m.text, m.html]) {
      expect(part).not.toContain('spam.example');
      expect(part).not.toContain('<a href=x>');
    }
    expect(m.text.startsWith('Hi Hanh,')).toBe(true);
  });
});
