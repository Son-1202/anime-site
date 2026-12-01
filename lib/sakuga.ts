'use client';
// Client-only loader for the vendored sakuga-vfx classic scripts (public/vendor/sakuga-vfx, MIT, see LICENSE there).
// Each element file is self-contained; we load one only when its section is about to be seen.
export type SakugaName = 'button' | 'tabs' | 'slider' | 'progress';

const pending = new Map<SakugaName, Promise<void>>();

export function loadSakuga(name: SakugaName): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  const tag = `sakuga-${name}`;
  if (customElements.get(tag)) return Promise.resolve();
  let p = pending.get(name);
  if (!p) {
    p = new Promise<void>((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `/vendor/sakuga-vfx/${name}.js`;
      s.async = true;
      s.onload = () => customElements.whenDefined(tag).then(() => resolve());
      s.onerror = () => {
        pending.delete(name);
        reject(new Error(`sakuga ${name} failed to load`));
      };
      document.head.appendChild(s);
    });
    pending.set(name, p);
  }
  return p;
}

/** Load the given elements when `el` comes within ~1 viewport of the screen. Returns a cleanup. */
export function loadSakugaNear(el: Element | null, names: SakugaName[]): () => void {
  if (!el || typeof IntersectionObserver === 'undefined') {
    names.forEach((n) => loadSakuga(n).catch(() => {}));
    return () => {};
  }
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        names.forEach((n) => loadSakuga(n).catch(() => {}));
      }
    },
    { rootMargin: '100% 0px' },
  );
  io.observe(el);
  return () => io.disconnect();
}
