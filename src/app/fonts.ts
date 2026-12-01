import { Barlow, Barlow_Condensed } from 'next/font/google';

/** Brand typefaces ("B · Technical premium"), self-hosted by next/font at build time. */
const barlow = Barlow({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-barlow',
  display: 'swap',
});

const barlowCondensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-barlow-condensed',
  display: 'swap',
});

/** Class names to put on <html> so the CSS variables resolve everywhere. */
export const fontVariables = `${barlow.variable} ${barlowCondensed.variable}`;
