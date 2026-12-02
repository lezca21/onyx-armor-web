'use client';

import { useState } from 'react';
import { Menu, Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Dialog } from '@/components/ui/disclosure';
import { Link } from '@/i18n/navigation';
import { SITE_LINKS, type NavProfession } from './nav-model';
import { QuoteButton } from './quote-button';

/**
 * Full-screen menu (Vonder-style overlay, every screen size): numbered professions set huge, the
 * information pages, phone and quote.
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
          className="hover:bg-ink-50/10 inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold"
        >
          <Menu aria-hidden="true" className="size-5" />
          {t('menu')}
        </button>
      }
    >
      <nav aria-label={t('professions')} className="mt-6">
        <ol className="space-y-2">
          {professions.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/${p.slug}/`}
                onClick={close}
                className="flex min-h-11 items-baseline gap-4 py-2"
              >
                <span className="text-ink-300 font-mono text-sm">{p.index}</span>
                <span className="display text-5xl">{p.label}</span>
              </Link>
            </li>
          ))}
        </ol>
      </nav>
      <nav aria-label={t('more')} className="border-ink-700 mt-10 border-t pt-6">
        <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
          {SITE_LINKS.map((link) => (
            <li key={link.key}>
              <Link
                href={link.href}
                onClick={close}
                className="display inline-flex min-h-11 items-center text-2xl hover:underline"
              >
                {t(`links.${link.key}`)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="border-ink-700 mt-10 flex flex-col gap-4 border-t pt-6">
        <a href={phone.href} className="inline-flex min-h-11 items-center gap-2 text-lg">
          <Phone aria-hidden="true" className="size-5" />
          {t('call', { phone: phone.display })}
        </a>
        <QuoteButton className="self-start" />
      </div>
    </Dialog>
  );
}
