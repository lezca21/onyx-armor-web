'use client';

import Image from 'next/image';
import { useSyncExternalStore } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  matchesCategory,
  parseCatalogCategory,
  serializeCatalogCategory,
  type CatalogCategory,
} from '@/domain/catalog-filter';
import { AddToQuoteButton } from '@/features/quote/add-to-quote-button';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';

export interface CatalogItem {
  slug: string;
  name: string;
  index: string;
  kind: string;
  categories: CatalogCategory[];
  categoryLabels: string[];
  summary: string;
  /** Verified NIJ labels only ("IIIA · NIJ 0101.06", or "Accepts ..." for carriers). */
  levels: string[];
  image?: { src: string; alt: string };
}

const URL_CHANGE = 'onyx:query-change';

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  window.addEventListener(URL_CHANGE, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(URL_CHANGE, onChange);
  };
}

const chip = (selected: boolean) =>
  cn(
    'font-display inline-flex min-h-11 items-center gap-2 rounded-sm border px-4 text-lg tracking-[0.06em] transition-colors',
    selected
      ? 'bg-ink-50 text-ink-950 border-ink-50'
      : 'border-ink-600 text-ink-200 hover:border-ink-50 hover:text-ink-50',
  );

/**
 * The catalog grid with its category filter (F15). The category lives in the URL
 * (`?category=patrol`), so a filtered view can be shared and survives reload; "All" is the
 * default. Cards rise in again, staggered, each time the selection changes.
 */
export function CatalogBrowser({
  items,
  filters,
  labels,
}: {
  items: CatalogItem[];
  filters: { category: CatalogCategory; count: number; label: string }[];
  /** `shown[n]` is the result text for n products (server → client props). */
  labels: { filter: string; all: string; view: string; shown: string[] };
}) {
  // The URL query is the state: read it as an external store (empty while prerendering).
  const search = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => '',
  );
  const category = parseCatalogCategory(
    search,
    filters.map((f) => f.category),
  );
  const shown = items.filter((item) => matchesCategory(item, category));

  const select = (next: CatalogCategory | null) => {
    const url = `${window.location.pathname}${serializeCatalogCategory(next)}`;
    window.history.replaceState(window.history.state, '', url);
    window.dispatchEvent(new Event(URL_CHANGE));
  };

  return (
    <div className="mx-auto max-w-[1600px] px-5 pb-28 sm:px-8 lg:px-12">
      <div className="bg-ink-950/90 border-ink-700 sticky top-16 z-20 -mx-5 flex flex-wrap items-center justify-between gap-4 border-y px-5 py-3 backdrop-blur sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12 xl:top-20">
        <div role="group" aria-label={labels.filter} className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={category === null}
            onClick={() => select(null)}
            className={chip(category === null)}
          >
            {labels.all}
            <span className="font-sans text-xs opacity-70">{items.length}</span>
          </button>
          {filters.map((f) => (
            <button
              key={f.category}
              type="button"
              aria-pressed={category === f.category}
              onClick={() => select(f.category)}
              className={chip(category === f.category)}
            >
              {f.label}
              <span className="font-sans text-xs opacity-70">{f.count}</span>
            </button>
          ))}
        </div>
        <p role="status" className="text-ink-300 text-sm">
          {labels.shown[shown.length]}
        </p>
      </div>

      <ul
        key={category ?? 'all'}
        className="mt-10 grid gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-3"
      >
        {shown.map((item, i) => (
          <li
            key={item.slug}
            style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}
            className="group relative flex flex-col motion-safe:animate-[rise-in_600ms_var(--ease-out-quart)_both]"
          >
            <div className="bg-bone rounded-card relative aspect-[4/5] overflow-hidden">
              {item.image ? (
                <Image
                  src={item.image.src}
                  alt={item.image.alt}
                  fill
                  loading={i < 3 ? 'eager' : 'lazy'}
                  sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 92vw"
                  className="object-contain p-8 mix-blend-multiply transition-transform duration-700 ease-(--ease-out-quart) group-hover:scale-105 motion-reduce:transition-none"
                />
              ) : null}
              <span
                aria-hidden="true"
                className="display text-ink-950/15 pointer-events-none absolute top-3 left-4 text-7xl"
              >
                {item.index}
              </span>
              <span className="bg-ink-950 text-ink-50 absolute top-4 right-4 rounded-sm px-2.5 py-1 text-xs font-medium tracking-[0.15em] uppercase">
                {item.kind}
              </span>
              {/* Impact-red rule that sweeps in on hover. */}
              <span
                aria-hidden="true"
                className="bg-impact absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100 motion-reduce:transition-none"
              />
            </div>
            <div className="flex flex-1 flex-col gap-3 pt-5">
              <p className="text-ink-300 text-xs font-medium tracking-[0.2em] uppercase">
                {item.categoryLabels.join(' · ')}
              </p>
              <h2 className="display text-5xl">
                <Link
                  href={`/products/${item.slug}/`}
                  className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
                >
                  {item.name}
                </Link>
              </h2>
              <p className="text-ink-300 line-clamp-2">{item.summary}</p>
              {item.levels.length ? (
                <ul className="flex flex-wrap gap-2">
                  {item.levels.map((level) => (
                    <li
                      key={level}
                      className="border-ink-600 text-ink-200 rounded-sm border px-2.5 py-1 text-xs font-medium"
                    >
                      {level}
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="relative z-10 mt-auto flex flex-wrap items-start justify-between gap-3 pt-3">
                <AddToQuoteButton slug={item.slug} name={item.name} />
                <span
                  aria-hidden="true"
                  className="text-ink-200 group-hover:text-ink-50 inline-flex min-h-11 items-center gap-2 text-sm font-medium"
                >
                  {labels.view}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
