import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { can, effectivePlan, PLANS } from '@/lib/plans';
import { extractText } from '@/lib/extract';
import { fetchPageText } from '@/lib/web';
import { generateDeck } from '@/lib/claude';

export async function POST(req: Request) {
  const { uploadId } = await req.json();
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const { data: profile } = await sb.from('profiles').select('plan, trial_ends_at').eq('id', user.id).single();
  if (!profile) return NextResponse.json({ error: 'No profile' }, { status: 400 });
  const plan = effectivePlan(profile);

  // Enforce the monthly upload limit on the server, not only in the UI.
  const month = new Date().toISOString().slice(0, 8) + '01';
  const { data: usage } = await sb.from('usage').select('uploads_used').eq('user_id', user.id).eq('month', month).maybeSingle();
  const used = usage?.uploads_used ?? 0;
  const limit = PLANS[plan].uploadsPerMonth;
  if (limit !== null && used >= limit) {
    return NextResponse.json({ error: 'Upload limit reached', plan, limit }, { status: 402 });
  }

  const { data: upload } = await sb.from('uploads').select('*').eq('id', uploadId).single();
  if (!upload) return NextResponse.json({ error: 'Upload not found' }, { status: 404 });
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

    for (const [i, t] of deck.topics.entries()) {
      const { data: topic } = await sb.from('topics')
        .insert({ user_id: user.id, upload_id: uploadId, title: t.title, position: i }).select('id').single();
      await sb.from('cards').insert(t.cards.map((c, idx) => ({
        position: idx,
        topic_id: topic!.id,
        type: c.type,
        front: c.front,
        back: c.type === 'quiz' ? c.options![c.answer_index ?? 0] : c.back,
        options: c.options ?? null,
        explanation: c.explanation ?? null,
      })));
    }
    await sb.from('usage').upsert({ user_id: user.id, month, uploads_used: used + 1 });
    await sb.from('uploads').update({ status: 'ready' }).eq('id', uploadId);
    return NextResponse.json({ ok: true, topics: deck.topics.length });
  } catch (e: any) {
    await sb.from('uploads').update({ status: 'failed', error: String(e?.message ?? e) }).eq('id', uploadId);
    return NextResponse.json({ error: 'Generation failed' }, { status: 500 });
  }
}
