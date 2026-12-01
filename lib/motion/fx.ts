'use client';
// Impact helpers shared by every section: 1-frame invert flash, screen shake, synthesized thump (MOTION.md §0, §2 #20).
import { gsap } from './gsap';
import { prefersReduced } from './reduced';

/** Invert flash: one frame (~50 ms). Never called more than once per beat (WCAG 2.3.1). */
export function flash() {
  if (prefersReduced()) return;
  const f = document.querySelector<HTMLElement>('.flash');
  if (!f) return;
  gsap.set(f, { opacity: 1 });
  gsap.set(f, { opacity: 0, delay: 0.05 });
}

export function shake(el: Element | null, amp = 4) {
  if (!el || prefersReduced()) return;
  gsap.fromTo(
    el,
    { x: 0, y: 0 },
    {
      keyframes: { x: [amp, -amp, amp * 0.6, -amp * 0.4, 0], y: [-amp * 0.5, amp * 0.5, -amp * 0.3, 0, 0] },
      duration: 0.28,
      ease: 'none',
      clearProps: 'x,y',
    },
  );
}

/* ---------- sound: off by default, WebAudio only after a user gesture, no files ---------- */
let soundOn = false;
let actx: AudioContext | null = null;
const listeners = new Set<(on: boolean) => void>();

export const isSoundOn = () => soundOn;
export function setSound(on: boolean) {
  soundOn = on;
  listeners.forEach((l) => l(on));
}
export function onSound(cb: (on: boolean) => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function thump(f = 80, d = 0.18) {
  if (!soundOn) return;
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    actx = actx || new Ctx();
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = 'square';
    o.frequency.setValueAtTime(f * 2, actx.currentTime);
    o.frequency.exponentialRampToValueAtTime(f / 2, actx.currentTime + d);
    g.gain.setValueAtTime(0.18, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + d);
    o.connect(g).connect(actx.destination);
    o.start();
    o.stop(actx.currentTime + d);
  } catch {
    /* audio is decoration only */
  }
}
