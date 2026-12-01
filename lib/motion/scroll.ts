'use client';
import type Lenis from 'lenis';

// The Lenis instance lives here so any component can stop/start or scroll it. It is null when
// motion is reduced (native scrolling) or before MotionRoot mounts.
let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => {
  lenis = l;
};
export const getLenis = () => lenis;

const NAV_OFFSET = -60;

/** Scroll to an element or #id: Lenis when running, native otherwise. */
export function scrollToTarget(target: string | HTMLElement, opts: { immediate?: boolean } = {}) {
  const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
  if (!el) return;
  if (lenis) {
    lenis.scrollTo(el, { offset: NAV_OFFSET, immediate: opts.immediate });
  } else {
    const y = el.getBoundingClientRect().top + window.scrollY + NAV_OFFSET;
    window.scrollTo({ top: y, behavior: 'auto' });
  }
}

/** Freeze page scroll while a dialog is open (works with and without Lenis). */
export function lockScroll(on: boolean) {
  document.documentElement.classList.toggle('scroll-locked', on);
  if (on) lenis?.stop();
  else lenis?.start();
}
