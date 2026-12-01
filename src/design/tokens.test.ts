import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TEXT_PAIRS, colors, contrast, luminance } from './tokens';

describe('contrast()', () => {
  it('matches the WCAG reference values', () => {
    expect(luminance('#ffffff')).toBeCloseTo(1);
    expect(luminance('#000000')).toBeCloseTo(0);
    expect(contrast('#ffffff', '#000000')).toBeCloseTo(21);
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21);
  });
});

describe('design tokens', () => {
  for (const { fg, bg, min } of TEXT_PAIRS) {
    it(`${fg} on ${bg} reaches ${min}:1`, () => {
      expect(contrast(colors[fg], colors[bg])).toBeGreaterThanOrEqual(min);
    });
  }

  it('globals.css mirrors every color token', () => {
    const css = readFileSync('src/app/globals.css', 'utf8').toLowerCase();
    for (const [name, value] of Object.entries(colors)) {
      expect(css, name).toContain(`--color-${name}: ${value};`);
    }
  });
});
