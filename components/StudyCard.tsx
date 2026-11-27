import type { Card } from '@/lib/mock';
import { Chip } from './ui';

type Props = { card: Card; flipped: boolean; onFlip: () => void; picked: number | null; onPick: (i: number) => void };
const LABEL = { flashcard: 'Flashcard', term: 'Term and definition', quiz: 'Quiz', summary: 'Summary' } as Record<string, string>;
const HIDE = { WebkitBackfaceVisibility: 'hidden', backfaceVisibility: 'hidden' } as const;

export function StudyCard({ card, flipped, onFlip, picked, onPick }: Props) {
  const shell = 'flex h-full w-full flex-col gap-5 rounded-[32px] bg-white p-7 text-left shadow-lg shadow-pri/10 md:max-w-[720px] md:rounded-[40px] md:p-12';

  if (card.type === 'quiz') {
    return (
      <div className={shell}>
        <div><Chip>{LABEL.quiz}</Chip></div>
        <h2 className="text-2xl font-bold leading-8">{card.front}</h2>
        <div className="space-y-3">
          {card.options!.map((o, i) => {
            const answered = picked !== null;
            const right = answered && i === card.answer;
            const wrong = answered && i === picked && i !== card.answer;
            const look = right ? 'animate-pop border-mint bg-mint-soft' : wrong ? 'animate-shake border-[#E5484D] bg-[#FFE9EA]' : answered ? 'border-line bg-white opacity-60' : 'border-line bg-white hover:-translate-y-0.5 hover:border-pri';
            return (
              <button key={o} disabled={answered} onClick={() => onPick(i)}
                className={`flex w-full items-center gap-3 rounded-2xl border-2 p-3.5 text-[15px] font-medium transition ${look}`}>
                <span className={`flex h-7 w-7 items-center justify-center rounded-full text-[13px] font-semibold ${right ? 'bg-mint text-white' : wrong ? 'bg-[#E5484D] text-white' : 'bg-pri-soft text-pri'}`}>{right ? '✓' : wrong ? '✕' : 'ABCD'[i]}</span>
                <span className="flex-1 text-left">{o}</span>
              </button>
            );
          })}
        </div>
        {picked !== null && <p className="animate-fade-up rounded-2xl bg-pri-soft p-4 text-sm leading-5">{card.explanation}</p>}
      </div>
    );
  }

  if (card.type === 'term') {
    return (
      <div className={shell}>
        <div><Chip>{LABEL.term}</Chip></div>
        <h2 className="animate-fade-up text-4xl font-bold leading-10 text-pri">{card.front}</h2>
        <p className="animate-fade-up text-lg font-medium leading-7" style={{ ['--i' as any]: 2 }}>{card.back}</p>
      </div>
    );
  }

  if (card.type === 'summary') {
    return (
      <div className={shell}>
        <div><Chip>{LABEL.summary}</Chip></div>
        <h2 className="text-2xl font-bold leading-8">{card.front}</h2>
        <ul className="space-y-4">
          {card.back!.split('\n').map((l, i) => (
            <li key={l} style={{ ['--i' as any]: i + 1 }} className="animate-fade-up flex gap-3 text-base font-medium leading-6"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-pri" />{l}</li>
          ))}
        </ul>
      </div>
    );
  }

  // Flashcard: flips over like a real card
  return (
    <div className="h-[26rem] w-full [perspective:1400px] md:h-[30rem] md:max-w-[720px]">
      <button onClick={onFlip} className="relative h-full w-full text-left transition-transform duration-500 [transform-style:preserve-3d]"
        style={{ transform: flipped ? 'rotateY(180deg)' : 'none' }}>
        <div className={`${shell} absolute inset-0 justify-between`} style={HIDE}>
          <div><Chip>{LABEL.flashcard}</Chip></div>
          <div className="space-y-4">
            <h2 className="text-[28px] font-bold leading-9 md:text-4xl md:leading-[48px]">{card.front}</h2>
            {card.hint && <p className="text-[15px] text-sub">Hint: {card.hint}</p>}
          </div>
          <p className="w-full text-center text-sm font-semibold text-pri">Tap to reveal answer</p>
        </div>
        <div className={`${shell} absolute inset-0 justify-between bg-pri-soft`} style={{ ...HIDE, transform: 'rotateY(180deg)' }}>
          <div><Chip tone="mint">Answer</Chip></div>
          <h2 className="text-[26px] font-bold leading-9 md:text-4xl md:leading-[48px]">{card.back}</h2>
          <p className="w-full text-center text-sm font-semibold text-pri">Tap to flip back</p>
        </div>
      </button>
    </div>
  );
}
