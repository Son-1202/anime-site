/**
 * Price estimate shared by the form (live summary + success message) and both backends (emails).
 * Runtime-neutral. `pricingFor(catalog)` works on any catalog: the live one from Workdesk (Vercel site and form route,
 * lib/live.ts) or the bundled content/services.json (Cloudflare Worker, and the fallback when Workdesk is unreachable).
 *
 * Rules:
 *   - flat services cost `price`; per-unit services (`unit` set, e.g. room / upscale) cost `price × quantity`
 *   - bulk: `bulk.discount` off the per-unit lines when their quantities add up to `bulk.minImages` or more
 *   - add-ons (`addons` on a service, e.g. the room shopping list) are flat per order, never bulk-discounted
 *   - rush: `rush.surcharge` on the total after the bulk discount
 *   - minimum order: `minOrder` (USD, optional, 0 = none); a smaller order is topped up to it, after rush
 * It is an estimate ("from" prices); the final quote is sent by email.
 */
import bundled from '../content/services.json';

export const MAX_QTY = 100;

/** The catalog shape: content/services.json, and the `catalog` of Workdesk's GET /api/public/services. */
export type CatalogAddon = { id: string; label: string; line: string; price: number };
export type CatalogItem = { id: string; title: string; price: number; unit: string; addons?: CatalogAddon[] };
export type Catalog = {
  rush: { hours: number; surcharge: number; label: string };
  bulk: { minImages: number; discount: number; label: string };
  /** Smallest order in USD; 0 or missing = no minimum. */
  minOrder?: number;
  items: CatalogItem[];
};

export type EstimateLine = { id: string; title: string; unit: string; price: number; qty: number; subtotal: number; addon?: boolean };

export type Addon = { key: string; service: string; id: string; label: string; line: string; price: number };
export type Estimate = {
  lines: EstimateLine[];
  subtotal: number;
  /** negative or 0 */
  bulk: number;
  /** positive or 0 */
  rush: number;
  /** top-up to the minimum order, positive or 0 */
  minimum: number;
  total: number;
};

const round2 = (n: number) => Math.round(n * 100) / 100;

export const clampQty = (v: unknown) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) ? Math.min(MAX_QTY, Math.max(1, n)) : 1;
};

/** $49 or $26.40 */
export const usd = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

export type Pricing = {
  catalog: Catalog;
  /** Every add-on, keyed `<service>:<addon>` (the value the form posts as `addon`). */
  ADDONS: Addon[];
  /** Services priced per unit (room photos, photos to restore). */
  UNIT_SERVICES: string[];
  /** "Rush 12h (+50%)" */
  RUSH_LABEL: string;
  /** Smallest order in USD, 0 = none. */
  MIN_ORDER: number;
  estimate: (services: readonly string[], speed: string, qty?: Readonly<Record<string, number>>, addons?: readonly string[]) => Estimate;
  /** Plain-text breakdown for emails, one line per item. */
  estimateLines: (e: Estimate) => string[];
};

/** Prices for one catalog. */
export function pricingFor(catalog: Catalog): Pricing {
  const ADDONS: Addon[] = catalog.items.flatMap((s) => (s.addons ?? []).map((a) => ({ ...a, key: `${s.id}:${a.id}`, service: s.id })));
  const UNIT_SERVICES = catalog.items.filter((s) => s.unit).map((s) => s.id);
  const MIN_ORDER = typeof catalog.minOrder === 'number' && Number.isFinite(catalog.minOrder) && catalog.minOrder > 0 ? catalog.minOrder : 0;

  function estimate(services: readonly string[], speed: string, qty: Readonly<Record<string, number>> = {}, addons: readonly string[] = []): Estimate {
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
    const pre = round2(subtotal + bulk + rush);
    const minimum = lines.length && pre < MIN_ORDER ? round2(MIN_ORDER - pre) : 0;
    return { lines, subtotal, bulk, rush, minimum, total: round2(pre + minimum) };
  }

  function estimateLines(e: Estimate): string[] {
    const out = e.lines.map((l) => `  ${l.addon ? '+ ' : ''}${l.title}${l.unit ? ` (${l.qty} ${l.unit}${l.qty > 1 ? 's' : ''} × ${usd(l.price)})` : ''}: ${usd(l.subtotal)}`);
    if (e.bulk) out.push(`  Bulk ${catalog.bulk.minImages}+ (−${Math.round(catalog.bulk.discount * 100)}%): −${usd(-e.bulk)}`);
    if (e.rush) out.push(`  Rush ${catalog.rush.hours}h (+${Math.round(catalog.rush.surcharge * 100)}%): +${usd(e.rush)}`);
    if (e.minimum) out.push(`  Minimum order ${usd(MIN_ORDER)}: +${usd(e.minimum)}`);
    out.push(`  Estimate: ${usd(e.total)} (final quote by email)`);
    return out;
  }

  const RUSH_LABEL = `Rush ${catalog.rush.hours}h (+${Math.round(catalog.rush.surcharge * 100)}%)`;
  return { catalog, ADDONS, UNIT_SERVICES, RUSH_LABEL, MIN_ORDER, estimate, estimateLines };
}

/** The catalog bundled with this build (content/services.json). */
export const bundledPricing = pricingFor(bundled as Catalog);
export const { ADDONS, UNIT_SERVICES, RUSH_LABEL, MIN_ORDER, estimate, estimateLines } = bundledPricing;
