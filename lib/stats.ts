// Study stats for the library, progress and rewards screens (all queries are limited to the signed-in user by RLS).
const day = (d: Date | string) => new Date(d).toISOString().slice(0, 10);

export async function getStats(sb: any) {
  const since = new Date(Date.now() - 60 * 864e5).toISOString();
  const { data: rv } = await sb.from('reviews').select('reviewed_at').gte('reviewed_at', since);
  const counts = new Map<string, number>();
  for (const r of rv ?? []) counts.set(day(r.reviewed_at), (counts.get(day(r.reviewed_at)) ?? 0) + 1);
  const todayKey = day(new Date());
  const today = counts.get(todayKey) ?? 0;
  let streak = 0;
  for (let i = counts.has(todayKey) ? 0 : 1; ; i++) {
    if (counts.has(day(new Date(Date.now() - i * 864e5)))) streak++; else break;
  }
  const last7 = Array.from({ length: 7 }, (_, k) => {
    const d = new Date(Date.now() - (6 - k) * 864e5);
    return { label: d.toLocaleDateString('en-US', { weekday: 'narrow', timeZone: 'UTC' }), count: counts.get(day(d)) ?? 0, today: day(d) === todayKey };
  });
  const last30 = Array.from({ length: 30 }, (_, k) => {
    const d = new Date(Date.now() - (29 - k) * 864e5);
    return { label: String(d.getUTCDate()), count: counts.get(day(d)) ?? 0, today: day(d) === todayKey };
  });
  const mastered = (await sb.from('card_progress').select('*', { count: 'exact', head: true }).gte('interval_days', 7)).count ?? 0;
  const due = (await sb.from('card_progress').select('*', { count: 'exact', head: true }).lte('next_review_at', new Date().toISOString())).count ?? 0;
  return { today, streak, mastered, due, total: rv?.length ?? 0, last7, last30 };
}
