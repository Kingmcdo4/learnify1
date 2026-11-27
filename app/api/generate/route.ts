import { NextResponse } from 'next/server';
import { getAuth } from '@/lib/auth';
import { can, effectivePlan, PLANS } from '@/lib/plans';
import { extractText } from '@/lib/extract';
import { fetchPageText } from '@/lib/web';
import { generateDeck } from '@/lib/claude';

export const runtime = 'nodejs';
export const maxDuration = 60; // reading a long file and writing the cards can take a while

export async function POST(req: Request) {
  const { uploadId } = await req.json().catch(() => ({}));
  const { sb, userId } = await getAuth();
  if (!userId) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const month = new Date().toISOString().slice(0, 8) + '01';
  const [{ data: profile }, { data: usage }, { data: upload }] = await Promise.all([
    sb.from('profiles').select('plan, trial_ends_at').eq('id', userId).single(),
    sb.from('usage').select('uploads_used').eq('user_id', userId).eq('month', month).maybeSingle(),
    sb.from('uploads').select('*').eq('id', uploadId).maybeSingle(),
  ]);
  if (!profile) return NextResponse.json({ error: 'No profile' }, { status: 400 });
  if (!upload) return NextResponse.json({ error: 'Upload not found' }, { status: 404 });
  const plan = effectivePlan(profile);

  // the monthly limit is checked here, on the server
  const limit = PLANS[plan].uploadsPerMonth;
  if (limit !== null && (usage?.uploads_used ?? 0) >= limit) {
    return NextResponse.json({ error: 'Upload limit reached', plan, limit }, { status: 402 });
  }
  if (upload.kind === 'link' && !can(plan, 'links')) return NextResponse.json({ error: 'Link imports are part of the Master plan' }, { status: 403 });
  await sb.from('uploads').update({ status: 'processing' }).eq('id', uploadId);

  try {
    let text: string;
    if (upload.kind === 'link') {
      text = await fetchPageText(upload.file_path); // for links, file_path holds the web address
    } else {
      const file = await sb.storage.from('uploads').download(upload.file_path);
      if (file.error) throw file.error;
      text = await extractText(Buffer.from(await file.data.arrayBuffer()), upload.file_path);
    }
    const deck = await generateDeck(text, plan);

    // two inserts for the whole deck instead of one per topic
    const { data: topics, error: tErr } = await sb.from('topics')
      .insert(deck.topics.map((t, i) => ({ user_id: userId, upload_id: uploadId, title: t.title, position: i })))
      .select('id, position');
    if (tErr || !topics) throw tErr ?? new Error('Could not save topics');
    const byPosition = new Map(topics.map((t) => [t.position, t.id]));
    const rows = deck.topics.flatMap((t, i) => t.cards.map((c, idx) => ({
      topic_id: byPosition.get(i)!, position: idx, type: c.type, front: c.front,
      back: c.type === 'quiz' ? c.options![c.answer_index ?? 0] : c.back,
      options: c.options ?? null, explanation: c.explanation ?? null,
    })));
    const { error: cErr } = await sb.from('cards').insert(rows);
    if (cErr) throw cErr;

    await Promise.all([sb.rpc('increment_upload_usage'), sb.from('uploads').update({ status: 'ready' }).eq('id', uploadId)]);
    return NextResponse.json({ ok: true, topics: deck.topics.length });
  } catch (e: any) {
    await sb.from('uploads').update({ status: 'failed', error: String(e?.message ?? e).slice(0, 300) }).eq('id', uploadId);
    return NextResponse.json({ error: 'Generation failed' }, { status: 500 });
  }
}
