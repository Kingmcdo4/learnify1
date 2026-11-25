'use client';
import { useState } from 'react';
import TopicCard, { type TopicCardData } from './TopicCard';

export default function TopicGrid({ topics }: { topics: TopicCardData[] }) {
  const [q, setQ] = useState('');
  const shown = topics.filter((t) => t.title.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h2 className="flex-1 text-lg font-semibold md:text-xl">Continue studying</h2>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search topics"
          className="w-44 rounded-2xl border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-pri md:w-64" />
      </div>
      {shown.length ? (
        <div className="grid gap-4 md:grid-cols-2">{shown.map((t) => <TopicCard key={t.id} topic={t} />)}</div>
      ) : <p className="rounded-2xl border border-line bg-white p-6 text-center text-sm text-sub">No topics match “{q}”.</p>}
    </div>
  );
}
