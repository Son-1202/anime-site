'use client';
import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/motion/gsap';
import { flash, shake, thump } from '@/lib/motion/fx';
import { prefersReduced } from '@/lib/motion/reduced';
import { markIntroDone } from '@/lib/motion/intro';
import { lockScroll } from '@/lib/motion/scroll';

/** Canvas2D focus lines, redrawn "on twos" (~15 fps). Returns a stop function. */
function speedLines(cv: HTMLCanvasElement) {
  const ctx = cv.getContext('2d');
  let raf = 0;
  let last = 0;
  const draw = (now: number) => {
    raf = requestAnimationFrame(draw);
    if (!ctx || document.hidden || now - last < 66) return;
    last = now;
    const d = Math.min(devicePixelRatio, 2);
    const W = (cv.width = cv.clientWidth * d);
    const H = (cv.height = cv.clientHeight * d);
    const cx = W / 2;
    const cy = H / 2;
    const R = Math.hypot(W, H) / 2;
    const r0 = Math.min(W, H) * 0.24;
    ctx.fillStyle = '#0E0D12';
    ctx.fillRect(0, 0, W, H);
    const n = matchMedia('(pointer: coarse)').matches ? 75 : 150;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const w = Math.random() * 0.012 + 0.002;
      const rr = r0 + Math.random() * Math.min(W, H) * 0.18;
      ctx.fillStyle = i % 9 === 0 ? '#FF2E88' : i % 13 === 0 ? '#FFB020' : 'rgba(243,233,216,.85)';
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
      ctx.lineTo(cx + Math.cos(a - w) * R, cy + Math.sin(a - w) * R);
      ctx.lineTo(cx + Math.cos(a + w) * R, cy + Math.sin(a + w) * R);
      ctx.fill();
    }
  };
  raf = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(raf);
}

/**
 * EP.00 opening cut-in (MOTION.md §2 #1): once per session (decided before paint by the inline boot script
 * in app/layout.tsx), ≤2.3 s, skippable by button, click, Esc/Enter/Space. Speed lines → scrambled title →
 * ドン! slam + impact → iris close. Reduced motion: a static card for 0.6 s, then a fade.
 */
export default function Preloader() {
  const pre = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const sfx = useRef<HTMLImageElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const skipBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.hasAttribute('data-intro')) {
      markIntroDone();
      return;
    }
    try {
      sessionStorage.setItem('introSeen', '1');
    } catch {
      /* private mode: the intro may replay, which is fine */
    }
    html.dataset.introPlayed = '1';
    lockScroll(true);
    let stopLines = () => {};
    const finish = () => {
      stopLines();
      html.removeAttribute('data-intro');
      lockScroll(false);
      markIntroDone();
    };

    const tl = gsap.timeline({ onComplete: finish });
    if (prefersReduced()) {
      tl.to(pre.current, { opacity: 0, duration: 0.3, delay: 0.6 });
    } else {
      stopLines = speedLines(canvas.current!);
      tl.set(sfx.current, { scale: 3.2, rotate: -24, opacity: 0 })
        .to(line.current, { duration: 0.7, scrambleText: { text: '1202 STUDIO PRESENTS', chars: 'アイウエオカキクケコ1202', speed: 0.7 } }, 0.1)
        .to(sfx.current, { scale: 1, rotate: -6, opacity: 1, duration: 0.22, ease: 'power4.in' }, 0.55)
        .add(() => {
          flash();
          shake(pre.current, 8);
          thump(55, 0.35);
        }, 0.77)
        .to(sfx.current, { scale: 1.06, duration: 0.4, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0.8)
        .to(pre.current, { clipPath: 'circle(0% at 50% 50%)', duration: 0.65, ease: 'power3.inOut' }, 1.6);
    }

    const skip = () => tl.progress(1);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        skip();
      }
    };
    const el = pre.current!;
    el.addEventListener('click', skip);
    window.addEventListener('keydown', onKey);
    skipBtn.current?.focus({ preventScroll: true });

    return () => {
      el.removeEventListener('click', skip);
      window.removeEventListener('keydown', onKey);
      tl.kill();
      stopLines();
      lockScroll(false);
    };
  }, []);

  return (
    <div id="pre" ref={pre} role="dialog" aria-label="Intro">
      <canvas ref={canvas} aria-hidden="true" />
      <img className="pre-sfx" ref={sfx} src="/assets/sfx/don.webp" alt="" aria-hidden="true" />
      <div className="pre-line" ref={line}>
        1202 STUDIO PRESENTS
      </div>
      <button type="button" className="pre-skip" ref={skipBtn}>
        SKIP ⏭
      </button>
      <div className="pre-serial" aria-hidden="true">
        EP.00 {'//'} 1202-STUDIO {'//'} REMOTE · US + EU HOURS
        <br />
        OPENING CUT-IN ▮▮▮▮▮▯
      </div>
      <span className="sprite bot-loop pre-bot" aria-hidden="true" />
    </div>
  );
}
