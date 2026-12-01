'use client';
// Tiny signal so the hero intro waits for the preloader (or starts at once when there is none).
let done = false;
const waiters = new Set<() => void>();

export function markIntroDone() {
  if (done) return;
  done = true;
  waiters.forEach((w) => w());
  waiters.clear();
}

/** Runs cb once the intro is over. Returns an unsubscribe for effect cleanup. */
export function onIntroDone(cb: () => void): () => void {
  if (done) {
    cb();
    return () => {};
  }
  waiters.add(cb);
  return () => waiters.delete(cb);
}
