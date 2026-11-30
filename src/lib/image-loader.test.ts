import { describe, expect, it } from 'vitest';
import imageLoader, { IMAGE_WIDTHS, pickWidth } from './image-loader';

describe('pickWidth', () => {
  it('returns the smallest generated width that covers the request', () => {
    expect(pickWidth(600)).toBe(640);
    expect(pickWidth(640)).toBe(640);
    expect(pickWidth(1)).toBe(IMAGE_WIDTHS[0]);
  });

  it('caps at the largest generated width', () => {
    expect(pickWidth(9999)).toBe(2560);
  });
});

describe('imageLoader', () => {
  it('maps generated raster images to their webp width variant', () => {
    expect(imageLoader({ src: '/images/hero/officer.jpg', width: 1100 })).toBe(
      '/images/hero/officer-1200.webp',
    );
  });

  it('returns other local assets unchanged', () => {
    expect(imageLoader({ src: '/brand/emblem.svg', width: 64 })).toBe('/brand/emblem.svg');
  });

  it('returns absolute URLs unchanged', () => {
    const url = 'https://example.com/a.jpg';
    expect(imageLoader({ src: url, width: 640 })).toBe(url);
  });
});
