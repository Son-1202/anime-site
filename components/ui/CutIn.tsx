'use client';
import { forwardRef, useImperativeHandle, useRef } from 'react';
import { gsap } from '@/lib/motion/gsap';
import { flash, thump } from '@/lib/motion/fx';
import { prefersReduced } from '@/lib/motion/reduced';
import { useContent } from '@/components/ContentProvider';
import Picture from '@/components/Picture';

export interface CutInHandle {
  play: (id?: string) => void;
}

const STAR = 'M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3z';
const COLS = ['#D4FF3A', '#FF2E88', '#3FD3DA', '#FFB020'];

/** 14 DOM-light star particles, removed when done (MOTION.md §2 #18). */
function burst(anchor: HTMLElement) {
  const r = anchor.getBoundingClientRect();
  for (let i = 0; i < 14; i++) {
    const s = document.createElement('div');
    s.className = 'burst';
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18"><path d="${STAR}" fill="${COLS[i % 4]}"/></svg>`;
    document.body.appendChild(s);
    gsap.set(s, { x: r.left + 60, y: r.top + r.height / 2 });
    const a = Math.random() * Math.PI * 2;
    const d = 90 + Math.random() * 160;
    gsap.to(s, {
      x: `+=${Math.cos(a) * d}`,
      y: `+=${Math.sin(a) * d}`,
      rotate: Math.random() * 360,
      scale: 0.3,
      opacity: 0,
      duration: 0.9 + Math.random() * 0.4,
      ease: 'power3.out',
      onComplete: () => s.remove(),
    });
  }
}

/**
 * Success cut-in: slides in skewed, flash, バーン! slams, stars burst, holds, exits.
 * Decorative: the form's aria-live region announces the same message, so this is aria-hidden.
 */
const CutIn = forwardRef<CutInHandle>(function CutIn(_, ref) {
  const { site } = useContent();
  const el = useRef<HTMLDivElement>(null);
  const sfx = useRef<HTMLImageElement>(null);
  const ref_ = useRef<HTMLElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useImperativeHandle(ref, () => ({
    play(id) {
      const c = el.current;
      if (!c) return;
      if (ref_.current) ref_.current.textContent = id ? `REF ${id}` : '';
      tl.current?.kill();
      c.style.display = 'flex';
      thump(60, 0.3);
      if (prefersReduced()) {
        gsap.set(c, { xPercent: 0, skewX: 0 });
        tl.current = gsap.timeline().set(c, { display: 'none' }, 4.2);
        return;
      }
      tl.current = gsap
        .timeline({ onComplete: () => void (c.style.display = 'none') })
        .fromTo(c, { xPercent: 110, skewX: -12 }, { xPercent: 0, skewX: 0, duration: 0.32, ease: 'expo.out' })
        .add(flash, 0.28)
        .fromTo(sfx.current, { scale: 2.4, rotate: -30, opacity: 0 }, { scale: 1, rotate: -12, opacity: 1, duration: 0.25, ease: 'slam' }, 0.26)
        .add(() => burst(c), 0.3)
        .to(c, { xPercent: 110, skewX: 12, duration: 0.3, ease: 'expo.in' }, '+=3.4');
    },
  }));

  return (
    <div id="cutin" ref={el} data-scene="night" aria-hidden="true">
      <img className="sfx" ref={sfx} src="/assets/sfx/baan.webp" alt="" />
      <span className="face">
        <Picture src="mascot/son-celebrate" alt="" sizes="220px" loading="eager" />
      </span>
      <div>
        <strong>{site.form.successTitle}</strong>
        <span>{site.form.successText}</span>
        <small className="ref" ref={ref_} />
      </div>
    </div>
  );
});

export default CutIn;
