'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from './ui';

const ITEMS = [
  { label: 'Library', href: '/library' },
  { label: 'Progress', href: '/progress' },
  { label: 'Rewards', href: '/rewards' },
  { label: 'Profile', href: '/profile' },
];
const live = (_href: string) => true;

export function Sidebar() {
  const path = usePathname();
  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-1.5 border-r border-line bg-white p-5 md:flex">
      <div className="mb-6 flex items-center gap-2.5"><Logo /><span className="text-[22px] font-bold">Learnify</span></div>
      {ITEMS.map((i) => {
        const on = path.startsWith(i.href);
        return (
          <Link key={i.label} href={live(i.href) ? i.href : '#'}
            className={`flex items-center gap-3 rounded-2xl px-3.5 py-3 text-[15px] ${on ? 'bg-pri-soft font-semibold text-pri' : 'font-medium text-sub'}`}>
            <span className={`h-[22px] w-[22px] rounded-[7px] ${on ? 'bg-pri' : 'bg-line'}`} />{i.label}
          </Link>
        );
      })}
      <div className="mt-auto rounded-[20px] bg-ink p-4">
        <p className="text-xs font-semibold text-[#B9B4F5]">Rookie trial</p>
        <p className="mt-1.5 text-lg font-bold text-white">5 days left</p>
        <p className="mt-1.5 text-xs text-[#B9B4F5]">35 uploads per month</p>
      </div>
    </aside>
  );
}

export function BottomNav() {
  const path = usePathname();
  const tab = (i: (typeof ITEMS)[number]) => {
    const on = path.startsWith(i.href);
    return (
      <Link key={i.label} href={live(i.href) ? i.href : '#'} className="flex flex-col items-center gap-1">
        <span className={`h-6 w-6 rounded-lg ${on ? 'bg-pri' : 'bg-line'}`} />
        <span className={`text-[11px] font-medium ${on ? 'text-pri' : 'text-sub'}`}>{i.label}</span>
      </Link>
    );
  };
  return (
    <nav className="fixed inset-x-0 bottom-0 flex items-center justify-between border-t border-line bg-white px-4 pb-7 pt-2.5 md:hidden">
      {tab(ITEMS[0])}{tab(ITEMS[1])}
      <Link href="/upload" aria-label="Upload" className="flex h-14 w-14 items-center justify-center rounded-full bg-pri text-3xl font-medium text-white shadow-lg">+</Link>
      {tab(ITEMS[2])}{tab(ITEMS[3])}
    </nav>
  );
}
