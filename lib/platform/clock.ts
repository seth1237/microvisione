/** Wall clock without `Date.now()` / `new Date()`, which Cache Components forbids during prerender. */
export function wallClock() {
  return performance.timeOrigin + performance.now()
}

/** Elapsed-time comparisons (cache TTL, backoff). */
export function monotonicMs() {
  return performance.now()
}
