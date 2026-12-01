import { describe, expect, it } from 'vitest';
import { chooseSpotlightTier, driftPosition, type SpotlightCapabilities } from './tier';

const desktop: SpotlightCapabilities = {
  webgl2: true,
  finePointer: true,
  reducedMotion: false,
  saveData: false,
};

describe('chooseSpotlightTier', () => {
  it('uses WebGL on capable desktops', () => {
    expect(chooseSpotlightTier(desktop)).toBe('webgl');
  });

  it('falls back to CSS without WebGL2, on touch screens or when saving data', () => {
    expect(chooseSpotlightTier({ ...desktop, webgl2: false })).toBe('css');
    expect(chooseSpotlightTier({ ...desktop, finePointer: false })).toBe('css');
    expect(chooseSpotlightTier({ ...desktop, saveData: true })).toBe('css');
  });

  it('shows the static lit photo under reduced motion', () => {
    expect(chooseSpotlightTier({ ...desktop, reducedMotion: true })).toBe('none');
  });

  it('honours the play-test override, never forcing WebGL where it does not exist', () => {
    expect(chooseSpotlightTier({ ...desktop, override: 'css' })).toBe('css');
    expect(chooseSpotlightTier({ ...desktop, reducedMotion: true, override: 'webgl' })).toBe(
      'webgl',
    );
    expect(chooseSpotlightTier({ ...desktop, webgl2: false, override: 'webgl' })).toBe('css');
    expect(chooseSpotlightTier({ ...desktop, override: 'laser' })).toBe('webgl');
  });
});

describe('driftPosition', () => {
  it('stays inside the stage around the vest', () => {
    for (let t = 0; t < 60; t += 0.5) {
      const p = driftPosition(t);
      expect(p.x).toBeGreaterThan(0.25);
      expect(p.x).toBeLessThan(0.75);
      expect(p.y).toBeGreaterThan(0.2);
      expect(p.y).toBeLessThan(0.6);
    }
  });
});
