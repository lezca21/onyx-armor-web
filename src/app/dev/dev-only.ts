import { notFound } from 'next/navigation';

/**
 * Internal review pages (/dev/*) exist only in development. In the production export they
 * render the not-found page, so they never ship visible content.
 */
export function assertDevOnly(): void {
  if (process.env.NODE_ENV === 'production' && process.env.SHOW_DEV_PAGES !== '1') notFound();
}
