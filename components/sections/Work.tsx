'use client';
import { useEffect, useRef, useState } from 'react';
import { Flip, gsap, useGSAP } from '@/lib/motion/gsap';
import { thump } from '@/lib/motion/fx';
import { prefersReduced } from '@/lib/motion/reduced';
import { loadSakugaNear } from '@/lib/sakuga';
import { useContent } from '@/components/ContentProvider';
import Picture from '@/components/Picture';
import { useUI } from '@/components/ui/UIProvider';

const TILE_SIZES = '(max-width: 560px) 100vw, (max-width: 900px) 50vw, 33vw';

/** EP.02 selected work (night, iris wipe). Filter: <sakuga-tabs> change → Flip layout morph (MOTION.md §2 #13). */
export default function Work() {
  const { site, work } = useContent();
  const root = useRef<HTMLElement>(null);
  const tabs = useRef<SakugaTabsElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const ui = useUI();
  const [empty, setEmpty] = useState(false);
  const { contextSafe } = useGSAP({ scope: root });

  useEffect(() => loadSakugaNear(root.current, ['tabs']), []);

  useEffect(() => {
    const el = tabs.current;
    if (!el) return;
    const filter = contextSafe((cat: string) => {
      const tiles = gsap.utils.toArray<HTMLElement>('.tile', grid.current);
      const state = Flip.getState(tiles);
      let shown = 0;
      tiles.forEach((t) => {
        const on = cat === 'all' || t.dataset.cat === cat;
        t.hidden = !on;
        if (on) shown++;
      });
      setEmpty(shown === 0);
      if (prefersReduced()) return;
      Flip.from(state, {
        duration: 0.55,
        ease: 'expo.out',
        absolute: true,
        stagger: 0.03,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.85, rotate: -3 }, { opacity: 1, scale: 1, rotate: 0, duration: 0.45, ease: 'back.out(2)' }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.85, duration: 0.25 }),
      });
      thump(140, 0.08);
    });
    const onChange = (e: Event) => filter((e as CustomEvent<{ value: string }>).detail?.value ?? 'all');
    el.addEventListener('change', onChange);
    return () => el.removeEventListener('change', onChange);
  }, [contextSafe]);

  return (
    <section id="work" className="band sec" data-scene="night" data-wipe="iris" aria-labelledby="workTitle" ref={root} style={{ '--prev-bg': 'var(--paper)' } as React.CSSProperties}>
      <div className="wipe" />
      <div className="serials" aria-hidden="true">
        XGP-1202-B // SECTOR 02 // 006251998-26
      </div>
      <svg className="radar" viewBox="0 0 100 100" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth=".8">
          <circle cx="50" cy="50" r="48" />
          <circle cx="50" cy="50" r="32" />
          <circle cx="50" cy="50" r="16" />
          <path d="M50 0v100M0 50h100" />
        </g>
        <path className="sweep" d="M50 50L50 2A48 48 0 0 1 84 16z" fill="currentColor" opacity=".35" />
      </svg>
      <div className="vtext" aria-hidden="true">
        セレクテッド・ワーク ／ 一二〇二
      </div>
      <div className="wrap wipe-content">
        <div className="sec-head">
          <div>
            <p className="ep-card">
              EP.02{' '}
              <span className="jp" aria-hidden="true">
                ワーク
              </span>
            </p>
            <h2 className="h1" id="workTitle">
              <span data-split>{site.work.title}</span>
              <span className="dot" />
            </h2>
          </div>
          <div className="rule" />
        </div>
        <div className="work-tabs">
          <sakuga-tabs ref={tabs} label="Filter work by service">
            {work.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </sakuga-tabs>
        </div>
        <div className="work-grid" ref={grid}>
          {work.items.map((w, i) => (
            <button
              key={w.slug}
              type="button"
              className={`tile${w.wide ? ' wide' : ''}`}
              data-cat={w.category}
              aria-haspopup="dialog"
              onClick={(e) => ui.openPanel({ kind: 'case', index: i }, e.currentTarget)}
            >
              <span className="img">
                {w.frame === 'browser' ? (
                  <span className="mock-browser">
                    <Picture src={w.image} alt="" sizes={TILE_SIZES} style={{ objectFit: w.fit }} />
                  </span>
                ) : w.frame === 'pixel' ? (
                  <span className="split-pixel">
                    <Picture src="demos/upscale-lo" alt="" sizes="(max-width: 560px) 50vw, 17vw" />
                    <Picture src="demos/upscale-hi" alt="" sizes="(max-width: 560px) 50vw, 17vw" />
                  </span>
                ) : (
                  <Picture src={w.image} alt="" sizes={w.wide ? '(max-width: 560px) 100vw, 66vw' : TILE_SIZES} style={{ objectFit: w.fit }} />
                )}
                <span className="no" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {w.placeholder && <span className="ph-tag">Sample</span>}
                <svg className="corners" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <path vectorEffect="non-scaling-stroke" fill="none" stroke="currentColor" strokeWidth="2" d="M0 10V0H10M90 0H100V10M100 90V100H90M10 100H0V90" />
                </svg>
              </span>
              <span className="cap">
                <span>
                  <span className="t">{w.title}</span>
                  <small>{w.meta}</small>
                </span>
                <span className="barcode" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
        <div className="work-empty" role="status" hidden={!empty}>
          <Picture src="mascot/bot-idle" alt="" sizes="96px" />
          <p className="note">{site.work.empty}</p>
        </div>
      </div>
    </section>
  );
}
