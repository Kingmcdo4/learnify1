// Fish Audio text-to-speech (server only). The key comes from FISH_AUDIO_API_KEY.
export async function synthesize(text: string): Promise<Buffer> {
  const key = process.env.FISH_AUDIO_API_KEY;
  if (!key) throw new Error('FISH_AUDIO_API_KEY is not set');
  const res = await fetch('https://api.fish.audio/v1/tts', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', model: process.env.FISH_MODEL ?? 's2.1-pro-free' },
    body: JSON.stringify({ text, reference_id: process.env.FISH_VOICE_ID, format: 'mp3' }),
  });
  if (!res.ok) throw new Error(`Fish Audio ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}
