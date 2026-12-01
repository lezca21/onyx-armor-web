/**
 * Panel finder filters (T7.2): pure functions so the logic is unit-tested and the state lives in
 * the URL (shareable, survives reload). Only two dimensions vary across Onyx panels: the NIJ
 * level and the fit (male / female-specific certified model).
 */
export type PanelFit = 'male' | 'female';

export interface PanelFilter {
  level: string | null;
  fit: PanelFit | null;
}

/** The fields the finder filters on (interface segregation: not the whole product). */
export interface FilterablePanel {
  level: string;
  fit?: string | undefined;
}

export const EMPTY_PANEL_FILTER: PanelFilter = { level: null, fit: null };

const FITS: readonly PanelFit[] = ['male', 'female'];

/** Reads `?level=IIIA&fit=female`; unknown values are ignored rather than trusted. */
export function parsePanelFilter(search: string, levels: readonly string[]): PanelFilter {
  const params = new URLSearchParams(search);
  const level = params.get('level');
  const fit = params.get('fit');
  return {
    level: level && levels.includes(level) ? level : null,
    fit: FITS.find((f) => f === fit) ?? null,
  };
}

/** Writes the filter back as a query string ("" when nothing is selected). */
export function serializePanelFilter(filter: PanelFilter): string {
  const params = new URLSearchParams();
  if (filter.level) params.set('level', filter.level);
  if (filter.fit) params.set('fit', filter.fit);
  const query = params.toString();
  return query ? `?${query}` : '';
}

export function matchesPanelFilter(panel: FilterablePanel, filter: PanelFilter): boolean {
  return (
    (filter.level === null || panel.level === filter.level) &&
    (filter.fit === null || panel.fit === filter.fit)
  );
}

/**
 * How many panels a choice would show, keeping the other dimension as it is (the count next to
 * each filter option). `null` is the "All" option.
 */
export function countFor<K extends keyof PanelFilter>(
  panels: readonly FilterablePanel[],
  filter: PanelFilter,
  key: K,
  value: PanelFilter[K],
): number {
  const next = { ...filter, [key]: value };
  return panels.filter((panel) => matchesPanelFilter(panel, next)).length;
}
