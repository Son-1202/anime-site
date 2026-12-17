// Typed access to the editable JSON in /content. Components import from here, never from the JSON directly,
// so a typo in a content file fails `npm run build` instead of breaking the page silently.
import servicesJson from '@/content/services.json';
import workJson from '@/content/work.json';
import faqJson from '@/content/faq.json';
import siteJson from '@/content/site.json';

export type DemoKind = 'evolution' | 'before-after' | 'lens' | 'character' | 'device';

export interface Service {
  id: string;
  no: string;
  title: string;
  line: string;
  /** "From" price in USD */
  price: number;
  /** "photo" → renders as "$9 / photo"; empty for flat prices */
  unit: string;
  delivery: string;
  revisions: number;
  image: string;
  demo: DemoKind;
  deliverables: string[];
  /** Optional extras priced per order, e.g. the room shopping list */
  addons?: { id: string; label: string; line: string; price: number }[];
}

export interface ServicesContent {
  rush: { hours: number; surcharge: number; label: string };
  bulk: { minImages: number; discount: number; label: string };
  /** Smallest order in USD; 0 or missing = no minimum. */
  minOrder?: number;
  items: Service[];
}

export interface WorkItem {
  slug: string;
  category: string;
  service: string;
  title: string;
  meta: string;
  image: string;
  frame: 'plain' | 'browser' | 'pixel';
  wide: boolean;
  /** "contain" for transparent mascot art, "cover" for full-bleed images */
  fit: 'cover' | 'contain';
  placeholder: boolean;
  brief: string;
  did: string;
  result: string;
}

export interface WorkContent {
  categories: { id: string; label: string }[];
  items: WorkItem[];
}

export interface FaqItem {
  q: string;
  a: string;
}

export const services = servicesJson as ServicesContent;
export const work = workJson as WorkContent;
export const faq = faqJson as { items: FaqItem[] };
export const site = siteJson;
export type Site = typeof siteJson;

/** Everything the page renders from content: the bundled JSON, or the live Workdesk version (lib/live.ts). */
export interface Content {
  site: Site;
  services: ServicesContent;
  work: WorkContent;
  faq: { items: FaqItem[] };
}

export const bundledContent: Content = { site, services, work, faq };

export const formatPrice = (s: Pick<Service, 'price' | 'unit'>) => `$${s.price}${s.unit ? ` / ${s.unit}` : ''}`;
