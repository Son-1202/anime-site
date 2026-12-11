'use client';
import { useEffect, useRef, useState } from 'react';
import { setSound, thump } from '@/lib/motion/fx';
import { useContent } from '@/components/ContentProvider';
import Icon from '@/components/ui/Icon';

/** Fixed header. Its theme follows the band under it (DESIGN.md §1c, §8.4). */
export default function Nav({ home = true }: { home?: boolean }) {
  const { site } = useContent();
  const ref = useRef<HTMLElement>(null);
  const [sound, setSoundState] = useState(false);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const bands = document.querySelectorAll<HTMLElement>('.band[data-scene]');
      let cur: HTMLElement | null = bands[0] ?? null;
      for (const b of bands) if (b.getBoundingClientRect().top <= 40) cur = b;
      if (cur && ref.current) ref.current.dataset.scene = cur.dataset.scene;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const toggle = () => {
    const on = !sound;
    setSoundState(on);
    setSound(on);
    thump(220, 0.1);
  };

  const href = (h: string) => (home ? h : `/${h}`);

  return (
    <header id="nav" data-scene="day" ref={ref}>
      <a className="logo" href={home ? '#hero' : '/'} aria-label="1202 Studio home">
        1202<span className="sl">/</span>STUDIO<span className="dot" />
      </a>
      <nav aria-label="Main">
        {site.nav.map((n) => (
          <a key={n.href} href={href(n.href)}>
            {n.label}
          </a>
        ))}
      </nav>
      <div className="nav-r">
        <button
          type="button"
          className="iconbtn"
          aria-pressed={sound}
          aria-label={`Sound effects ${sound ? 'on' : 'off'}`}
          title="Sound effects (off by default)"
          onClick={toggle}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M4 9h4l5-4v14l-5-4H4z" />
            {sound ? <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /> : <path d="M17 9l4 6M21 9l-4 6" />}
          </svg>
        </button>
        <a className="btn sm" href={href('#commission')}>
          {site.navCta}
          <Icon name="arrow-up-right" />
        </a>
      </div>
    </header>
  );
}
