import { describe, expect, it } from 'vitest';
import {
  activeProfessions,
  isPublishable,
  productsForProfession,
  validateCatalog,
} from './catalog-rules';
import { DEFAULT_LOCALE, LocalizedText, pick } from './localized';
import { NijClaim, equivalentLevel, isVerified, nijLabel } from './nij';
import { Product, toSummary } from './product';
import { makeCarrier, makePanel } from './test-fixtures';

const unverified = {
  status: 'unverified',
  claimed: 'IIIA',
  source: 'https://example.com/datasheet.pdf',
} as const;

describe('localized', () => {
  it('defaults to English', () => {
    expect(DEFAULT_LOCALE).toBe('en');
  });

  it('picks the locale and falls back to English', () => {
    expect(pick({ en: 'Hello', es: 'Hola' }, 'es')).toBe('Hola');
    expect(pick({ en: 'Hello' }, 'es')).toBe('Hello');
    expect(pick({ en: 'Hello', es: 'Hola' }, 'en')).toBe('Hello');
  });

  it('requires English text', () => {
    expect(LocalizedText.safeParse({ es: 'Hola' }).success).toBe(false);
    expect(LocalizedText.safeParse({ en: '' }).success).toBe(false);
  });
});

describe('NijClaim', () => {
  it('accepts a verified claim with a valid level', () => {
    const claim = NijClaim.parse(makePanel().nij);
    expect(isVerified(claim)).toBe(true);
  });

  it('rejects a level that does not exist in the standard', () => {
    const result = NijClaim.safeParse({ ...makePanel().nij, level: 'HG2' });
    expect(result.success).toBe(false);
  });

  it('accepts an unverified claim but reports it as not verified', () => {
    expect(isVerified(NijClaim.parse(unverified))).toBe(false);
  });

  it('formats the badge label as level · standard', () => {
    const claim = makePanel().nij;
    if (!isVerified(claim)) throw new Error('fixture must be verified');
    expect(nijLabel(claim)).toBe('IIIA · NIJ 0101.06');
  });

  it('maps legacy levels to their 0101.07 equivalents', () => {
    expect(equivalentLevel('II')).toBe('HG1');
    expect(equivalentLevel('IIIA')).toBe('HG2');
    expect(equivalentLevel('III')).toBe('RF1');
    expect(equivalentLevel('IV')).toBe('RF3');
    expect(equivalentLevel('IIA')).toBeUndefined();
  });
});

describe('Product schema', () => {
  it('parses carriers and panels', () => {
    expect(Product.parse(makeCarrier()).kind).toBe('carrier');
    expect(Product.parse(makePanel()).kind).toBe('panel');
  });

  it('rejects products without a source', () => {
    expect(Product.safeParse(makeCarrier({ sources: [] })).success).toBe(false);
  });

  it('rejects non kebab-case slugs', () => {
    expect(Product.safeParse(makeCarrier({ slug: 'Patrol Carrier' })).success).toBe(false);
  });

  it('builds a summary with the first image', () => {
    const image = { src: '/images/a.jpg', alt: { en: 'Front' }, width: 500, height: 500 };
    expect(toSummary(makeCarrier({ images: [image] }))).toEqual({
      slug: 'carrier-a',
      name: 'Carrier A',
      kind: 'carrier',
      summary: { en: 'A carrier.' },
      image,
    });
    expect(toSummary(makeCarrier()).image).toBeUndefined();
  });
});

describe('catalog rules', () => {
  it('publishes carriers and verified panels only', () => {
    expect(isPublishable(makeCarrier())).toBe(true);
    expect(isPublishable(makePanel())).toBe(true);
    expect(isPublishable(makePanel({ nij: unverified }))).toBe(false);
    expect(isPublishable(makeCarrier({ status: 'draft' }))).toBe(false);
  });

  it('accepts a consistent catalog', () => {
    expect(validateCatalog([makePanel(), makeCarrier()])).toEqual([]);
  });

  it('reports duplicates, unverified published panels and unknown panels', () => {
    const issues = validateCatalog([
      makePanel({ nij: unverified }),
      makePanel({ nij: unverified }),
      makeCarrier({ compatiblePanels: ['missing'] }),
      makeCarrier({ slug: 'carrier-b', compatiblePanels: ['carrier-a'] }),
    ]);
    expect(issues).toEqual([
      { slug: 'panel-a', message: 'Duplicate slug' },
      { slug: 'panel-a', message: 'Published panel without a verified NIJ claim' },
      { slug: 'panel-a', message: 'Published panel without a verified NIJ claim' },
      { slug: 'carrier-a', message: 'Unknown compatible panel "missing"' },
      { slug: 'carrier-b', message: 'Unknown compatible panel "carrier-a"' },
    ]);
  });

  it('allows unverified panels while they are drafts', () => {
    expect(validateCatalog([makePanel({ status: 'draft', nij: unverified })])).toEqual([]);
  });

  it('lists published carriers per profession and the active professions', () => {
    const products = [
      makePanel(),
      makeCarrier(),
      makeCarrier({ slug: 'k9-vest', professions: ['k9'], status: 'draft' }),
      makeCarrier({ slug: 'swat', professions: ['tactical', 'patrol'] }),
    ];
    expect(productsForProfession(products, 'patrol').map((p) => p.slug)).toEqual([
      'carrier-a',
      'swat',
    ]);
    expect(activeProfessions(products, ['patrol', 'k9', 'tactical'])).toEqual([
      'patrol',
      'tactical',
    ]);
  });
});
