import { describe, expect, it } from 'vitest';
import en from '../../messages/en.json';
import es from '../../messages/es.json';
import { PUBLISHED_LOCALES, routing } from '@/i18n/routing';

/** Flattens nested message objects into dotted keys ("Home.title"). */
function keys(obj: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) =>
    value && typeof value === 'object'
      ? keys(value as Record<string, unknown>, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );
}

describe('UI messages', () => {
  it('Spanish and English define exactly the same keys', () => {
    expect(keys(es).sort()).toEqual(keys(en).sort());
  });

  it('no message is empty', () => {
    for (const [locale, messages] of Object.entries({ en, es })) {
      const flat = keys(messages);
      for (const key of flat) {
        const value = key
          .split('.')
          .reduce<unknown>((acc, k) => (acc as Record<string, unknown>)[k], messages);
        expect(String(value).trim(), `${locale}:${key}`).not.toBe('');
      }
    }
  });

  it('publishes English only until the Spanish feature (F12)', () => {
    expect(PUBLISHED_LOCALES).toEqual(['en']);
    expect(routing.locales).toContain('es');
  });
});
