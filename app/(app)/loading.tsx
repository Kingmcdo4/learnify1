import { Skel } from '@/components/Skeleton';

// Shown the instant you tap a link, while the page's data loads.
export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl space-y-7 px-5 py-6 md:px-10 md:py-10">
      <div className="space-y-2"><Skel className="h-4 w-32" /><Skel className="h-9 w-72" /></div>
      <div className="grid gap-7 xl:grid-cols-[1fr_340px]">
        <div className="order-2 space-y-4 xl:order-1">
          <Skel className="h-28 rounded-3xl" />
          <div className="grid gap-4 md:grid-cols-2">{[0, 1, 2, 3].map((i) => <Skel key={i} className="h-24 rounded-[22px]" />)}</div>
        </div>
        <div className="order-1 space-y-4 xl:order-2"><Skel className="h-28 rounded-3xl" /><Skel className="h-32 rounded-3xl" /></div>
      </div>
    </div>
  );
}
