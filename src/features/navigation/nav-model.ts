import type { Profession } from '@/domain/product';

export interface NavProfession {
  slug: Profession;
  label: string;
  /** Two-digit index shown in the OTTO-style numbered list ("01"). */
  index: string;
  /** Campaign photo shown in the Products dropdown. */
  photo?: string;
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

/**
 * Desktop menu, in the client's order (labels in messages Nav.links): Home · About · Products ·
 * Warranty · Terms. `match` is the page whose visit underlines the item; Products also matches
 * every profession and product page (isCatalogPath).
 */
export const MAIN_LINKS = [
  { key: 'home', href: '/', match: '/' },
  { key: 'about', href: '/about/', match: '/about/' },
  { key: 'products', href: '/products/', match: '/products/' },
  { key: 'warranty', href: '/support/#warranty', match: '/support/' },
  { key: 'terms', href: '/terms/', match: '/terms/' },
] as const;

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
  { key: 'terms', href: '/terms/' },
  { key: 'privacy', href: '/privacy/' },
  { key: 'accessibility', href: '/accessibility/' },
] as const;

const withSlash = (path: string) => (path.endsWith('/') ? path : `${path}/`);

/** Whether `href` is the current page or a section of it (home only matches itself). */
export function isActivePath(pathname: string, href: string): boolean {
  const current = withSlash(pathname);
  if (href === '/') return current === '/';
  return current.startsWith(withSlash(href));
}

/** Whether the current page belongs to the catalog: a profession page or a product page. */
export function isCatalogPath(pathname: string, professions: readonly string[]): boolean {
  return (
    isActivePath(pathname, '/products/') ||
    professions.some((slug) => isActivePath(pathname, `/${slug}/`))
  );
}
