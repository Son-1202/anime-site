// Registry of the responsive images in public/assets (docs/ASSETS.md).
// Files: `<base>-<name>.avif|webp` per width plus `<base>.webp` (largest) as the fallback src.
// `variants` maps the width in the FILE NAME to the file's REAL pixel width (they differ where a
// source was smaller than the target), so srcset `w` descriptors stay truthful.
// Swapping a final at the same path needs no code change; a new ratio only needs `w`/`h` here.

export interface AssetInfo {
  /** intrinsic size of `<base>.webp` (sets width/height to prevent layout shift) */
  w: number;
  h: number;
  variants: [fileWidth: number, realWidth: number][];
}

export const ASSETS = {
  'mascot/son-hero': { w: 1076, h: 2202, variants: [[480, 480], [800, 800], [1200, 1076]] },
  'mascot/son-rush': { w: 1200, h: 1563, variants: [[480, 480], [800, 800], [1200, 1200]] },
  'mascot/son-wave': { w: 800, h: 1335, variants: [[400, 400], [800, 800]] },
  'mascot/son-celebrate': { w: 800, h: 886, variants: [[400, 400], [800, 800]] },
  'mascot/bot-idle': { w: 512, h: 543, variants: [[256, 256], [512, 512]] },
  'mascot/bot-working': { w: 512, h: 482, variants: [[256, 256], [512, 512]] },
  'mascot/sheet-turnaround': { w: 1200, h: 678, variants: [[800, 800], [1200, 1200]] },
  'mascot/sheet-expressions': { w: 1200, h: 678, variants: [[800, 800], [1200, 1200]] },
  'services/mascot': { w: 1000, h: 747, variants: [[640, 640], [1000, 1000]] },
  'services/room': { w: 1000, h: 747, variants: [[640, 640], [1000, 1000]] },
  'services/upscale': { w: 1000, h: 747, variants: [[640, 640], [1000, 1000]] },
  'services/character': { w: 1000, h: 747, variants: [[640, 640], [1000, 1000]] },
  'services/web': { w: 1000, h: 747, variants: [[640, 640], [1000, 1000]] },
  'demos/room-before': { w: 1000, h: 1250, variants: [[640, 640], [1000, 1000]] },
  'demos/room-after-1': { w: 1000, h: 1250, variants: [[640, 640], [1000, 1000]] },
  'demos/room-after-2': { w: 1000, h: 1250, variants: [[640, 640], [1000, 1000]] },
  'demos/room-after-3': { w: 1000, h: 1250, variants: [[640, 640], [1000, 1000]] },
  'demos/upscale-lo': { w: 1000, h: 1000, variants: [[640, 640], [1000, 1000]] },
  'demos/upscale-hi': { w: 1000, h: 1000, variants: [[640, 640], [1000, 1000]] },
  'demos/mascot-evo-1': { w: 640, h: 960, variants: [[400, 400], [800, 640]] },
  'demos/mascot-evo-2': { w: 800, h: 1060, variants: [[400, 400], [800, 800]] },
  'demos/mascot-evo-3': { w: 800, h: 619, variants: [[400, 400], [800, 800]] },
  'demos/oc-1': { w: 1000, h: 747, variants: [[640, 640], [1000, 1000]] },
  'demos/oc-2': { w: 1000, h: 1250, variants: [[640, 640], [1000, 1000]] },
} satisfies Record<string, AssetInfo>;

export type AssetKey = keyof typeof ASSETS;

export const assetUrl = (key: AssetKey | string) => `/assets/${key}.webp`;

export function srcSet(key: AssetKey, ext: 'avif' | 'webp') {
  return (ASSETS[key] as AssetInfo).variants.map(([file, real]) => `/assets/${key}-${file}.${ext} ${real}w`).join(', ');
}

/** "/assets/mascot/son-hero.webp" → "mascot/son-hero" when it is a registered responsive asset. */
export function keyFromPath(path: string): AssetKey | null {
  const k = path.replace(/^\/assets\//, '').replace(/\.webp$/, '');
  return k in ASSETS ? (k as AssetKey) : null;
}
