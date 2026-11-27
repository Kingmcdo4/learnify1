import RewardsClient from '@/components/RewardsClient';
import { getLibrary } from '@/lib/data';

export default async function Rewards() {
  const { stats, topics } = await getLibrary();
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-5 py-6 md:px-10 md:py-10">
      <header><h1 className="text-[26px] font-bold leading-8 md:text-[34px] md:leading-10">Rewards</h1><p className="mt-1 text-sm text-sub">Small wins, no pressure.</p></header>
      <RewardsClient streak={stats.streak} decks={topics.length} total={stats.total} mastered={stats.mastered} />
    </div>
  );
}
