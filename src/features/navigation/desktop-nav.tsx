'use client';

import Image from 'next/image';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { NavigationMenu } from 'radix-ui';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import { MAIN_LINKS, isActivePath, isCatalogPath, type NavProfession } from './nav-model';

/** Menu item: condensed label; the active page gets a red bar underneath (grows in on hover). */
const itemClass = cn(
  'font-display text-ink-200 hover:text-ink-50 relative inline-flex min-h-11 items-center gap-1 text-[1.15rem] font-medium tracking-wide transition-colors',
  'after:bg-accent after:absolute after:inset-x-0 after:bottom-1 after:h-[3px] after:origin-left after:scale-x-0 after:rounded-full after:transition-transform after:duration-300 hover:after:scale-x-100',
  'aria-[current=page]:text-ink-50 aria-[current=page]:after:scale-x-100',
  'data-[active]:text-ink-50 data-[active]:after:scale-x-100',
  'motion-reduce:after:transition-none',
);

/**
 * Desktop menu (xl and up), after the client's reference: Home · About · Products ▾ · Warranty ·
 * Terms & conditions. Products opens a dropdown with the professions (photo, number, name).
 */
export function DesktopNav({ professions }: { professions: NavProfession[] }) {
  const t = useTranslations('Nav');
  const pathname = usePathname();
  const catalogActive = isCatalogPath(
    pathname,
    professions.map((p) => p.slug),
  );

  return (
    <NavigationMenu.Root
      aria-label={t('main')}
      delayDuration={80}
      className="hidden flex-1 justify-center xl:flex"
    >
      <NavigationMenu.List className="flex items-center gap-10">
        {MAIN_LINKS.map((link) =>
          link.href === null || link.match === null ? (
            <NavigationMenu.Item key={link.key} className="relative">
              <NavigationMenu.Trigger
                className={cn(itemClass, 'group')}
                data-active={catalogActive ? '' : undefined}
                // Hover already opened it: a click must not close it again (people click
                // "Products" out of habit). Escape, a click outside or leaving closes it.
                onClick={(event) => {
                  if (event.currentTarget.dataset.state === 'open') event.preventDefault();
                }}
              >
                {t(`links.${link.key}`)}
                <ChevronDown
                  aria-hidden="true"
                  className="size-4 transition-transform duration-200 group-data-[state=open]:rotate-180"
                />
              </NavigationMenu.Trigger>
              {/* pt-4 bridges the gap under the trigger so the pointer can travel into the panel. */}
              <NavigationMenu.Content className="absolute top-full left-1/2 -translate-x-1/2 pt-4">
                <div
                  style={{ width: `min(${professions.length * 15 + 2.5}rem, 90vw)` }}
                  className="bg-ink-950 border-ink-700 rounded-sm border p-5 shadow-2xl shadow-black/60"
                >
                  <ul
                    className="grid gap-3"
                    style={{ gridTemplateColumns: `repeat(${professions.length}, minmax(0, 1fr))` }}
                  >
                    {professions.map((p) => (
                      <li key={p.slug}>
                        <NavigationMenu.Link asChild active={isActivePath(pathname, `/${p.slug}/`)}>
                          <Link
                            href={`/${p.slug}/`}
                            className="group/card bg-ink-900 relative block aspect-[4/5] overflow-hidden rounded-sm"
                          >
                            {p.photo ? (
                              <Image
                                src={p.photo}
                                alt=""
                                fill
                                sizes="220px"
                                className="object-cover opacity-70 transition duration-500 group-hover/card:scale-105 group-hover/card:opacity-90"
                              />
                            ) : null}
                            <span className="from-ink-950 absolute inset-0 bg-gradient-to-t via-transparent to-transparent" />
                            <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2">
                              <span>
                                <span className="text-ink-300 block font-mono text-xs">
                                  {p.index}
                                </span>
                                <span className="display text-3xl">{p.label}</span>
                              </span>
                              <span className="border-ink-50/60 group-hover/card:bg-ink-50 group-hover/card:text-ink-950 grid size-9 shrink-0 place-items-center rounded-sm border transition-colors">
                                <ArrowRight aria-hidden="true" className="size-4" />
                              </span>
                            </span>
                          </Link>
                        </NavigationMenu.Link>
                      </li>
                    ))}
                  </ul>
                  <div className="border-ink-700 mt-5 flex items-center justify-between gap-6 border-t pt-4 text-sm">
                    <span className="text-ink-300">{t('allProducts')}</span>
                    <span className="flex gap-6">
                      <NavigationMenu.Link asChild>
                        <Link
                          href="/nij/"
                          className="hover:text-accent-text inline-flex min-h-11 items-center gap-1.5 font-semibold"
                        >
                          {t('compareLevels')}
                          <ArrowRight aria-hidden="true" className="size-4" />
                        </Link>
                      </NavigationMenu.Link>
                      <NavigationMenu.Link asChild>
                        <Link
                          href="/agencies/"
                          className="hover:text-accent-text inline-flex min-h-11 items-center gap-1.5 font-semibold"
                        >
                          {t('links.agencies')}
                          <ArrowRight aria-hidden="true" className="size-4" />
                        </Link>
                      </NavigationMenu.Link>
                    </span>
                  </div>
                </div>
              </NavigationMenu.Content>
            </NavigationMenu.Item>
          ) : (
            <NavigationMenu.Item key={link.key}>
              <NavigationMenu.Link asChild active={isActivePath(pathname, link.match)}>
                <Link
                  href={link.href}
                  aria-current={isActivePath(pathname, link.match) ? 'page' : undefined}
                  className={itemClass}
                >
                  {t(`links.${link.key}`)}
                </Link>
              </NavigationMenu.Link>
            </NavigationMenu.Item>
          ),
        )}
      </NavigationMenu.List>
    </NavigationMenu.Root>
  );
}
