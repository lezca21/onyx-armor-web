import { defineRouting } from 'next-intl/routing';
import { LOCALES, DEFAULT_LOCALE, type Locale } from '@/domain/localized';

/**
 * Every route lives under a locale prefix (/en/…, /es/…): GitHub Pages has no server to
 * negotiate languages, so the prefix is always explicit.
 */
export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: 'always',
});

/**
 * Locales generated in the static export. Spanish is prepared but only published in F12,
 * so /es never serves English text (docs/decisions.md D13).
 */
export const PUBLISHED_LOCALES: readonly Locale[] = ['en'];
