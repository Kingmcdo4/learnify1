import Link from 'next/link';
import { getLibrary } from '@/lib/data';
import { effectivePlan, PLANS } from '@/lib/plans';

export default async function TrialCard() {
  const { profile, uploadsUsed } = await getLibrary();
  const p = (profile ?? { plan: 'free', trial_ends_at: null }) as any;
  const plan = effectivePlan(p);
  const days = p.trial_ends_at ? Math.ceil((new Date(p.trial_ends_at).getTime() - Date.now()) / 864e5) : 0;
  const trial = p.plan === 'free' && days > 0;
  const limit = PLANS[plan].uploadsPerMonth;
  return (
    <Link href="/plans" className="block rounded-[20px] bg-navy p-4 transition hover:-translate-y-0.5">
      <p className="text-xs font-semibold text-sky">{PLANS[plan].name.toUpperCase()}{trial ? ' TRIAL' : ' PLAN'}</p>
      <p className="mt-1.5 text-lg font-bold text-white">{trial ? `${days} ${days === 1 ? 'day' : 'days'} left` : limit === null ? 'Unlimited uploads' : `${uploadsUsed} of ${limit} uploads`}</p>
      <p className="mt-1.5 text-xs text-sky/80">{trial ? `${limit} uploads per month` : 'Change plan'}</p>
    </Link>
  );
}
