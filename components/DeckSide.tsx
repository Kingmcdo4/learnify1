import type { Topic } from '@/lib/mock';

const NAMES: Record<string, string> = { flashcard: 'Flashcards', term: 'Terms', quiz: 'Quizzes', summary: 'Summaries', video: 'Video' };

// Desktop side panel for the study view. It shows what is in the deck and the shortcuts, never a progress bar.
// Quiet mode (Settings) hides it.
export default function DeckSide({ topic }: { topic: Topic }) {
  const counts = topic.cards.reduce<Record<string, number>>((m, c) => ({ ...m, [c.type]: (m[c.type] ?? 0) + 1 }), {});
  return (
    <aside className="hidden w-72 shrink-0 flex-col gap-4 pt-7 lg:flex">
      <div className="rounded-3xl bg-navy p-6 text-white">
        <p className="text-xs font-semibold text-sky">NOW STUDYING</p>
        <p className="mt-1.5 text-xl font-bold leading-7">{topic.title}</p>
        <p className="mt-1 text-sm text-white/60">{topic.cards.length} cards in this deck</p>
      </div>
      <div className="rounded-3xl border border-line bg-white p-5">
        <p className="text-sm font-semibold text-sub">In this deck</p>
        <ul className="mt-3 space-y-2.5">
          {Object.entries(counts).map(([t, n]) => (
            <li key={t} className="flex items-center justify-between text-[15px] font-medium"><span>{NAMES[t] ?? t}</span><span className="rounded-full bg-pri-soft px-2.5 py-0.5 text-xs font-semibold text-pri">{n}</span></li>
          ))}
        </ul>
      </div>
      <div className="rounded-3xl border border-line bg-white p-5">
        <p className="text-sm font-semibold text-sub">Shortcuts</p>
        <ul className="mt-3 space-y-2 text-sm font-medium">
          <li className="flex justify-between"><span>Flip card</span><kbd className="rounded-md bg-canvas px-2 py-0.5 text-xs">Space</kbd></li>
          <li className="flex justify-between"><span>Got it</span><kbd className="rounded-md bg-canvas px-2 py-0.5 text-xs">→</kbd></li>
          <li className="flex justify-between"><span>Still learning</span><kbd className="rounded-md bg-canvas px-2 py-0.5 text-xs">←</kbd></li>
        </ul>
      </div>
    </aside>
  );
}
