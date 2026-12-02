import { describe, expect, it } from 'vitest';
import { VEST_PARTS, VISIBLE_NODES, activePart, chooseVestTier, partProgress } from './parts';

describe('vest assembly', () => {
  const n = VEST_PARTS.length;

  it('starts apart, ends assembled, and builds parts in order', () => {
    for (let i = 0; i < n; i += 1) {
      expect(partProgress(0, i, n)).toBe(0);
      expect(partProgress(1, i, n)).toBe(1);
    }
    expect(partProgress(0.2, 0, n)).toBeGreaterThan(partProgress(0.2, 3, n));
    expect(partProgress(-1, 0, n)).toBe(0);
  });

  it('names the part being assembled', () => {
    expect(activePart(0, n)).toBe(0);
    expect(activePart(1, n)).toBe(n - 1);
    expect(activePart(0.5, n)).toBeGreaterThan(0);
  });

  it('shows only the nodes the parts use', () => {
    expect(VISIBLE_NODES.has('shell_front')).toBe(true);
    expect(VISIBLE_NODES.has('badge_star_5')).toBe(false);
  });

  it('uses WebGL only when it helps, with an override for play tests', () => {
    const base = { webgl2: true, reducedMotion: false, saveData: false, override: null };
    expect(chooseVestTier(base)).toBe('webgl');
    expect(chooseVestTier({ ...base, reducedMotion: true })).toBe('poster');
    expect(chooseVestTier({ ...base, saveData: true })).toBe('poster');
    expect(chooseVestTier({ ...base, webgl2: false })).toBe('poster');
    expect(chooseVestTier({ ...base, webgl2: false, override: 'webgl' })).toBe('webgl');
    expect(chooseVestTier({ ...base, override: 'poster' })).toBe('poster');
  });
});
