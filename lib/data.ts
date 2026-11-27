import { cache } from 'react';
import { getAuth } from './auth';

const dayKey = (d: Date) => d.toISOString().slice(0, 10);

// Study numbers from the last 60 days of reviews (days are UTC).
export function deriveStats(days: { d: string; n: number }[], mastered: number, due: number) {
  const counts = new Map(days.map((x) => [x.d, x.n]));
  const todayKey = dayKey(new Date());
  let streak = 0;
  for (let i = counts.has(todayKey) ? 0 : 1; ; i++) {
    if (counts.has(dayKey(new Date(Date.now() - i * 864e5)))) streak++; else break;
  }
  const series = (len: number, label: (d: Date) => string) => Array.from({ length: len }, (_, k) => {
    const d = new Date(Date.now() - (len - 1 - k) * 864e5);
    return { label: label(d), count: counts.get(dayKey(d)) ?? 0, today: dayKey(d) === todayKey };
  });
  return {
    today: counts.get(todayKey) ?? 0, streak, mastered, due,
    total: days.reduce((n, x) => n + x.n, 0),
    last7: series(7, (d) => d.toLocaleDateString('en-US', { weekday: 'narrow', timeZone: 'UTC' })),
    last30: series(30, (d) => String(d.getUTCDate())),
  };
}

const COLORS = ['pri', 'mint', 'amber'] as const;

// Everything a signed-in page needs, in ONE database call (see get_library in Supabase).
// cache() makes the layout, the page and any child share that single call per request.
export const getLibrary = cache(async () => {
  const { sb } = await getAuth();
  const { data } = await sb.rpc('get_library');
  const lib = (data ?? {}) as any;
  const topics = ((lib.topics ?? []) as any[]).map((t, i) => ({
    id: t.id as string, title: t.title as string, subject: 'Study deck', count: t.count as number, mastered: t.mastered as number,
    progress: t.count ? (t.seen as number) / (t.count as number) : 0, color: COLORS[i % 3],
  }));
  return {
    topics,
    stats: deriveStats(lib.days ?? [], lib.mastered ?? 0, lib.due ?? 0),
    settings: (lib.settings ?? null) as { daily_goal: number; quiet_mode: boolean; reduce_motion: boolean; break_after_minutes: number; reminder_time: string } | null,
    profile: (lib.profile ?? null) as { display_name: string | null; plan: string; trial_ends_at: string | null } | null,
    uploadsUsed: (lib.uploads_used ?? 0) as number,
  };
});
