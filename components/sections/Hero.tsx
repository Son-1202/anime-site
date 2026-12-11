'use client';
import { useRef } from 'react';
import { gsap, SplitText, useGSAP } from '@/lib/motion/gsap';
import { flash, shake, thump } from '@/lib/motion/fx';
import { hasFinePointer, prefersReduced } from '@/lib/motion/reduced';
import { onIntroDone } from '@/lib/motion/intro';
import { useContent } from '@/components/ContentProvider';
import Picture from '@/components/Picture';
import Marquee from './Marquee';
import Icon, { type IconName } from '@/components/ui/Icon';

/** EP.01 hero (day). Intro: SplitText smear-drop → accent square → impact flash + shake (MOTION.md §2 #2–3). */
export default function Hero() {
  const { site } = useContent();
  const h = site.hero;
  const root = useRef<HTMLElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const sec = root.current!;
      const title = sec.querySelector<HTMLElement>('#heroTitle')!;
      const art = sec.querySelector<HTMLElement>('.hero-art')!;
      const img = art.querySelector('img');
      let removeMove: (() => void) | undefined;

      const start = contextSafe!(() => {
        const playedPreloader = document.documentElement.dataset.introPlayed === '1';
        gsap.set(title, { opacity: 1, animation: 'none' });
        if (prefersReduced()) return;

        const split = SplitText.create(title.querySelectorAll('.w'), { type: 'chars', charsClass: 'split-char', aria: 'none' });
        const tl = gsap.timeline({ onComplete: idle });
        tl.from(split.chars, { yPercent: -140, rotate: () => gsap.utils.random(-25, 25), opacity: 0, duration: 0.55, ease: 'slam', stagger: { each: 0.035 } })
          .from(title.querySelector('.dot'), { scale: 0, rotate: 180, duration: 0.3, ease: 'back.out(4)' }, '-=.15')
          .add(() => {
            flash();
            shake(sec, 4);
            thump(70, 0.25);
          }, '-=.2')
          .from(img, { scale: 1.12, xPercent: 6, duration: 1.1, ease: 'expo.out' }, 0);
        // The rest of the hero was covered by the preloader; only then does it animate in (content never waits).
        if (playedPreloader) {
          tl.from(['.eyebrow', '.brush', '.hero-sub', '.hero-ctas', '.chips'], { y: 24, opacity: 0, duration: 0.5, stagger: 0.06, ease: 'power3.out' }, 0.25).from(
            '.hero-note',
            { scale: 0, rotate: -30, duration: 0.5, ease: 'back.out(3)' },
            '-=.3',
          )
            .from('.stage-disc', { scale: 0.4, opacity: 0, duration: 0.7, ease: 'expo.out' }, 0.1)
            .from('.stage-card', { y: 60, opacity: 0, rotate: () => gsap.utils.random(-30, 30), duration: 0.6, stagger: 0.08, ease: 'back.out(2)' }, 0.35)
            .from('.stage-sfx', { scale: 0, duration: 0.45, stagger: 0.08, ease: 'back.out(3)' }, 0.6);
        }
      });

      const idle = contextSafe!(() => {
        gsap.to(img, { scaleY: 1.012, scaleX: 0.996, duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        if (!hasFinePointer()) return;
        const qs = gsap.utils.toArray<HTMLElement>('[data-depth]', sec).map((d) => ({
          x: gsap.quickTo(d, 'x', { duration: 0.8, ease: 'power3' }),
          y: gsap.quickTo(d, 'y', { duration: 0.8, ease: 'power3' }),
          k: Number(d.dataset.depth),
        }));
        gsap.set(art, { transformPerspective: 1400 });
        const rx = gsap.quickTo(art, 'rotationY', { duration: 1, ease: 'power3' });
        const ry = gsap.quickTo(art, 'rotationX', { duration: 1, ease: 'power3' });
        const move = (e: PointerEvent) => {
          const nx = e.clientX / innerWidth - 0.5;
          const ny = e.clientY / innerHeight - 0.5;
          qs.forEach((q) => {
            q.x(nx * q.k);
            q.y(ny * q.k);
          });
          rx(nx * 4);
          ry(-ny * 3);
        };
        sec.addEventListener('pointermove', move);
        removeMove = () => sec.removeEventListener('pointermove', move);
      });

      const off = onIntroDone(start);
      return () => {
        off();
        removeMove?.();
      };
    },
    { scope: root },
  );

  return (
    <section id="hero" className="band" data-scene="day" aria-labelledby="heroTitle" ref={root}>
      <div className="wipe" />
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">{h.eyebrow}</p>
          <p className="brush">
            <span>
              {h.brushBefore} <b>{h.brushName}</b>
            </span>
          </p>
          <h1 className="mega" id="heroTitle">
            <span className="sr">{`${h.line1} ${h.line2}.`}</span>
            <span className="line" aria-hidden="true">
              <span className="w">{h.line1}</span>
            </span>
            <span className="line" aria-hidden="true">
              <span className="w">{h.line2}</span>
              <span className="dot" />
            </span>
          </h1>
          <p className="hero-sub">{h.sub}</p>
          <div className="hero-ctas">
            <a className="btn" href="#commission">
              {h.ctaPrimary}
              <Icon name="arrow" />
            </a>
            <a className="btn ghost" href="#work">
              {h.ctaSecondary}
            </a>
          </div>
          <ul className="chips" aria-label="Highlights">
            {h.chips.map((c) => (
              <li key={c.text}>
                <Icon name={c.icon as IconName} />
                {c.text}
              </li>
            ))}
          </ul>
        </div>

        {/* Stage: mascot + spotlight + service cards. Decorative; the services section carries the real content. */}
        <div className="hero-stage" aria-hidden="true">
          <span className="stage-num" data-depth="-14">1202</span>
          <span className="stage-disc" data-depth="-22">
            <span className="rays" />
          </span>
          <svg className="deco stage-cross" data-depth="30" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="22" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M32 2v18M32 44v18M2 32h18M44 32h18" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          {h.cards.map((c, i) => (
            <figure key={c.img} className={`stage-card c${i + 1}`} data-depth={String(28 + i * 14)}>
              <Picture src={c.img} alt="" sizes="220px" />
              <figcaption>
                <b>{c.label}</b>
                <span className="cap-row">
                  <span>{c.price}</span>
                  <span>{c.time}</span>
                </span>
              </figcaption>
            </figure>
          ))}
          <div className="hero-art">
            <Picture src="mascot/son-hero" alt="" priority sizes="(max-width: 900px) 100vw, 440px" />
          </div>
          <img className="stage-sfx" data-depth="54" src="/assets/sfx/kira.webp" alt="" width={400} height={381} loading="lazy" />
          <svg className="deco stage-spark" data-depth="-40" viewBox="0 0 24 24">
            <path d="M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="var(--accent)" />
          </svg>
          <div className="hero-note" data-depth="20">
            <span className="note">{h.note}</span>
          </div>
        </div>
      </div>
      <Marquee words={site.marquee} />
    </section>
  );
}
