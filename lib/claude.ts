import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { can, type PlanId } from './plans';

const client = new Anthropic(); // reads ANTHROPIC_API_KEY (server only)

const CardSchema = z.object({
  type: z.enum(['flashcard', 'term', 'quiz', 'summary']),
  front: z.string().min(1),
  back: z.string().optional(),
  options: z.array(z.string()).length(4).optional(),
  answer_index: z.number().int().min(0).max(3).optional(),
  explanation: z.string().optional(),
});
const DeckSchema = z.object({
  topics: z.array(z.object({ title: z.string().min(1), cards: z.array(CardSchema).min(1) })).min(1),
});
export type Deck = z.infer<typeof DeckSchema>;

export async function generateDeck(text: string, plan: PlanId): Promise<Deck> {
  const types = ['flashcard', 'term'];
  if (can(plan, 'quizzes')) types.push('quiz');
  if (can(plan, 'summaries')) types.push('summary');

  const res = await client.messages.create({
    model: process.env.ANTHROPIC_MODEL ?? 'claude-sonnet-5-5',
    max_tokens: 6000,
    system:
      'You turn study material into short learning cards. Use ONLY facts from the material. ' +
      'Return ONLY JSON: {"topics":[{"title":string,"cards":[{"type","front","back","options","answer_index","explanation"}]}]}. ' +
      `Allowed types: ${types.join(', ')}. flashcard: front=question, back=answer. term: front=term, back=definition. ` +
      'quiz: front=question, options=4 strings, answer_index, explanation. summary: front=title, back=3-5 short bullet lines. ' +
      'Group cards by topic. Keep every card short enough to read in 10 seconds.',
    messages: [{ role: 'user', content: text.slice(0, 60_000) }],
  });

  const raw = res.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
  const json = raw.replace(/```json|```/g, '').trim();
  const deck = DeckSchema.parse(JSON.parse(json));
  // Drop any card type the plan does not include, then drop empty topics.
  deck.topics = deck.topics
    .map((t) => ({ ...t, cards: t.cards.filter((c) => types.includes(c.type)) }))
    .filter((t) => t.cards.length > 0);
  return deck;
}
