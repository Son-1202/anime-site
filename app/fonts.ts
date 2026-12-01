import { Anton, Big_Shoulders, JetBrains_Mono, Pangolin, Plus_Jakarta_Sans, Sedgwick_Ave_Display } from 'next/font/google';
import localFont from 'next/font/local';

// DESIGN.md §2. ("Big Shoulders Display" is now the opsz axis of Google's "Big Shoulders"; large sizes get the display cut.)
// Latin subset only; only Anton + Plus Jakarta Sans are preloaded (MOTION.md §4).
export const anton = Anton({ weight: '400', subsets: ['latin'], variable: '--font-anton', display: 'swap' });
export const jakarta = Plus_Jakarta_Sans({ weight: ['400', '500', '600', '700'], subsets: ['latin'], variable: '--font-jakarta', display: 'swap' });
export const bigShoulders = Big_Shoulders({ weight: ['800', '900'], subsets: ['latin'], variable: '--font-num', display: 'swap', preload: false, adjustFontFallback: false });
export const mono = JetBrains_Mono({ weight: ['400', '700'], subsets: ['latin'], variable: '--font-mono', display: 'swap', preload: false });
export const pangolin = Pangolin({ weight: '400', subsets: ['latin'], variable: '--font-hand', display: 'swap', preload: false });
export const sedgwick = Sedgwick_Ave_Display({ weight: '400', subsets: ['latin'], variable: '--font-brush', display: 'swap', preload: false });
// Dela Gothic One: decorative katakana only (always aria-hidden). Through next/font/google it ships 123
// unicode-range @font-face rules (~95 KB render-blocking CSS) because the kana live in unnamed slices.
// Instead we self-host Google's own file subset to the ~40 characters the site uses (4 KB):
// regenerate with `python3 scripts/subset-kana-font.py` after changing any katakana.
export const dela = localFont({
  src: './fonts/dela-gothic-kana.woff2',
  weight: '400',
  variable: '--font-jp',
  display: 'swap',
  preload: false,
  fallback: ['sans-serif'],
});

export const fontVars = [anton, jakarta, bigShoulders, mono, pangolin, sedgwick, dela].map((f) => f.variable).join(' ');
