'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui';
import ShowcasePanel from '@/components/ShowcasePanel';
import { supabaseBrowser } from '@/lib/supabase/client';

const HEARD = ['Friend or classmate', 'TikTok or Instagram', 'YouTube', 'Search engine', 'School or teacher', 'Somewhere else'];
const LEVELS = ['High school', 'Undergraduate', 'Graduate', 'Professional', 'Self-learner'];
const SUBJECTS = ['Biology', 'Chemistry', 'Physics', 'Math', 'History', 'Languages', 'Computer science', 'Medicine', 'Law', 'Business', 'Other'];
const GOALS = [['Pass an exam', 'Prepare for a test or certification'], ['Keep up with classes', 'Review a little every day'], ['Learn a new skill', 'Go deep on a topic you love'], ['Build a study habit', 'Replace scrolling with learning']];
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const TITLES = [
  ['How did you hear about Learnify?', 'This helps us reach more students like you.'],
  ['What are you studying?', 'We will tailor decks and quiz difficulty.'],
  ['What is your main goal?', 'Pick the one that matters most right now.'],
  ['Set your daily goal', 'Start small. You can change this anytime.'],
  ['Make it yours', 'Small choices that keep studying calm.'],
];

export default function Onboarding() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [heard, setHeard] = useState('');
  const [level, setLevel] = useState('');
  const [subjects, setSubjects] = useState<string[]>([]);
  const [goal, setGoal] = useState('');
  const [daily, setDaily] = useState(20);
  const [days, setDays] = useState([1, 2, 3, 4, 5]);
  const [time, setTime] = useState('19:30');
  const [quiet, setQuiet] = useState(true);
  const [busy, setBusy] = useState(false);

  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const radio = (label: string, on: boolean, click: () => void, sub?: string) => (
    <button key={label} onClick={click}
      className={`flex w-full items-center gap-3 rounded-[18px] border-2 p-4 text-left ${on ? 'border-pri bg-pri-soft' : 'border-line bg-white'}`}>
      <span className={`flex h-[22px] w-[22px] items-center justify-center rounded-full text-xs text-white ${on ? 'animate-pop bg-pri' : 'border-2 border-line bg-white'}`}>{on && '✓'}</span>
      <span><span className="block text-base font-medium">{label}</span>{sub && <span className="block text-[13px] text-sub">{sub}</span>}</span>
    </button>
  );
  const chip = (label: string, on: boolean, click: () => void) => (
    <button key={label} onClick={click} className={`rounded-full border px-4 py-2.5 text-sm font-medium ${on ? 'border-pri bg-pri text-white' : 'border-line bg-white'}`}>{label}</button>
  );

  async function finish() {
    setBusy(true);
    // one call saves every answer and setting
    await supabaseBrowser().rpc('complete_onboarding', {
      p_heard: heard || null, p_level: level || null, p_subjects: subjects, p_goal: goal || null,
      p_daily: daily, p_days: days, p_time: time, p_quiet: quiet,
    });
    router.push('/plans');
  }
  useEffect(() => { router.prefetch('/plans'); }, [router]);

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-5 pb-8 pt-4 lg:max-w-lg lg:justify-center lg:px-0 lg:py-12">
      <div className="flex items-center gap-3">
        <button aria-label="Back" disabled={step === 0} onClick={() => setStep(step - 1)}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl disabled:opacity-30">←</button>
        <span className="flex-1" /><span className="text-[13px] font-medium text-sub">Step {step + 1} of 5</span>
      </div>
      <div className="flex gap-1.5">{[0, 1, 2, 3, 4].map((n) => <span key={n} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${n <= step ? 'bg-pri' : 'bg-line'}`} />)}</div>
      <div>
        <h1 className="text-[26px] font-bold leading-8">{TITLES[step][0]}</h1>
        <p className="mt-1.5 text-sm text-sub">{TITLES[step][1]}</p>
      </div>

      <div key={step} className="animate-fade-up flex-1 space-y-3">
        {step === 0 && HEARD.map((h) => radio(h, heard === h, () => setHeard(h)))}
        {step === 1 && <>
          <p className="text-[13px] font-semibold text-sub">Level</p>
          <div className="flex flex-wrap gap-2">{LEVELS.map((l) => chip(l, level === l, () => setLevel(l)))}</div>
          <p className="pt-2 text-[13px] font-semibold text-sub">Subjects (pick any)</p>
          <div className="flex flex-wrap gap-2">{SUBJECTS.map((s) => chip(s, subjects.includes(s), () => setSubjects(toggle(subjects, s))))}</div>
        </>}
        {step === 2 && GOALS.map(([g, s]) => radio(g, goal === g, () => setGoal(g), s))}
        {step === 3 && <>
          <div className="grid grid-cols-3 gap-2.5">
            {[['Light', 10, '5 min'], ['Steady', 20, '10 min'], ['Focused', 30, '15 min']].map(([n, v, m]) => (
              <button key={n as string} onClick={() => setDaily(v as number)}
                className={`rounded-[20px] border-2 p-3.5 text-center ${daily === v ? 'border-pri bg-pri-soft' : 'border-line bg-white'}`}>
                <span className="block text-[13px] font-medium text-sub">{n}</span><span className="block text-[28px] font-bold">{v}</span><span className="block text-xs text-sub">{m}</span>
              </button>))}
          </div>
          <div className="flex items-center justify-between rounded-3xl border border-line bg-white p-4">
            <button onClick={() => setDaily(Math.max(5, daily - 5))} className="h-11 w-11 rounded-full bg-pri-soft text-2xl text-pri">−</button>
            <span className="text-center"><span className="block text-[40px] font-bold leading-none">{daily}</span><span className="text-xs font-medium text-sub">cards per day · about {Math.round(daily / 2)} minutes</span></span>
            <button onClick={() => setDaily(Math.min(100, daily + 5))} className="h-11 w-11 rounded-full bg-pri text-2xl text-white">+</button>
          </div>
          <p className="pt-2 text-[13px] font-semibold text-sub">Study days</p>
          <div className="flex justify-between">{DAYS.map((d, i) => {
            const on = days.includes(i + 1);
            return <button key={i} onClick={() => setDays(toggle(days, i + 1))} className={`h-[42px] w-[42px] rounded-full border text-sm font-semibold ${on ? 'border-pri bg-pri text-white' : 'border-line bg-white text-sub'}`}>{d}</button>;
          })}</div>
          <p className="rounded-[18px] bg-mint-soft p-3.5 text-sm font-medium text-[#0B7A5C]">Rest days never break your streak.</p>
        </>}
        {step === 4 && <>
          <div className="divide-y divide-line rounded-3xl border border-line bg-white">
            <label className="flex items-center justify-between p-4 text-[15px] font-medium">Daily reminder
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="rounded-lg bg-pri-soft px-2 py-1 text-sm" /></label>
            <label className="flex items-center justify-between gap-3 p-4 text-[15px] font-medium">
              <span>Quiet mode<span className="block text-xs font-normal text-sub">Hide counters and rewards while scrolling</span></span>
              <input type="checkbox" checked={quiet} onChange={(e) => setQuiet(e.target.checked)} className="h-5 w-5 accent-pri" /></label>
          </div>
        </>}
      </div>

      <Button disabled={busy} onClick={() => (step < 4 ? setStep(step + 1) : finish())}>{step < 4 ? 'Continue' : busy ? 'Saving…' : 'Finish setup'}</Button>
      {step === 0 && <button onClick={() => setStep(1)} className="py-1 text-sm font-semibold text-sub">Skip</button>}
    </main>
    <ShowcasePanel />
    </div>
  );
}
