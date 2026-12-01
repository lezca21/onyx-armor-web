import { describe, expect, it } from 'vitest';
import { acceptedPanelClaims, distinctLevels } from './protection';
import { makeCarrier, makePanel } from './test-fixtures';

const iiia = makePanel({ slug: 'iiia' });
const ii = makePanel({
  slug: 'ii',
  nij: { ...makePanel().nij, level: 'II' } as ReturnType<typeof makePanel>['nij'],
});
const draft = makePanel({ slug: 'draft', status: 'draft' });
const unverified = makePanel({
  slug: 'unverified',
  nij: { status: 'unverified', claimed: 'IIIA', source: 'https://example.com' },
});

describe('acceptedPanelClaims', () => {
  it('keeps only published, verified panels the carrier accepts', () => {
    const carrier = makeCarrier({
      compatiblePanels: ['iiia', 'ii', 'draft', 'unverified', 'nope'],
    });
    const claims = acceptedPanelClaims(carrier, [iiia, ii, draft, unverified, makeCarrier()]);
    expect(claims.map((c) => c.level)).toEqual(['IIIA', 'II']);
  });
});

describe('distinctLevels', () => {
  it('returns unique levels in the standard order', () => {
    const claims = acceptedPanelClaims(makeCarrier({ compatiblePanels: ['iiia', 'ii', 'iiia'] }), [
      iiia,
      ii,
    ]);
    expect(distinctLevels(claims, '0101.06')).toEqual(['II', 'IIIA']);
    expect(distinctLevels(claims, '0101.07')).toEqual([]);
  });
});
