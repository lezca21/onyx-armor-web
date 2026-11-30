/** Time source, injected so time-based rules (anti-spam, dates) are testable. */
export interface Clock {
  now(): Date;
}
