import { Sidebar, BottomNav } from '@/components/Nav';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh md:flex">
      <Sidebar />
      <main className="flex-1 pb-28 md:pb-0">{children}</main>
      <BottomNav />
    </div>
  );
}
