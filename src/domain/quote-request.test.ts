import { describe, expect, it } from 'vitest';
import { demoReference, quoteSummaryText, validateQuoteRequest } from './quote-request';

const valid = {
  name: 'Test Officer',
  title: 'Sergeant',
  agency: 'Test County Sheriff',
  state: 'Florida',
  email: 'officer@example.gov',
  phone: '+1 (305) 555-0100',
  officers: '25',
  deadline: '2027-03-01',
  route: 'naspo',
  message: '',
};

const labels = {
  heading: 'Quote request',
  reference: 'Reference',
  notice: 'Demo: nothing was sent.',
  items: 'Items',
  needSizing: 'Need sizing help',
  fields: {
    name: 'Name',
    title: 'Title',
    agency: 'Agency',
    state: 'State',
    email: 'Email',
    phone: 'Phone',
    officers: 'Officers',
    deadline: 'Needed by',
    route: 'Purchasing',
    message: 'Message',
  },
  routes: { naspo: 'NASPO ValuePoint', 'purchase-order': 'Purchase order', other: 'Other' },
};

describe('quote request', () => {
  it('accepts a complete request and coerces the officer count', () => {
    const result = validateQuoteRequest(valid);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.request.officers).toBe(25);
  });

  it('returns one error key per invalid field', () => {
    const result = validateQuoteRequest({
      ...valid,
      name: ' ',
      email: 'nope',
      phone: 'abc',
      officers: '0',
      deadline: '03/01/2027',
      route: 'cash',
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toEqual({
        name: 'required',
        email: 'email',
        phone: 'phone',
        officers: 'number',
        deadline: 'date',
        route: 'required',
      });
    }
  });

  it('makes a readable local reference', () => {
    expect(demoReference(new Date('2026-12-01T10:00:00Z'), 0.5)).toBe('DEMO-20261201-I000');
    expect(demoReference(new Date('2026-12-01T10:00:00Z'), 0)).toBe('DEMO-20261201-0000');
  });

  it('writes a plain-text summary with items and filled fields only', () => {
    const result = validateQuoteRequest({ ...valid, title: '', phone: '' });
    if (!result.ok) throw new Error('expected valid');
    const text = quoteSummaryText(
      result.request,
      [
        { kind: 'product', slug: 'patrol', name: 'Patrol', quantity: 20, color: 'Navy' },
        { kind: 'product', slug: 'apollo', name: 'Apollo', quantity: 5, size: 'L' },
        {
          kind: 'configuredCarrier',
          configId: 'c1',
          name: 'Patrol (configured)',
          summary: ['Navy', 'MOLLE'],
          shareUrl: 'https://example.com/c1',
          quantity: 2,
        },
      ],
      'DEMO-1',
      labels,
    );
    expect(text).toContain('Reference: DEMO-1');
    expect(text).toContain('- 20 × Patrol (Need sizing help, Navy)');
    expect(text).toContain('- 5 × Apollo (L)');
    expect(text).toContain('- 2 × Patrol (configured) (Navy, MOLLE)');
    expect(text).toContain('Purchasing: NASPO ValuePoint');
    expect(text).not.toContain('Title:');
    expect(text).not.toContain('Phone:');
  });
});
