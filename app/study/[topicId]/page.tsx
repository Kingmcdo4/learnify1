import { notFound } from 'next/navigation';
import { getAuth } from '@/lib/auth';
import type { Card } from '@/lib/mock';
import StudyClient from './StudyClient';

const SUPPORTED = ['flashcard', 'term', 'quiz', 'summary'];

export default async function StudyPage({ params }: { params: Promise<{ topicId: string }> }) {
  const { topicId } = await params;
  const { sb } = await getAuth();
  const { data } = await sb.rpc('get_deck', { p_topic: topicId }); // topic, cards, settings and video in one call
  if (!data) notFound();
  const deck = data as any;

  const list: Card[] = (deck.cards as any[]).filter((c) => SUPPORTED.includes(c.type)).map((c) => ({
    id: c.id, type: c.type, front: c.front,
    back: c.type === 'quiz' ? undefined : c.back ?? undefined,
    options: c.options ?? undefined,
    answer: c.type === 'quiz' ? (c.options ?? []).indexOf(c.back) : undefined,
    explanation: c.explanation ?? undefined,
  }));

  // With a video: it sits early in the feed, and one quiz question becomes its "quick check" afterwards.
  const videoUrl = deck.video_path ? (await sb.storage.from('videos').createSignedUrl(deck.video_path, 3600)).data?.signedUrl : undefined;
  if (videoUrl) {
    const q = list.findIndex((c) => c.type === 'quiz');
    const check = q >= 0 && list.length > 1 ? list.splice(q, 1)[0] : undefined;
    list.splice(Math.min(2, list.length), 0, { id: `video-${deck.topic.id}`, type: 'video', front: deck.topic.title, url: videoUrl, check });
  }
  return <StudyClient topic={{ id: deck.topic.id, subject: '', title: deck.topic.title, progress: 0, color: 'pri', cards: list }}
    quiet={deck.settings?.quiet_mode ?? false} reduceMotion={deck.settings?.reduce_motion ?? false} />;
}
