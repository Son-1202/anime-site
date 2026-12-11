'use client';
import { useEffect, useRef } from 'react';
import { gsap, useGSAP } from '@/lib/motion/gsap';
import { prefersReduced } from '@/lib/motion/reduced';
import { useContent } from '@/components/ContentProvider';
import Picture from '@/components/Picture';
import { useUI } from '@/components/ui/UIProvider';
import Icon from '@/components/ui/Icon';

const HUD_PATHS = ['M0 14V0H14', 'M86 0H100V14', 'M100 86V100H86', 'M14 100H0V86'];

/** EP.01 services (day). Card hover/focus: HUD corners DrawSVG in, pulse, sticker peel, speed lines (MOTION.md §2 #6). */
export default function Services() {
  const { services, site } = useContent();
  const root = useRef<HTMLElement>(null);
  const ui = useUI();

  // On phones the cards are a horizontal carousel: lazy images there only start loading once swiped into
  // the scrollport (pop-in). Flip them to eager as the section approaches instead.
  useEffect(() => {
    const sec = root.current;
    if (!sec) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        sec.querySelectorAll<HTMLImageElement>('.thumb img').forEach((img) => (img.loading = 'eager'));
      },
      { rootMargin: '100% 0px' },
    );
    io.observe(sec);
    return () => io.disconnect();
  }, []);

  useGSAP(
    (_, contextSafe) => {
      const cards = gsap.utils.toArray<HTMLElement>('.svc', root.current);
      const offs = cards.map((card) => {
        const paths = card.querySelectorAll('.hud path');
        gsap.set(paths, { drawSVG: '0%' });
        const on = contextSafe!(() => {
          if (prefersReduced()) {
            gsap.set(paths, { drawSVG: '100%' });
            return;
          }
          gsap.to(paths, { drawSVG: '100%', duration: 0.32, ease: 'snap', stagger: 0.05, overwrite: true });
          gsap.fromTo(card, { scale: 1 }, { scale: 1.015, duration: 0.18, ease: 'slam', yoyo: true, repeat: 1 });
        });
        const off = contextSafe!(() => {
          gsap.to(paths, { drawSVG: '0%', duration: prefersReduced() ? 0 : 0.2, ease: 'power2.in', overwrite: true });
        });
        card.addEventListener('pointerenter', on);
        card.addEventListener('focusin', on);
        card.addEventListener('pointerleave', off);
        card.addEventListener('focusout', off);
        return () => {
          card.removeEventListener('pointerenter', on);
          card.removeEventListener('focusin', on);
          card.removeEventListener('pointerleave', off);
          card.removeEventListener('focusout', off);
        };
      });
      return () => offs.forEach((f) => f());
    },
    { scope: root },
  );

  return (
    <section id="services" className="band sec" data-scene="day" aria-labelledby="svcTitle" ref={root} style={{ '--prev-bg': 'var(--paper)' } as React.CSSProperties}>
      <div className="wipe" />
      <div className="wrap">
        <div className="sec-head">
          <div>
            <p className="ep-card">
              EP.01{' '}
              <span className="jp" aria-hidden="true">
                サービス
              </span>
            </p>
            <h2 className="h1" id="svcTitle">
              <span data-split>{site.services.title}</span>
              <span className="dot" />
            </h2>
            <p className="lead">{site.services.lead}</p>
          </div>
          <div className="rule" />
          <span className="note">{site.services.note}</span>
        </div>
        <div className="svc-grid">
          {services.items.map((s, i) => (
            <article key={s.id} className="svc" aria-labelledby={`svc-t-${s.id}`}>
              <span className="speed" aria-hidden="true" />
              <svg className="hud" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                {HUD_PATHS.map((d) => (
                  <path key={d} vectorEffect="non-scaling-stroke" d={d} />
                ))}
              </svg>
              <p className="sticker">
                <small>from</small>${s.price}
                {s.unit && <small>/{s.unit}</small>}
              </p>
              <span className="thumb">
                <Picture src={s.image} alt="" sizes={i < 2 ? '(max-width: 640px) 85vw, (max-width: 1100px) 50vw, 700px' : '(max-width: 640px) 85vw, (max-width: 1100px) 50vw, 460px'} />
              </span>
              <div className="meta">
                <p className="top">
                  <span className="num">{s.no}</span>
                  <span className="eta">
                    <Icon name="clock" />
                    {s.delivery}
                  </span>
                </p>
                <h3 className="t" id={`svc-t-${s.id}`}>
                  {s.title}
                </h3>
                <p className="d">{s.line}</p>
                <div className="acts">
                  {/* stretched: a tap anywhere on the card opens the details panel */}
                  <button type="button" className="svc-hit" aria-haspopup="dialog" onClick={(e) => ui.openPanel({ kind: 'service', index: i }, e.currentTarget)}>
                    Details<span className="sr"> about {s.title}</span>
                  </button>
                  <a
                    className="btn sm svc-order"
                    href="#commission"
                    onClick={(e) => {
                      e.preventDefault();
                      ui.commission(s.id);
                    }}
                  >
                    Order<span className="sr"> {s.title}</span>
                    <Icon name="arrow" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
        <p className="svc-count" aria-hidden="true">
          ← SWIPE · 0{services.items.length} SERVICES →
        </p>
        <div className="svc-deals">
          <p className="deal rush">
            <Icon name="bolt" />
            <span className="what">
              <b>Need it fast?</b> {services.rush.hours}h rush delivery on any service
            </span>
            <strong>+{Math.round(services.rush.surcharge * 100)}%</strong>
          </p>
          <p className="deal bulk">
            <Icon name="spark" />
            <span className="what">
              <b>Got a batch?</b> {services.bulk.minImages} or more images in one order
            </span>
            <strong>−{Math.round(services.bulk.discount * 100)}%</strong>
          </p>
        </div>
      </div>
    </section>
  );
}
