'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP } from '@/lib/motion/gsap';
import { prefersReduced } from '@/lib/motion/reduced';
import { loadSakuga } from '@/lib/sakuga';
import Picture from '@/components/Picture';

const clamp = (v: number) => Math.max(0, Math.min(100, v));
const PANEL_SIZES = '(max-width: 900px) 100vw, 560px';

/** Labels a demo built from generated stand-in photos. */
function ExampleTag() {
  return <span className="ph-tag demo-tag">Example</span>;
}

const ROOM_STYLES = ['Japandi', 'Creator den', 'Scandi'] as const;

/** Room before/after (MOTION.md §2 #8): divider follows a spring-lagged target; drag the image or use <sakuga-slider>. */
export function BeforeAfterDemo() {
  const ba = useRef<HTMLDivElement>(null);
  const slider = useRef<SakugaSliderElement>(null);
  const [style, setStyle] = useState(1);

  useEffect(() => {
    loadSakuga('slider').catch(() => {});
  }, []);

  useEffect(() => {
    const el = ba.current;
    const sl = slider.current;
    if (!el) return;
    const st = { x: 50 };
    const go = gsap.quickTo(st, 'x', {
      duration: prefersReduced() ? 0 : 0.45,
      ease: 'back.out(2.2)',
      onUpdate: () => el.style.setProperty('--x', `${st.x}%`),
    });
    const set = (v: number, fromSlider = false) => {
      const target = clamp(v);
      go(target);
      if (!fromSlider && sl && customElements.get('sakuga-slider') && Math.round(+sl.value) !== Math.round(target)) sl.value = String(Math.round(target));
    };
    const onSlide = () => set(+sl!.value, true);
    sl?.addEventListener('input', onSlide);

    let drag = false;
    const fromEv = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width) * 100);
    };
    const down = (e: PointerEvent) => {
      drag = true;
      el.setPointerCapture(e.pointerId);
      fromEv(e);
    };
    const move = (e: PointerEvent) => drag && fromEv(e);
    const up = () => (drag = false);
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    return () => {
      sl?.removeEventListener('input', onSlide);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      gsap.killTweensOf(st);
    };
  }, []);

  return (
    <>
      <div className="ba" ref={ba} role="img" aria-label={`Before and after room redesign comparison, ${ROOM_STYLES[style - 1]} style`}>
        <Picture src={`demos/room-after-${style}`} alt="" sizes={PANEL_SIZES} loading="eager" />
        <Picture className="before" src="demos/room-before" alt="" sizes={PANEL_SIZES} loading="eager" />
        <span className="tag l">01 BEFORE</span>
        <span className="tag r">02 AFTER</span>
        <ExampleTag />
        <span className="divider" />
        <span className="knob">
          <span>⟷</span>
        </span>
      </div>
      <div className="ba-styles" role="group" aria-label="Restyle">
        {ROOM_STYLES.map((label, i) => (
          <button key={label} type="button" aria-pressed={style === i + 1} onClick={() => setStyle(i + 1)}>
            {label.toUpperCase()}
          </button>
        ))}
      </div>
      <div className="ba-ctl">
        <sakuga-slider ref={slider} value="50" min="0" max="100" unit="%" label="Before / after position" />
      </div>
      <p className="note" style={{ fontSize: 18 }}>
        drag the image or use the slider
      </p>
    </>
  );
}

