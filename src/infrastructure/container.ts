import { cache } from 'react';
import { PROFESSION_ORDER, catalog } from '@/content/catalog';
import type { CatalogRepository } from '@/domain/ports/catalog-repository';
import { StaticCatalogRepository } from './static-catalog-repository';

export interface Services {
  catalog: CatalogRepository;
}

/**
 * Composition root: the only place that knows which adapter implements each port.
 * Pages call getServices() and depend on interfaces only (dependency inversion).
 */
export const getServices = cache((): Services => ({
  catalog: new StaticCatalogRepository(catalog, PROFESSION_ORDER),
}));
