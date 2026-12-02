import { z } from 'zod';
import type { Company } from './company';

/**
 * The contact form (F15). Error messages are keys, translated by the UI. Demo only: the message
 * is validated in the browser and never sent anywhere.
 */
export const ContactMessage = z.object({
  name: z.string().trim().min(2, 'required'),
  email: z.email('email'),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s().-]{6,}$/, 'phone'),
  message: z.string().trim().min(10, 'message').max(2000, 'tooLong'),
});
export type ContactMessage = z.infer<typeof ContactMessage>;

export type ContactErrors = Partial<Record<keyof ContactMessage, string>>;

/** Validates raw form values; returns the message or one error key per invalid field. */
export function validateContactMessage(
  values: Record<string, unknown>,
): { ok: true; message: ContactMessage } | { ok: false; errors: ContactErrors } {
  const parsed = ContactMessage.safeParse(values);
  if (parsed.success) return { ok: true, message: parsed.data };
  const errors: ContactErrors = {};
  for (const issue of parsed.error.issues) {
    const field = issue.path[0] as keyof ContactMessage;
    errors[field] ??= issue.message;
  }
  return { ok: false, errors };
}

/** Plain contact data for client components (official Onyx data only). */
export interface ContactDetails {
  phone: { display: string; href: string };
  /** Shown only once Onyx provides an official WhatsApp number. */
  whatsapp?: { display: string; href: string };
  email: { display: string; href: string };
  address: { street: string; locality: string; full: string };
  /** Google Maps: a link to open the place and an embed URL (loaded only on request). */
  maps: { link: string; embed: string };
}

export function contactDetails(company: Company): ContactDetails {
  const { address } = company;
  const locality = `${address.city}, ${address.region} ${address.postalCode}`;
  const full = `${address.street}, ${locality}`;
  const query = encodeURIComponent(`${company.name}, ${full}`);
  return {
    phone: { display: company.phone.display, href: `tel:${company.phone.e164}` },
    ...(company.whatsapp
      ? {
          whatsapp: {
            display: company.whatsapp.display,
            href: `https://wa.me/${company.whatsapp.e164.replace('+', '')}`,
          },
        }
      : {}),
    email: { display: company.email, href: `mailto:${company.email}` },
    address: { street: address.street, locality, full },
    maps: {
      link: `https://www.google.com/maps/search/?api=1&query=${query}`,
      embed: `https://www.google.com/maps?q=${query}&z=15&output=embed`,
    },
  };
}
