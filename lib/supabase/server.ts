import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { cache } from 'react';

// One client per request, shared by every server component and route that asks for it.
export const supabaseServer = cache(async () => {
  const store = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        // Server components cannot set cookies; the proxy already refreshes the session, so this is safe to skip.
        try { list.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* ignore */ }
      },
    },
  });
});
