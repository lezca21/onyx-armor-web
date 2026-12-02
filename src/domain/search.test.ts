import { describe, expect, it } from 'vitest';
import { normalize, searchEntries } from './search';

const entries = [
  { title: 'Patrol', href: '/products/patrol/', kind: 'Carrier', text: 'Front zipper MOLLE' },
  {
    title: 'PRO-AIR IIIA',
    href: '/products/pro-air-iiia/',
    kind: 'Ballistic panel',
    text: 'IIIA PL-IIIA-01',
  },
  { title: 'Support', href: '/support/', kind: 'Page', text: 'Sizing warranty care' },
  { title: 'Apollo', href: '/products/apollo/', kind: 'Carrier', text: 'Concealable patrol shirt' },
];

describe('search', () => {
  it('ignores case and accents', () => {
    expect(normalize('Garantía ÁÉ')).toBe('garantia ae');
  });

  it('needs every word, ranks title matches first', () => {
    expect(searchEntries(entries, 'patrol').map((e) => e.title)).toEqual(['Patrol', 'Apollo']);
    expect(searchEntries(entries, 'iiia pl').map((e) => e.title)).toEqual(['PRO-AIR IIIA']);
    expect(searchEntries(entries, 'warranty')[0]?.href).toBe('/support/');
    expect(searchEntries(entries, 'carrier')).toHaveLength(2);
  });

  it('returns nothing for an empty or unmatched query and respects the limit', () => {
    expect(searchEntries(entries, '   ')).toEqual([]);
    expect(searchEntries(entries, 'rifle plate')).toEqual([]);
    expect(searchEntries(entries, 'a', 2)).toHaveLength(2);
  });

  it('orders equal scores alphabetically', () => {
    const same = [
      { title: 'Zeta', href: '/z/', kind: 'Page', text: 'vest' },
      { title: 'Alpha', href: '/a/', kind: 'Page', text: 'vest' },
    ];
    expect(searchEntries(same, 'vest').map((e) => e.title)).toEqual(['Alpha', 'Zeta']);
  });
});
