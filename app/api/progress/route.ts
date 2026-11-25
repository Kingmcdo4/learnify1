import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { schedule, type Result } from '@/lib/srs';

// Called when a learner taps "Still learning" or "Got it" (or answers a quiz).
export async function POST(req: Request) {
  const { cardId, result } = (await req.json()) as { cardId: string; result: Result };
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const { data: prev } = await sb.from('card_progress').select('ease, interval_days').eq('user_id', user.id).eq('card_id', cardId).maybeSingle();
  const next = schedule(prev ?? { ease: 2.5, interval_days: 0 }, result);
  await sb.from('card_progress').upsert({ user_id: user.id, card_id: cardId, ...next, last_result: result });
  await sb.from('reviews').insert({ user_id: user.id, card_id: cardId, result });
  return NextResponse.json({ ok: true, ...next });
}
