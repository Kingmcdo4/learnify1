// Sample data so the UI runs before Supabase is connected.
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

export const topics: Topic[] = [
  {
    id: 'cell-structure', subject: 'Biology', title: 'Cell Structure', progress: 0.68, color: 'pri',
    cards: [
      { id: 'c1', type: 'flashcard', front: 'What organelle is the site of ATP production in the cell?', back: 'The mitochondrion.', hint: 'Think about where the cell makes its energy.' },
      { id: 'c2', type: 'term', front: 'Mitochondria', back: 'The organelle where cells produce most of their ATP through cellular respiration.' },
      { id: 'c3', type: 'summary', front: 'Cell structure in a minute', back: 'Cells are the basic unit of life.\nThe nucleus stores DNA and directs activity.\nMitochondria produce most of the cell’s ATP.\nThe membrane controls what enters and leaves.' },
      { id: 'c4', type: 'quiz', front: 'Which organelle produces most of the cell’s ATP?', options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Golgi apparatus'], answer: 1, explanation: 'Mitochondria carry out cellular respiration, which makes most of the cell’s ATP.' },
    ],
  },
  { id: 'derivatives', subject: 'Calculus', title: 'Derivatives', progress: 0.35, color: 'mint',
    cards: [{ id: 'd1', type: 'flashcard', front: 'What does a derivative measure?', back: 'The rate of change of a function at a point.' }] },
  { id: 'world-war-ii', subject: 'History', title: 'World War II', progress: 0.1, color: 'amber',
    cards: [{ id: 'w1', type: 'term', front: 'Blitzkrieg', back: 'A fast attack that combines tanks, aircraft and infantry.' }] },
];

export const getTopic = (id: string) => topics.find((t) => t.id === id);
