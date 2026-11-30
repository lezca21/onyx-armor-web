import manifest from '../../content/assets.json';
import lock from '../../content/assets.lock.json';
import type { ImageRef } from '@/domain/product';

/**
 * Resolves an imported asset id (content/assets.json) into an ImageRef with its alt text and
 * real dimensions (content/assets.lock.json). Throws at build time for unknown ids.
 */
export function image(id: string): ImageRef {
  const entry = manifest.images.find((img) => img.id === id);
  const meta = lock.images.find((img) => img.id === id);
  if (!entry || !meta || !meta.width || !meta.height) {
    throw new Error(`Unknown or unprocessed image "${id}" — run npm run import:assets`);
  }
  return {
    src: `/images/${id}.webp`,
    alt: { en: entry.alt ?? '' },
    width: meta.width,
    height: meta.height,
  };
}

/** Several images of the same product, e.g. images('products/apollo', 5). */
export function images(prefix: string, count: number): ImageRef[] {
  return Array.from({ length: count }, (_, i) =>
    image(`${prefix}/${String(i + 1).padStart(2, '0')}`),
  );
}
