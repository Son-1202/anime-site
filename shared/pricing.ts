/**
 * Price estimate shared by the form (live summary + success message) and both backends (emails).
 * Runtime-neutral, reads prices from content/services.json so the site, the form and the emails never disagree.
 *
 * Rules (content/services.json):
 *   - flat services cost `price`; per-unit services (`unit` set, e.g. room / upscale) cost `price × quantity`
 *   - bulk: `bulk.discount` off the per-unit lines when their quantities add up to `bulk.minImages` or more
 *   - add-ons (`addons` on a service, e.g. the room shopping list) are flat per order, never bulk-discounted
 *   - rush: `rush.surcharge` on the total after the bulk discount
 * It is an estimate ("from" prices); the final quote is sent by email.
 */
import catalog from '../content/services.json';

export const MAX_QTY = 100;

export type EstimateLine = { id: string; title: string; unit: string; price: number; qty: number; subtotal: number; addon?: boolean };

export type Addon = { key: string; service: string; id: string; label: string; line: string; price: number };
type CatalogAddon = { id: string; label: string; line: string; price: number };
/** Every add-on, keyed `<service>:<addon>` (the value the form posts as `addon`). */
export const ADDONS: Addon[] = catalog.items.flatMap((s) =>
  ((s as { addons?: CatalogAddon[] }).addons ?? []).map((a) => ({ ...a, key: `${s.id}:${a.id}`, service: s.id })),
);
export type Estimate = {
  lines: EstimateLine[];
  subtotal: number;
  /** negative or 0 */
  bulk: number;
  /** positive or 0 */
  rush: number;
  total: number;
};

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Services priced per unit (room photos, photos to restore). */
export const UNIT_SERVICES = catalog.items.filter((s) => s.unit).map((s) => s.id);

export const clampQty = (v: unknown) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) ? Math.min(MAX_QTY, Math.max(1, n)) : 1;
};

export function estimate(
  services: readonly string[],
  speed: string,
  qty: Readonly<Record<string, number>> = {},
  addons: readonly string[] = [],
): Estimate {
  const lines: EstimateLine[] = catalog.items
    .filter((s) => services.includes(s.id))
    .flatMap((s) => {
      const q = s.unit ? clampQty(qty[s.id] ?? 1) : 1;
      const extras = ADDONS.filter((a) => a.service === s.id && addons.includes(a.key)).map(
        (a): EstimateLine => ({ id: a.key, title: a.label, unit: '', price: a.price, qty: 1, subtotal: a.price, addon: true }),
      );
      return [{ id: s.id, title: s.title, unit: s.unit, price: s.price, qty: q, subtotal: round2(s.price * q) }, ...extras];
    });
  const subtotal = round2(lines.reduce((t, l) => t + l.subtotal, 0));
  const units = lines.filter((l) => l.unit).reduce((t, l) => t + l.qty, 0);
  const unitSum = lines.filter((l) => l.unit).reduce((t, l) => t + l.subtotal, 0);
  const bulk = units >= catalog.bulk.minImages ? -round2(unitSum * catalog.bulk.discount) : 0;
  const rush = speed === 'rush' ? round2((subtotal + bulk) * catalog.rush.surcharge) : 0;
  return { lines, subtotal, bulk, rush, total: round2(subtotal + bulk + rush) };
}

/** $49 or $26.40 */
export const usd = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

/** Plain-text breakdown for emails, one line per item. */
export function estimateLines(e: Estimate): string[] {
  const out = e.lines.map((l) => `  ${l.addon ? '+ ' : ''}${l.title}${l.unit ? ` (${l.qty} ${l.unit}${l.qty > 1 ? 's' : ''} × ${usd(l.price)})` : ''}: ${usd(l.subtotal)}`);
  if (e.bulk) out.push(`  Bulk ${catalog.bulk.minImages}+ (−${Math.round(catalog.bulk.discount * 100)}%): −${usd(-e.bulk)}`);
  if (e.rush) out.push(`  Rush ${catalog.rush.hours}h (+${Math.round(catalog.rush.surcharge * 100)}%): +${usd(e.rush)}`);
  out.push(`  Estimate: ${usd(e.total)} (final quote by email)`);
  return out;
}

/** "Rush 12h (+50%)" */
export const RUSH_LABEL = `Rush ${catalog.rush.hours}h (+${Math.round(catalog.rush.surcharge * 100)}%)`;
