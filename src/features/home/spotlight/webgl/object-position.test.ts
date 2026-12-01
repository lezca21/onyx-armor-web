import { describe, expect, it } from 'vitest';
import { fragmentShader } from './shaders';
import { parseObjectPosition } from './webgl-spotlight';

describe('parseObjectPosition', () => {
  it('converts CSS percentages to fractions', () => {
    expect(parseObjectPosition('50% 22%')).toEqual([0.5, 0.22]);
  });

  it('falls back to centered for anything else', () => {
    expect(parseObjectPosition('center')).toEqual([0.5, 0.5]);
  });
});

describe('fragment shader', () => {
  it('converts to the output color space like built-in materials', () => {
    expect(fragmentShader).toContain('#include <colorspace_fragment>');
  });
});
