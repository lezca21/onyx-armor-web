'use client';

import Image from 'next/image';
import { useSyncExternalStore } from 'react';
import { NijBadge } from '@/components/ui/nij-badge';
import type { VerifiedNijClaim } from '@/domain/nij';
import {
  EMPTY_PANEL_FILTER,
  countFor,
  matchesPanelFilter,
  parsePanelFilter,
  serializePanelFilter,
  type PanelFilter,
} from '@/domain/panel-filter';
import { AddToQuoteButton } from '@/features/quote/add-to-quote-button';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';

export interface FinderPanel {
  slug: string;
  name: string;
  level: string;
  fit?: string | undefined;
  claim: VerifiedNijClaim;
  density?: string | undefined;
  image?: { src: string; alt: string } | undefined;
}

export interface FinderLabels {
  level: string;
  fit: string;
  all: string;
  fitMale: string;
  fitFemale: string;
  clear: string;
  /** Result count text per possible count, 0…panels.length (server → client props). */
  results: string[];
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

function Chip({
  selected,
  onClick,
  label,
  count,
}: {
  selected: boolean;
  onClick: () => void;
  label: string;
  count: number;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={!selected && count === 0}
      onClick={onClick}
      className={cn(
        'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors disabled:opacity-40',
        selected ? 'bg-ink-50 text-ink-950 border-ink-50' : 'border-ink-50/40 hover:border-ink-50',
      )}
    >
      {label}
      <span className="font-mono text-xs opacity-70">{count}</span>
    </button>
  );
}

/**
 * Panel finder (T7.2–T7.4): filter Onyx's NIJ-listed panels by level and fit, with the count each
 * choice would show. State lives in the URL query (shareable, survives reload). Chips wrap on
 * phones, so the same control works at every width.
 */
export function PanelFinder({
  panels,
  levels,
  labels,
}: {
  panels: FinderPanel[];
  levels: string[];
  labels: FinderLabels;
}) {
  // The URL query is the state: read it as an external store (empty while prerendering).
  const search = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => '',
  );
  const filter = parsePanelFilter(search, levels);

  const update = (next: PanelFilter) => {
    const url = `${window.location.pathname}${serializePanelFilter(next)}${window.location.hash}`;
    window.history.replaceState(window.history.state, '', url);
    window.dispatchEvent(new Event(URL_CHANGE));
  };

  const shown = panels.filter((panel) => matchesPanelFilter(panel, filter));
  const fits = [
    { value: 'male' as const, label: labels.fitMale },
    { value: 'female' as const, label: labels.fitFemale },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end gap-x-10 gap-y-6">
        <fieldset className="space-y-3">
          <legend className="eyebrow text-ink-300 font-mono">{labels.level}</legend>
          <div className="flex flex-wrap gap-2">
            <Chip
              selected={filter.level === null}
              onClick={() => update({ ...filter, level: null })}
              label={labels.all}
              count={countFor(panels, filter, 'level', null)}
            />
            {levels.map((level) => (
              <Chip
                key={level}
                selected={filter.level === level}
                onClick={() => update({ ...filter, level })}
                label={level}
                count={countFor(panels, filter, 'level', level)}
              />
            ))}
          </div>
        </fieldset>
        <fieldset className="space-y-3">
          <legend className="eyebrow text-ink-300 font-mono">{labels.fit}</legend>
          <div className="flex flex-wrap gap-2">
            <Chip
              selected={filter.fit === null}
              onClick={() => update({ ...filter, fit: null })}
              label={labels.all}
              count={countFor(panels, filter, 'fit', null)}
            />
            {fits.map((fit) => (
              <Chip
                key={fit.value}
                selected={filter.fit === fit.value}
                onClick={() => update({ ...filter, fit: fit.value })}
                label={fit.label}
                count={countFor(panels, filter, 'fit', fit.value)}
              />
            ))}
          </div>
        </fieldset>
        <div className="flex items-center gap-4">
          <p role="status" className="display text-2xl">
            {labels.results[shown.length]}
          </p>
          {filter.level || filter.fit ? (
            <button
              type="button"
              onClick={() => update(EMPTY_PANEL_FILTER)}
              className="min-h-11 text-sm underline underline-offset-4"
            >
              {labels.clear}
            </button>
          ) : null}
        </div>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((panel) => (
          <li
            key={panel.slug}
            className="rounded-card bg-bone text-ink-950 relative flex flex-col gap-3 p-4"
          >
            {panel.image ? (
              <div className="relative aspect-[4/3]">
                <Image
                  src={panel.image.src}
                  alt={panel.image.alt}
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
                  className="object-contain mix-blend-multiply"
                />
              </div>
            ) : null}
            <h3 className="display text-3xl">
              <Link
                href={`/products/${panel.slug}/`}
                className="after:absolute after:inset-0 after:content-['']"
              >
                {panel.name}
              </Link>
            </h3>
            <div className="relative z-10 flex flex-wrap items-center gap-3">
              <NijBadge claim={panel.claim} tone="light" />
              {panel.density ? (
                <span className="text-ink-600 font-mono text-xs">{panel.density}</span>
              ) : null}
            </div>
            <div className="relative z-10 mt-auto pt-2">
              <AddToQuoteButton slug={panel.slug} name={panel.name} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
