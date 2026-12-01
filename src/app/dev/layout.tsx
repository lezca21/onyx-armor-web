import type { ReactNode } from 'react';
import { fontVariables } from '../fonts';

/** Document for the dev-only review pages (they live outside the locale layout). */
export default function DevLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
