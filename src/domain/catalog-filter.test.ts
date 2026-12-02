import { describe, expect, it } from 'vitest';
import {
  categoriesOf,
  categoryCounts,
  matchesCategory,
  parseCatalogCategory,
  serializeCatalogCategory,
} from './catalog-filter';

describe('catalog filter', () => {
  it('derives categories from professions, and "panels" for panels', () => {
    expect(categoriesOf({ kind: 'carrier', professions: ['patrol', 'tactical'] })).toEqual([
      'patrol',
      'tactical',
    ]);
    expect(categoriesOf({ kind: 'carrier' })).toEqual([]);
    expect(categoriesOf({ kind: 'panel' })).toEqual(['panels']);
  });

  it('reads and writes the category from the URL, ignoring unknown values', () => {
    expect(parseCatalogCategory('?category=patrol', ['patrol', 'panels'])).toBe('patrol');
    expect(parseCatalogCategory('?category=rifle', ['patrol'])).toBeNull();
    expect(parseCatalogCategory('', ['patrol'])).toBeNull();
    expect(serializeCatalogCategory('panels')).toBe('?category=panels');
    expect(serializeCatalogCategory(null)).toBe('');
  });

  it('matches items and counts categories in display order, skipping empty ones', () => {
    const patrol = { categories: ['patrol'] as const };
    const items = [patrol, { categories: ['panels'] as const }];
    expect(matchesCategory(patrol, null)).toBe(true);
    expect(matchesCategory(patrol, 'panels')).toBe(false);
    expect(categoryCounts(items, ['panels', 'k9', 'patrol'])).toEqual([
      { category: 'panels', count: 1 },
      { category: 'patrol', count: 1 },
    ]);
  });
});
