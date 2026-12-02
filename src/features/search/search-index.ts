import { getTranslations } from 'next-intl/server';
import { pick, type Locale } from '@/domain/localized';
import { isVerified } from '@/domain/nij';
import type { SearchEntry } from '@/domain/search';
import { SITE_LINKS } from '@/features/navigation/nav-model';
import { getServices } from '@/infrastructure/container';

/** Lead text of each information page, so a search for its topic finds it. */
const PAGE_TEXT: Record<(typeof SITE_LINKS)[number]['key'], string> = {
  agencies: 'Agencies.lead',
  nij: 'Nij.lead',
  support: 'Support.lead',
  about: 'About.searchText',
  contact: 'Contact.lead',
};

/** Builds the search index on the server: published products, professions and pages. */
export async function buildSearchIndex(locale: Locale): Promise<SearchEntry[]> {
  const { catalog } = getServices();
  const [t, tp, tn, tm, products, professions] = await Promise.all([
    getTranslations('Search'),
    getTranslations('Professions'),
    getTranslations('Nav'),
    getTranslations(),
    catalog.listProducts(),
    catalog.listProfessions(),
  ]);

  const productEntries = products.map((p): SearchEntry => {
    const nij =
      p.kind === 'panel' && isVerified(p.nij)
        ? `${p.nij.level} ${p.nij.model} NIJ ${p.nij.standard}`
        : '';
    const professionNames = p.kind === 'carrier' ? p.professions.map((x) => tp(x)).join(' ') : '';
    return {
      title: p.name,
      href: `/products/${p.slug}/`,
      kind: t(`kinds.${p.kind}`),
      text: [
        pick(p.summary, locale),
        ...pick(p.features, locale),
        nij,
        professionNames,
        ...p.colors,
      ].join(' '),
    };
  });

  const professionEntries = professions.map((p): SearchEntry => ({
    title: tp(p),
    href: `/${p}/`,
    kind: t('kinds.profession'),
    text: tm(`Profession.lead.${p}` as 'Profession.lead.patrol'),
  }));

  const pageEntries = SITE_LINKS.map((link): SearchEntry => ({
    title: tn(`links.${link.key}`),
    href: link.href,
    kind: t('kinds.page'),
    text: tm(PAGE_TEXT[link.key] as 'Nij.lead'),
  }));

  return [...productEntries, ...professionEntries, ...pageEntries];
}
