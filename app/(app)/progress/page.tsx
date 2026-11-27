import Link from 'next/link';
import ActivityChart from '@/components/ActivityChart';
import CountUp from '@/components/CountUp';
import { getLibrary } from '@/lib/data';

export default async function Progress() {
  const { stats, topics } = await getLibrary();
  const tiles = [['Cards mastered', stats.mastered], ['Due for review', stats.due], ['Reviews (60 days)', stats.total], ['Day streak', stats.streak]];
  return (
    <div className="mx-auto max-w-7xl space-y-7 px-5 py-6 md:px-10 md:py-10">
      <header><h1 className="text-[26px] font-bold leading-8 md:text-[34px] md:leading-10">Your progress</h1><p className="mt-1 text-sm text-sub">A calm summary of how you are doing.</p></header>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {tiles.map(([l, v], i) => (
          <div key={l as string} style={{ ['--i' as any]: i }} className={`animate-fade-up lift rounded-3xl p-6 ${i === 0 ? 'bg-navy text-white' : 'border border-line bg-white'}`}>
            <p className={`text-sm font-medium ${i === 0 ? 'text-sky' : 'text-sub'}`}>{l}</p><p className="mt-2 text-[32px] font-bold"><CountUp to={v as number} /></p>
          </div>))}
      </div>
      <div className="grid gap-7 xl:grid-cols-2">
        <ActivityChart d7={stats.last7} d30={stats.last30} />
        <section className="rounded-3xl border border-line bg-white p-6">
          <h2 className="text-lg font-semibold">Topics</h2>
          {topics.length === 0 ? <p className="mt-4 text-sm text-sub">Upload study material to see progress by topic.</p> : (
            <ul className="mt-4 space-y-4">
              {topics.map((t: any, i: number) => (
                <li key={t.id}>
                  <Link href={`/study/${t.id}`} className="group block">
                    <span className="flex justify-between text-[15px] font-medium"><span className="truncate transition group-hover:text-pri">{t.title}</span><span className="text-sub">{t.mastered} of {t.count} mastered</span></span>
                    <span className="mt-2 block h-2 overflow-hidden rounded bg-line"><span className="animate-grow-x block h-2 rounded bg-mint" style={{ width: `${t.count ? (t.mastered / t.count) * 100 : 0}%`, ['--i' as any]: i }} /></span>
                  </Link>
                </li>))}
            </ul>)}
        </section>
      </div>
    </div>
  );
}
