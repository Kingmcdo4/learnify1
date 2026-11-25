// Topics with real progress: the share of a topic's cards the learner has studied, and how many are mastered.
export async function getTopicProgress(sb: any) {
  const [{ data: topics }, { data: cards }, { data: prog }] = await Promise.all([
    sb.from('topics').select('id, title, position').order('position'),
    sb.from('cards').select('id, topic_id'),
    sb.from('card_progress').select('card_id, interval_days'),
  ]);
  const seen = new Map<string, number>((prog ?? []).map((p: any) => [p.card_id, p.interval_days]));
  const by: Record<string, { total: number; seen: number; mastered: number }> = {};
  for (const c of cards ?? []) {
    const b = (by[c.topic_id] ??= { total: 0, seen: 0, mastered: 0 });
    b.total++;
    if (seen.has(c.id)) { b.seen++; if ((seen.get(c.id) ?? 0) >= 7) b.mastered++; }
  }
  const colors = ['pri', 'mint', 'amber'] as const;
  return (topics ?? []).map((t: any, i: number) => {
    const b = by[t.id];
    return { id: t.id as string, title: t.title as string, subject: 'Study deck', count: b?.total ?? 0, mastered: b?.mastered ?? 0, progress: b?.total ? b.seen / b.total : 0, color: colors[i % 3] };
  });
}
