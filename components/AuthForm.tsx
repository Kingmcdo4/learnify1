'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase/client';
import { Button } from './ui';
import AuthShell from './AuthShell';

export default function AuthForm({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  const router = useRouter();
  const up = mode === 'sign-up';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  // load the next screen while the person is still typing
  useEffect(() => { router.prefetch(up ? '/onboarding' : '/library'); }, [router, up]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(''); setNote('');
    const sb = supabaseBrowser();
    const { data, error } = up
      ? await sb.auth.signUp({ email, password, options: { data: { name }, emailRedirectTo: `${location.origin}/auth/callback?next=/onboarding` } })
      : await sb.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) return setError(error.message);
    if (up && !data.session) return setNote('Check your email to confirm your account, then sign in.');
    router.push(up ? '/onboarding' : '/library');
  }

  const input = 'w-full rounded-2xl border border-line bg-white px-4 py-3.5 text-base font-medium outline-none transition focus:border-pri focus:ring-4 focus:ring-pri/10';
  const label = 'mb-1.5 block text-sm font-semibold';
  return (
    <AuthShell>
      <h1 className="text-[32px] font-bold leading-10">{up ? 'Create your account' : 'Welcome back'}</h1>
      <p className="mt-2 text-[15px] text-sub">{up ? 'Start your 7-day free trial of Rookie.' : 'Sign in to keep your streak going.'}</p>
      <form onSubmit={submit} className="mt-8 space-y-4">
        {up && <label className="block"><span className={label}>Name</span><input className={input} placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} /></label>}
        <label className="block"><span className={label}>Email</span><input className={input} type="email" placeholder="you@school.edu" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="block"><span className={label}>Password</span>
          <span className="relative block">
            <input className={`${input} pr-16`} type={show ? 'text' : 'password'} placeholder="At least 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" onClick={() => setShow(!show)} className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-sub">{show ? 'Hide' : 'Show'}</button>
          </span></label>
        {error && <p className="text-sm font-medium text-[#E5484D]">{error}</p>}
        {note && <p className="text-sm font-medium text-[#0B7A5C]">{note}</p>}
        <Button type="submit" className="w-full" disabled={busy || !email || password.length < 6}>{busy ? 'One moment…' : up ? 'Create account' : 'Sign in'}</Button>
      </form>
      <p className="mt-8 text-center text-[15px] text-sub">
        {up ? 'Already have an account? ' : 'New to Learnify? '}
        <Link href={up ? '/sign-in' : '/sign-up'} className="font-semibold text-pri">{up ? 'Sign in' : 'Create an account'}</Link>
      </p>
    </AuthShell>
  );
}
