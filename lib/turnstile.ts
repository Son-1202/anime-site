'use client';
import { useEffect, useMemo, useRef } from 'react';
import { TURNSTILE_SITE_KEY, turnstileOn } from './turnstile-hosts';

// Cloudflare Turnstile, rendered only on the hosts its widget allows (lib/turnstile-hosts.ts).
// The script loads lazily when the form section nears the viewport.
const siteKey = () => (typeof window !== 'undefined' && turnstileOn(window.location.hostname) ? TURNSTILE_SITE_KEY : '');
const SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

interface TurnstileApi {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  getResponse: (id: string) => string | undefined;
  reset: (id: string) => void;
  remove: (id: string) => void;
}
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let loading: Promise<TurnstileApi> | null = null;
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = SRC;
      s.async = true;
      s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile missing')));
      s.onerror = () => {
        loading = null;
        reject(new Error('turnstile failed to load'));
      };
      document.head.appendChild(s);
    });
  }
  return loading;
}

/** Returns token()/reset(). token() is null when Turnstile is not configured (field omitted). */
export function useTurnstile(section: React.RefObject<HTMLElement | null>, slot: React.RefObject<HTMLDivElement | null>) {
  const widget = useRef<string | null>(null);

  useEffect(() => {
    const SITE_KEY = siteKey();
    if (!SITE_KEY || !section.current) return;
    let cancelled = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        loadTurnstile()
          .then((t) => {
            if (cancelled || !slot.current || widget.current) return;
            widget.current = t.render(slot.current, { sitekey: SITE_KEY, theme: 'dark', size: 'flexible', appearance: 'interaction-only' });
          })
          .catch(() => {});
      },
      { rootMargin: '50% 0px' },
    );
    io.observe(section.current);
    return () => {
      cancelled = true;
      io.disconnect();
      if (widget.current && window.turnstile) window.turnstile.remove(widget.current);
      widget.current = null;
    };
  }, [section, slot]);

  return useMemo(
    () => ({
      token: (): string | null => {
        if (!siteKey()) return null;
        return (widget.current && window.turnstile?.getResponse(widget.current)) || '';
      },
      reset: () => {
        if (widget.current && window.turnstile) window.turnstile.reset(widget.current);
      },
    }),
    [],
  );
}
