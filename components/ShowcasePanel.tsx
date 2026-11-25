import { Logo } from './ui';

// Right-hand column on desktop for sign-in, sign-up, welcome and onboarding: a live-looking preview of the product.
export default function ShowcasePanel() {
  const bars = [40, 62, 28, 78, 52, 88, 36];
  return (
    <aside className="relative hidden flex-col justify-between gap-10 overflow-hidden bg-navy p-12 text-white lg:flex">
      <div className="pointer-events-none absolute -right-28 -top-28 h-96 w-96 rounded-full bg-sky/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-36 -left-24 h-[28rem] w-[28rem] rounded-full bg-pri/30 blur-3xl" />

      <div className="relative">
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-sky"><span className="h-2 w-2 rounded-full bg-sky" />What’s new</span>
        <h2 className="mt-3 max-w-md text-[34px] font-bold leading-[42px]">Video explainers, right in your feed</h2>
        <p className="mt-3 max-w-md text-[15px] leading-6 text-white/70">
          Upload your notes. Learnify turns them into short cards, quizzes, audio and videos you can finish, then stop.
        </p>
      </div>

      <div className="relative">
        <div className="absolute -top-10 right-6 z-10 flex h-40 w-24 flex-col justify-between rounded-2xl bg-[#1F4D36] p-2.5 shadow-xl ring-4 ring-navy">
          <span className="w-fit rounded-full bg-pri-soft px-2 py-0.5 text-[8px] font-semibold text-pri">Video</span>
          <span className="text-center text-[11px] font-bold leading-[13px]">MAKE <span className="text-[#FFD54A]">THE</span><br />ENERGY</span>
          <span className="flex justify-between"><span className="h-6 w-6 rounded-full bg-amber" /><span className="h-6 w-6 rounded-full bg-mint" /></span>
        </div>
        <div className="rounded-3xl bg-white p-5 text-ink shadow-2xl">
          <div className="flex items-center gap-2.5">
            <Logo size={28} /><span className="text-[15px] font-bold">Cell Structure</span>
            <span className="ml-auto rounded-full bg-pri-soft px-3 py-1 text-xs font-semibold text-pri">Biology</span>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {[['312', 'Mastered'], ['8 days', 'Streak'], ['14', 'Due today']].map(([v, l]) => (
              <div key={l} className="rounded-2xl border border-line p-3"><p className="text-lg font-bold">{v}</p><p className="text-xs text-sub">{l}</p></div>
            ))}
          </div>
          <div className="mt-4 rounded-2xl bg-canvas p-4">
            <span className="rounded-full bg-pri-soft px-2.5 py-1 text-[11px] font-semibold text-pri">Flashcard</span>
            <p className="mt-2.5 text-base font-bold leading-6">What organelle is the site of ATP production in the cell?</p>
            <div className="mt-3 flex gap-2">
              <span className="rounded-full bg-amber-soft px-3.5 py-1.5 text-xs font-semibold text-[#B26A00]">Still learning</span>
              <span className="rounded-full bg-mint-soft px-3.5 py-1.5 text-xs font-semibold text-[#0B7A5C]">Got it</span>
            </div>
          </div>
          <div className="mt-4 flex items-end justify-between gap-2 px-1">
            {bars.map((h, i) => <span key={i} className={`w-full rounded-md ${i === 5 ? 'bg-pri' : 'bg-pri-soft'}`} style={{ height: h * 0.5 }} />)}
          </div>
        </div>
      </div>
      <p className="relative text-sm text-white/50">Short, finite decks. No endless scrolling.</p>
    </aside>
  );
}
