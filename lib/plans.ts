export type PlanId = 'free' | 'newbie' | 'rookie' | 'master' | 'pro';
export type Feature =
  | 'flashcards' | 'quizzes' | 'summaries' | 'spaced_repetition' | 'dashboard'
  | 'audio' | 'links' | 'export' | 'video' | 'ai_tutor' | 'offline';

export const PLAN_ORDER: PlanId[] = ['free', 'newbie', 'rookie', 'master', 'pro'];

// Each plan includes everything in the plans below it.
const ADDS: Record<PlanId, Feature[]> = {
  free: ['flashcards'],
  newbie: ['quizzes', 'summaries'],
  rookie: ['spaced_repetition', 'dashboard'],
  master: ['audio', 'links', 'export'],
  pro: ['video', 'ai_tutor', 'offline'],
};

export const PLANS: Record<PlanId, { name: string; priceUsd: number; uploadsPerMonth: number | null }> = {
  free: { name: 'Free', priceUsd: 0, uploadsPerMonth: 5 },
  newbie: { name: 'Newbie', priceUsd: 1.99, uploadsPerMonth: 15 },
  rookie: { name: 'Rookie', priceUsd: 2.99, uploadsPerMonth: 35 },
  master: { name: 'Master', priceUsd: 3.99, uploadsPerMonth: null }, // unlimited
  pro: { name: 'Pro', priceUsd: 5.99, uploadsPerMonth: null },
};

export function featuresFor(plan: PlanId): Feature[] {
  const idx = PLAN_ORDER.indexOf(plan);
  return PLAN_ORDER.slice(0, idx + 1).flatMap((p) => ADDS[p]);
}

export const can = (plan: PlanId, f: Feature) => featuresFor(plan).includes(f);

// A free user with an active trial gets Rookie.
export function effectivePlan(p: { plan: PlanId; trial_ends_at: string | null }): PlanId {
  const trialActive = p.trial_ends_at && new Date(p.trial_ends_at) > new Date();
  return p.plan === 'free' && trialActive ? 'rookie' : p.plan;
}
