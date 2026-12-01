import type { Metadata } from 'next';
import { routing } from '@/i18n/routing';
import { fontVariables } from './fonts';

export const metadata: Metadata = {
  title: 'Onyx Armor — Design proposal',
  robots: { index: false, follow: false },
};

/**
 * GitHub Pages has no server-side language negotiation, so the root sends visitors to the
 * default locale with a meta refresh (no JavaScript needed) and a visible fallback link.
 */
export default function RootRedirect() {
  const target = `./${routing.defaultLocale}/`;
  return (
    <html lang={routing.defaultLocale} className={fontVariables}>
      <head>
        <meta httpEquiv="refresh" content={`0; url=${target}`} />
      </head>
      <body className="grid min-h-dvh place-items-center">
        <a href={target} className="underline">
          Continue to Onyx Armor
        </a>
      </body>
    </html>
  );
}
