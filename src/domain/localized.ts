import { z } from 'zod';

/** Locales the site is built for. English ships first; Spanish is added in F12. */
export const LOCALES = ['en', 'es'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

/** A value per locale. English is required; other locales fall back to it until translated. */
export function localized<T extends z.ZodType>(schema: T) {
  return z.object({ en: schema, es: schema.optional() });
}

export const LocalizedText = localized(z.string().min(1));
export type LocalizedText = z.infer<typeof LocalizedText>;

/** Returns the value for `locale`, falling back to English. */
export function pick<T>(value: { en: T; es?: T | undefined }, locale: Locale): T {
  return locale === 'es' && value.es !== undefined ? value.es : value.en;
}
