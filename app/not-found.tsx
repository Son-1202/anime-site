import type { Metadata } from 'next';
import Nav from '@/components/sections/Nav';
import { Footer } from '@/components/sections/Static';
import Link from 'next/link';
import Picture from '@/components/Picture';
import Icon from '@/components/ui/Icon';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <Nav home={false} />
      <main id="main" tabIndex={-1} className="band page" data-scene="day">
        <div className="wipe" />
        <div className="wrap grid items-center gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="relative max-w-[340px]">
            <Picture src="mascot/son-wave" alt="Son waving, a little lost" sizes="340px" loading="eager" className="h-auto w-full" />
            <img src="/assets/sfx/zuba.webp" alt="" aria-hidden="true" className="absolute -top-6 -right-6 w-28 rotate-12" />
          </div>
          <div>
            <p className="ep-card">EP.404 · LOST SIGNAL</p>
            <h1 className="h1">
              This page got lost<span className="dot" />
            </h1>
            <p className="lead">The link may be old, or the page moved. The Helper-bot is searching. Meanwhile, the good stuff is back home.</p>
            <p className="mt-8 flex flex-wrap gap-4">
              <Link className="btn" href="/">
                Back to home
                <Icon name="arrow" />
              </Link>
              <Link className="btn ghost" href="/#commission">
                Start a commission
              </Link>
            </p>
          </div>
        </div>
      </main>
      <Footer home={false} />
    </>
  );
}
