import Link from 'next/link';
import TopicGrid from '@/components/TopicGrid';
import { supabaseServer } from '@/lib/supabase/server';
import { getStats } from '@/lib/stats';
import { getTopicProgress } from '@/lib/topics';

export default async function Library() {
  const sb = await supabaseServer();
  const [topics, stats, { data: settings }] = await Promise.all([
    getTopicProgress(sb), getStats(sb), sb.from('user_settings').select('daily_goal').maybeSingle(),
  ]);
  const goal = settings?.daily_goal ?? 20;
  const pct = Math.min(100, Math.round((stats.today / goal) * 100));

  return (
    <div className="mx-auto max-w-7xl space-y-7 px-5 py-6 md:px-10 md:py-10">
      <header className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-sub">Your library</p>
          <h1 className="text-[26px] font-bold leading-8 md:text-[34px] md:leading-10">Your study topics</h1>
        </div>
        <Link href="/upload" className="hidden rounded-2xl bg-pri px-6 py-4 text-base font-semibold text-white md:block">Upload material</Link>
      </header>

      <div className="grid gap-7 xl:grid-cols-[1fr_340px]">
        <section className="order-2 xl:order-1">
          {topics.length > 0 ? <TopicGrid topics={topics} /> : (
            <div className="flex flex-col items-center gap-3 rounded-[28px] border border-line bg-white p-12 text-center">
              <h2 className="text-2xl font-bold">Add your first study material</h2>
              <p className="max-w-sm text-[15px] text-sub">Upload notes, slides or a photo and Learnify turns them into short, focused decks.</p>
              <Link href="/upload" className="rounded-2xl bg-pri px-6 py-4 text-base font-semibold text-white">Upload material</Link>
            </div>
          )}
        </section>

        <aside className="order-1 space-y-4 xl:order-2">
          <div className="rounded-3xl bg-navy p-6 text-white shadow-lg shadow-navy/20">
            <div className="flex justify-between text-sm font-medium text-sky"><span>Daily goal</span><span className="font-semibold text-white">{pct}%</span></div>
            <p className="mt-2 text-[28px] font-bold">{stats.today} / {goal} cards today</p>
            <div className="mt-3 h-2 rounded bg-white/15"><div className="h-2 rounded bg-mint" style={{ width: `${pct}%` }} /></div>
          </div>

          <div className="rounded-3xl border border-line bg-white p-6">
            <div className="flex items-baseline justify-between"><p className="text-sm font-semibold text-sub">This week</p><p className="text-sm font-bold text-[#B26A00]">{stats.streak} day streak</p></div>
            <div className="mt-4 flex justify-between">
              {stats.last7.map((d, i) => (
                <div key={i} className="flex flex-col items-center gap-1.5">
                  <span className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${d.count > 0 ? 'bg-mint text-white' : 'bg-canvas text-sub'} ${d.today ? 'ring-2 ring-pri ring-offset-2' : ''}`}>{d.count > 0 ? '✓' : ''}</span>
                  <span className="text-[11px] font-medium text-sub">{d.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-3xl border border-line bg-white p-5"><p className="text-sm font-medium text-sub">Due today</p><p className="mt-1 text-[28px] font-bold">{stats.due}</p>
              {stats.due > 0 && topics[0] && <Link href={`/study/${topics[0].id}`} className="mt-1 block text-sm font-semibold text-pri">Review now</Link>}</div>
            <div className="rounded-3xl border border-line bg-white p-5"><p className="text-sm font-medium text-sub">Mastered</p><p className="mt-1 text-[28px] font-bold">{stats.mastered}</p><p className="text-[13px] text-sub">cards</p></div>
          </div>
        </aside>
      </div>
    </div>
  );
}
