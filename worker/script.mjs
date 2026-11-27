// The smart script writer. It decides the video's length from how much the topic holds,
// then asks Claude for a dialogue in the duo's own voices of personality.
const WORDS_PER_SECOND = 2.5;

// 30 seconds for a small topic up to 60 for a big one.
export function planLength(cardCount) {
  const seconds = cardCount <= 4 ? 30 : cardCount <= 8 ? 40 : cardCount <= 12 ? 50 : 60;
  const words = Math.round(seconds * WORDS_PER_SECOND);
  return { seconds, words, lines: Math.round(words / 12) };
}

export function parseDialogue(text) {
  const raw = JSON.parse(text.replace(/```json|```/g, '').trim());
  const lines = (raw.lines ?? []).filter((l) => (l.speaker === 'A' || l.speaker === 'B') && typeof l.text === 'string' && l.text.trim());
  if (lines.length < 4) throw new Error('The script came back too short');
  return { title: String(raw.title ?? ''), lines: lines.slice(0, 18).map((l) => ({ speaker: l.speaker, text: l.text.trim().slice(0, 220) })) };
}

export async function writeDialogue({ title, cards, duo, plan }) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error('Set ANTHROPIC_API_KEY for the worker');
  const material = `Topic: ${title}\n\nMaterial:\n${cards.map((c) => `- ${c.front}${c.back ? ` → ${c.back}` : ''}`).join('\n')}`.slice(0, 30_000);
  const system =
    `Write a dialogue of about ${plan.words} words (${plan.seconds} seconds, about ${plan.lines} lines) for a short vertical explainer video. ` +
    `Speaker A is ${duo.a.personality}. Speaker B is ${duo.b.personality}. ` +
    'Use ONLY facts from the material and cover its most important points. A opens with a hook question. Each line is at most 18 words. ' +
    'A ends with the one-line takeaway. Plain spoken English, no emojis, no stage directions, no names, no markdown. ' +
    'Return ONLY JSON: {"title":string,"lines":[{"speaker":"A"|"B","text":string}]}.';
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL ?? 'claude-sonnet-5-5', max_tokens: 2000, system, messages: [{ role: 'user', content: material }] }),
  });
  if (!res.ok) throw new Error(`Claude ${res.status}`);
  const body = await res.json();
  return parseDialogue(body.content.map((b) => (b.type === 'text' ? b.text : '')).join(''));
}
