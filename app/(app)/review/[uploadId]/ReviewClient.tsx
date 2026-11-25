'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui';
import { supabaseBrowser } from '@/lib/supabase/client';

type T = { id: string; title: string; count: number };

// Review step: rename or remove the topics found in an upload before the deck is ready.
export default function ReviewClient({ topics }: { topics: T[] }) {
  const router = useRouter();
  const [items, setItems] = useState(topics.map((t) => ({ ...t, on: true })));
  const [busy, setBusy] = useState(false);
  const kept = items.filter((i) => i.on);
  const cards = kept.reduce((n, i) => n + i.count, 0);
  const set = (id: string, patch: Partial<(typeof items)[number]>) => setItems(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  async function create() {
    setBusy(true);
    const sb = supabaseBrowser();
    const drop = items.filter((i) => !i.on).map((i) => i.id);
    if (drop.length) await sb.from('topics').delete().in('id', drop); // their cards are removed too
    for (const i of kept) {
      const title = i.title.trim();
      if (title && title !== topics.find((t) => t.id === i.id)?.title) await sb.from('topics').update({ title }).eq('id', i.id);
    }
    router.push('/library'); router.refresh();
  }

  return (
    <div className="mx-auto max-w-xl space-y-5 px-5 py-6 md:px-12 md:py-12">
      <header className="flex items-center gap-3">
        <Link href="/upload" aria-label="Back" className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl">←</Link>
        <h1 className="text-[24px] font-bold">We found {items.length} {items.length === 1 ? 'topic' : 'topics'}</h1>
      </header>
      <p className="text-sm text-sub">Rename or remove topics before you start.</p>
      <div className="flex items-center gap-3 rounded-[18px] bg-pri-soft p-3.5">
        <span className="h-9 w-9 rounded-[10px] bg-pri" />
        <span className="text-[13px] text-sub"><span className="block text-[15px] font-semibold text-ink">{kept.length} of {items.length} topics selected</span>{cards} cards ready</span>
      </div>
      <div className="divide-y divide-line rounded-3xl border border-line bg-white">
        {items.map((i) => (
          <div key={i.id} className="flex items-center gap-3 px-4 py-3">
            <span className="min-w-0 flex-1">
              <input value={i.title} onChange={(e) => set(i.id, { title: e.target.value })} disabled={!i.on}
                className={`w-full bg-transparent text-[15px] font-medium outline-none ${i.on ? '' : 'text-sub'}`} />
              <span className="block text-xs text-sub">{i.count} cards</span>
            </span>
            <button role="switch" aria-checked={i.on} aria-label={`Include ${i.title}`} onClick={() => set(i.id, { on: !i.on })}
              className={`flex h-[26px] w-11 shrink-0 items-center rounded-full p-[3px] ${i.on ? 'justify-end bg-pri' : 'justify-start bg-line'}`}>
              <span className="h-5 w-5 rounded-full bg-white" />
            </button>
          </div>
        ))}
      </div>
      {kept.length === 0 && <p className="text-center text-sm font-medium text-sub">Keep at least one topic.</p>}
      <Button className="w-full" disabled={busy || kept.length === 0} onClick={create}>{busy ? 'Saving…' : 'Create study deck'}</Button>
    </div>
  );
}
