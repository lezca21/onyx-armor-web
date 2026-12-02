import { describe, expect, it } from 'vitest';
import { company } from '@/content/company';
import { contactDetails, validateContactMessage } from './contact-message';

const valid = {
  name: 'Test Officer',
  email: 'officer@example.gov',
  phone: '+1 (305) 000-0000',
  message: 'We need a refit for six officers.',
};

describe('validateContactMessage', () => {
  it('accepts a complete message', () => {
    expect(validateContactMessage(valid)).toEqual({ ok: true, message: valid });
  });

  it('returns one error key per invalid field', () => {
    expect(
      validateContactMessage({ name: 'A', email: 'nope', phone: 'abc', message: 'hi' }),
    ).toEqual({
      ok: false,
      errors: { name: 'required', email: 'email', phone: 'phone', message: 'message' },
    });
    expect(validateContactMessage({ ...valid, message: 'x'.repeat(2001) })).toEqual({
      ok: false,
      errors: { message: 'tooLong' },
    });
  });
});

describe('contactDetails', () => {
  it('builds the official links and leaves WhatsApp out until Onyx provides it', () => {
    const details = contactDetails(company);
    expect(details.phone.href).toBe('tel:+18005534473');
    expect(details.email.href).toBe('mailto:info@onyxarmor.com');
    expect(details.address.full).toBe('7359 NW 34 St, Miami, FL 33122');
    expect(details.maps.embed).toContain('output=embed');
    expect(details.whatsapp).toBeUndefined();
  });

  it('adds a wa.me link when a WhatsApp number exists', () => {
    const details = contactDetails({
      ...company,
      whatsapp: { display: '+1 305 000 0000', e164: '+13050000000' },
    });
    expect(details.whatsapp?.href).toBe('https://wa.me/13050000000');
  });
});
