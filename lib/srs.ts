// Simple SM-2 style scheduler. "Still learning" = again, "Got it" = good.
export type Result = 'again' | 'good' | 'easy';

export function schedule(p: { ease: number; interval_days: number }, result: Result) {
  let { ease, interval_days: days } = p;
  if (result === 'again') {
    ease = Math.max(1.3, ease - 0.2);
    days = 0;
  } else {
    if (result === 'easy') ease += 0.1;
    days = days === 0 ? 1 : days === 1 ? 3 : Math.round(days * ease * (result === 'easy' ? 1.3 : 1));
  }
  const ms = days === 0 ? 10 * 60 * 1000 : days * 86_400_000; // "again" cards return in 10 minutes
  return { ease, interval_days: days, next_review_at: new Date(Date.now() + ms).toISOString() };
}
