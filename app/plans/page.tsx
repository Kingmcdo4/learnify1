'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui';
import { supabaseBrowser } from '@/lib/supabase/client';
import { PLANS, PLAN_ORDER, type PlanId } from '@/lib/plans';

const BLURB: Record<PlanId, string> = {
  free: '5 uploads per month', newbie: '15 uploads, quizzes and summaries', rookie: '35 uploads and smart review',
  master: 'Unlimited, audio and links', pro: 'Everything, plus video and an AI tutor',
};
const FEATURES: Record<PlanId, string[]> = {
  free: ['5 uploads per month', 'Flashcards and term cards', 'Daily goal and streaks'],
  newbie: ['15 uploads per month', 'Quizzes and summaries'],
  rookie: ['35 uploads per month', 'Quizzes and summaries', 'Smart spaced repetition', 'Progress dashboard'],
  master: ['Unlimited uploads', 'Audio explainers', 'Web page links', 'Export decks'],
  pro: ['Unlimited uploads', 'Video explainers', 'AI tutor (Q&A)', 'Offline mode'],
};
const price = (id: PlanId) => (PLANS[id].priceUsd === 0 ? '0' : PLANS[id].priceUsd.toFixed(2));

export default function Plans() {
  const router = useRouter();
  const [sel, setSel] = useState<PlanId>('rookie');
  const [busy, setBusy] = useState(false);

  async function startTrial() {
    setBusy(true);
    const sb = supabaseBrowser();
    const { data: { user } } = await sb.auth.getUser();
    if (user) await sb.from('profiles').update({ trial_ends_at: new Date(Date.now() + 7 * 864e5).toISOString() }).eq('id', user.id);
    router.push('/library'); router.refresh();
  }
  const list = (id: PlanId) => FEATURES[id].map((f) => (
    <li key={f} className="flex items-center gap-2.5 text-sm font-medium"><span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-mint text-[10px] text-white">✓</span>{f}</li>
  ));
  const cta = (
    <div className="space-y-2 text-center">
      <Button className="w-full" disabled={busy} onClick={startTrial}>Start 7-day free trial</Button>
      <p className="text-xs text-sub">{sel === 'rookie' ? 'Then $2.99 per month. Cancel anytime.' : 'Paid plans open after payments are connected. Your trial gives you Rookie today.'}</p>
      <button onClick={() => router.push('/library')} className="py-1 text-sm font-semibold text-sub">Continue with Free</button>
    </div>
  );

  return (
    <main className="mx-auto min-h-dvh max-w-5xl px-5 pb-8 pt-8 lg:grid lg:grid-cols-[1fr_380px] lg:gap-14 lg:py-16">
      <div className="flex flex-col gap-3">
        <h1 className="text-[26px] font-bold leading-8 lg:text-[34px] lg:leading-10">Choose your plan</h1>
        <p className="text-sm text-sub">Your 7-day free trial includes Rookie.</p>
        {PLAN_ORDER.map((id) => {
          const on = sel === id;
          return (
            <button key={id} onClick={() => setSel(id)} className={`rounded-[22px] border-2 bg-white p-4 text-left transition ${on ? 'border-pri shadow-lg shadow-pri/10' : 'border-line hover:border-pri/40'}`}>
              <span className="flex items-center gap-3">
                <span className={`flex h-[22px] w-[22px] items-center justify-center rounded-full text-xs text-white ${on ? 'bg-pri' : 'border-2 border-line'}`}>{on && '✓'}</span>
                <span className="flex-1"><span className="block text-[17px] font-semibold">{PLANS[id].name}{id === 'rookie' && <span className="ml-2 rounded-full bg-mint-soft px-2.5 py-1 text-xs text-[#0B7A5C]">Free trial</span>}</span>
                  <span className="block text-[13px] text-sub">{BLURB[id]}</span></span>
                <span className="text-right"><span className="block text-lg font-bold">${price(id)}</span><span className="block text-[11px] text-sub">{id === 'free' ? 'forever' : 'per month'}</span></span>
              </span>
              {on && <ul className="mt-3 space-y-2 border-t border-line pt-3 lg:hidden">{list(id)}</ul>}
            </button>
          );
        })}
        <div className="pt-3 lg:hidden">{cta}</div>
      </div>
      <aside className="hidden lg:block">
        <div className="sticky top-16 space-y-5 rounded-[28px] bg-navy p-8 text-white">
          <p className="text-sm font-semibold text-sky">{PLANS[sel].name} plan</p>
          <p className="text-[44px] font-bold leading-none">${price(sel)}<span className="text-base font-medium text-white/60"> {sel === 'free' ? 'forever' : 'per month'}</span></p>
          <ul className="space-y-3 text-white [&_span]:text-white">{list(sel)}</ul>
          <div className="rounded-2xl bg-white p-5 text-ink">{cta}</div>
        </div>
      </aside>
    </main>
  );
}
