import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="max-w-sm text-sub">That page does not exist, or it is not yours to open.</p>
      <Link href="/library" className="rounded-2xl bg-pri px-6 py-3.5 text-base font-semibold text-white">Back to your library</Link>
    </div>
  );
}
