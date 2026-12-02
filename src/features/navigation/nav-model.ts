import type { Profession } from '@/domain/product';

export interface NavProfession {
  slug: Profession;
  label: string;
  /** Two-digit index shown in the OTTO-style numbered list ("01"). */
  index: string;
}

/** Builds the numbered profession entries (only professions with published products). */
export function toNavProfessions(
  professions: readonly Profession[],
  label: (p: Profession) => string,
): NavProfession[] {
  return professions.map((slug, i) => ({
    slug,
    label: label(slug),
    index: String(i + 1).padStart(2, '0'),
  }));
}

/** Information pages, in menu order (labels in messages Nav.links). */
export const SITE_LINKS = [
  { key: 'agencies', href: '/agencies/' },
  { key: 'nij', href: '/nij/' },
  { key: 'support', href: '/support/' },
  { key: 'about', href: '/about/' },
  { key: 'contact', href: '/contact/' },
] as const;

/** Legal statements of the proposal (labels in messages Footer.legal). */
export const LEGAL_LINKS = [
  { key: 'privacy', href: '/privacy/' },
  { key: 'accessibility', href: '/accessibility/' },
] as const;
