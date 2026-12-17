// Live content from Workdesk (Settings → Website / Services & prices / portfolio), merged over the bundled JSON.
//
// Son edits prices, texts and portfolio in Workdesk and presses Publish; the Vercel site picks it up within about a
// minute (fetch revalidate = ISR), no code change or redeploy. If Workdesk is slow, down or sends something odd, the
// page falls back to the bundled content/*.json, field by field, so a bad value can never break the page.
//
// Read only on the server (page, layout, form route). The Cloudflare static export does not read it: that build ships
// the bundled JSON so the Worker's form (which prices from the bundle) and the page always agree.
//
// Env: WORKDESK_PUBLIC_URL (default https://workdesk.1202studio.com), WORKDESK_LIVE=0 to switch live content off.
import { cache } from 'react';
import { bundledContent, type Content, type FaqItem, type Service, type ServicesContent, type Site, type WorkItem } from './content';
import type { Catalog } from '@/shared/pricing';

const BASE = (process.env.WORKDESK_PUBLIC_URL ?? 'https://workdesk.1202studio.com').replace(/\/+$/, '');
const REVALIDATE = 60;
const TIMEOUT_MS = 4000;

export const liveEnabled = () => process.env.NEXT_PUBLIC_DEPLOY_TARGET !== 'cloudflare' && process.env.WORKDESK_LIVE !== '0';

type Json = unknown;
const isObj = (v: Json): v is Record<string, Json> => typeof v === 'object' && v !== null && !Array.isArray(v);

async function getJson(path: string): Promise<Record<string, Json> | null> {
  try {
    const r = await fetch(`${BASE}/api/public/${path}`, {
      headers: { accept: 'application/json' },
      next: { revalidate: REVALIDATE },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!r.ok) return null;
    const j: Json = await r.json();
    return isObj(j) && j.ok === true ? j : null;
  } catch {
    return null;
  }
}

/* ---------- shape-checked merge ---------- */

const MAX_STR = 4000;
const MAX_LIST = 40;

/**
 * Takes `live` where it has the same shape as `base`, else keeps `base`. Objects: only `base`'s keys. Arrays: the live
 * list (capped), each item shaped like the base item at that index (or the first one). Empty strings keep `base`.
 */
function shaped<T>(base: T, live: Json): T {
  if (typeof base === 'string') return (typeof live === 'string' && live.trim() ? live.trim().slice(0, MAX_STR) : base) as T;
  if (typeof base === 'number') return (typeof live === 'number' && Number.isFinite(live) ? live : base) as T;
  if (typeof base === 'boolean') return (typeof live === 'boolean' ? live : base) as T;
  if (Array.isArray(base)) {
    if (!Array.isArray(live) || base.length === 0) return base;
    const out = live.slice(0, MAX_LIST).map((x, i) => shaped(base[i] ?? base[0], x));
    return (out.length ? out : base) as T;
  }
  if (isObj(base as Json)) {
    if (!isObj(live)) return base;
    const out: Record<string, Json> = {};
    for (const [k, v] of Object.entries(base as Record<string, Json>)) out[k] = shaped(v, live[k]);
    return out as T;
  }
  return base;
}

/* ---------- services (GET /api/public/services → { ok, version, catalog }) ---------- */

const money = (v: Json, max = 100000) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= max ? v : null);
const ratio = (v: Json) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v < 5 ? v : null);

export function mergeServices(base: ServicesContent, live: Json): ServicesContent {
  if (!isObj(live) || !Array.isArray(live.items)) return base;
  const byId = new Map(base.items.map((s) => [s.id, s]));
  const seen = new Set<string>();
  const items: Service[] = [];
  for (const raw of live.items) {
    if (!isObj(raw) || typeof raw.id !== 'string') continue;
    const b = byId.get(raw.id);
    if (!b || seen.has(raw.id)) continue; // unknown services need a site change (form, demo, image)
    seen.add(raw.id);
    const m = shaped({ title: b.title, line: b.line, delivery: b.delivery, revisions: b.revisions, deliverables: b.deliverables }, raw);
    const addons = Array.isArray(raw.addons)
      ? raw.addons
          .filter(isObj)
          .map((a) => {
            const t = (b.addons ?? []).find((x) => x.id === a.id);
            const price = money(a.price);
            return t && price !== null ? { ...shaped(t, a), id: t.id, price } : null;
          })
          .filter((a): a is NonNullable<Service['addons']>[number] => a !== null)
      : b.addons;
    items.push({
      ...b,
      ...m,
      price: money(raw.price) ?? b.price,
      unit: typeof raw.unit === 'string' ? raw.unit.trim().slice(0, 20) : b.unit,
      ...(addons?.length ? { addons } : { addons: undefined }),
    });
  }
  if (!items.length) return base;
  const rush = isObj(live.rush) ? live.rush : {};
  const bulk = isObj(live.bulk) ? live.bulk : {};
  return {
    rush: {
      hours: money(rush.hours, 240) || base.rush.hours,
      surcharge: ratio(rush.surcharge) ?? base.rush.surcharge,
      label: shaped(base.rush.label, rush.label),
    },
    bulk: {
      minImages: money(bulk.minImages, 10000) || base.bulk.minImages,
      discount: ratio(bulk.discount) !== null && (bulk.discount as number) < 1 ? (bulk.discount as number) : base.bulk.discount,
      label: shaped(base.bulk.label, bulk.label),
    },
    // Workdesk sets it in Services & prices; 0 means no minimum. Missing (older Workdesk) keeps the bundled value.
    minOrder: money(live.minOrder, 1000) ?? base.minOrder,
    items,
  };
}

