'use client';

export default function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      className={`flex h-[26px] w-11 shrink-0 items-center rounded-full p-[3px] transition-colors duration-200 ${on ? 'bg-pri' : 'bg-line'}`}>
      <span className={`h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${on ? 'translate-x-[18px]' : ''}`} />
    </button>
  );
}
