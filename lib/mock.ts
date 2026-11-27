// Shared shapes for cards and topics (the sample data that used to live here is gone).
export type CardType = 'flashcard' | 'term' | 'quiz' | 'summary' | 'video';
export type Card = {
  id: string; type: CardType; front: string; back?: string;
  hint?: string; options?: string[]; answer?: number; explanation?: string;
  url?: string; check?: Card; // video cards: the clip, and a quick question asked after it
};
export type Topic = {
  id: string; subject: string; title: string; progress: number;
  color: 'pri' | 'mint' | 'amber'; cards: Card[];
};
