import type { ReactNode } from 'react';
import './globals.css';

/**
 * The <html> element is rendered by app/[locale]/layout.tsx (it needs the locale for `lang`).
 * Pages outside a locale (root redirect, 404, dev tools) render their own document.
 */
export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return children;
}
