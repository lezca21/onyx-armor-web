/**
 * Design tokens — Onyx brand manual (navy, Titanium, Kevlar white, Impact red). Source of truth for values that code
 * needs (contrast tests, GSAP durations); src/app/globals.css mirrors the colors for Tailwind and
 * a unit test keeps both in sync.
 */
export const colors = {
  'ink-950': '#001830', // page background (Ballistic navy, brand manual p. 10)
  'ink-900': '#03203c', // raised surface
  'ink-800': '#0a2a4a',
  'ink-700': '#1c3a5e', // borders on dark
  'ink-600': '#3d5675',
  'ink-500': '#5d7491', // decorative only (fails AA as text on dark)
  'ink-300': '#a4b0be', // secondary text on dark (Titanium)
  'ink-200': '#cfd6de',
  'ink-50': '#f8fafc', // primary text on dark (Kevlar white)
  bone: '#eef1f5', // light editorial surface
  accent: '#c82032', // brand red for filled buttons (white text 5.4:1)
  'accent-hover': '#a51a29',
  'accent-text': '#ff5c66', // red text on dark backgrounds
  tactical: '#113559', // Táctico navy: panels and fills
  impact: '#ec1d23', // Impact red: lines and large shapes only (white text is 4.2:1)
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
  { fg: 'ink-300', bg: 'tactical', min: 4.5 },
  { fg: 'ink-50', bg: 'tactical', min: 4.5 },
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
