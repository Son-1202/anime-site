import { forwardRef } from 'react';
import { ASSETS, type AssetInfo, type AssetKey, keyFromPath, srcSet } from '@/lib/assets';

type ImgProps = Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'alt'>;

export interface PictureProps extends ImgProps {
  /** A registered key ("mascot/son-hero") or a public path ("/assets/mascot/son-hero.webp"). */
  src: AssetKey | string;
  alt: string;
  /** `sizes` for the srcset; defaults to full viewport width. */
  sizes?: string;
  /** LCP image: eager + fetchpriority high. */
  priority?: boolean;
}

/**
 * AVIF + WebP responsive image (docs/ASSETS.md). Static export has no image optimizer, so variants are
 * pre-generated files listed in lib/assets.ts. Unregistered paths render as a plain <img>.
 * The <picture> wrapper is `display: contents`, so CSS keeps targeting the <img>.
 */
const Picture = forwardRef<HTMLImageElement, PictureProps>(function Picture(
  { src, alt, sizes = '100vw', priority, loading, decoding, ...img },
  ref,
) {
  const key = (src in ASSETS ? src : keyFromPath(src)) as AssetKey | null;
  const info = key ? (ASSETS[key] as AssetInfo) : null;
  const common = {
    ref,
    loading: priority ? ('eager' as const) : (loading ?? ('lazy' as const)),
    decoding: decoding ?? ('async' as const),
    fetchPriority: priority ? ('high' as const) : undefined,
  };
  if (!key || !info) return <img src={src} alt={alt} {...common} {...img} />;
  return (
    <picture style={{ display: 'contents' }}>
      <source type="image/avif" srcSet={srcSet(key, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(key, 'webp')} sizes={sizes} />
      <img src={`/assets/${key}.webp`} alt={alt} width={info.w} height={info.h} {...common} {...img} />
    </picture>
  );
});

export default Picture;
