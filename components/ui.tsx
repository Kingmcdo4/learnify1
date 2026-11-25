import type { ButtonHTMLAttributes, ReactNode } from 'react';

export function Button({ variant = 'primary', className = '', ...p }:
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' }) {
  const look = variant === 'primary' ? 'bg-pri text-white' : 'bg-white text-ink border border-line';
  return <button {...p} className={`rounded-2xl px-6 py-4 text-base font-semibold transition active:scale-[.98] ${look} ${className}`} />;
}

export function Chip({ children, tone = 'pri' }: { children: ReactNode; tone?: 'pri' | 'mint' | 'amber' }) {
  const look = { pri: 'bg-pri-soft text-pri', mint: 'bg-mint-soft text-[#0B7A5C]', amber: 'bg-amber-soft text-[#B26A00]' }[tone];
  return <span className={`inline-block rounded-full px-3 py-1.5 text-xs font-semibold ${look}`}>{children}</span>;
}

export function Logo({ size = 40 }: { size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/logo.png" alt="Learnify" width={size} height={size} style={{ width: size, height: size }} />;
}
