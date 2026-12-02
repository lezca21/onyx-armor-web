import { describe, expect, it } from 'vitest';
import about from '../../content/legacy/about-us.json';
import { LegacyPage, emphasisRuns, sectionsOf, type LegacyBlock } from './legacy-page';

describe('legacy page', () => {
  it('validates the About snapshot', () => {
    expect(LegacyPage.parse(about).blocks.length).toBeGreaterThan(5);
  });

  it('groups blocks by heading and treats two headings in a row as kicker + title', () => {
    const blocks: LegacyBlock[] = [
      { type: 'text', text: 'orphan' },
      { type: 'heading', text: 'Page title' },
      { type: 'heading', text: 'Story' },
      { type: 'text', text: 'One' },
      { type: 'heading', text: 'Kicker' },
      { type: 'heading', text: 'Leaders' },
      { type: 'counter', text: 'Offices', value: 3, suffix: '' },
    ];
    expect(sectionsOf(blocks)).toEqual([
      { title: 'Page title', paragraphs: [], counters: [] },
      { title: 'Story', paragraphs: ['One'], counters: [] },
      {
        kicker: 'Kicker',
        title: 'Leaders',
        paragraphs: [],
        counters: [{ label: 'Offices', value: 3, suffix: '' }],
      },
    ]);
  });

  it('keeps bold runs', () => {
    expect(emphasisRuns('we are **not** owned')).toEqual([
      { text: 'we are ', strong: false },
      { text: 'not', strong: true },
      { text: ' owned', strong: false },
    ]);
  });
});
