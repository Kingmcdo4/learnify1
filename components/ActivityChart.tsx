'use client';
import { useState } from 'react';

type Day = { label: string; count: number; today: boolean };

export default function ActivityChart({ d7, d30 }: { d7: Day[]; d30: Day[] }) {
  const [range, setRange] = useState<7 | 30>(7);
  const data = range === 7 ? d7 : d30;
  const max = Math.max(1, ...data.map((d) => d.count));
  const total = data.reduce((n, d) => n + d.count, 0);
  return (
    <section className="rounded-3xl border border-line bg-white p-6">
      <div className="flex items-center gap-3">
        <div className="flex-1"><h2 className="text-lg font-semibold">Activity</h2><p className="text-sm text-sub">{total} cards in {range} days</p></div>
        <div className="flex rounded-full bg-canvas p-1">
          {([7, 30] as const).map((r) => (
            <button key={r} onClick={() => setRange(r)} className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${range === r ? 'bg-white text-pri shadow-sm' : 'text-sub'}`}>{r} days</button>
          ))}
        </div>
      </div>
      <div key={range} className="mt-6 flex h-44 items-end justify-between gap-1.5">
        {data.map((d, i) => (
          <div key={i} className="group relative flex h-full flex-1 flex-col items-center justify-end gap-2">
            <span className="pointer-events-none absolute -top-1 hidden -translate-y-full rounded-lg bg-ink px-2 py-1 text-xs font-semibold text-white group-hover:block">{d.count} cards</span>
            <span className={`w-full rounded-lg transition-colors animate-grow-y ${d.today ? 'bg-pri' : 'bg-pri-soft group-hover:bg-pri/50'}`}
              style={{ height: `${Math.max(5, (d.count / max) * 82)}%`, ['--i' as any]: i }} />
            <span className="h-4 text-[11px] font-medium text-sub">{range === 7 || i % 5 === 0 ? d.label : ''}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
