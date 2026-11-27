import { Suspense } from 'react';
import { Sidebar, BottomNav } from '@/components/Nav';
import TrialCard from '@/components/TrialCard';

// The layout does not wait for any data, so the page frame appears instantly and the content streams in.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh md:flex">
      <Sidebar trial={<Suspense fallback={<div className="h-[88px] animate-pulse rounded-[20px] bg-line" />}><TrialCard /></Suspense>} />
      <main className="flex-1 pb-28 md:pb-0">{children}</main>
      <BottomNav />
    </div>
  );
}
