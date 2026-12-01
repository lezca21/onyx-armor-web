import { describe, expect, it } from 'vitest';
import { company } from '@/content/company';
import { publicFacts, telHref } from './company';

describe('company', () => {
  it('builds a valid tel: link from the E.164 number', () => {
    expect(telHref(company)).toBe('tel:+18005534473');
  });

  it('exposes confirmed facts only', () => {
    const ids = publicFacts(company).map((f) => f.id);
    expect(ids).toEqual(['founded', 'facility', 'iso-since']);
    expect(ids).not.toContain('facility-size');
  });

  it('lists the four certifications shown on the legacy site', () => {
    expect(company.certifications.map((c) => c.id)).toEqual([
      'nij',
      'iso-9001',
      'made-in-usa',
      'naspo',
    ]);
  });
});
