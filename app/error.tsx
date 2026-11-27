'use client';

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="max-w-sm text-sub">That did not load. Please try again.</p>
      <button onClick={reset} className="rounded-2xl bg-pri px-6 py-3.5 text-base font-semibold text-white">Try again</button>
    </div>
  );
}
