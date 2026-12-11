import type { Metadata, Viewport } from 'next';
import './globals.css';
import { fontVars } from './fonts';
import { site } from '@/lib/content';
import { getContent } from '@/lib/live';
import MotionRoot from '@/components/motion/MotionRoot';

const baseMetadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: site.name,
    title: site.title,
    description: site.description,
    url: '/',
    locale: 'en_US',
    images: [{ url: '/assets/brand/og.png', width: 1200, height: 630, alt: `${site.name}: we draw your world.` }],
  },
  twitter: { card: 'summary_large_image', title: site.title, description: site.description, images: ['/assets/brand/og.png'] },
  icons: {
    icon: [
      { url: '/assets/brand/favicon.svg', type: 'image/svg+xml' },
      { url: '/assets/brand/favicon-32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: '/assets/brand/apple-touch-icon.png',
  },
};

/** Title and description follow the Website tab in Workdesk (lib/live.ts). */
export async function generateMetadata(): Promise<Metadata> {
  const { site: s } = await getContent();
  return {
    ...baseMetadata,
    title: { default: s.title, template: `%s · ${site.name}` },
    description: s.description,
    openGraph: { ...baseMetadata.openGraph, title: s.title, description: s.description },
    twitter: { ...baseMetadata.twitter, title: s.title, description: s.description },
  };
}

export const viewport: Viewport = {
  themeColor: '#E4E6E1',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

// Runs before first paint: marks JS as available and decides whether the once-per-session
// preloader shows, so returning visitors never see it flash.
const boot = `(function(){var d=document.documentElement;d.classList.add('js');try{var q=new URLSearchParams(location.search);if(location.pathname==='/'&&!q.has('nointro')&&!sessionStorage.getItem('introSeen')){d.setAttribute('data-intro','')}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVars} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <div className="grain" aria-hidden="true" />
        <div className="flash" aria-hidden="true" />
        {children}
        <MotionRoot />
      </body>
    </html>
  );
}
