import Link from 'next/link';
import SignOutButton from '@/components/SignOutButton';
import { supabaseServer } from '@/lib/supabase/server';
import { effectivePlan, PLANS } from '@/lib/plans';

export default async function Profile() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const { data: p } = await sb.from('profiles').select('display_name, plan, trial_ends_at').eq('id', user!.id).single();
  const plan = effectivePlan(p ?? { plan: 'free', trial_ends_at: null });
  const left = p?.trial_ends_at ? Math.ceil((new Date(p.trial_ends_at).getTime() - Date.now()) / 864e5) : 0;
  return (
    <div className="mx-auto max-w-xl space-y-5 px-5 py-6 md:px-12 md:py-12">
      <div className="flex items-center gap-4">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-pri text-[28px] font-bold text-white">{(p?.display_name || user?.email || 'L')[0].toUpperCase()}</span>
        <div><p className="text-[22px] font-bold">{p?.display_name || 'Learner'}</p><p className="text-sm text-sub">{user?.email}</p></div>
      </div>
      <div className="rounded-3xl bg-ink p-5 text-white">
        <p className="text-xs font-semibold text-[#B9B4F5]">{PLANS[plan].name.toUpperCase()} PLAN</p>
        <p className="mt-1 text-2xl font-bold">{left > 0 && p?.plan === 'free' ? `${left} days of trial left` : PLANS[plan].name}</p>
        <Link href="/plans" className="mt-3 block rounded-2xl bg-pri py-3.5 text-center text-base font-semibold">Change plan</Link>
      </div>
      <div className="divide-y divide-line rounded-3xl border border-line bg-white">
        <Link href="/settings" className="flex justify-between p-4 text-[15px] font-medium">Settings<span className="text-sub">›</span></Link>
      </div>
      <SignOutButton />
    </div>
  );
}
