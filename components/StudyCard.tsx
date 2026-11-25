import type { Card } from '@/lib/mock';
import { Chip } from './ui';

type Props = { card: Card; flipped: boolean; onFlip: () => void; picked: number | null; onPick: (i: number) => void };
const LABEL = { flashcard: 'Flashcard', term: 'Term and definition', quiz: 'Quiz', summary: 'Summary' };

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
            const look = right ? 'border-mint bg-mint-soft' : wrong ? 'border-[#E5484D] bg-[#FFE9EA]' : picked === null ? 'border-line bg-white hover:border-pri' : 'border-line bg-white';
            return (
              <button key={o} disabled={answered} onClick={() => onPick(i)}
                className={`flex w-full items-center gap-3 rounded-2xl border-2 p-3.5 text-[15px] font-medium ${look}`}>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-pri-soft text-[13px] font-semibold text-pri">{'ABCD'[i]}</span>{o}
              </button>
            );
          })}
        </div>
        {picked !== null && <p className="rounded-2xl bg-pri-soft p-4 text-sm leading-5">{card.explanation}</p>}
      </div>
    );
  }

  if (card.type === 'term') {
    return (
      <div className={shell}>
        <div><Chip>{LABEL.term}</Chip></div>
        <h2 className="text-4xl font-bold leading-10 text-pri">{card.front}</h2>
        <p className="text-lg font-medium leading-7">{card.back}</p>
      </div>
    );
  }

  if (card.type === 'summary') {
    return (
      <div className={shell}>
        <div><Chip>{LABEL.summary}</Chip></div>
        <h2 className="text-2xl font-bold leading-8">{card.front}</h2>
        <ul className="space-y-4">
          {card.back!.split('\n').map((l) => (
            <li key={l} className="flex gap-3 text-base font-medium leading-6"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-pri" />{l}</li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <button onClick={onFlip} className={`${shell} justify-between`}>
      <Chip>{LABEL.flashcard}</Chip>
      <div className="space-y-4">
        <h2 className="text-[28px] font-bold leading-9 md:text-4xl md:leading-[48px]">{card.front}</h2>
        {flipped
          ? <p className="rounded-2xl bg-pri-soft p-4 text-lg font-medium">{card.back}</p>
          : card.hint && <p className="text-[15px] text-sub">Hint: {card.hint}</p>}
      </div>
      <p className="w-full text-center text-sm font-semibold text-pri">{flipped ? 'Tap to hide the answer' : 'Tap to reveal answer'}</p>
    </button>
  );
}
