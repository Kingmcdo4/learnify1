import Link from 'next/link';

const FILL = { pri: 'bg-pri', mint: 'bg-mint', amber: 'bg-amber' };
export type TopicCardData = { id: string; title: string; subject: string; count: number; progress: number; color: keyof typeof FILL };

export default function TopicCard({ topic, index = 0 }: { topic: TopicCardData; index?: number }) {
  const pct = Math.round(topic.progress * 100);
  return (
    <Link href={`/study/${topic.id}`} style={{ ['--i' as any]: index }}
      className="animate-fade-up lift group flex items-center gap-4 rounded-[22px] border border-line bg-white p-4">
      <span className={`h-12 w-12 shrink-0 rounded-[14px] transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110 ${FILL[topic.color]}`} />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="truncate text-base font-semibold">{topic.title}</span>
          <span className="text-[13px] font-semibold text-sub">{pct === 0 ? 'New' : `${pct}%`}</span>
        </span>
        <span className="mt-1 block text-[13px] text-sub">{topic.subject} · {topic.count} cards</span>
        <span className="mt-2 block h-2 overflow-hidden rounded bg-line">
          <span className={`animate-grow-x block h-2 rounded ${FILL[topic.color]}`} style={{ width: `${pct}%`, ['--i' as any]: index }} />
        </span>
      </span>
    </Link>
  );
}
