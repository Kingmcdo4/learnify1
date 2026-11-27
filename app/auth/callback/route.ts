import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';

// Email confirmation link lands here, then the user goes to the app.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  if (code) await (await supabaseServer()).auth.exchangeCodeForSession(code);
  const next = url.searchParams.get('next');
  const safe = next && next.startsWith('/') && !next.startsWith('//') ? next : '/library';
  return NextResponse.redirect(`${url.origin}${safe}`);
}
