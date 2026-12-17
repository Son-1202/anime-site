'use client';
import { useEffect, useRef } from 'react';
import { gsap, useGSAP } from '@/lib/motion/gsap';
import { prefersReduced } from '@/lib/motion/reduced';
import { lockScroll } from '@/lib/motion/scroll';
import { formatPrice } from '@/lib/content';
import { useContent } from '@/components/ContentProvider';
import Picture from '@/components/Picture';
import { BeforeAfterDemo, CharacterDemo, DeviceDemo, EvolutionDemo, LensDemo } from './demos';
import Icon from '@/components/ui/Icon';

export type PanelContent = { kind: 'service'; index: number } | { kind: 'case'; index: number };

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),[tabindex]:not([tabindex="-1"]),sakuga-slider';
const BACKGROUND = ['#main', '#nav', 'footer'];

/**
 * Service detail / case-study sheet (MOTION.md §2 #7): clip-path wipe from the right, children stagger in.
 * Dialog semantics: focus moves in, Tab is trapped, Esc and the scrim close it, focus returns to the opener,
 * the page behind is inert and its scroll (Lenis or native) is locked.
 */
export default function Panel({
  content,
  onClose,
  onCommission,
}: {
  content: PanelContent;
  onClose: () => void;
  onCommission: (serviceId?: string) => void;
}) {
  const { services, work } = useContent();
  const root = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    lockScroll(true);
    const bg = BACKGROUND.map((s) => document.querySelector<HTMLElement>(s)).filter(Boolean) as HTMLElement[];
    bg.forEach((el) => el.setAttribute('inert', ''));
    sheet.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeRef.current();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      bg.forEach((el) => el.removeAttribute('inert'));
      lockScroll(false);
    };
  }, []);

  useGSAP(
    () => {
      if (prefersReduced()) return;
      gsap.fromTo(
        sheet.current,
        { clipPath: 'polygon(100% 0,100% 0,100% 100%,100% 100%)' },
        { clipPath: 'polygon(0% 0,100% 0,100% 100%,0% 100%)', duration: 0.45, ease: 'expo.out', clearProps: 'clipPath' },
      );
      gsap.fromTo(
        body.current!.children,
        { x: 40, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.4, stagger: 0.04, ease: 'power3.out', delay: 0.1, clearProps: 'transform,opacity' },
      );
    },
    { scope: root },
  );

  const trap = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab' || !sheet.current) return;
    const f = [...sheet.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (!f.length) return;
    const first = f[0];
    const last = f[f.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === sheet.current)) {
      last.focus();
      e.preventDefault();
    } else if (!e.shiftKey && active === last) {
      first.focus();
      e.preventDefault();
    }
  };

  let inner: React.ReactNode;
  if (content.kind === 'service') {
    const s = services.items[content.index];
    const demo =
      s.demo === 'before-after' ? <BeforeAfterDemo /> : s.demo === 'lens' ? <LensDemo /> : s.demo === 'character' ? <CharacterDemo /> : s.demo === 'evolution' ? <EvolutionDemo /> : <DeviceDemo />;
    inner = (
      <>
        <p className="ep-card">
          SERVICE {s.no}{' '}
          <span className="jp" aria-hidden="true">
            サービス
          </span>
        </p>
        <h2 id="pTitle">
          {s.title}
          <span className="dot" />
        </h2>
        <p className="lead">{s.line}</p>
        <p className="f-label" style={{ marginTop: 22 }}>
          Live demo{' '}
          <span style={{ color: 'var(--fg-muted)', letterSpacing: '.04em', textTransform: 'none' }}>· placeholder demo, final uses real client work</span>
        </p>
        {demo}
        <dl className="dl">
          <div>
            <dt>FROM</dt>
            <dd>{formatPrice(s)}</dd>
          </div>
          <div>
            <dt>DELIVERY</dt>
            <dd>{s.delivery}</dd>
          </div>
          <div>
            <dt>REVISIONS</dt>
            <dd>{s.revisions}×</dd>
          </div>
        </dl>
        <p className="f-label">What you get</p>
        <ul className="deliv">
          {s.deliverables.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
        <p className="lead" style={{ fontSize: 15 }}>
          Rush: {services.rush.label}. Bulk: {services.bulk.label}.{services.minOrder ? ` Minimum order $${services.minOrder}.` : ''}
        </p>
        <p style={{ marginTop: 26 }}>
          <a
            className="btn"
            href="#commission"
            onClick={(e) => {
              e.preventDefault();
              onCommission(s.id);
            }}
          >
            Commission this
            <Icon name="arrow" />
          </a>
        </p>
      </>
    );
  } else {
    const w = work.items[content.index];
    inner = (
      <>
        <p className="ep-card">
          CASE {String(content.index + 1).padStart(2, '0')} {w.placeholder && <span className="ph-tag">Placeholder</span>}
        </p>
        <h2 id="pTitle">
          {w.title}
          <span className="dot" />
        </h2>
        <p className="lead">{w.meta}</p>
        <Picture className="panel-img" src={w.image} alt={w.title} sizes="(max-width: 900px) 100vw, 560px" loading="eager" />
        <dl className="case-dl">
          {(
            [
              ['Brief', w.brief],
              ['What I did', w.did],
              ['Result', w.result],
            ] as const
          )
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
        </dl>
        <p>
          <a
            className="btn"
            href="#commission"
            onClick={(e) => {
              e.preventDefault();
              onCommission(w.service);
            }}
          >
            Want one like this?
            <Icon name="arrow" />
          </a>
        </p>
      </>
    );
  }

  return (
    <div id="panel" className="open" data-scene="day" ref={root}>
      <div className="scrim" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="pTitle" tabIndex={-1} ref={sheet} onKeyDown={trap} data-lenis-prevent>
        <button type="button" className="close" aria-label="Close" onClick={onClose}>
          ✕
        </button>
        <div ref={body}>{inner}</div>
      </div>
    </div>
  );
}
