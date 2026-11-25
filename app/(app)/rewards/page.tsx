import { supabaseServer } from '@/lib/supabase/server';
import { getStats } from '@/lib/stats';

export default async function Rewards() {
  const sb = await supabaseServer();
  const stats = await getStats(sb);
  const decks = (await sb.from('topics').select('*', { count: 'exact', head: true })).count ?? 0;
  const badges = [['1', 'First deck', 'Created', decks >= 1], ['7', '7-day streak', 'Earned', stats.streak >= 7], ['100', '100 cards', 'Reviewed', stats.total >= 100], ['25', '25 mastered', 'Cards', stats.mastered >= 25]] as const;
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-5 py-6 md:px-12 md:py-12">
      <header><h1 className="text-[26px] font-bold leading-8 md:text-[32px]">Rewards</h1><p className="mt-1 text-sm text-sub">Small wins, no pressure.</p></header>
      <div className="rounded-3xl bg-amber-soft p-6"><p className="text-xl font-bold text-[#7A4A00]">{stats.streak}-day streak</p><p className="text-sm text-[#9A6A1F]">Study a little today to keep it going.</p></div>
      <div className="grid grid-cols-2 gap-4">
        {badges.map(([n, t, s, on]) => (
          <div key={t} className="flex flex-col items-center gap-1.5 rounded-[22px] border border-line bg-white p-4 text-center">
            <span className={`flex h-14 w-14 items-center justify-center rounded-full text-lg font-bold ${on ? 'bg-pri text-white' : 'bg-line text-sub'}`}>{n}</span>
            <span className={`text-sm font-semibold ${on ? '' : 'text-sub'}`}>{t}</span><span className="text-xs text-sub">{on ? 'Earned' : 'Locked'} · {s}</span>
          </div>))}
      </div>
    </div>
  );
}