/** Upscale zoom lens (#9): 2× hi-res follows the pointer; arrow keys move it too. */
export function LensDemo() {
  const wrap = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0.5, y: 0.42 });

  useEffect(() => {
    const w = wrap.current;
    const l = lens.current;
    if (!w || !l) return;
    const Z = 2;
    const place = () => {
      const r = w.getBoundingClientRect();
      const px = pos.current.x * r.width;
      const py = pos.current.y * r.height;
      const half = l.offsetWidth / 2;
      l.style.left = `${px}px`;
      l.style.top = `${py}px`;
      l.style.backgroundSize = `${r.width * Z}px ${r.height * Z}px`;
      l.style.backgroundPosition = `${-(px * Z - half)}px ${-(py * Z - half)}px`;
    };
    const fromEv = (e: PointerEvent) => {
      const r = w.getBoundingClientRect();
      pos.current = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
      place();
    };
    const key = (e: KeyboardEvent) => {
      const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key];
      if (!d) return;
      e.preventDefault();
      pos.current = { x: Math.max(0, Math.min(1, pos.current.x + d[0] * 0.05)), y: Math.max(0, Math.min(1, pos.current.y + d[1] * 0.05)) };
      place();
    };
    w.addEventListener('pointermove', fromEv);
    w.addEventListener('pointerdown', fromEv);
    w.addEventListener('keydown', key);
    const ro = new ResizeObserver(place);
    ro.observe(w);
    return () => {
      w.removeEventListener('pointermove', fromEv);
      w.removeEventListener('pointerdown', fromEv);
      w.removeEventListener('keydown', key);
      ro.disconnect();
    };
  }, []);

  return (
    <>
      <div className="lens-wrap" ref={wrap} tabIndex={0} role="img" aria-label="Old faded photo with a magnifier showing the restored version. Arrow keys move the lens.">
        <Picture src="demos/upscale-lo" alt="" sizes="(max-width: 600px) 100vw, 520px" loading="eager" />
        {/* the lens shows the hi-res at 2×, so it uses the largest file */}
        <div className="lens" ref={lens} style={{ backgroundImage: 'url(/assets/demos/upscale-hi.webp)' }} />
        <ExampleTag />
      </div>
      <p className="note" style={{ fontSize: 18 }}>
        move over the photo: the lens shows the restored version
      </p>
    </>
  );
}

const STATS: [string, number][] = [
  ['SPD', 7],
  ['STR', 5],
  ['CHARM', 9],
  ['LORE', 8],
];

/** Character sheet + power bars (#10): cells fill one by one, numbers scramble. */
export function CharacterDemo() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const rm = prefersReduced();
      gsap.utils.toArray<HTMLElement>('.stat', root.current).forEach((row, k) => {
        const v = STATS[k][1];
        const cells = [...row.querySelectorAll('i')].slice(0, v);
        const val = row.querySelector<HTMLElement>('.val')!;
        if (rm) {
          cells.forEach((c) => c.classList.add('on'));
          val.textContent = String(v * 11);
          return;
        }
        gsap.fromTo(
          cells,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.12, stagger: 0.05, delay: 0.3 + k * 0.12, onStart: () => cells.forEach((c) => c.classList.add('on')) },
        );
        gsap.to(val, { duration: 0.9, delay: 0.3 + k * 0.12, scrambleText: { text: String(v * 11), chars: '0123456789', speed: 0.5 } });
      });
    },
    { scope: root },
  );
  return (
    <div ref={root}>
      <Picture className="panel-img" src="demos/oc-2" alt="Original character sheet: full body, turnaround, expressions and palette" sizes={PANEL_SIZES} loading="eager" />
      <div className="stats">
        {STATS.map(([k]) => (
          <div className="stat" key={k}>
            <span>{k}</span>
            <span className="bar" aria-hidden="true">
              {Array.from({ length: 10 }, (_, i) => (
                <i key={i} />
              ))}
            </span>
            <span className="val">00</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Mascot evolution: sketch → color → sheet → loop (the 4th stage is the Helper-bot 12-frame sprite). */
export function EvolutionDemo() {
  const steps = ['01 SKETCH', '02 COLOR', '03 SHEET'];
  return (
    <div className="evo">
      {steps.map((label, i) => (
        <figure key={label}>
          <Picture src={`demos/mascot-evo-${i + 1}`} alt="" sizes="(max-width: 900px) 50vw, 140px" loading="eager" />
          <figcaption>{label}</figcaption>
        </figure>
      ))}
      <figure>
        <span className="sprite bot-loop" role="img" aria-label="Animated loop: the Helper-bot spinning its propeller and blinking" />
        <figcaption>04 LOOP ▶</figcaption>
      </figure>
    </div>
  );
}

export function DeviceDemo() {
  return <Picture className="panel-img" src="services/web" alt="A landing page shown on a laptop and a phone" sizes={PANEL_SIZES} loading="eager" />;
}
