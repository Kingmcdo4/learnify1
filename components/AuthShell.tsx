import { Logo } from './ui';
import ShowcasePanel from './ShowcasePanel';

// Two columns on desktop: the form on the left, a product preview on the right.
export default function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <main className="flex flex-col bg-white px-6 py-8 md:px-12 lg:px-16">
        <div className="flex items-center gap-2.5"><Logo size={36} /><span className="text-xl font-bold">Learnify</span></div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">{children}</div>
        <p className="text-sm text-sub">Learnify 2026</p>
      </main>
      <ShowcasePanel />
    </div>
  );
}
