import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs/promises';
import path from 'node:path';
import { makeAss } from './ass.mjs';
import { duration } from './timeline.mjs';
const run = promisify(execFile);
const ff = (args, cwd) => run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...args], { cwd, maxBuffer: 1 << 26 });

// One audio track: every spoken line placed at its start time.
async function buildAudio(timeline, out) {
  const inputs = timeline.lines.flatMap((l) => ['-i', l.audioPath]);
  const delays = timeline.lines.map((l, i) => { const ms = Math.round(l.start * 1000); return `[${i}:a]adelay=${ms}|${ms}[a${i}]`; });
  const mix = timeline.lines.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${timeline.lines.length}:duration=longest:normalize=0[m]`;
  await ff([...inputs, '-filter_complex', [...delays, mix].join(';'), '-map', '[m]', '-t', String(timeline.duration), '-c:a', 'aac', '-b:a', '160k', out]);
}

// 1 while the speaker is talking, 0 otherwise (as an ffmpeg expression of time t)
const speaking = (timeline, who) => {
  const parts = timeline.lines.filter((l) => l.speaker === who).map((l) => `between(t,${l.start.toFixed(3)},${l.end.toFixed(3)})`);
  return parts.length ? parts.join('+') : '0';
};

export async function renderVideo({ timeline, background, characters, fontsDir, out, work, accent, width = 1080, height = 1920, fps = 30 }) {
  const W = width, H = height, D = timeline.duration;
  await fs.mkdir(work, { recursive: true });
  await fs.writeFile(path.join(work, 'captions.ass'), makeAss(timeline, W, H, { accent }));
  const audio = path.join(work, 'dialogue.m4a');
  await buildAudio(timeline, audio);

  // a random starting point in the background so videos do not all look the same
  const bgLen = await duration(background);
  // random start, keeping clear of the first and last few seconds; short files simply loop
  const ss = bgLen > D + 12 ? 4 + Math.random() * (bgLen - D - 8) : 0;

  const sw = Math.round(W * 0.36); // sprite width
  const sA = speaking(timeline, 'A'), sB = speaking(timeline, 'B');
  const bounce = (s, ph) => `H-h-90-abs(sin(t*9+${ph}))*16*(${s})`;
  const flap = (s) => `(${s})*gte(mod(t*7\\,2)\\,1)`;
  const filter = [
    `[0:v]scale='if(gt(a,${W}/${H}),-2,${W})':'if(gt(a,${W}/${H}),${H},-2)',crop=${W}:${H},fps=${fps},format=yuv420p[bg]`,
    `[1:v]scale=${sw}:-1[aI]`, `[2:v]scale=${sw}:-1[aT]`, `[3:v]scale=${sw}:-1[bI]`, `[4:v]scale=${sw}:-1[bT]`,
    `[bg][aI]overlay=x=30:y='${bounce(sA, 0)}'[v1]`,
    `[v1][aT]overlay=x=30:y='${bounce(sA, 0)}':enable='${flap(sA)}'[v2]`,
    `[v2][bI]overlay=x=W-w-30:y='${bounce(sB, 1.5)}'[v3]`,
    `[v3][bT]overlay=x=W-w-30:y='${bounce(sB, 1.5)}':enable='${flap(sB)}'[v4]`,
    `[v4]ass=captions.ass:fontsdir='${fontsDir}'[v]`,
  ].join(';');

  await ff([
    '-ss', ss.toFixed(2), '-stream_loop', '-1', '-i', background,
    '-loop', '1', '-i', characters.A.idle, '-loop', '1', '-i', characters.A.talk,
    '-loop', '1', '-i', characters.B.idle, '-loop', '1', '-i', characters.B.talk,
    '-i', audio,
    '-filter_complex', filter, '-map', '[v]', '-map', '5:a',
    '-t', D.toFixed(2), '-r', String(fps),
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-pix_fmt', 'yuv420p',
    '-c:a', 'copy', '-movflags', '+faststart', out,
  ], work);
  return { duration: D };
}
