import { Barlow, Barlow_Condensed } from 'next/font/google';

/** Brand typefaces ("B · Technical premium"), self-hosted by next/font at build time. */
const barlow = Barlow({
  subsets: ['latin'],
  // Only the weights in use: each extra file competes with the LCP image on slow mobile links.
  weight: ['400', '600'],
  variable: '--font-barlow',
  display: 'swap',
});

const barlowCondensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['600'],
  variable: '--font-barlow-condensed',
  // Display type is set huge (hero wordmark, page titles): a late swap there moves the whole
  // screen (CLS). 'optional' uses the preloaded font when it is ready for the first paint and
  // otherwise keeps the fallback for that visit, so the layout never jumps.
  display: 'optional',
});

/** Class names to put on <html> so the CSS variables resolve everywhere. */
export const fontVariables = `${barlow.variable} ${barlowCondensed.variable}`;
