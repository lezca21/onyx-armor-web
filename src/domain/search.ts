/**
 * Site search (T7.6). The catalog is small, so a plain in-browser match is enough: every word of
 * the query must appear in the entry; title matches rank first. Accents and case are ignored.
 */
export interface SearchEntry {
  title: string;
  href: string;
  /** Group shown next to the result, e.g. "Carrier", "Ballistic panel", "Page". */
  kind: string;
  /** Extra searchable text: summary, features, NIJ level and model. */
  text: string;
}

export function normalize(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

export function searchEntries(
  entries: readonly SearchEntry[],
  query: string,
  limit = 8,
): SearchEntry[] {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  const [first] = terms;
  if (first === undefined) return [];
  return entries
    .map((entry) => {
      const title = normalize(entry.title);
      const haystack = `${title} ${normalize(entry.kind)} ${normalize(entry.text)}`;
      if (!terms.every((term) => haystack.includes(term))) return undefined;
      const score =
        terms.filter((term) => title.includes(term)).length * 10 +
        (title.startsWith(first) ? 5 : 0);
      return { entry, score };
    })
    .filter((hit): hit is { entry: SearchEntry; score: number } => hit !== undefined)
    .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
    .slice(0, limit)
    .map((hit) => hit.entry);
}