/* ---------- site texts + FAQ (GET /api/public/site → { ok, version, site, faq: [{q,a}] }) ---------- */

/** Hero price chips/cards follow the price list, so a price never has to be typed twice. */
export function syncHero(s: Site, sv: ServicesContent): Site['hero'] {
  const min = Math.min(...sv.items.map((i) => i.price));
  const chips = s.hero.chips.map((c) => ({
    ...c,
    text: c.text.replace(/From \$\d+(?:\.\d+)?/, `From $${min}`).replace(/\b\d+h rush\b/, `${sv.rush.hours}h rush`),
  }));
  const cards = s.hero.cards.map((c) => {
    const item = sv.items.find((i) => c.img === `services/${i.id}`);
    return item ? { ...c, price: item.unit ? `$${item.price} per ${item.unit}` : `From $${item.price}`, time: item.delivery } : c;
  });
  return { ...s.hero, chips, cards };
}

export function mergeSite(base: Site, live: Json): Site {
  if (!isObj(live)) return base;
  const m = shaped(base, live);
  // Structure stays in code: links, anchors, images/icons, the form's fixed options, legal dates.
  return {
    ...m,
    name: base.name,
    url: base.url,
    nav: base.nav,
    hero: { ...m.hero, cards: base.hero.cards, chips: m.hero.chips.map((c, i) => ({ ...c, icon: base.hero.chips[i % base.hero.chips.length].icon })) },
    form: { ...m.form, budgets: base.form.budgets },
    privacy: base.privacy,
  };
}

export function mergeFaq(base: FaqItem[], live: Json): FaqItem[] {
  if (!Array.isArray(live)) return base;
  const items = live
    .filter(isObj)
    .map((f) => ({ q: typeof f.q === 'string' ? f.q.trim().slice(0, 300) : '', a: typeof f.a === 'string' ? f.a.trim().slice(0, MAX_STR) : '' }))
    .filter((f) => f.q && f.a)
    .slice(0, MAX_LIST);
  return items.length ? items : base;
}

/* ---------- portfolio (GET /api/public/portfolio → { ok, items: [{ id, service, title, blurb, images, testimonial? }] }) ---------- */

const CATEGORY: Record<string, string> = { mascot: 'mascots', character: 'characters', room: 'rooms', upscale: 'upscale', web: 'websites' };

function absUrl(u: Json): string | null {
  if (typeof u !== 'string' || !u) return null;
  try {
    const url = new URL(u, `${BASE}/`);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}

export function portfolioItems(live: Json, sv: ServicesContent): WorkItem[] {
  if (!Array.isArray(live)) return [];
  const out: WorkItem[] = [];
  for (const p of live.slice(0, MAX_LIST)) {
    if (!isObj(p) || typeof p.id !== 'string' || typeof p.service !== 'string') continue;
    const category = CATEGORY[p.service];
    const image = Array.isArray(p.images) ? absUrl(p.images[0]) : null;
    const title = typeof p.title === 'string' ? p.title.trim().slice(0, 120) : '';
    if (!category || !image || !title) continue;
    const t = isObj(p.testimonial) ? p.testimonial : null;
    const quote = t && typeof t.quote === 'string' ? t.quote.trim().slice(0, 600) : '';
    const name = t && typeof t.name === 'string' ? t.name.trim().slice(0, 60) : '';
    const rating = t && typeof t.rating === 'number' && t.rating >= 1 && t.rating <= 5 ? Math.round(t.rating) : 0;
    out.push({
      slug: `wd-${p.id.replace(/[^\w-]/g, '').slice(0, 40)}`,
      category,
      service: p.service,
      title,
      meta: `Client work · ${sv.items.find((i) => i.id === p.service)?.title ?? p.service}`,
      image,
      frame: 'plain',
      wide: false,
      fit: 'cover',
      placeholder: false,
      brief: typeof p.blurb === 'string' ? p.blurb.trim().slice(0, MAX_STR) : '',
      did: '',
      result: quote ? `“${quote}”${name ? ` · ${name}` : ''}${rating ? ` · ${'★'.repeat(rating)}` : ''}` : '',
    });
  }
  return out;
}

/* ---------- everything ---------- */

/** Live catalog for pricing (form route), or null when unavailable. */
export const liveCatalog = cache(async (): Promise<Catalog | null> => {
  if (!liveEnabled()) return null;
  const j = await getJson('services');
  if (!j) return null;
  const merged = mergeServices(bundledContent.services, j.catalog);
  return merged === bundledContent.services ? null : merged;
});

/** Page content: bundled JSON with whatever Workdesk publishes on top. One fetch set per render. */
export const getContent = cache(async (): Promise<Content> => {
  if (!liveEnabled()) return bundledContent;
  const [svc, st, pf] = await Promise.all([getJson('services'), getJson('site'), getJson('portfolio')]);
  const services = svc ? mergeServices(bundledContent.services, svc.catalog) : bundledContent.services;
  const site0 = st ? mergeSite(bundledContent.site, st.site) : bundledContent.site;
  const site = { ...site0, hero: syncHero(site0, services) };
  const faq = { items: st ? mergeFaq(bundledContent.faq.items, st.faq) : bundledContent.faq.items };
  const real = pf ? portfolioItems(pf.items, services) : [];
  const work = real.length ? { ...bundledContent.work, items: [...real, ...bundledContent.work.items] } : bundledContent.work;
  return { site, services, work, faq };
});
