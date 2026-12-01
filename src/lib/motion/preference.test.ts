import { describe, expect, it } from 'vitest';
import { resolveMotion } from './preference';

describe('resolveMotion', () => {
  it('follows the OS preference by default', () => {
    expect(resolveMotion({ prefersReduced: true, search: '' })).toBe('reduce');
    expect(resolveMotion({ prefersReduced: false, search: '' })).toBe('full');
  });

  it('lets the play-test override win', () => {
    expect(resolveMotion({ prefersReduced: false, search: '?motion=reduce' })).toBe('reduce');
    expect(resolveMotion({ prefersReduced: true, search: '?x=1&motion=full' })).toBe('full');
  });

  it('ignores unknown override values', () => {
    expect(resolveMotion({ prefersReduced: false, search: '?motion=fast' })).toBe('full');
  });
});
