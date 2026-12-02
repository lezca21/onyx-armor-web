import { getLocale, getTranslations } from 'next-intl/server';
import { company } from '@/content/company';
import { image } from '@/content/images';
import { PROFESSION_PHOTO } from '@/content/profession-photos';
import { telHref } from '@/domain/company';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/domain/localized';
import { SearchDialog } from '@/features/search/search-dialog';
import { buildSearchIndex } from '@/features/search/search-index';
import { getServices } from '@/infrastructure/container';
import { BrandMark } from './brand-mark';
import { DesktopNav } from './desktop-nav';
import { LanguageMenu } from './language-menu';
import { MobileMenu } from './mobile-menu';
import { toNavProfessions } from './nav-model';
import { QuoteButton } from './quote-button';

/**
 * Fixed site header (server component), after the client's reference: stacked logo, horizontal
 * menu with a Products dropdown, language, search and the red "Request a quote". Below xl the
 * menu collapses into the full-screen overlay.
 */
export async function SiteHeader() {
  const t = await getTranslations('Nav');
  const tp = await getTranslations('Professions');
  const professions = toNavProfessions(await getServices().catalog.listProfessions(), (p) =>
    tp(p),
  ).map((p) => ({ ...p, photo: image(PROFESSION_PHOTO[p.slug]).src }));
  const phone = { display: company.phone.display, href: telHref(company) };
  const searchIndex = await buildSearchIndex((await getLocale()) as Locale);

  return (
    <header
      style={{ viewTransitionName: 'site-header' }}
      className="bg-ink-950/80 border-ink-700/60 fixed inset-x-0 top-0 z-30 border-b backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-6 px-5 sm:px-8 lg:px-12 xl:h-20">
        <Link href="/" aria-label={t('home')} className="shrink-0">
          <BrandMark stacked />
        </Link>

        <DesktopNav professions={professions} />

        <div className="ml-auto flex items-center gap-2 xl:ml-0">
          <span className="hidden sm:inline-flex">
            <LanguageMenu />
          </span>
          <SearchDialog entries={searchIndex} />
          <QuoteButton className="ml-2 hidden sm:inline-flex" />
          <span className="xl:hidden">
            <MobileMenu professions={professions} phone={phone} />
          </span>
        </div>
      </div>
    </header>
  );
}
