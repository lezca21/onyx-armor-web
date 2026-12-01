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
