import SettingsForm from './SettingsForm';
import { getAuth } from '@/lib/auth';
import { getLibrary } from '@/lib/data';
import { effectivePlan, PLANS } from '@/lib/plans';

export default async function Settings() {
  const [{ email }, { settings: s, profile: p }] = await Promise.all([getAuth(), getLibrary()]);
  const plan = effectivePlan((p ?? { plan: 'free', trial_ends_at: null }) as any);
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-5 py-6 md:px-10 md:py-10">
      <h1 className="text-[26px] font-bold leading-8 md:text-[34px] md:leading-10">Settings</h1>
      <SettingsForm email={email ?? ''} planName={PLANS[plan].name}
        initial={{ daily_goal: s?.daily_goal ?? 20, quiet_mode: s?.quiet_mode ?? true, break_after_minutes: s?.break_after_minutes ?? 20, reminder_time: (s?.reminder_time ?? '19:30').slice(0, 5), reduce_motion: s?.reduce_motion ?? false }} />
    </div>
  );
}
