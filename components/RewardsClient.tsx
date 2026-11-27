'use client';
import { useState } from 'react';

type Props = { streak: number; decks: number; total: number; mastered: number };

export default function RewardsClient({ streak, decks, total, mastered }: Props) {
  const badges = [
    { id: 'deck', n: '1', title: 'First deck', have: decks, need: 1, how: 'Upload study material and create your first deck.' },
    { id: 'streak', n: '7', title: '7-day streak', have: streak, need: 7, how: 'Study on 7 days in a row. Rest days never break it.' },
    { id: 'cards', n: '100', title: '100 cards', have: total, need: 100, how: 'Review 100 cards in total.' },
    { id: 'mastered', n: '25', title: '25 mastered', have: mastered, need: 25, how: 'Get 25 cards to a 7-day review gap.' },
  ];
  const [open, setOpen] = useState<string | null>(null);
  const sel = badges.find((b) => b.id === open);
  const earned = badges.filter((b) => b.have >= b.need).length;
  const next = badges.filter((b) => b.have < b.need).sort((a, b) => b.have / b.need - a.have / a.need)[0];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-5 rounded-3xl bg-amber-soft p-6">
        <svg viewBox="0 0 24 24" className={`h-16 w-16 shrink-0 ${streak > 0 ? 'animate-flame' : 'opacity-40'}`}>
          <path d="M12 2c1 4-3 5-3 9a5 5 0 0010 0c0-2-1-3-2-4 0 2-1 3-2 3 1-3 0-6-3-8z" fill="#FFA93A" />
          <path d="M12 12c.5 2-1.5 2.5-1.5 4.2a2 2 0 004 0c0-1-.6-1.6-1-2-.1 1-.7 1.5-1.5 1.5z" fill="#FFD54A" />
        </svg>
        <div><p className="text-2xl font-bold text-[#7A4A00]">{streak}-day streak</p>
          <p className="text-sm text-[#9A6A1F]">{streak > 0 ? 'Nice. Study a little today to keep it going.' : 'Study today to start a streak.'}</p></div>
      </div>

      {next && <p className="text-sm text-sub">Next badge: <span className="font-semibold text-ink">{next.title}</span> · {Math.min(next.have, next.need)} of {next.need}</p>}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {badges.map((b, i) => {
          const on = b.have >= b.need;
          return (
            <button key={b.id} onClick={() => setOpen(open === b.id ? null : b.id)} style={{ ['--i' as any]: i }}
              className={`animate-pop lift flex flex-col items-center gap-2 rounded-[22px] border bg-white p-4 text-center ${open === b.id ? 'border-pri' : 'border-line'}`}>
              <span className={`flex h-14 w-14 items-center justify-center rounded-full text-lg font-bold ${on ? 'bg-pri text-white' : 'bg-line text-sub'}`}>{b.n}</span>
              <span className={`text-sm font-semibold ${on ? '' : 'text-sub'}`}>{b.title}</span>
              {on ? <span className="text-xs font-semibold text-[#0B7A5C]">Earned</span> : (
                <span className="w-full"><span className="block h-1.5 rounded bg-line"><span className="animate-grow-x block h-1.5 rounded bg-pri" style={{ width: `${(b.have / b.need) * 100}%` }} /></span>
                  <span className="mt-1 block text-xs text-sub">{b.have} of {b.need}</span></span>)}
            </button>
          );
        })}
      </div>
      {sel && <p key={sel.id} className="animate-fade-up rounded-2xl bg-pri-soft p-4 text-sm font-medium">{sel.title}: {sel.how}</p>}
      <p className="text-center text-xs text-sub">{earned} of {badges.length} badges earned</p>
    </div>
  );
}
