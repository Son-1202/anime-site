'use client';
import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '@/lib/motion/gsap';
import { useReducedMotion } from '@/lib/motion/reduced';
import { scrollToTarget, setLenis } from '@/lib/motion/scroll';

/**
 * Global motion plumbing (PHASE2 step 3):
 * - Lenis smooth scroll, only when motion is allowed, driven by the GSAP ticker and feeding ScrollTrigger.
 * - In-page anchor links scroll through Lenis (or natively) with the nav offset.
 * - ScrollTrigger refreshes after web fonts load and when the page height changes (RESEARCH.md §8).
 */
export default function MotionRoot() {
  const reduced = useReducedMotion();

  useEffect(() => {
    let lenis: Lenis | null = null;
    let tick: ((t: number) => void) | null = null;
    if (!reduced) {
      lenis = new Lenis({ lerp: 0.11 });
      lenis.on('scroll', ScrollTrigger.update);
      tick = (t: number) => lenis!.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      setLenis(lenis);
    }
    return () => {
      if (tick) gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis?.destroy();
      setLenis(null);
    };
  }, [reduced]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const id = a.getAttribute('href') || '';
      if (id.length < 2) return;
      const target = document.querySelector<HTMLElement>(id);
      if (!target) return;
      e.preventDefault();
      scrollToTarget(target);
      history.replaceState(null, '', id);
      if (target.hasAttribute('tabindex')) target.focus({ preventScroll: true });
    };
    document.addEventListener('click', onClick);

    let raf = 0;
    const refresh = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    };
    document.fonts?.ready.then(refresh);
    const main = document.querySelector('main');
    const ro = main ? new ResizeObserver(refresh) : null;
    if (main && ro) ro.observe(main);
    return () => {
      document.removeEventListener('click', onClick);
      ro?.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
