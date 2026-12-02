import { describe, expect, it } from 'vitest';
import { REGISTRATION_FIELDS, daysSince, validateRegistration } from './warranty-registration';

const today = new Date('2026-12-02T12:00:00Z');
const valid = {
  officer: 'Test Officer',
  agency: 'Test County Sheriff',
  email: 'officer@example.gov',
  address: '1 Main St',
  city: 'Miami',
  state: 'FL',
  zip: '33122',
  phone: '305 000 0000',
  model: 'Patrol',
  serial: 'SN-0001',
  purchased: '2026-11-20',
  place: 'Onyx Armor',
};

describe('warranty registration', () => {
  it('lists the official form fields', () => {
    expect(REGISTRATION_FIELDS).toHaveLength(12);
  });

  it('accepts a registration within the 30-day window', () => {
    expect(validateRegistration(valid, today)).toEqual({ ok: true, registration: valid });
  });

  it('flags missing fields, a bad zip, a future date and a late registration', () => {
    const result = validateRegistration({ ...valid, officer: '', zip: '331' }, today);
    expect(result).toEqual({ ok: false, errors: { officer: 'required', zip: 'zip' } });
    expect(validateRegistration({ ...valid, purchased: '2026-12-05' }, today)).toEqual({
      ok: false,
      errors: { purchased: 'future' },
    });
    expect(validateRegistration({ ...valid, purchased: '2026-10-01' }, today)).toEqual({
      ok: false,
      errors: { purchased: 'late' },
    });
  });

  it('counts whole days in UTC', () => {
    expect(daysSince('2026-12-01', today)).toBe(1);
  });
});
