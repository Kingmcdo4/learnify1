'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Topic } from '@/lib/mock';
import { Button } from '@/components/ui';
import { StudyCard } from '@/components/StudyCard';
import VideoCard from '@/components/VideoCard';
import Explainers from '@/components/Explainers';
import DeckSide from '@/components/DeckSide';
import Confetti from '@/components/Confetti';
import Ring from '@/components/Ring';
import CountUp from '@/components/CountUp';

export default function StudyClient({ topic, quiet = false, reduceMotion = false }: { topic: Topic; quiet?: boolean; reduceMotion?: boolean }) {
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [ended, setEnded] = useState(false); // video finished playing
  const [got, setGot] = useState(0);
  const [dx, setDx] = useState(0); // swipe distance
  const [dragging, setDragging] = useState(false);
  const [exit, setExit] = useState<0 | 1 | -1>(0);
  const startX = useRef<number | null>(null);
  const moved = useRef(false);

  const card = topic.cards[i];
  const done = i >= topic.cards.length;
  const isVideo = card?.type === 'video';
  const checking = isVideo && ended && !!card.check; // after the video: one quick question about it
  const active = checking ? card.check! : card;
  const isQuiz = active?.type === 'quiz';
  const swipeable = !done && !isVideo && !isQuiz && exit === 0;

  const next = (r?: 'again' | 'good') => {
    const id = isVideo ? card.check?.id : card.id; // the video itself has no saved progress
    if (r === 'good') setGot((n) => n + 1);
    if (r && id) fetch('/api/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cardId: id, result: r }) });
    setFlipped(false); setPicked(null); setEnded(false); setDx(0); setI((n) => n + 1);
  };
  const fling = (dir: 1 | -1) => {
    if (reduceMotion) return next(dir > 0 ? 'good' : 'again');
    setExit(dir);
    setTimeout(() => { setExit(0); next(dir > 0 ? 'good' : 'again'); }, 220);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (done || isVideo) return;
      if (e.code === 'Space') { e.preventDefault(); setFlipped((f) => !f); }
      if (swipeable && e.key === 'ArrowRight') fling(1);
      if (swipeable && e.key === 'ArrowLeft') fling(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const drag = swipeable ? {
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => { e.currentTarget.setPointerCapture(e.pointerId); startX.current = e.clientX; moved.current = false; setDragging(true); },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => { if (startX.current === null) return; const d = e.clientX - startX.current; if (Math.abs(d) > 6) moved.current = true; setDx(d); },
    onPointerUp: () => { if (startX.current === null) return; startX.current = null; setDragging(false); if (dx > 110) fling(1); else if (dx < -110) fling(-1); else setDx(0); },
    onPointerCancel: () => { startX.current = null; setDragging(false); setDx(0); },
  } : {};
  const hint = Math.min(1, Math.abs(dx) / 110);
  const pill = 'rounded-full px-4 py-2.5 text-[13px] font-semibold transition active:scale-95 md:px-[18px] md:text-sm';
  const back = <Link href="/library" aria-label="Back" className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl transition hover:-translate-x-0.5 md:h-11 md:w-11">←</Link>;

  if (done) {
    const total = topic.cards.length;
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
        {!reduceMotion && got > 0 && <Confetti />}
        <div className="animate-pop"><Ring value={total ? got / total : 0} size={132} stroke={12}>
          <span className="text-4xl font-bold"><CountUp to={got} /><span className="text-xl font-semibold text-sub">/{total}</span></span>
        </Ring></div>
        <h1 className="animate-fade-up text-3xl font-bold" style={{ ['--i' as any]: 2 }}>Deck complete!</h1>
        <p className="animate-fade-up max-w-sm text-base text-sub" style={{ ['--i' as any]: 3 }}>You knew {got} of {total} cards in {topic.title}. {total - got > 0 ? `${total - got} will come back soon.` : 'Every card, first try.'}</p>
        <div className="animate-fade-up w-full max-w-sm" style={{ ['--i' as any]: 4 }}><Explainers topicId={topic.id} /></div>
        <div className="animate-fade-up mt-2 flex w-full max-w-sm flex-col gap-3" style={{ ['--i' as any]: 5 }}>
          <Button onClick={() => { setI(0); setGot(0); }}>Study again</Button>
          <Link href="/library" className="rounded-2xl border border-line bg-white px-6 py-4 text-center text-base font-semibold transition hover:border-pri">Back to library</Link>
        </div>
      </div>
    );
  }

  const skipOnly = isQuiz || (isVideo && !ended);
  const cardStyle = {
    transform: exit ? `translateX(${exit * 120}%) rotate(${exit * 10}deg)` : `translateX(${dx}px) rotate(${dx / 28}deg)`,
    transition: dragging ? 'none' : 'transform .22s ease, opacity .22s ease',
    opacity: exit ? 0 : 1, touchAction: 'pan-y' as const,
  };
  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl justify-center gap-10 lg:px-12">
      <div className="flex min-h-dvh w-full max-w-3xl flex-1 flex-col gap-3.5 px-5 pb-7 pt-4 md:px-12 md:pt-7 lg:px-0">
        <header className="flex items-center gap-2">
          {back}
          <span className="flex-1" />
          {skipOnly
            ? <button onClick={() => next()} className={`${pill} bg-white text-sub`}>Skip</button>
            : <>
                <button onClick={() => fling(-1)} className={`${pill} bg-amber-soft text-[#B26A00]`}>Still learning</button>
                <button onClick={() => fling(1)} className={`${pill} bg-mint-soft text-[#0B7A5C]`}>Got it</button>
              </>}
        </header>
        <p className="text-[13px] font-medium text-sub md:text-center">{topic.subject ? `${topic.subject} › ` : ''}{topic.title}</p>
        <div key={card.id + (checking ? '-check' : '')} className={`relative flex flex-1 items-center justify-center ${reduceMotion ? '' : 'animate-fade-up'}`}>
          <div className="relative flex w-full items-center justify-center" style={cardStyle} {...drag}>
            {isVideo && !checking
              ? <VideoCard key={card.id} url={card.url!} onEnded={() => setEnded(true)} />
              : <StudyCard card={active} flipped={flipped} onFlip={() => { if (!moved.current) setFlipped((f) => !f); }} picked={picked} onPick={setPicked} />}
            {swipeable && dx > 8 && <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-mint px-4 py-2 text-sm font-bold text-white" style={{ opacity: hint }}>Got it</span>}
            {swipeable && dx < -8 && <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-amber px-4 py-2 text-sm font-bold text-white" style={{ opacity: hint }}>Still learning</span>}
          </div>
        </div>
        {checking && picked === null && <button onClick={() => setEnded(false)} className="text-center text-sm font-semibold text-pri">Watch again</button>}
        {isQuiz && picked !== null && <Button className="animate-fade-up" onClick={() => next(picked === active.answer ? 'good' : 'again')}>Continue</Button>}
        <p className="hidden text-center text-[13px] font-medium text-sub md:block">{isVideo ? 'Tap the video to pause' : isQuiz ? 'Pick an answer' : 'Space flip · → Got it · ← Still learning · or swipe the card'}</p>
      </div>
      {!quiet && <DeckSide topic={topic} />}
    </div>
  );
}
