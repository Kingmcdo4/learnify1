import UploadClient from './UploadClient';
import { getLibrary } from '@/lib/data';
import { can, effectivePlan, PLANS } from '@/lib/plans';

export default async function UploadPage() {
  const { profile: p, uploadsUsed } = await getLibrary();
  const plan = effectivePlan((p ?? { plan: 'free', trial_ends_at: null }) as any);
  return <UploadClient planName={PLANS[plan].name} used={uploadsUsed} limit={PLANS[plan].uploadsPerMonth} linksOk={can(plan, 'links')} />;
}
