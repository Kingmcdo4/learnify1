import SettingsForm from './SettingsForm';
import { supabaseServer } from '@/lib/supabase/server';
import { effectivePlan, PLANS } from '@/lib/plans';

export default async function Settings() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const [{ data }, { data: p }] = await Promise.all([
    sb.from('user_settings').select('daily_goal, quiet_mode, break_after_minutes, reminder_time').maybeSingle(),
    sb.from('profiles').select('plan, trial_ends_at').eq('id', user!.id).single(),
  ]);
  const plan = effectivePlan(p ?? { plan: 'free', trial_ends_at: null });
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-5 py-6 md:px-10 md:py-10">
      <h1 className="text-[26px] font-bold leading-8 md:text-[34px] md:leading-10">Settings</h1>
      <SettingsForm email={user?.email ?? ''} planName={PLANS[plan].name}
        initial={{ daily_goal: data?.daily_goal ?? 20, quiet_mode: data?.quiet_mode ?? true, break_after_minutes: data?.break_after_minutes ?? 20, reminder_time: (data?.reminder_time ?? '19:30').slice(0, 5) }} />
    </div>
  );
}
