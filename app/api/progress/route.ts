import { NextResponse } from 'next/server';
import { getAuth } from '@/lib/auth';
import { schedule, type Result } from '@/lib/srs';

export const runtime = 'nodejs';

// Called when a learner taps "Still learning" or "Got it" (or answers a quiz).
export async function POST(req: Request) {
  const { cardId, result } = (await req.json().catch(() => ({}))) as { cardId?: string; result?: Result };
  if (!cardId || !['again', 'good', 'easy'].includes(result ?? '')) return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  const { sb, userId } = await getAuth();
  if (!userId) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const { data: prev } = await sb.from('card_progress').select('ease, interval_days').eq('user_id', userId).eq('card_id', cardId).maybeSingle();
  const next = schedule(prev ?? { ease: 2.5, interval_days: 0 }, result as Result);
  await Promise.all([
    sb.from('card_progress').upsert({ user_id: userId, card_id: cardId, ...next, last_result: result }),
    sb.from('reviews').insert({ user_id: userId, card_id: cardId, result }),
  ]);
  return NextResponse.json({ ok: true, ...next });
}
