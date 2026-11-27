'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui';
import Switch from '@/components/Switch';
import SignOutButton from '@/components/SignOutButton';
import { supabaseBrowser } from '@/lib/supabase/client';

type S = { daily_goal: number; quiet_mode: boolean; break_after_minutes: number; reminder_time: string; reduce_motion: boolean };

export default function SettingsForm({ initial, email, planName }: { initial: S; email: string; planName: string }) {
  const [s, setS] = useState(initial);
  const [msg, setMsg] = useState('');
  const row = 'flex items-center justify-between gap-3 p-4 text-[15px] font-medium';
  const card = 'divide-y divide-line rounded-3xl border border-line bg-white';
  const label = 'mb-2 text-xs font-semibold tracking-wide text-sub';

  async function save() {
    const sb = supabaseBrowser();
    const { data: { session } } = await sb.auth.getSession(); // read from the browser, no network call
    const { error } = await sb.from('user_settings').update(s).eq('user_id', session!.user.id);
    setMsg(error ? 'Could not save. Try again.' : 'Saved.');
  }
  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <p className={label}>STUDY</p>
          <div className={card}>
            <div className={row}>Daily goal
              <span className="flex items-center gap-3">
                <button onClick={() => setS({ ...s, daily_goal: Math.max(5, s.daily_goal - 5) })} className="h-9 w-9 rounded-full bg-pri-soft text-xl text-pri">−</button>
                <span className="w-20 text-center text-sm text-sub">{s.daily_goal} cards</span>
                <button onClick={() => setS({ ...s, daily_goal: Math.min(100, s.daily_goal + 5) })} className="h-9 w-9 rounded-full bg-pri text-xl text-white">+</button>
              </span></div>
            <label className={row}>Daily reminder<input type="time" value={s.reminder_time} onChange={(e) => setS({ ...s, reminder_time: e.target.value })} className="rounded-lg bg-pri-soft px-2 py-1 text-sm" /></label>
          </div>
        </div>
        <div>
          <p className={label}>FOCUS AND WELLBEING</p>
          <div className={card}>
            <div className={row}><span>Quiet mode<span className="block text-xs font-normal text-sub">Hide counters, rewards and the side panel while studying</span></span>
              <Switch on={s.quiet_mode} onChange={(v) => setS({ ...s, quiet_mode: v })} label="Quiet mode" /></div>
            <div className={row}><span>Reduce motion<span className="block text-xs font-normal text-sub">No confetti, flips or swipe animations</span></span>
              <Switch on={s.reduce_motion} onChange={(v) => setS({ ...s, reduce_motion: v })} label="Reduce motion" /></div>
            <label className={row}>Break reminder
              <select value={s.break_after_minutes} onChange={(e) => setS({ ...s, break_after_minutes: +e.target.value })} className="rounded-lg bg-pri-soft px-2 py-1 text-sm">
                {[10, 20, 30, 45].map((m) => <option key={m} value={m}>After {m} min</option>)}</select></label>
          </div>
        </div>
      </div>
      <div>
        <p className={label}>ACCOUNT</p>
        <div className={card}>
          <div className={row}><span>Email</span><span className="text-sm font-normal text-sub">{email}</span></div>
          <div className={row}><span>Plan</span><Link href="/plans" className="text-sm font-semibold text-pri">{planName} · Change</Link></div>
        </div>
      </div>
      <div className="flex flex-col items-center gap-2 md:flex-row md:justify-between">
        <div className="flex w-full items-center gap-3 md:w-auto"><Button className="w-full md:w-auto" onClick={save}>Save changes</Button>{msg && <span key={msg} className="animate-pop text-sm font-semibold text-[#0B7A5C]">{msg}</span>}</div>
        <div className="w-full md:w-40"><SignOutButton /></div>
      </div>
    </div>
  );
}
