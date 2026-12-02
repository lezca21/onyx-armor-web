'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import { MAIN_LINKS, isActivePath, isCatalogPath } from './nav-model';

/** Menu item: the active page gets an Impact-red bar underneath (it grows in on hover). */
const itemClass = cn(
  'font-display text-ink-200 hover:text-ink-50 relative inline-flex min-h-11 items-center text-[1.3rem] tracking-[0.06em] transition-colors',
  'after:bg-impact after:absolute after:inset-x-0 after:bottom-1.5 after:h-[3px] after:origin-left after:scale-x-0 after:transition-transform after:duration-300 hover:after:scale-x-100',
  'aria-[current=page]:text-ink-50 aria-[current=page]:after:scale-x-100',
  'motion-reduce:after:transition-none',
);

/**
 * Desktop menu (xl and up), after the client's reference: Home · About · Products · Warranty ·
 * Terms & conditions. Products opens the full catalog (every product, filterable by category).
 */
export function DesktopNav({ professions }: { professions: readonly string[] }) {
  const t = useTranslations('Nav');
  const pathname = usePathname();

  return (
    <nav aria-label={t('main')} className="hidden flex-1 justify-center xl:flex">
      <ul className="flex items-center gap-10">
        {MAIN_LINKS.map((link) => {
          const active =
            link.key === 'products'
              ? isCatalogPath(pathname, professions)
              : isActivePath(pathname, link.match);
          return (
            <li key={link.key}>
              <Link
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={itemClass}
              >
                {t(`links.${link.key}`)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
