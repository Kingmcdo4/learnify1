import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import { getStats } from '@/lib/stats';
import { getTopicProgress } from '@/lib/topics';

export default async function Progress() {
  const sb = await supabaseServer();
  const [stats, topics] = await Promise.all([getStats(sb), getTopicProgress(sb)]);
  const max = Math.max(1, ...stats.last7.map((d) => d.count));
  const tiles = [['Cards mastered', stats.mastered], ['Due for review', stats.due], ['Reviews (60 days)', stats.total], ['Day streak', stats.streak]];
  return (
    <div className="mx-auto max-w-7xl space-y-7 px-5 py-6 md:px-10 md:py-10">
      <header><h1 className="text-[26px] font-bold leading-8 md:text-[34px] md:leading-10">Your progress</h1><p className="mt-1 text-sm text-sub">A calm summary of how you are doing.</p></header>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {tiles.map(([l, v], i) => (
          <div key={l as string} className={`rounded-3xl p-6 ${i === 0 ? 'bg-navy text-white' : 'border border-line bg-white'}`}>
            <p className={`text-sm font-medium ${i === 0 ? 'text-sky' : 'text-sub'}`}>{l}</p><p className="mt-2 text-[32px] font-bold">{v}</p>
          </div>))}
      </div>
      <div className="grid gap-7 xl:grid-cols-[1fr_1fr]">
        <section className="rounded-3xl border border-line bg-white p-6">
          <div className="flex items-baseline justify-between"><h2 className="text-lg font-semibold">Last 7 days</h2><p className="text-sm text-sub">{stats.last7.reduce((n, d) => n + d.count, 0)} cards</p></div>
          <div className="mt-6 flex h-44 items-end justify-between gap-3">
            {stats.last7.map((d, i) => (
              <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-xs font-semibold text-sub">{d.count || ''}</span>
                <span className={`w-full rounded-lg ${d.today ? 'bg-pri' : 'bg-pri-soft'}`} style={{ height: `${Math.max(6, (d.count / max) * 100)}%` }} />
                <span className="text-xs font-medium text-sub">{d.label}</span>
              </div>))}
          </div>
        </section>
        <section className="rounded-3xl border border-line bg-white p-6">
          <h2 className="text-lg font-semibold">Topics</h2>
          {topics.length === 0 ? <p className="mt-4 text-sm text-sub">Upload study material to see progress by topic.</p> : (
            <ul className="mt-4 space-y-4">
              {topics.map((t: any) => (
                <li key={t.id}>
                  <Link href={`/study/${t.id}`} className="block">
                    <span className="flex justify-between text-[15px] font-medium"><span className="truncate">{t.title}</span><span className="text-sub">{t.mastered} of {t.count} mastered</span></span>
                    <span className="mt-2 block h-2 rounded bg-line"><span className="block h-2 rounded bg-mint" style={{ width: `${t.count ? (t.mastered / t.count) * 100 : 0}%` }} /></span>
                  </Link>
                </li>))}
            </ul>)}
        </section>
      </div>
    </div>
  );
}
