// JSX typings for the sakuga-vfx custom elements (loaded client-side from /public/vendor/sakuga-vfx).
import type { DetailedHTMLProps, HTMLAttributes } from 'react';

declare global {
  interface SakugaButtonElement extends HTMLElement {
    /** Lands a check with a glint; `hold` seconds before it goes. */
    done(hold?: number): void;
    disabled: boolean;
  }
  interface SakugaTabsElement extends HTMLElement {
    selected: number;
    readonly value: string;
  }
  interface SakugaSliderElement extends HTMLElement {
    value: string;
    readonly valueAsNumber: number;
  }
  interface SakugaProgressElement extends HTMLElement {
    /** Progress 0..1. The bar eases toward it unless `instant`. */
    set(n: number, instant?: boolean): void;
    reset(): void;
    readonly done: boolean;
  }
  interface HTMLElementTagNameMap {
    'sakuga-button': SakugaButtonElement;
    'sakuga-tabs': SakugaTabsElement;
    'sakuga-slider': SakugaSliderElement;
    'sakuga-progress': SakugaProgressElement;
  }
}

type El<T extends HTMLElement, A = object> = DetailedHTMLProps<HTMLAttributes<T>, T> & A;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'sakuga-button': El<SakugaButtonElement, { type?: 'button' | 'submit'; variant?: 'primary' | 'secondary'; disabled?: boolean }>;
      'sakuga-tabs': El<SakugaTabsElement, { label?: string; selected?: number | string }>;
      'sakuga-slider': El<
        SakugaSliderElement,
        { value?: number | string; min?: number | string; max?: number | string; step?: number | string; unit?: string; label?: string; name?: string }
      >;
      'sakuga-progress': El<SakugaProgressElement, { label?: string; 'done-label'?: string; value?: number | string }>;
    }
  }
}

export {};
