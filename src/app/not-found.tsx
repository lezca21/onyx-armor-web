import { routing } from '@/i18n/routing';
import { fontVariables } from './fonts';

/**
 * Static 404 served by GitHub Pages for any unknown path. It sits outside the locale layout,
 * so it renders its own document and links back to the default locale.
 */
export default function NotFound() {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
  return (
    <html lang={routing.defaultLocale} className={fontVariables}>
      <body className="flex min-h-dvh flex-col items-center justify-center gap-5 p-8 text-center">
        <p className="eyebrow text-ink-300">Error 404</p>
        <h1 className="display text-6xl">Page not found</h1>
        <p className="text-ink-300 max-w-md">
          The page you are looking for does not exist or has moved.
        </p>
        <a
          href={`${basePath}/${routing.defaultLocale}/`}
          className="border-ink-50/40 rounded-full border px-5 py-2.5 text-sm font-semibold"
        >
          Go to the home page
        </a>
      </body>
    </html>
  );
}
