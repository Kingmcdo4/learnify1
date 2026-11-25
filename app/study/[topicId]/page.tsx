import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import type { Card } from '@/lib/mock';
import StudyClient from './StudyClient';

const SUPPORTED = ['flashcard', 'term', 'quiz', 'summary'];

export default async function StudyPage({ params }: { params: Promise<{ topicId: string }> }) {
  const { topicId } = await params;
  const sb = await supabaseServer();
  const { data } = await sb.from('topics').select('id, title, cards(id, type, front, back, options, explanation, position)').eq('id', topicId).maybeSingle();
  if (!data) notFound();
  const { data: settings } = await sb.from('user_settings').select('quiet_mode').maybeSingle();
  const { data: video } = await sb.from('videos').select('id, url').eq('topic_id', topicId).eq('status', 'ready').not('url', 'is', null).order('created_at', { ascending: false }).limit(1).maybeSingle();

  const list: Card[] = (data.cards as any[]).filter((c) => SUPPORTED.includes(c.type)).sort((a, b) => a.position - b.position).map((c) => ({
    id: c.id, type: c.type, front: c.front,
    back: c.type === 'quiz' ? undefined : c.back ?? undefined,
    options: c.options ?? undefined,
    answer: c.type === 'quiz' ? (c.options ?? []).indexOf(c.back) : undefined,
    explanation: c.explanation ?? undefined,
  }));

  // With a video: it sits early in the feed, and one quiz question becomes its "quick check" afterwards.
  if (video?.url) {
    const q = list.findIndex((c) => c.type === 'quiz');
    const check = q >= 0 && list.length > 1 ? list.splice(q, 1)[0] : undefined;
    list.splice(Math.min(2, list.length), 0, { id: `video-${video.id}`, type: 'video', front: data.title, url: video.url, check });
  }
  return <StudyClient topic={{ id: data.id, subject: '', title: data.title, progress: 0, color: 'pri', cards: list }} quiet={settings?.quiet_mode ?? false} />;
}
