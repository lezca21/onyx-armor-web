import { z } from 'zod';

/** Days after purchase to register a vest (onyxarmor.com/warranty). */
export const REGISTRATION_DAYS = 30;

/**
 * Vest registration (F15), with the fields of the official form on onyxarmor.com/warranty.
 * Demo only: validated in the browser and never sent. Error messages are keys.
 */
export const WarrantyRegistration = z.object({
  officer: z.string().trim().min(2, 'required'),
  agency: z.string().trim().min(2, 'required'),
  email: z.email('email'),
  address: z.string().trim().min(3, 'required'),
  city: z.string().trim().min(2, 'required'),
  state: z.string().trim().min(2, 'required'),
  zip: z
    .string()
    .trim()
    .regex(/^\d{5}(-\d{4})?$/, 'zip'),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s().-]{6,}$/, 'phone'),
  model: z.string().trim().min(2, 'required'),
  serial: z.string().trim().min(2, 'required'),
  purchased: z.iso.date('date'),
  place: z.string().trim().min(2, 'required'),
});
export type WarrantyRegistration = z.infer<typeof WarrantyRegistration>;
export const REGISTRATION_FIELDS = Object.keys(
  WarrantyRegistration.shape,
) as (keyof WarrantyRegistration)[];

export type RegistrationErrors = Partial<Record<keyof WarrantyRegistration, string>>;

/** Validates the form; a purchase date in the future or past the window is flagged. */
export function validateRegistration(
  values: Record<string, unknown>,
  today: Date,
): { ok: true; registration: WarrantyRegistration } | { ok: false; errors: RegistrationErrors } {
  const parsed = WarrantyRegistration.safeParse(values);
  const errors: RegistrationErrors = {};
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as keyof WarrantyRegistration;
      errors[field] ??= issue.message;
    }
    return { ok: false, errors };
  }
  const days = daysSince(parsed.data.purchased, today);
  if (days < 0) return { ok: false, errors: { purchased: 'future' } };
  if (days > REGISTRATION_DAYS) return { ok: false, errors: { purchased: 'late' } };
  return { ok: true, registration: parsed.data };
}

/** Whole days from an ISO date (yyyy-mm-dd) to `today`, in UTC. */
export function daysSince(isoDate: string, today: Date): number {
  const [y, m, d] = isoDate.split('-').map(Number) as [number, number, number];
  const start = Date.UTC(y, m - 1, d);
  const end = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  return Math.round((end - start) / 86_400_000);
}
