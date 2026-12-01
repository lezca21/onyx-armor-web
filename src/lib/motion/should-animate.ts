import { REDUCED_MOTION_QUERY, resolveMotion, type MotionPreference } from './preference';

/**
 * True when decorative motion may run. Reads the live preference too: the context starts as
 * 'full' until its effect runs, and content must never be hidden, even for one frame, when
 * motion should be reduced. Call it inside effects only (it reads window).
 */
export function shouldAnimate(preference: MotionPreference): boolean {
  if (preference === 'reduce') return false;
  const live = resolveMotion({
    prefersReduced: window.matchMedia(REDUCED_MOTION_QUERY).matches,
    search: window.location.search,
  });
  return live === 'full';
}
