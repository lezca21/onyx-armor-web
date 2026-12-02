import { Phone } from 'lucide-react';
import { getLocale, getTranslations } from 'next-intl/server';
import { company } from '@/content/company';
import { telHref } from '@/domain/company';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/domain/localized';
import { SearchDialog } from '@/features/search/search-dialog';
import { buildSearchIndex } from '@/features/search/search-index';
import { getServices } from '@/infrastructure/container';
import { BrandMark } from './brand-mark';
import { MobileMenu } from './mobile-menu';
import { toNavProfessions } from './nav-model';
import { QuoteButton } from './quote-button';

/**
 * Fixed site header (server component). Desktop: brand, OTTO-style numbered profession index,
 * phone and "Request a quote". Every size: a full-screen menu with professions and information pages.
 */
export async function SiteHeader() {
  const t = await getTranslations('Nav');
  const tp = await getTranslations('Professions');
  const professions = toNavProfessions(await getServices().catalog.listProfessions(), (p) => tp(p));
  const phone = { display: company.phone.display, href: telHref(company) };
  const searchIndex = await buildSearchIndex((await getLocale()) as Locale);

  return (
    <header
      style={{ viewTransitionName: 'site-header' }}
      className="bg-ink-950/80 border-ink-700/60 fixed inset-x-0 top-0 z-30 border-b backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-6 px-5 sm:px-8 lg:px-12">
        <Link href="/" aria-label={t('home')} className="shrink-0">
          <BrandMark />
        </Link>

        <nav aria-label={t('professions')} className="hidden flex-1 lg:block">
          <ol className="flex items-center gap-6">
            {professions.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/${p.slug}/`}
                  className="group hover:text-ink-50 text-ink-300 inline-flex min-h-11 items-baseline gap-1.5 text-sm font-medium transition-colors"
                >
                  <span className="text-ink-300 group-hover:text-accent-text font-mono text-[0.7rem] transition-colors">
                    {p.index}
                  </span>
                  {p.label}
                </Link>
              </li>
            ))}
          </ol>
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <a
            href={phone.href}
            className="text-ink-300 hover:text-ink-50 hidden min-h-11 items-center gap-2 text-sm font-medium transition-colors md:inline-flex"
          >
            <Phone aria-hidden="true" className="size-4" />
            <span className="sr-only">{t('call', { phone: phone.display })}</span>
            <span aria-hidden="true">{phone.display}</span>
          </a>
          <SearchDialog entries={searchIndex} />
          <QuoteButton className="hidden sm:inline-flex" />
          <MobileMenu professions={professions} phone={phone} />
        </div>
      </div>
    </header>
  );
}
