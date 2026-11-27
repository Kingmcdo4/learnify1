'use client';
import { useState } from 'react';

// "Listen" (Master and Pro) and "Make a video" (Pro) buttons shown when a deck is complete.
export default function Explainers({ topicId }: { topicId: string }) {
  const [audio, setAudio] = useState<string>();
  const [video, setVideo] = useState<{ status: string; url?: string }>();
  const [msg, setMsg] = useState('');
  const post = (url: string) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ topicId }) });

  async function listen() {
    setMsg('Making your audio…');
    const r = await post('/api/audio'); const j = await r.json();
    if (r.ok) { setAudio(j.url); setMsg(''); } else setMsg(j.error ?? 'Something went wrong.');
  }
  async function makeVideo() {
    setMsg(''); setVideo({ status: 'processing' }); setMsg('Making your video. This takes a few minutes.');
    const r = await post('/api/video'); const j = await r.json();
    if (!r.ok) { setVideo(undefined); return setMsg(j.error ?? 'Something went wrong.'); }
    const timer = setInterval(async () => {
      const s = await (await fetch(`/api/video?id=${j.id}`)).json();
      if (s.status === 'ready' || s.status === 'failed') { clearInterval(timer); setVideo(s); }
    }, 8000);
  }

  const btn = 'rounded-2xl border border-line bg-white px-6 py-3.5 text-base font-semibold';
  return (
    <div className="w-full max-w-sm space-y-3">
      <div className="flex gap-3">
        <button onClick={listen} className={`${btn} flex-1`}>Listen</button>
        <button onClick={makeVideo} disabled={video?.status === 'processing'} className={`${btn} flex-1`}>{video?.status === 'processing' ? 'Making video…' : 'Make a video'}</button>
      </div>
      {audio && <audio controls src={audio} className="w-full" />}
      {video?.status === 'ready' && video.url && <><video controls src={video.url} className="mx-auto max-h-96 rounded-2xl" /><p className="text-sm font-medium text-[#0B7A5C]">Added to this topic’s feed. It plays early the next time you study it.</p></>}
      {video?.status === 'failed' && <p className="text-sm font-medium text-[#B3262B]">The video could not be made.</p>}
      {msg && <p className="text-sm font-medium text-sub">{msg}</p>}
    </div>
  );
}
