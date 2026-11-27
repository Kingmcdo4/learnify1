'use client';
import { useState } from 'react';
import TopicCard, { type TopicCardData } from './TopicCard';

const FILTERS = [['all', 'All'], ['new', 'New'], ['going', 'In progress'], ['done', 'Finished']] as const;

export default function TopicGrid({ topics }: { topics: TopicCardData[] }) {
  const [q, setQ] = useState('');
  const [f, setF] = useState<(typeof FILTERS)[number][0]>('all');
  const match = (t: TopicCardData) =>
    t.title.toLowerCase().includes(q.trim().toLowerCase()) &&
    (f === 'all' || (f === 'new' && t.progress === 0) || (f === 'going' && t.progress > 0 && t.progress < 1) || (f === 'done' && t.progress >= 1));
  const shown = topics.filter(match);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="flex-1 text-lg font-semibold md:text-xl">Your topics</h2>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search topics"
          className="w-44 rounded-2xl border border-line bg-white px-4 py-2.5 text-sm outline-none transition focus:border-pri focus:ring-4 focus:ring-pri/10 md:w-64" />
      </div>
      <div className="flex flex-wrap gap-2">
        {FILTERS.map(([k, l]) => (
          <button key={k} onClick={() => setF(k)} className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${f === k ? 'border-pri bg-pri text-white' : 'border-line bg-white text-sub hover:border-pri/50'}`}>{l}</button>
        ))}
      </div>
      <div key={`${f}-${q}`} className="grid gap-4 md:grid-cols-2">
        {shown.map((t, i) => <TopicCard key={t.id} topic={t} index={i} />)}
      </div>
      {shown.length === 0 && <p className="rounded-2xl border border-line bg-white p-6 text-center text-sm text-sub">No topics match.</p>}
    </div>
  );
}
