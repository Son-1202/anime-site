import Nav from '@/components/sections/Nav';
import Hero from '@/components/sections/Hero';
import Services from '@/components/sections/Services';
import Work from '@/components/sections/Work';
import Commission from '@/components/sections/Commission';
import { About, Faq, Footer, Process } from '@/components/sections/Static';
import UIProvider from '@/components/ui/UIProvider';
import Preloader from '@/components/motion/Preloader';
import PageMotion from '@/components/motion/PageMotion';
import { services, site } from '@/lib/content';

// Hybrid day/night bands (DESIGN.md §1c): hero + services day · work + process night · about + FAQ day · form + footer night.
export default function Home() {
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
    <UIProvider>
      <Preloader />
      <Nav />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Services />
        <Work />
        <Process />
        <About />
        <Faq />
        <Commission />
      </main>
      <Footer />
      <PageMotion />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </UIProvider>
  );
}
