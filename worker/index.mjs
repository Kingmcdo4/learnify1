// Learnify video worker: picks up queued videos, renders them with ffmpeg, uploads the mp4.
// Run it anywhere that has Node 20+ and ffmpeg (your computer now, a small server later).
import { createClient } from '@supabase/supabase-js';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { makeVideo } from './pipeline.mjs';
import { loadDuos, pickDuo } from './duos.mjs';
import { planLength, writeDialogue } from './script.mjs';

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) throw new Error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (see .env.example)');
const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const duos = await loadDuos();

async function claim() {
  const { data } = await sb.from('videos').select('id').eq('status', 'queued').order('created_at').limit(1);
  if (!data?.length) return null;
  // the status check makes sure two workers never take the same video
  const { data: row } = await sb.from('videos').update({ status: 'processing' }).eq('id', data[0].id).eq('status', 'queued').select('id, user_id, source, script').maybeSingle();
  return row;
}

async function handle(row) {
  const work = await fs.mkdtemp(path.join(os.tmpdir(), 'learnify-'));
  try {
    const out = path.join(work, 'video.mp4');
    // 1. choose a duo and how long the video should be, 2. write the script (kept on the row), 3. render
    const duo = pickDuo(duos, row.script?.duo);
    let script = row.script;
    if (!script?.lines) {
      const cards = row.source?.cards ?? [];
      script = { ...(await writeDialogue({ title: row.source?.title ?? 'this topic', cards, duo, plan: planLength(cards.length) })), duo: duo.id };
      await sb.from('videos').update({ script }).eq('id', row.id);
    }
    const { duration } = await makeVideo({ lines: script.lines, duo, outPath: out, work });
    const objectPath = `${row.user_id}/${row.id}.mp4`;
    const up = await sb.storage.from('videos').upload(objectPath, await fs.readFile(out), { contentType: 'video/mp4', upsert: true });
    if (up.error) throw up.error;
    await sb.from('videos').update({ status: 'ready', video_path: objectPath, duration_seconds: duration, error: null }).eq('id', row.id);
    console.log(`ready ${row.id} (${duration.toFixed(1)}s)`);
  } catch (e) {
    console.error(`failed ${row.id}:`, e);
    await sb.from('videos').update({ status: 'failed', error: String(e?.message ?? e).slice(0, 500) }).eq('id', row.id);
  } finally {
    await fs.rm(work, { recursive: true, force: true });
  }
}

// If the worker stopped mid-render last time, put those videos back in the queue (one worker assumed).
await sb.from('videos').update({ status: 'queued' }).eq('status', 'processing');
console.log('Learnify video worker is running');
for (;;) {
  const row = await claim();
  if (row) await handle(row); else await sleep(3000);
}
