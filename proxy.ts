import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const PRIVATE = ['/library', '/study', '/onboarding', '/plans', '/upload', '/review', '/progress', '/rewards', '/profile', '/settings'];

// Keeps the session fresh and sends visitors to the right place. getClaims verifies the token locally (no network call),
// and link prefetches skip the check, so moving around the app stays fast.
export async function proxy(req: NextRequest) {
  if (req.headers.get('next-router-prefetch') || req.headers.get('purpose') === 'prefetch') return NextResponse.next();
  let res = NextResponse.next({ request: req });
  const sb = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await sb.auth.getClaims();
  const signedIn = !!data?.claims;
  const p = req.nextUrl.pathname;
  const isAuthPage = p === '/sign-in' || p === '/sign-up' || p === '/';
  if (!signedIn && PRIVATE.some((x) => p.startsWith(x))) return NextResponse.redirect(new URL('/sign-in', req.url));
  if (signedIn && isAuthPage) return NextResponse.redirect(new URL('/library', req.url));
  return res;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|api|favicon.ico|icon.png|apple-icon.png|logo.png|icon-.*\\.png|manifest.webmanifest|robots.txt).*)'],
};
