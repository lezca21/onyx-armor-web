'use client';

import { useState } from 'react';
import { Menu, Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Dialog } from '@/components/ui/disclosure';
import { Link } from '@/i18n/navigation';
import { MAIN_LINKS, SITE_LINKS, type NavProfession } from './nav-model';
import { QuoteButton } from './quote-button';

const MAIN_KEYS = new Set<string>(MAIN_LINKS.map((l) => l.key));

/**
 * Full-screen menu below xl (Vonder-style overlay): the main menu set huge, the professions
 * numbered, the other pages, phone and quote.
 */
export function MobileMenu({
  professions,
  phone,
}: {
  professions: NavProfession[];
  phone: { display: string; href: string };
}) {
  const t = useTranslations('Nav');
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      variant="full"
      title={t('menu')}
      trigger={
        <button
          type="button"
          className="hover:bg-ink-50/10 inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-sm text-sm font-semibold sm:px-3"
        >
          <Menu aria-hidden="true" className="size-5" />
          <span className="max-sm:sr-only">{t('menu')}</span>
        </button>
      }
    >
      <nav aria-label={t('main')} className="mt-4">
        <ul className="space-y-1">
          {MAIN_LINKS.map((link) => (
            <li key={link.key}>
              <Link
                href={link.href}
                onClick={close}
                className="display hover:text-accent-text inline-flex min-h-11 items-center text-5xl sm:text-6xl"
              >
                {t(`links.${link.key}`)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <nav aria-label={t('professions')} className="border-ink-700 mt-8 border-t pt-6">
        <ol className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
          {professions.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/${p.slug}/`}
                onClick={close}
                className="flex min-h-11 items-baseline gap-3 py-1"
              >
                <span className="text-accent-text font-mono text-xs">{p.index}</span>
                <span className="display text-3xl">{p.label}</span>
              </Link>
            </li>
          ))}
        </ol>
      </nav>
      <nav aria-label={t('more')} className="border-ink-700 mt-8 border-t pt-6">
        <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
          {SITE_LINKS.filter((link) => !MAIN_KEYS.has(link.key)).map((link) => (
            <li key={link.key}>
              <Link
                href={link.href}
                onClick={close}
                className="inline-flex min-h-11 items-center text-lg font-medium hover:underline"
              >
                {t(`links.${link.key}`)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="border-ink-700 mt-8 flex flex-col gap-4 border-t pt-6">
        <a href={phone.href} className="inline-flex min-h-11 items-center gap-2 text-lg">
          <Phone aria-hidden="true" className="size-5" />
          {t('call', { phone: phone.display })}
        </a>
        <QuoteButton className="self-start" />
      </div>
    </Dialog>
  );
}
