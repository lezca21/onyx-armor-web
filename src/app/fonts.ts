import { Bebas_Neue, Poppins } from 'next/font/google';

/**
 * Brand typefaces from the Onyx brand manual (p. 11): Bebas Neue for the wordmark and headlines,
 * Poppins for text. Both are open-licensed and self-hosted by next/font at build time.
 */
const poppins = Poppins({
  subsets: ['latin'],
  // Only the weights in use: each extra file competes with the LCP on slow mobile links.
  weight: ['400', '500', '600'],
  variable: '--font-poppins',
  display: 'swap',
});

const bebas = Bebas_Neue({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-bebas',
  display: 'swap',
});

/** Class names to put on <html> so the CSS variables resolve everywhere. */
export const fontVariables = `${poppins.variable} ${bebas.variable}`;
