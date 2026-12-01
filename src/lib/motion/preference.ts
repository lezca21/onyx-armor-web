/**
 * Motion preference, resolved from the OS setting and the `?motion=reduce|full` play-test
 * override. Pure function so it is unit-tested without a browser.
 */
export type MotionPreference = 'full' | 'reduce';

export function resolveMotion(input: {
  prefersReduced: boolean;
  search: string;
}): MotionPreference {
  const override = new URLSearchParams(input.search).get('motion');
  if (override === 'reduce' || override === 'full') return override;
  return input.prefersReduced ? 'reduce' : 'full';
}

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
