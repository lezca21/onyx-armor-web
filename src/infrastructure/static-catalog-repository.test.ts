import { describe, expect, it } from 'vitest';
import { PROFESSION_ORDER, catalog } from '@/content/catalog';
import { makeCarrier, makePanel } from '@/domain/test-fixtures';
import { StaticCatalogRepository } from './static-catalog-repository';

describe('StaticCatalogRepository', () => {
  const repo = new StaticCatalogRepository(
    [makePanel(), makeCarrier(), makeCarrier({ slug: 'hidden', status: 'draft' })],
    ['patrol', 'k9'],
  );

  it('lists publishable products only', async () => {
    expect((await repo.listProducts()).map((p) => p.slug)).toEqual(['panel-a', 'carrier-a']);
  });

  it('gets a product by slug, hiding drafts', async () => {
    expect((await repo.getProduct('carrier-a'))?.name).toBe('Carrier A');
    expect(await repo.getProduct('hidden')).toBeUndefined();
  });

  it('lists products and active professions', async () => {
    expect((await repo.listByProfession('patrol')).map((p) => p.slug)).toEqual(['carrier-a']);
    expect(await repo.listProfessions()).toEqual(['patrol']);
  });
});

describe('real catalog', () => {
  const repo = new StaticCatalogRepository(catalog, PROFESSION_ORDER);

  it('loads and validates at import time', () => {
    expect(catalog.length).toBeGreaterThan(15);
  });

  it('only exposes professions with published carriers', async () => {
    expect(await repo.listProfessions()).toEqual(['patrol', 'concealable', 'fire-ems']);
  });

  it('never exposes drafts', async () => {
    const slugs = (await repo.listProducts()).map((p) => p.slug);
    for (const draft of ['ffr', 'k9', 'atlas', 'atlas-ppc', 'roc', 'thunderbird', 'spike-i']) {
      expect(slugs).not.toContain(draft);
    }
  });
});
