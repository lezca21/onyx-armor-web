import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'Onyx Armor — Design proposal',
  description: 'Design proposal for the Onyx Armor website. Not the official Onyx Armor website.',
  // The proposal must never be indexed (see CLAUDE.md, content rules).
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
