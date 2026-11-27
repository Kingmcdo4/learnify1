import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run = promisify(execFile);

export async function duration(file) {
  const { stdout } = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', file]);
  return parseFloat(stdout);
}

// Word timings are estimated from each line's length. If a speech-to-text step is added later,
// replace estimateWords with real timestamps and nothing else changes.
export function estimateWords(text, start, end) {
  const ws = text.split(/\s+/).filter(Boolean);
  const weights = ws.map((w) => Math.max(2, w.replace(/[^\p{L}\p{N}]/gu, '').length) + (/[,.!?;:]$/.test(w) ? 2 : 0));
  const sum = weights.reduce((a, b) => a + b, 0);
  let cursor = start;
  return ws.map((w, i) => {
    const d = ((end - start) * weights[i]) / sum;
    const out = { w, start: cursor, end: cursor + d };
    cursor += d;
    return out;
  });
}

// lines: [{ speaker: 'A' | 'B', text, audioPath }]
export async function buildTimeline(lines, { lead = 0.3, gap = 0.2, tail = 0.5 } = {}) {
  let t = lead;
  const out = [];
  for (const l of lines) {
    const d = await duration(l.audioPath);
    out.push({ ...l, start: t, end: t + d, words: estimateWords(l.text, t, t + d) });
    t += d + gap;
  }
  return { lines: out, duration: t - gap + tail };
}
