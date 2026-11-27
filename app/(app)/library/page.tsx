import Link from 'next/link';
import Greeting from '@/components/Greeting';
import Ring from '@/components/Ring';
import TopicGrid from '@/components/TopicGrid';
import { getLibrary } from '@/lib/data';

export default async function Library() {
  const { topics, stats, settings, profile } = await getLibrary();
  const goal = settings?.daily_goal ?? 20;
  const pct = Math.min(100, Math.round((stats.today / goal) * 100));
  const hero = topics.find((t) => t.progress > 0 && t.progress < 1) ?? topics[0];

  return (
    <div className="mx-auto max-w-7xl space-y-7 px-5 py-6 md:px-10 md:py-10">
      <header className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-sub"><Greeting name={profile?.display_name} /></p>
          <h1 className="text-[26px] font-bold leading-8 md:text-[34px] md:leading-10">Your study topics</h1>
        </div>
        <Link href="/upload" className="hidden rounded-2xl bg-pri px-6 py-4 text-base font-semibold text-white transition hover:-translate-y-0.5 active:scale-[.98] md:block">Upload material</Link>
      </header>

      <div className="grid gap-7 xl:grid-cols-[1fr_340px]">
        <section className="order-2 space-y-6 xl:order-1">
          {hero && (
            <Link href={`/study/${hero.id}`} className="lift animate-fade-up flex items-center gap-5 rounded-3xl bg-gradient-to-br from-navy to-pri p-6 text-white">
              <Ring value={hero.progress} size={88} stroke={9} color="#FFFFFF" track="rgba(255,255,255,.2)"><span className="text-lg font-bold">{Math.round(hero.progress * 100)}%</span></Ring>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-semibold text-sky">{hero.progress > 0 ? 'PICK UP WHERE YOU LEFT OFF' : 'START HERE'}</span>
                <span className="mt-1 block truncate text-2xl font-bold">{hero.title}</span>
                <span className="mt-1 block text-sm text-white/70">{hero.count} cards · {hero.mastered} mastered</span>
              </span>
              <span className="hidden rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-navy sm:block">Continue</span>
            </Link>
          )}
          {topics.length > 0 ? <TopicGrid topics={topics} /> : (
            <div className="animate-fade-up flex flex-col items-center gap-3 rounded-[28px] border border-line bg-white p-12 text-center">
              <h2 className="text-2xl font-bold">Add your first study material</h2>
              <p className="max-w-sm text-[15px] text-sub">Upload notes, slides or a photo and Learnify turns them into short, focused decks.</p>
              <Link href="/upload" className="rounded-2xl bg-pri px-6 py-4 text-base font-semibold text-white">Upload material</Link>
            </div>
          )}
        </section>

        <aside className="order-1 space-y-4 xl:order-2">
          <div className="animate-fade-up flex items-center gap-5 rounded-3xl bg-navy p-6 text-white shadow-lg shadow-navy/20">
            <Ring value={pct / 100} size={84} stroke={9} color="#19B98F" track="rgba(255,255,255,.15)"><span className="text-base font-bold">{pct}%</span></Ring>
            <div>
              <p className="text-sm font-medium text-sky">Daily goal</p>
              <p className="text-2xl font-bold">{stats.today} / {goal} cards</p>
              {pct >= 100 && <p className="animate-pop mt-1 text-sm font-semibold text-mint">✓ Goal reached</p>}
            </div>
          </div>

          <div className="animate-fade-up rounded-3xl border border-line bg-white p-6" style={{ ['--i' as any]: 1 }}>
            <div className="flex items-baseline justify-between"><p className="text-sm font-semibold text-sub">This week</p><p className="text-sm font-bold text-[#B26A00]">{stats.streak} day streak</p></div>
            <div className="mt-4 flex justify-between">
              {stats.last7.map((d, i) => (
                <div key={i} className="flex flex-col items-center gap-1.5">
                  <span style={{ ['--i' as any]: i }} className={`animate-pop flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${d.count > 0 ? 'bg-mint text-white' : 'bg-canvas text-sub'} ${d.today ? 'ring-2 ring-pri ring-offset-2' : ''}`}>{d.count > 0 ? '✓' : ''}</span>
                  <span className="text-[11px] font-medium text-sub">{d.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="animate-fade-up rounded-3xl border border-line bg-white p-5" style={{ ['--i' as any]: 2 }}><p className="text-sm font-medium text-sub">Due today</p><p className="mt-1 text-[28px] font-bold">{stats.due}</p>
              {stats.due > 0 && topics[0] && <Link href={`/study/${topics[0].id}`} className="mt-1 block text-sm font-semibold text-pri">Review now →</Link>}</div>
            <div className="animate-fade-up rounded-3xl border border-line bg-white p-5" style={{ ['--i' as any]: 3 }}><p className="text-sm font-medium text-sub">Mastered</p><p className="mt-1 text-[28px] font-bold">{stats.mastered}</p><p className="text-[13px] text-sub">cards</p></div>
          </div>
        </aside>
      </div>
    </div>
  );
}
