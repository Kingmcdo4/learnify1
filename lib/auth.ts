import { cache } from 'react';
import { supabaseServer } from './supabase/server';

// Who is signed in. getClaims checks the token's signature on this server instead of calling Supabase Auth,
// so it adds no network round trip. Row-level security still protects every query.
export const getAuth = cache(async () => {
  const sb = await supabaseServer();
  const { data } = await sb.auth.getClaims();
  const c = data?.claims as { sub?: string; email?: string } | undefined;
  return { sb, userId: c?.sub ?? null, email: c?.email ?? null };
});
