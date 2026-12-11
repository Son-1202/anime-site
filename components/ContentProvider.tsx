'use client';
// Hands the page's content (bundled JSON, or the live Workdesk version from lib/live.ts) to client components.
// Outside a provider (404, privacy) components get the bundled content.
import { createContext, useContext, useMemo } from 'react';
import { bundledContent, type Content } from '@/lib/content';
import { bundledPricing, pricingFor, type Pricing } from '@/shared/pricing';

const ContentContext = createContext<Content>(bundledContent);

export default function ContentProvider({ content, children }: { content: Content; children: React.ReactNode }) {
  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>;
}

export const useContent = (): Content => useContext(ContentContext);

/** Price rules for the content in force (same numbers the form backend uses). */
export function usePricing(): Pricing {
  const { services } = useContent();
  return useMemo(() => (services === bundledContent.services ? bundledPricing : pricingFor(services)), [services]);
}
