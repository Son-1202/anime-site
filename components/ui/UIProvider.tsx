'use client';
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import Panel, { type PanelContent } from './Panel';
import CutIn, { type CutInHandle } from './CutIn';
import { scrollToTarget } from '@/lib/motion/scroll';

interface UIApi {
  /** Open the service / case panel; focus returns to `from` on close. */
  openPanel: (content: PanelContent, from: HTMLElement | null) => void;
  /** Close any panel, pick a service in the commission form, scroll there and focus it. */
  commission: (serviceId?: string) => void;
  /** The form registers its picker here. */
  registerPicker: (fn: ((id: string) => void) | null) => void;
  /** Success cut-in toast; shows the request reference id when given. */
  cutIn: (id?: string) => void;
}

const UIContext = createContext<UIApi | null>(null);

export function useUI(): UIApi {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI must be used inside <UIProvider>');
  return ctx;
}

interface PanelState {
  content: PanelContent;
  from: HTMLElement | null;
  n: number;
}

export default function UIProvider({ children }: { children: React.ReactNode }) {
  const [panel, setPanel] = useState<PanelState | null>(null);
  const panelRef = useRef<PanelState | null>(null);
  const picker = useRef<((id: string) => void) | null>(null);
  const cut = useRef<CutInHandle>(null);

  const openPanel = useCallback((content: PanelContent, from: HTMLElement | null) => {
    const next = { content, from, n: (panelRef.current?.n ?? 0) + 1 };
    panelRef.current = next;
    setPanel(next);
  }, []);

  const closePanel = useCallback((returnFocus: boolean) => {
    const from = panelRef.current?.from;
    panelRef.current = null;
    setPanel(null);
    if (returnFocus && from) requestAnimationFrame(() => from.focus({ preventScroll: true }));
  }, []);

  const commission = useCallback(
    (serviceId?: string) => {
      closePanel(false);
      // wait a frame so the panel unmounts and the scroll lock is released
      requestAnimationFrame(() => {
        if (serviceId) picker.current?.(serviceId);
        const sec = document.getElementById('commission');
        if (!sec) return;
        scrollToTarget(sec);
        const first =
          (serviceId && sec.querySelector<HTMLInputElement>(`input[name="service"][value="${serviceId}"]`)) ||
          sec.querySelector<HTMLInputElement>('input[name="service"]');
        first?.focus({ preventScroll: true });
      });
    },
    [closePanel],
  );

  const api = useMemo<UIApi>(
    () => ({
      openPanel,
      commission,
      registerPicker: (fn) => {
        picker.current = fn;
      },
      cutIn: (id?: string) => cut.current?.play(id),
    }),
    [openPanel, commission],
  );

  return (
    <UIContext.Provider value={api}>
      {children}
      {panel && <Panel key={panel.n} content={panel.content} onClose={() => closePanel(true)} onCommission={commission} />}
      <CutIn ref={cut} />
    </UIContext.Provider>
  );
}
