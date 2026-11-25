import Link from 'next/link';
import AuthShell from '@/components/AuthShell';

const POINTS = [
  'Upload PDFs, Word files, photos and web pages',
  'Flashcards, quizzes, summaries, audio and video',
  'Short, finite decks. No endless scrolling.',
];

export default function Welcome() {
  return (
    <AuthShell>
      <h1 className="text-[40px] font-bold leading-[48px]">Turn your notes into a calm, focused learning feed.</h1>
      <ul className="mt-8 space-y-3.5">
        {POINTS.map((p) => (
          <li key={p} className="flex items-center gap-3 text-base font-medium">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-mint text-sm text-white">✓</span>{p}
          </li>
        ))}
      </ul>
      <div className="mt-10 flex flex-col gap-3">
        <Link href="/sign-up" className="rounded-2xl bg-pri px-6 py-4 text-center text-base font-semibold text-white">Get started</Link>
        <Link href="/sign-in" className="rounded-2xl border border-line bg-white px-6 py-4 text-center text-base font-semibold">I already have an account</Link>
      </div>
    </AuthShell>
  );
}
