'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase/client';

type Props = { planName: string; used: number; limit: number | null; linksOk: boolean };

export default function UploadClient({ planName, used, limit, linksOk }: Props) {
  const router = useRouter();
  const [state, setState] = useState<'idle' | 'working' | 'error'>('idle');
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');
  const [link, setLink] = useState('');
  const pct = limit ? Math.min(100, Math.round((used / limit) * 100)) : 0;

function uid() {
  const c = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (c?.randomUUID) return c.randomUUID();
  const b = new Uint8Array(16);
  if (c?.getRandomValues) c.getRandomValues(b);
  else for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
  b[6] = (b[6] & 0x0f) | 0x40; // version 4
  b[8] = (b[8] & 0x3f) | 0x80; // variant
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

  // Creates the upload record, asks the server to read it, then opens the review step.
  async function run(label: string, make: (userId: string) => Promise<{ kind: string; file_path: string } | string>) {
    setName(label); setState('working'); setMsg('');
    const sb = supabaseBrowser();
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return;
    const made = await make(user.id);
    if (typeof made === 'string') { setState('error'); return setMsg(made); }
    const { data: row } = await sb.from('uploads').insert({ user_id: user.id, ...made }).select('id').single();
    const res = await fetch('/api/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uploadId: row?.id }) });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setState('error');
      return setMsg(j.error === 'Upload limit reached' ? 'You have reached this month’s upload limit for your plan.'
        : res.status === 403 ? 'Link imports are part of the Master plan.'
        : 'We could not read that. Try a PDF, Word file, photo or a public web page.');
    }
    router.push(`/review/${row?.id}`);
  }
  const onFile = (f: File) => run(f.name, async (userId) => {
    const safeName = f.name.replace(/[^\w.\-]+/g, '_'); // avoid odd chars in storage keys
    const path = `${userId}/${uid()}-${safeName}`;
    const up = await supabaseBrowser().storage.from('uploads').upload(path, f);
    return up.error ? up.error.message : { kind: 'file', file_path: path };
  });
  const onLink = () => run(link, async () => ({ kind: 'link', file_path: link.trim() }));

  const steps = [['Upload', 'A file, a photo of your notes, or a web page.'], ['We read it', 'Claude finds the topics and writes the cards.'], ['You review', 'Rename or remove topics, then start studying.']];
  return (
    <div className="mx-auto max-w-6xl space-y-7 px-5 py-6 md:px-10 md:py-10">
      <header>
        <h1 className="text-[26px] font-bold leading-8 md:text-[34px] md:leading-10">Add study material</h1>
        <p className="mt-1 text-sm text-sub">We turn it into a topic feed in a minute or two.</p>
      </header>
      <div className="grid gap-7 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-5">
          <label className="flex min-h-[18rem] cursor-pointer flex-col items-center justify-center gap-3 rounded-[28px] border-[1.5px] border-dashed border-pri bg-pri-soft p-10 text-center transition hover:bg-pri-soft/70">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-pri text-3xl text-white">↑</span>
            <span className="text-xl font-semibold">{state === 'working' ? 'Reading your material…' : 'Tap to choose a file or photo'}</span>
            <span className="text-sm text-sub">{state === 'working' ? name : 'PDF, Word, text, or a photo of your notes'}</span>
            <input type="file" accept=".pdf,.docx,.txt,.md,image/*" className="hidden" disabled={state === 'working'} onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
          </label>
          {state === 'error' && <p className="rounded-2xl bg-[#FFE9EA] p-4 text-sm font-medium text-[#B3262B]">{msg}</p>}
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-2.5">
            <input value={link} onChange={(e) => setLink(e.target.value)} disabled={!linksOk || state === 'working'} placeholder="Paste a link to a web page"
              className="min-w-0 flex-1 bg-transparent py-1.5 text-[15px] outline-none disabled:cursor-not-allowed" />
            {linksOk
              ? <button onClick={onLink} disabled={!link.trim() || state === 'working'} className="rounded-full bg-pri px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">Add</button>
              : <span className="rounded-full bg-amber-soft px-3 py-1 text-xs font-semibold text-[#B26A00]">Master plan</span>}
          </div>
        </div>
        <aside className="space-y-4">
          <div className="rounded-3xl bg-navy p-6 text-white">
            <p className="text-xs font-semibold text-sky">{planName.toUpperCase()} PLAN</p>
            <p className="mt-1.5 text-2xl font-bold">{limit === null ? 'Unlimited uploads' : `${used} of ${limit} uploads used`}</p>
            {limit !== null && <div className="mt-3 h-2 rounded bg-white/15"><div className="h-2 rounded bg-mint" style={{ width: `${pct}%` }} /></div>}
            <p className="mt-2 text-sm text-white/60">{limit === null ? 'Upload as much as you like.' : 'Resets at the start of each month.'}</p>
          </div>
          <div className="rounded-3xl border border-line bg-white p-6">
            <p className="text-sm font-semibold text-sub">How it works</p>
            <ol className="mt-4 space-y-4">
              {steps.map(([t, d], i) => (
                <li key={t} className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-pri-soft text-sm font-bold text-pri">{i + 1}</span>
                  <span><span className="block text-[15px] font-semibold">{t}</span><span className="block text-[13px] text-sub">{d}</span></span></li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
