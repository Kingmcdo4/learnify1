import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';

const client = new Anthropic(); // ANTHROPIC_API_KEY, server only
const MODEL = () => process.env.ANTHROPIC_MODEL ?? 'claude-sonnet-5-5';
type CardLite = { front: string; back?: string | null };
const material = (topic: string, cards: CardLite[]) =>
  `Topic: ${topic}\n\nMaterial:\n${cards.map((c) => `- ${c.front}${c.back ? ` → ${c.back}` : ''}`).join('\n')}`.slice(0, 40_000);
const textOf = (res: Anthropic.Message) => res.content.map((b) => (b.type === 'text' ? b.text : '')).join('');

const BriefSchema = z.object({ title: z.string(), brief: z.string().min(40), key_points: z.array(z.string()).min(2).max(6) });

// Smart script writer for AutoClips. The example video is two cartoon characters talking over gameplay,
// so the brief asks for a lively back-and-forth. AutoClips writes the final lines from this brief.
export async function writeBrief(topic: string, cards: CardLite[]) {
  const res = await client.messages.create({
    model: MODEL(), max_tokens: 1200,
    system:
      'You write briefs for a 30-second vertical explainer video where two cartoon characters talk to each other over gameplay. ' +
      'Use ONLY facts from the material. Return ONLY JSON: {"title":string,"brief":string,"key_points":string[]}. ' +
      'brief: 4 to 6 sentences telling the writer to open with a punchy hook in the first 3 seconds, have a curious character ask and a confident one explain, ' +
      'cover the key points in plain words, and end with a one-line takeaway. key_points: 2 to 6 short factual points.',
    messages: [{ role: 'user', content: material(topic, cards) }],
  });
  const out = BriefSchema.parse(JSON.parse(textOf(res).replace(/```json|```/g, '').trim()));
  return { title: out.title, text: `${out.brief}\n\nKey points:\n${out.key_points.map((p) => `- ${p}`).join('\n')}` };
}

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
