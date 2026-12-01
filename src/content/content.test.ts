import { describe, expect, it } from 'vitest';
import { validateCatalog } from '@/domain/catalog-rules';
import { isVerified } from '@/domain/nij';
import { Product } from '@/domain/product';
import { image } from './images';
import { panels } from './panels';

describe('panel content', () => {
  it('every panel matches the product schema', () => {
    for (const panel of panels) {
      const result = Product.safeParse(panel);
      expect(result.success, `${panel.slug}: ${result.error?.message}`).toBe(true);
    }
  });

  it('passes the catalog integrity rules', () => {
    expect(validateCatalog(panels)).toEqual([]);
  });

  it('publishes only panels verified on the CPL', () => {
    const published = panels.filter((p) => p.status === 'published');
    expect(published.length).toBeGreaterThan(0);
    for (const panel of published) expect(isVerified(panel.nij), panel.slug).toBe(true);
  });
});

describe('image()', () => {
  it('resolves alt text and real dimensions', () => {
    const hero = image('hero/officer-carrier');
    expect(hero.src).toBe('/images/hero/officer-carrier.webp');
    expect(hero.alt.en.length).toBeGreaterThan(10);
    expect(hero.width).toBeGreaterThan(1000);
  });

  it('throws for unknown ids', () => {
    expect(() => image('nope/missing')).toThrow(/Unknown/);
  });
});
