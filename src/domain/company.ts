import { z } from 'zod';
import { LocalizedText } from './localized';
import { SourceRef } from './product';

export const Certification = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  issuer: z.string().min(1),
  /** Short factual detail, e.g. the certificate number. */
  detail: LocalizedText,
  /** Asset id of the seal (content/assets.json). */
  imageId: z.string().min(1),
  /** Public evidence: the certificate, the CPL listing or the contract page. */
  href: z.url().optional(),
});
export type Certification = z.infer<typeof Certification>;

/** A company fact. Unconfirmed facts are kept for review but never rendered. */
export const CompanyFact = z.object({
  id: z.string().min(1),
  label: LocalizedText,
  value: LocalizedText,
  confirmed: z.boolean(),
  source: SourceRef,
});
export type CompanyFact = z.infer<typeof CompanyFact>;

export const Company = z.object({
  name: z.string().min(1),
  legalName: z.string().min(1),
  tagline: LocalizedText,
  address: z.object({
    street: z.string().min(1),
    city: z.string().min(1),
    region: z.string().length(2),
    postalCode: z.string().min(5),
    country: z.literal('US'),
  }),
  phone: z.object({
    display: z.string().min(1),
    /** E.164 for tel: links, e.g. "+18005534473". */
    e164: z.string().regex(/^\+\d{10,15}$/),
  }),
  /** Official WhatsApp line. Absent until Onyx provides one: never invented. */
  whatsapp: z
    .object({ display: z.string().min(1), e164: z.string().regex(/^\+\d{10,15}$/) })
    .optional(),
  email: z.email(),
  socials: z.array(
    z.object({
      network: z.enum(['facebook', 'instagram', 'linkedin', 'youtube']),
      url: z.url(),
    }),
  ),
  certifications: z.array(Certification),
  warranty: z.object({
    panelsMonths: z.number().int().positive(),
    carriersMonths: z.number().int().positive(),
    fitGuaranteeDays: z.number().int().positive(),
    source: SourceRef,
  }),
  facts: z.array(CompanyFact),
});
export type Company = z.infer<typeof Company>;

/** Facts safe to show: only those Onyx has confirmed. */
export function publicFacts(company: Company): CompanyFact[] {
  return company.facts.filter((fact) => fact.confirmed);
}

export function telHref(company: Company): string {
  return `tel:${company.phone.e164}`;
}
