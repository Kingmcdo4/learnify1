'use client';
import { useRef, useState } from 'react';
import { Chip } from './ui';

// Vertical explainer video inside the feed: autoplays muted, tap to pause, tap the speaker for sound.
export default function VideoCard({ url, onEnded }: { url: string; onEnded: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);

  const toggle = () => { const v = ref.current; if (!v) return; if (v.paused) v.play(); else v.pause(); };
  return (
    <div className="relative aspect-[9/16] max-h-[68dvh] overflow-hidden rounded-[32px] bg-black shadow-lg shadow-pri/10">
      <video ref={ref} src={url} autoPlay playsInline muted={muted} onClick={toggle} onEnded={onEnded}
        onPlay={() => setPaused(false)} onPause={() => setPaused(true)} className="h-full w-full object-cover" />
      <div className="pointer-events-none absolute left-4 top-4"><Chip>Video explainer</Chip></div>
      {paused && <div className="pointer-events-none absolute inset-0 flex items-center justify-center"><span className="flex h-16 w-16 items-center justify-center rounded-full bg-black/50 text-3xl text-white">▶</span></div>}
      <button onClick={() => setMuted(!muted)} aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
        className="absolute bottom-4 right-4 rounded-full bg-black/55 px-4 py-2 text-sm font-semibold text-white">{muted ? 'Tap for sound' : 'Sound on'}</button>
    </div>
  );
}
