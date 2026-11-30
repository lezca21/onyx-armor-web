import type { BallisticPanel, Carrier } from './product';

/** Builders for domain tests. Values are illustrative and never used as site content. */
const source = [{ url: 'https://example.com/source', retrievedAt: '2026-11-30' }];

export function makePanel(overrides: Partial<BallisticPanel> = {}): BallisticPanel {
  return {
    kind: 'panel',
    slug: 'panel-a',
    name: 'Panel A',
    status: 'published',
    summary: { en: 'A panel.' },
    features: { en: ['Flexible'] },
    images: [],
    colors: [],
    sources: source,
    fit: 'neutral',
    sizes: [],
    nij: {
      status: 'verified',
      standard: '0101.06',
      level: 'IIIA',
      model: 'MODEL-1',
      cplUrl: 'https://example.com/cpl',
      verifiedAt: '2026-11-30',
    },
    ...overrides,
  };
}

export function makeCarrier(overrides: Partial<Carrier> = {}): Carrier {
  return {
    kind: 'carrier',
    slug: 'carrier-a',
    name: 'Carrier A',
    status: 'published',
    summary: { en: 'A carrier.' },
    features: { en: ['Adjustable'] },
    images: [],
    colors: ['Black'],
    sources: source,
    professions: ['patrol'],
    materials: { en: ['Polyester'] },
    compatiblePanels: ['panel-a'],
    platePockets: [],
    ...overrides,
  };
}
