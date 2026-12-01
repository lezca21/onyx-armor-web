import { describe, expect, it } from 'vitest';
import {
  EMPTY_PANEL_FILTER,
  countFor,
  matchesPanelFilter,
  parsePanelFilter,
  serializePanelFilter,
} from './panel-filter';

const panels = [
  { level: 'IIIA', fit: 'male' },
  { level: 'IIIA', fit: 'female' },
  { level: 'II', fit: 'male' },
  { level: 'II' },
];
const LEVELS = ['II', 'IIIA'];

describe('panel filter', () => {
  it('parses known values from the URL and ignores the rest', () => {
    expect(parsePanelFilter('?level=IIIA&fit=female', LEVELS)).toEqual({
      level: 'IIIA',
      fit: 'female',
    });
    expect(parsePanelFilter('?level=IV&fit=other', LEVELS)).toEqual(EMPTY_PANEL_FILTER);
    expect(parsePanelFilter('', LEVELS)).toEqual(EMPTY_PANEL_FILTER);
  });

  it('serializes back to a query string', () => {
    expect(serializePanelFilter({ level: 'II', fit: 'male' })).toBe('?level=II&fit=male');
    expect(serializePanelFilter({ level: null, fit: 'female' })).toBe('?fit=female');
    expect(serializePanelFilter(EMPTY_PANEL_FILTER)).toBe('');
  });

  it('matches on every selected dimension', () => {
    expect(panels.filter((p) => matchesPanelFilter(p, EMPTY_PANEL_FILTER))).toHaveLength(4);
    expect(panels.filter((p) => matchesPanelFilter(p, { level: 'IIIA', fit: null }))).toHaveLength(
      2,
    );
    expect(
      panels.filter((p) => matchesPanelFilter(p, { level: 'II', fit: 'female' })),
    ).toHaveLength(0);
  });

  it('counts what each option would show, keeping the other choice', () => {
    const filter = { level: 'IIIA', fit: null };
    expect(countFor(panels, filter, 'fit', 'female')).toBe(1);
    expect(countFor(panels, filter, 'fit', null)).toBe(2);
    expect(countFor(panels, filter, 'level', 'II')).toBe(2);
    expect(countFor(panels, filter, 'level', null)).toBe(4);
  });
});
