import { NextResponse } from 'next/server';
import { getAuth } from '@/lib/auth';
import { can, effectivePlan } from '@/lib/plans';
import { writeNarration } from '@/lib/script';
import { synthesize } from '@/lib/fish';

export const runtime = 'nodejs';
export const maxDuration = 60;

// POST { topicId }: Master and Pro. Claude writes the narration, Fish Audio reads it, the mp3 is cached per topic.
export async function POST(req: Request) {
  const { topicId } = await req.json().catch(() => ({}));
  const { sb, userId } = await getAuth();
  if (!userId) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  const { data: profile } = await sb.from('profiles').select('plan, trial_ends_at').eq('id', userId).single();
  if (!profile || !can(effectivePlan(profile), 'audio')) return NextResponse.json({ error: 'Audio explainers are part of the Master plan' }, { status: 403 });

  const path = `${userId}/${topicId}.mp3`;
  const sign = async () => (await sb.storage.from('audio').createSignedUrl(path, 3600)).data?.signedUrl;
  const { data: existing } = await sb.storage.from('audio').list(userId, { search: `${topicId}.mp3` });
  if (existing?.length) return NextResponse.json({ url: await sign() });

  const { data: topic } = await sb.from('topics').select('title, cards(front, back)').eq('id', topicId).single();
  if (!topic) return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
  try {
    const mp3 = await synthesize(await writeNarration(topic.title, topic.cards as any));
    const up = await sb.storage.from('audio').upload(path, mp3, { contentType: 'audio/mpeg', upsert: true });
    if (up.error) throw up.error;
    return NextResponse.json({ url: await sign() });
  } catch {
    return NextResponse.json({ error: 'Could not make the audio' }, { status: 502 });
  }
}
