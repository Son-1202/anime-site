'use client';
import { Fragment, useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/motion/gsap';
import { hasFinePointer, prefersReduced } from '@/lib/motion/reduced';

/**
 * Marquee band (MOTION.md §2 #5): 60 px/s base plus |scroll velocity| × 0.6, capped (900 desktop, 400 touch),
 * decaying ×0.92 per frame. The band is decorative; a visually hidden list carries the words.
 */
export default function Marquee({ words }: { words: string[] }) {
  const track = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (prefersReduced()) return;
    const tr = track.current!;
    const cap = hasFinePointer() ? 900 : 400;
    let x = 0;
    let v = 0;
    const tick = (_t: number, dt: number) => {
      const w = tr.scrollWidth / 4;
      x -= ((60 + Math.min(cap, Math.abs(v))) * dt) / 1000;
      if (-x >= w) x += w;
      tr.style.transform = `translate3d(${x}px,0,0)`;
      v *= 0.92;
    };
    gsap.ticker.add(tick);
    ScrollTrigger.create({ onUpdate: (s) => void (v = s.getVelocity() * 0.6) });
    return () => gsap.ticker.remove(tick);
  });

  const row = words.map((w) => (
    <span key={w}>
      {w.toUpperCase()}
      <i>／</i>
    </span>
  ));
  return (
    <>
      <div className="marquee" aria-hidden="true">
        <div className="mq-track" ref={track}>
          {[0, 1, 2, 3].map((k) => (
            <Fragment key={k}>{row}</Fragment>
          ))}
        </div>
      </div>
      <ul className="sr">
        {words.map((w) => (
          <li key={w}>{w}</li>
        ))}
      </ul>
    </>
  );
}
