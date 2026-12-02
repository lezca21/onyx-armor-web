import { z } from 'zod';

/**
 * Text of a page of the current onyxarmor.com, kept as published (F15). Institutional content
 * may not be rewritten, so pages built from it only change the layout. Produced by
 * scripts/import-about.mjs.
 */
export const LegacyBlock = z.discriminatedUnion('type', [
  z.object({ type: z.literal('heading'), text: z.string().min(1) }),
  z.object({ type: z.literal('text'), text: z.string().min(1) }),
  z.object({
    type: z.literal('counter'),
    text: z.string().min(1),
    value: z.number().nonnegative(),
    suffix: z.string(),
  }),
]);
export type LegacyBlock = z.infer<typeof LegacyBlock>;

export const LegacyPage = z.object({
  source: z.url(),
  modified: z.string().min(1),
  retrievedAt: z.iso.date(),
  blocks: z.array(LegacyBlock).min(1),
});
export type LegacyPage = z.infer<typeof LegacyPage>;

export interface LegacySection {
  /** A heading set directly above the title (the site's small kicker), if any. */
  kicker?: string;
  title: string;
  paragraphs: string[];
  counters: { label: string; value: number; suffix: string }[];
}

/**
 * Groups the blocks into sections, one per heading. Two headings in a row are a kicker and its
 * title, as the legacy site sets them. Text before the first heading is dropped (none today).
 */
export function sectionsOf(blocks: readonly LegacyBlock[]): LegacySection[] {
  const sections: LegacySection[] = [];
  let pendingKicker: string | undefined;
  blocks.forEach((block, i) => {
    if (block.type === 'heading') {
      const next = blocks[i + 1];
      const current = sections.at(-1);
      const currentEmpty = current && !current.paragraphs.length && !current.counters.length;
      if (next?.type === 'heading' && current && !currentEmpty) {
        pendingKicker = block.text;
        return;
      }
      sections.push({
        ...(pendingKicker ? { kicker: pendingKicker } : {}),
        title: block.text,
        paragraphs: [],
        counters: [],
      });
      pendingKicker = undefined;
      return;
    }
    const section = sections.at(-1);
    if (!section) return;
    if (block.type === 'text') section.paragraphs.push(block.text);
    else section.counters.push({ label: block.text, value: block.value, suffix: block.suffix });
  });
  return sections;
}

/** Splits "a **b** c" into plain and bold runs, so the original emphasis is kept. */
export function emphasisRuns(text: string): { text: string; strong: boolean }[] {
  return text
    .split('**')
    .map((part, i) => ({ text: part, strong: i % 2 === 1 }))
    .filter((run) => run.text.length > 0);
}
