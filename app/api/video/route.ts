import { NextResponse } from 'next/server';
import { getAuth } from '@/lib/auth';

export const runtime = 'nodejs';

// POST { topicId }: Pro only. The database function checks the plan and the monthly cap, then queues the topic;
// the worker writes the script, picks a duo and renders the video.
export async function POST(req: Request) {
  const { topicId } = await req.json().catch(() => ({}));
  const { sb, userId } = await getAuth();
  if (!userId) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  const { data, error } = await sb.rpc('queue_video', { p_topic: topicId });
  if (error) {
    const m = error.message;
    if (m.includes('pro_required')) return NextResponse.json({ error: 'Video explainers are part of the Pro plan' }, { status: 403 });
    if (m.includes('monthly_limit')) return NextResponse.json({ error: 'You have reached this month’s video limit.' }, { status: 429 });
    if (m.includes('topic_not_found')) return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
    return NextResponse.json({ error: 'Could not queue the video' }, { status: 500 });
  }
  return NextResponse.json({ id: data });
}

// GET ?id=: status, plus a temporary link once the video is ready.
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get('id');
  const { sb, userId } = await getAuth();
  if (!userId) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  const { data: row } = await sb.from('videos').select('status, video_path, error').eq('id', id).maybeSingle();
  if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const url = row.status === 'ready' && row.video_path ? (await sb.storage.from('videos').createSignedUrl(row.video_path, 3600)).data?.signedUrl : undefined;
  return NextResponse.json({ status: row.status, url, error: row.error });
}
