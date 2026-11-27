'use client';
import { useEffect, useState } from 'react';

const COLORS = ['#5B4BFF', '#19B98F', '#FFA93A', '#A5C4FF', '#FF5C7A'];
type Bit = { left: number; delay: number; dur: number; size: number; color: string; round: boolean };

// A short, one-time burst for finishing a deck. Pieces are random, so they are made after the page loads.
export default function Confetti({ count = 44 }: { count?: number }) {
  const [bits, setBits] = useState<Bit[]>([]);
  useEffect(() => {
    setBits(Array.from({ length: count }, (_, i) => ({
      left: Math.random() * 100, delay: Math.random() * 0.7, dur: 2.2 + Math.random() * 1.6,
      size: 6 + Math.random() * 7, color: COLORS[i % COLORS.length], round: Math.random() > 0.5,
    })));
  }, [count]);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {bits.map((b, i) => (
        <span key={i} className="absolute top-0 block" style={{
          left: `${b.left}%`, width: b.size, height: b.round ? b.size : b.size * 1.6, background: b.color,
          borderRadius: b.round ? '50%' : 2, animation: `confetti ${b.dur}s ${b.delay}s ease-in forwards`,
        }} />
      ))}
    </div>
  );
}
