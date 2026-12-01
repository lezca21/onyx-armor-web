import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

/**
 * Static export for GitHub Pages (see docs/decisions.md D1).
 * `NEXT_PUBLIC_BASE_PATH` is `/onyx-armor-web` on Pages and empty locally, in CI and on the
 * future production domain. It is exposed to the client so the image loader can prefix it.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath,
  experimental: {
    // Inline the (small) Tailwind CSS: no render-blocking stylesheet request before first paint.
    inlineCss: true,
  },
  images: {
    loader: 'custom',
    loaderFile: './src/lib/image-loader.ts',
    // Must match IMAGE_WIDTHS in src/lib/image-loader.ts (the widths the import script generates).
    deviceSizes: [640, 828, 1200, 1920, 2560],
    imageSizes: [384],
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default withNextIntl(nextConfig);
