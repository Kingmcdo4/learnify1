import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs/promises';
const run = promisify(execFile);

// Fish Audio text-to-speech with the given voice id (reference_id).
// TTS_STUB=1 makes placeholder tones instead, for testing without a key.
export async function synthLine(text, voiceId, outPath, who = 'A') {
  if (process.env.TTS_STUB) {
    const secs = Math.max(1.2, text.split(/\s+/).length * 0.33);
    await run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', `sine=frequency=${who === 'A' ? 330 : 220}:duration=${secs}`, '-ac', '1', outPath]);
    return;
  }
  const key = process.env.FISH_AUDIO_API_KEY;
  if (!key || !voiceId) throw new Error('Set FISH_AUDIO_API_KEY and a voice id for both characters');
  const res = await fetch('https://api.fish.audio/v1/tts', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', model: process.env.FISH_MODEL ?? 's2.1-pro-free' },
    body: JSON.stringify({ text, reference_id: voiceId, format: 'mp3' }),
  });
  if (!res.ok) throw new Error(`Fish Audio ${res.status}`);
  await fs.writeFile(outPath, Buffer.from(await res.arrayBuffer()));
}
