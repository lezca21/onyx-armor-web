import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import prettier from 'eslint-config-prettier/flat';

/**
 * Architecture boundaries (see CLAUDE.md). Each entry forbids imports that would break a layer.
 */
const NO_FRAMEWORK_IN_DOMAIN = {
  patterns: [
    {
      group: ['react', 'react-dom', 'next', 'next/*'],
      message: 'domain/ must stay framework-free.',
    },
    {
      group: ['@/infrastructure/*', '@/features/*', '@/components/*', '@/app/*'],
      message: 'domain/ cannot depend on outer layers.',
    },
  ],
};

const MOTION_ONLY_VIA_LIB = {
  // Anchored: bare package imports only ("@/lib/motion/gsap" is the allowed entry point).
  regex: '^(gsap|@gsap/react|lenis)(/.*)?$',
  message: 'Import GSAP and Lenis only through @/lib/motion (single registration point).',
};

const THREE_ONLY_IN_WEBGL = {
  regex: '^three(/.*)?$',
  message: 'three.js may only be imported inside a **/webgl/** folder and loaded lazily.',
};

const NAVIGATION_ONLY_VIA_I18N = {
  name: 'next/link',
  message: 'Use Link from @/i18n/navigation so locale and base path are handled.',
};

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      'no-restricted-imports': [
        'error',
        { paths: [NAVIGATION_ONLY_VIA_I18N], patterns: [MOTION_ONLY_VIA_LIB, THREE_ONLY_IN_WEBGL] },
      ],
    },
  },
  {
    files: ['src/domain/**'],
    rules: { 'no-restricted-imports': ['error', NO_FRAMEWORK_IN_DOMAIN] },
  },
  {
    files: ['src/lib/motion/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { paths: [NAVIGATION_ONLY_VIA_I18N], patterns: [THREE_ONLY_IN_WEBGL] },
      ],
    },
  },
  {
    files: ['**/webgl/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { paths: [NAVIGATION_ONLY_VIA_I18N], patterns: [MOTION_ONLY_VIA_LIB] },
      ],
    },
  },
  {
    files: ['src/i18n/**', 'scripts/**', 'tests/**', '*.config.*'],
    rules: { 'no-restricted-imports': 'off' },
  },
  {
    // Component tests render plain anchors on purpose (no router in jsdom); dev pages link to
    // static files outside the locale routes.
    files: ['**/*.test.tsx', 'src/app/dev/**', 'src/app/page.tsx', 'src/app/not-found.tsx'],
    rules: { '@next/next/no-html-link-for-pages': 'off' },
  },
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'coverage/**',
    'next-env.d.ts',
    '.claude/**',
    'docs/internal/**',
  ]),
]);
