import UploadClient from './UploadClient';
import { supabaseServer } from '@/lib/supabase/server';
import { can, effectivePlan, PLANS } from '@/lib/plans';

export default async function UploadPage() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const { data: p } = await sb.from('profiles').select('plan, trial_ends_at').eq('id', user!.id).single();
  const plan = effectivePlan(p ?? { plan: 'free', trial_ends_at: null });
  const month = new Date().toISOString().slice(0, 8) + '01';
  const { data: u } = await sb.from('usage').select('uploads_used').eq('month', month).maybeSingle();
  return <UploadClient planName={PLANS[plan].name} used={u?.uploads_used ?? 0} limit={PLANS[plan].uploadsPerMonth} linksOk={can(plan, 'links')} />;
}
