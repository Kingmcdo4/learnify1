import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic(); // ANTHROPIC_API_KEY, server only
const MODEL = () => process.env.ANTHROPIC_MODEL ?? 'claude-sonnet-5-5';
type CardLite = { front: string; back?: string | null };
const material = (topic: string, cards: CardLite[]) =>
  `Topic: ${topic}\n\nMaterial:\n${cards.map((c) => `- ${c.front}${c.back ? ` → ${c.back}` : ''}`).join('\n')}`.slice(0, 40_000);
const textOf = (res: Anthropic.Message) => res.content.map((b) => (b.type === 'text' ? b.text : '')).join('');

// Narration for audio explainers (read aloud by Fish Audio): plain sentences only.
export async function writeNarration(topic: string, cards: CardLite[]) {
  const res = await client.messages.create({
    model: MODEL(), max_tokens: 700,
    system:
      'Write a spoken explainer of 120 to 180 words that a student can listen to. Use ONLY facts from the material. ' +
      'Plain sentences, friendly tone, no lists, no markdown, no emojis, no stage directions. Return only the narration text.',
    messages: [{ role: 'user', content: material(topic, cards) }],
  });
  return textOf(res).trim().slice(0, 1500);
}
