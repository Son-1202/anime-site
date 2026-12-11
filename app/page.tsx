import Nav from '@/components/sections/Nav';
import Hero from '@/components/sections/Hero';
import Services from '@/components/sections/Services';
import Work from '@/components/sections/Work';
import Commission from '@/components/sections/Commission';
import { About, Faq, Footer, Process } from '@/components/sections/Static';
import UIProvider from '@/components/ui/UIProvider';
import Preloader from '@/components/motion/Preloader';
import PageMotion from '@/components/motion/PageMotion';
import { getContent } from '@/lib/live';
import ContentProvider from '@/components/ContentProvider';

// Hybrid day/night bands (DESIGN.md §1c): hero + services day · work + process night · about + FAQ day · form + footer night.
// Prices, texts and portfolio come live from Workdesk (lib/live.ts); the page regenerates at most once a minute.
export default async function Home() {
  const content = await getContent();
  const { services, site } = content;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: site.name,
    url: site.url,
    email: site.email,
    description: site.description,
    image: `${site.url}/assets/brand/og.png`,
    makesOffer: services.items.map((s) => ({
      '@type': 'Offer',
      name: s.title,
      description: s.line,
      priceSpecification: { '@type': 'PriceSpecification', minPrice: s.price, priceCurrency: 'USD' },
    })),
  };
  return (
    <ContentProvider content={content}>
      <UIProvider>
        <Preloader />
        <Nav />
        <main id="main" tabIndex={-1}>
          <Hero />
          <Services />
          <Work />
          <Process content={content} />
          <About content={content} />
          <Faq content={content} />
          <Commission />
        </main>
        <Footer content={content} />
        <PageMotion />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </UIProvider>
    </ContentProvider>
  );
}
