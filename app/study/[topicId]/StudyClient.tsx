'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Topic } from '@/lib/mock';
import { Button } from '@/components/ui';
import { StudyCard } from '@/components/StudyCard';
import VideoCard from '@/components/VideoCard';
import Explainers from '@/components/Explainers';
import DeckSide from '@/components/DeckSide';

export default function StudyClient({ topic, quiet = false }: { topic: Topic; quiet?: boolean }) {
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [ended, setEnded] = useState(false); // video finished playing
  const [got, setGot] = useState(0);
  const card = topic.cards[i];
  const done = i >= topic.cards.length;
  const isVideo = card?.type === 'video';
  const checking = isVideo && ended && !!card.check; // after the video: one quick question about it
  const active = checking ? card.check! : card;
  const isQuiz = active?.type === 'quiz';

  const next = (r?: 'again' | 'good') => {
    const id = isVideo ? card.check?.id : card.id; // the video itself has no saved progress
    if (r === 'good') setGot((n) => n + 1);
    if (r && id) fetch('/api/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cardId: id, result: r }) });
    setFlipped(false); setPicked(null); setEnded(false); setI((n) => n + 1);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (done || isVideo) return;
      if (e.code === 'Space') { e.preventDefault(); setFlipped((f) => !f); }
      if (e.key === 'ArrowRight' && !isQuiz) next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const pill = 'rounded-full px-4 py-2.5 text-[13px] font-semibold md:px-[18px] md:text-sm';
  const back = <Link href="/library" aria-label="Back" className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl md:h-11 md:w-11">←</Link>;

  if (done) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
        <span className="flex h-24 w-24 items-center justify-center rounded-full bg-mint text-5xl text-white">✓</span>
        <h1 className="text-3xl font-bold">Deck complete!</h1>
        <p className="max-w-sm text-base text-sub">You mastered {got} of {topic.cards.length} cards in {topic.title}.</p>
        <Explainers topicId={topic.id} />
        <div className="mt-2 flex w-full max-w-sm flex-col gap-3">
          <Button onClick={() => { setI(0); setGot(0); }}>Study again</Button>
          <Link href="/library" className="rounded-2xl border border-line bg-white px-6 py-4 text-center text-base font-semibold">Back to library</Link>
        </div>
      </div>
    );
  }

  const skipOnly = isQuiz || (isVideo && !ended);
  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl justify-center gap-10 lg:px-12">
    <div className="flex min-h-dvh w-full max-w-3xl flex-1 flex-col gap-3.5 px-5 pb-7 pt-4 md:px-12 md:pt-7 lg:px-0">
      <header className="flex items-center gap-2">
        {back}
        <span className="flex-1" />
        {skipOnly
          ? <button onClick={() => next()} className={`${pill} bg-white text-sub`}>Skip</button>
          : <>
              <button onClick={() => next('again')} className={`${pill} bg-amber-soft text-[#B26A00]`}>Still learning</button>
              <button onClick={() => next('good')} className={`${pill} bg-mint-soft text-[#0B7A5C]`}>Got it</button>
            </>}
      </header>
      <p className="text-[13px] font-medium text-sub md:text-center">{topic.subject ? `${topic.subject} › ` : ''}{topic.title}</p>
      <div className="flex flex-1 items-center justify-center">
        {isVideo && !checking
          ? <VideoCard key={card.id} url={card.url!} onEnded={() => setEnded(true)} />
          : <StudyCard card={active} flipped={flipped} onFlip={() => setFlipped((f) => !f)} picked={picked} onPick={setPicked} />}
      </div>
      {checking && picked === null && <button onClick={() => setEnded(false)} className="text-center text-sm font-semibold text-pri">Watch again</button>}
      {isQuiz && picked !== null && <Button onClick={() => next(picked === active.answer ? 'good' : 'again')}>Continue</Button>}
      <p className="hidden text-center text-[13px] font-medium text-sub md:block">{isVideo ? 'Tap the video to pause' : 'Space flip · → next card'}</p>
    </div>
    {!quiet && <DeckSide topic={topic} />}
    </div>
  );
}
