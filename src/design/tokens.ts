/**
 * Design tokens — direction "B · Technical premium" (T2.0). Source of truth for values that code
 * needs (contrast tests, GSAP durations); src/app/globals.css mirrors the colors for Tailwind and
 * a unit test keeps both in sync.
 */
export const colors = {
  'ink-950': '#0b0b0c', // page background (onyx)
  'ink-900': '#141416', // raised surface
  'ink-800': '#1e1f22',
  'ink-700': '#2a2c30', // borders on dark
  'ink-600': '#3a3c40',
  'ink-500': '#55585e', // decorative only (fails AA as text on dark)
  'ink-300': '#a3a6ab', // secondary text on dark
  'ink-200': '#c7c9cc',
  'ink-50': '#f4f4f5', // primary text on dark
  bone: '#f4f1ea', // light editorial surface (product cards)
  accent: '#cc2027', // Onyx logo red: reserved for "Request a quote"
  'accent-hover': '#a81a22',
  'accent-text': '#ff4d57', // red text on dark backgrounds
} as const;

export type ColorToken = keyof typeof colors;

/** Text/background pairs used in the UI. Every pair must reach WCAG AA (4.5:1 for body text). */
export const TEXT_PAIRS: ReadonlyArray<{ fg: ColorToken; bg: ColorToken; min: number }> = [
  { fg: 'ink-50', bg: 'ink-950', min: 4.5 },
  { fg: 'ink-50', bg: 'ink-900', min: 4.5 },
  { fg: 'ink-300', bg: 'ink-950', min: 4.5 },
  { fg: 'ink-300', bg: 'ink-900', min: 4.5 },
  { fg: 'ink-50', bg: 'accent', min: 4.5 },
  { fg: 'ink-50', bg: 'accent-hover', min: 4.5 },
  { fg: 'accent-text', bg: 'ink-950', min: 4.5 },
  { fg: 'ink-950', bg: 'bone', min: 4.5 },
  { fg: 'ink-600', bg: 'bone', min: 4.5 },
];

/** Motion tokens shared by CSS transitions and GSAP (seconds / GSAP ease names). */
export const motion = {
  duration: { fast: 0.2, base: 0.45, slow: 0.9, reveal: 1.2 },
  ease: { out: 'power3.out', inOut: 'power2.inOut', expo: 'expo.out' },
  stagger: 0.06,
} as const;

/** WCAG relative luminance of a #rrggbb color. */
export function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

/** WCAG contrast ratio between two #rrggbb colors (1–21). */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}
