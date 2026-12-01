'use client';
import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/motion/gsap';
import { thump } from '@/lib/motion/fx';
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
    ctx.clearRect(0, 0, W, H);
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
 * in app/layout.tsx). The beats (ドン! slam, 1-frame flash, shake, iris close) are pure CSS in globals.css so they
 * start at first paint; this component adds canvas speed lines, the scrambled title, the thump and skip handling.
 * Desktop ≈2.25 s, phones ≈1.2 s. Reduced motion: a static card for 0.6 s, then a fade.
 */
export default function Preloader() {
  const pre = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const sfx = useRef<HTMLImageElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const skipBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const el = pre.current!;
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
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      stopLines();
      html.removeAttribute('data-intro');
      lockScroll(false);
      markIntroDone();
    };

    // The CSS animation (globals.css, "PRELOADER") is the source of truth; find its closing animation.
    const closing = el.getAnimations?.().find((a) => {
      const name = (a as CSSAnimation).animationName;
      return name === 'pre-iris' || name === 'pre-fade';
    });
    const timers: number[] = [];
    if (!closing || closing.playState === 'finished') {
      finish(); // hydrated after the intro already ended (slow device) or no animation support
    } else {
      closing.finished.then(finish, finish);
      if (!prefersReduced()) {
        stopLines = speedLines(canvas.current!);
        const t = (closing.currentTime as number) ?? 0; // ms since the closing animation's timeline start
        const hit = parseFloat(getComputedStyle(el).getPropertyValue('--t-hit')) * 1000 || 770;
        const delay = (closing.effect?.getTiming().delay as number) ?? 1600;
        const elapsed = t + delay; // both animations share the same start time
        if (elapsed < hit) timers.push(window.setTimeout(() => thump(55, 0.35), hit - elapsed));
        if (elapsed < delay * 0.6) {
          gsap.to(line.current, { duration: Math.min(0.7, (delay - elapsed) / 1000 / 2), scrambleText: { text: '1202 STUDIO PRESENTS', chars: 'アイウエオカキクケコ1202', speed: 0.7 } });
        }
      }
    }

    const skip = () => {
      html.classList.add('intro-skip');
      finish();
    };
    const onKey = (e: KeyboardEvent) => {
      if (finished) return;
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        skip();
      }
    };
    el.addEventListener('click', skip);
    window.addEventListener('keydown', onKey);
    skipBtn.current?.focus({ preventScroll: true });

    return () => {
      el.removeEventListener('click', skip);
      window.removeEventListener('keydown', onKey);
      timers.forEach(clearTimeout);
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
