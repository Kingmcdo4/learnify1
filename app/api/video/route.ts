import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { can, effectivePlan } from '@/lib/plans';
import { writeBrief } from '@/lib/script';
import { startExplainerVideo, getJob, AutoclipsError } from '@/lib/autoclips';

// POST { topicId }: Pro only. Claude writes the brief, AutoClips makes the video.
export async function POST(req: Request) {
  const { topicId } = await req.json();
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  const { data: profile } = await sb.from('profiles').select('plan, trial_ends_at').eq('id', user.id).single();
  if (!profile || !can(effectivePlan(profile), 'video')) return NextResponse.json({ error: 'Video explainers are part of the Pro plan' }, { status: 403 });
  const { data: topic } = await sb.from('topics').select('title, cards(front, back)').eq('id', topicId).single();
  if (!topic) return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
  try {
    const brief = await writeBrief(topic.title, topic.cards as any);
    const { jobId } = await startExplainerVideo(brief.text);
    const { data: row } = await sb.from('videos').insert({ user_id: user.id, topic_id: topicId, job_id: jobId }).select('id').single();
    return NextResponse.json({ id: row?.id });
  } catch (e: any) {
    const status = e instanceof AutoclipsError && e.status === 402 ? 402 : 502;
    return NextResponse.json({ error: 'Could not start the video', code: e?.code }, { status });
  }
}

// GET ?id=: checks AutoClips and saves the result.
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get('id');
  const sb = await supabaseServer();
  const { data: row } = await sb.from('videos').select('id, job_id, status, url, error').eq('id', id).maybeSingle();
  if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (row.status === 'processing') {
    try {
      const job = await getJob(row.job_id);
      if (job.status !== 'processing') {
        await sb.from('videos').update({ status: job.status, url: job.url ?? null, error: job.error ?? null }).eq('id', row.id);
        return NextResponse.json({ status: job.status, url: job.url, error: job.error });
      }
    } catch { /* keep polling */ }
  }
  return NextResponse.json({ status: row.status, url: row.url, error: row.error });
}
