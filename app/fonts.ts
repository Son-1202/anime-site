import { Anton, Big_Shoulders, Dela_Gothic_One, JetBrains_Mono, Pangolin, Plus_Jakarta_Sans, Sedgwick_Ave_Display } from 'next/font/google';

// DESIGN.md §2. ("Big Shoulders Display" is now the opsz axis of Google's "Big Shoulders"; large sizes get the display cut.)
// Latin subset only; only Anton + Plus Jakarta Sans are preloaded (MOTION.md §4).
export const anton = Anton({ weight: '400', subsets: ['latin'], variable: '--font-anton', display: 'swap' });
export const jakarta = Plus_Jakarta_Sans({ weight: ['400', '500', '600', '700'], subsets: ['latin'], variable: '--font-jakarta', display: 'swap' });
export const bigShoulders = Big_Shoulders({ weight: ['800', '900'], subsets: ['latin'], variable: '--font-num', display: 'swap', preload: false, adjustFontFallback: false });
export const mono = JetBrains_Mono({ weight: ['400', '700'], subsets: ['latin'], variable: '--font-mono', display: 'swap', preload: false });
export const pangolin = Pangolin({ weight: '400', subsets: ['latin'], variable: '--font-hand', display: 'swap', preload: false });
export const sedgwick = Sedgwick_Ave_Display({ weight: '400', subsets: ['latin'], variable: '--font-brush', display: 'swap', preload: false });
// Decorative katakana only (always aria-hidden). Google serves the kana in unnamed unicode-range slices, so no
// `subsets` filter here: the browser downloads only the one or two slices the page actually uses.
export const dela = Dela_Gothic_One({ weight: '400', variable: '--font-jp', display: 'swap', preload: false });

export const fontVars = [anton, jakarta, bigShoulders, mono, pangolin, sedgwick, dela].map((f) => f.variable).join(' ');
