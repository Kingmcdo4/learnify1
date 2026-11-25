// AutoClips (server only). Uses the Character Explainer product: two cartoon characters talk over gameplay.
const BASE = 'https://app.autoclips.app/api/v1';

export class AutoclipsError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const key = process.env.AUTOCLIPS_API_KEY;
  if (!key) throw new AutoclipsError(500, 'no_key', 'AUTOCLIPS_API_KEY is not set');
  const res = await fetch(`${BASE}${path}`, {
    ...init, cache: 'no-store',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...init.headers },
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new AutoclipsError(res.status, body?.error?.code ?? 'unknown', body?.error?.message ?? res.statusText);
  return (body?.data ?? body) as T;
}

export const getAccount = () => call<unknown>('/me');
export const listCharacters = () => call<unknown>('/ce/characters');

export type VideoJob = { id: string; status: 'processing' | 'ready' | 'failed'; url?: string; error?: string };
const mapStatus = (s: string): VideoJob['status'] => (s === 'succeeded' ? 'ready' : s === 'failed' || s === 'canceled' ? 'failed' : 'processing');

// Starts a 30-second explainer from a brief. Spending is capped by AUTOCLIPS_MAX_CREDITS: if the video would
// cost more, AutoClips refuses it (402) and nothing is charged. The cap is required so nothing runs uncapped.
export async function startExplainerVideo(brief: string): Promise<{ jobId: string }> {
  const cap = Number(process.env.AUTOCLIPS_MAX_CREDITS);
  if (!cap) throw new AutoclipsError(500, 'no_cap', 'Set AUTOCLIPS_MAX_CREDITS (most credits one video may cost)');
  const input: Record<string, unknown> = {
    inputMode: 'topic', topic: brief, characterCount: 2, language: 'en',
    durationSeconds: Number(process.env.AUTOCLIPS_DURATION_SECONDS ?? 30),
  };
  // Optional: comma-separated character slugs from GET /api/video/health?characters=1
  const slugs = process.env.AUTOCLIPS_CHARACTERS?.split(',').map((s) => s.trim()).filter(Boolean);
  if (slugs?.length) input.characters = slugs;
  const data = await call<any>('/ce/projects/quick', {
    method: 'POST', headers: { 'Idempotency-Key': crypto.randomUUID() },
    body: JSON.stringify({ ...input, max_credits: cap }),
  });
  return { jobId: data.job.id };
}

export async function getJob(jobId: string): Promise<VideoJob> {
  const j = await call<any>(`/jobs/${encodeURIComponent(jobId)}`);
  return { id: jobId, status: mapStatus(j.status), url: j.result?.videoUrl, error: j.error?.message };
}
