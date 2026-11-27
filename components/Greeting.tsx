'use client';
import { useEffect, useState } from 'react';

// Uses the learner's own clock, so it is set after the page loads.
export default function Greeting({ name }: { name?: string | null }) {
  const [word, setWord] = useState('Welcome back');
  useEffect(() => { const h = new Date().getHours(); setWord(h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'); }, []);
  return <>{word}{name ? `, ${name.split(' ')[0]}` : ''}</>;
}
