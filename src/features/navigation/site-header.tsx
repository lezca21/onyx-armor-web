import { getLocale, getTranslations } from 'next-intl/server';
import { company } from '@/content/company';
import { contactDetails } from '@/domain/contact-message';
import { telHref } from '@/domain/company';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/domain/localized';
import { ContactPanel } from '@/features/contact/contact-panel';
import { SearchDialog } from '@/features/search/search-dialog';
import { buildSearchIndex } from '@/features/search/search-index';
import { getServices } from '@/infrastructure/container';
import { BrandMark } from './brand-mark';
import { DesktopNav } from './desktop-nav';
import { LanguageMenu } from './language-menu';
import { MobileMenu } from './mobile-menu';
import { toNavProfessions } from './nav-model';
import { QuoteListLink } from './quote-button';

/**
 * Fixed site header (server component), after the client's reference and the brand manual:
 * lockup, horizontal menu, language, search, quote list and the red "Contact us" that opens the
 * contact panel. Below xl the menu collapses into the full-screen overlay.
 */
export async function SiteHeader() {
  const t = await getTranslations('Nav');
  const tp = await getTranslations('Professions');
  const slugs = await getServices().catalog.listProfessions();
  const professions = toNavProfessions(slugs, (p) => tp(p));
  const phone = { display: company.phone.display, href: telHref(company) };
  const searchIndex = await buildSearchIndex((await getLocale()) as Locale);

  return (
    <header
      style={{ viewTransitionName: 'site-header' }}
      className="bg-ink-950/85 border-ink-700/70 fixed inset-x-0 top-0 z-30 border-b backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-4 px-5 sm:px-8 lg:px-12 xl:h-20">
        <Link href="/" aria-label={t('home')} className="shrink-0">
          <BrandMark stacked />
        </Link>

        <DesktopNav professions={slugs} />

        <div className="ml-auto flex items-center gap-1 sm:gap-2 xl:ml-0">
          <span className="hidden sm:inline-flex">
            <LanguageMenu />
          </span>
          <SearchDialog entries={searchIndex} />
          <QuoteListLink />
          <span className="ml-1 sm:ml-2">
            <ContactPanel contact={contactDetails(company)} />
          </span>
          <span className="xl:hidden">
            <MobileMenu professions={professions} phone={phone} />
          </span>
        </div>
      </div>
    </header>
  );
}
