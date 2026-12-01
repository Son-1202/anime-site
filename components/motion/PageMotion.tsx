'use client';
import { gsap, ScrollTrigger, SplitText, useGSAP } from '@/lib/motion/gsap';
import { prefersReduced } from '@/lib/motion/reduced';

/**
 * Scroll motion for the home page, attached to server-rendered markup by selector (MOTION.md §2 #11–15):
 * iris/slash scene wipes, heading letter drops, card/list reveals, About stat scrambles, radar sweep.
 * Reduced motion: wipes are not clipped and nothing hides; content is simply there.
 */
export default function PageMotion() {
  useGSAP(() => {
    if (prefersReduced()) return;

    // Scene wipes. The wipe tween gets the full timeline (duration 1) and content fades in over the last 40%,
    // or the wipe finishes in the first fraction of the scroll and is never seen (RESEARCH.md §8).
    gsap.utils.toArray<HTMLElement>('[data-wipe]').forEach((sec) => {
      const w = sec.querySelector('.wipe');
      const content = [sec.querySelector('.wipe-content'), ...sec.querySelectorAll('.serials,.radar,.vtext')].filter(Boolean);
      const iris = sec.dataset.wipe === 'iris';
      gsap
        .timeline({ scrollTrigger: { trigger: sec, start: 'top 92%', end: 'top 18%', scrub: 0.4 } })
        .fromTo(
          w,
          { clipPath: iris ? 'circle(0% at 50% 0%)' : 'polygon(0% 0%, 0% 0%, -40% 100%, -40% 100%)' },
          { clipPath: iris ? 'circle(150% at 50% 0%)' : 'polygon(0% 0%, 140% 0%, 100% 100%, -40% 100%)', ease: 'power2.in', duration: 1 },
        )
        .fromTo(content, { opacity: 0, y: 60 }, { opacity: 1, y: 0, ease: 'power2.out', duration: 0.4 }, 0.6);
    });

    gsap.to('.radar .sweep', { rotation: 360, svgOrigin: '50 50', duration: 4, ease: 'none', repeat: -1 });

    ScrollTrigger.batch('.svc, .ep, .faq details, .about-art, .tools li', {
      start: 'top 88%',
      once: true,
      onEnter: (els) => gsap.from(els, { y: 50, opacity: 0, rotate: -1.5, duration: 0.6, ease: 'slam', stagger: 0.07, clearProps: 'transform,opacity' }),
    });

    gsap.utils.toArray<HTMLElement>('.h1 [data-split]').forEach((el) => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          const s = SplitText.create(el, { type: 'chars', charsClass: 'split-char', aria: 'hidden' });
          gsap.from(s.chars, { yPercent: 110, opacity: 0, duration: 0.45, ease: 'slam', stagger: 0.02, onComplete: () => s.revert() });
        },
      });
    });

    gsap.utils.toArray<HTMLElement>('[data-scramble]').forEach((dd) => {
      const final = dd.textContent ?? '';
      ScrollTrigger.create({
        trigger: dd,
        start: 'top 90%',
        once: true,
        onEnter: () => gsap.to(dd, { duration: 0.9, scrambleText: { text: final, chars: '0123456789', speed: 0.5 } }),
      });
    });
  });

  return null;
}
