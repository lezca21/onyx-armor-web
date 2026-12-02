'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Dialog } from '@/components/ui/disclosure';
import { searchEntries, type SearchEntry } from '@/domain/search';
import { Link, useRouter } from '@/i18n/navigation';

/**
 * Site search (T7.6): Ctrl/⌘ K or "/" opens it anywhere; results update as you type and Enter
 * opens the first one. The index is built on the server from the catalog and the page texts.
 */
export function SearchDialog({ entries }: { entries: SearchEntry[] }) {
  const t = useTranslations('Search');
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const results = searchEntries(entries, query);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.isContentEditable ||
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName ?? '');
      if (
        (event.key === 'k' && (event.metaKey || event.ctrlKey)) ||
        (event.key === '/' && !typing)
      ) {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const close = () => {
    setOpen(false);
    setQuery('');
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const first = results[0];
    if (first) {
      close();
      router.push(first.href);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => (next ? setOpen(true) : close())}
      title={t('title')}
      trigger={
        <button
          type="button"
          className="hover:bg-ink-50/10 inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold"
        >
          <Search aria-hidden="true" className="size-5" />
          <span className="sr-only">{t('open')}</span>
          <kbd aria-hidden="true" className="text-ink-300 hidden font-mono text-xs xl:inline">
            {t('shortcut')}
          </kbd>
        </button>
      }
    >
      <form role="search" onSubmit={onSubmit} className="space-y-6">
        <label htmlFor="site-search" className="sr-only">
          {t('label')}
        </label>
        <input
          id="site-search"
          type="search"
          autoFocus
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('placeholder')}
          className="border-ink-600 bg-ink-950 text-ink-50 placeholder:text-ink-400 focus-visible:border-ink-50 display min-h-14 w-full rounded-lg border px-4 text-2xl"
        />
        <p role="status" className="text-ink-300 text-sm">
          {query.trim() === ''
            ? t('hint')
            : results.length === 0
              ? t('empty', { query: query.trim() })
              : t('results', { count: results.length })}
        </p>
        {results.length > 0 ? (
          <ul className="divide-ink-700 border-ink-700 divide-y border-y">
            {results.map((entry) => (
              <li key={entry.href}>
                <Link
                  href={entry.href}
                  onClick={close}
                  className="group flex min-h-11 items-center justify-between gap-4 py-3"
                >
                  <span>
                    <span className="display block text-2xl group-hover:underline">
                      {entry.title}
                    </span>
                    <span className="text-ink-300 font-mono text-xs">{entry.kind}</span>
                  </span>
                  <ArrowUpRight aria-hidden="true" className="size-5 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </form>
    </Dialog>
  );
}
