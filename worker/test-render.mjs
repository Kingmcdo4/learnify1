// Local test with placeholder voices (TTS_STUB) and any background video: node test-render.mjs [background.mp4]
import path from 'node:path';
import { makeVideo } from './pipeline.mjs';
import { loadDuos, pickDuo } from './duos.mjs';
import { planLength, parseDialogue } from './script.mjs';
process.env.TTS_STUB ??= '1';
const lines = [
  { speaker: 'A', text: 'Wait, what actually makes the energy inside a cell?' },
  { speaker: 'B', text: 'The mitochondria. They turn food into ATP, the energy cells use.' },
  { speaker: 'A', text: 'So they are like tiny power plants?' },
  { speaker: 'B', text: 'Exactly! That is why muscle cells have so many of them.' },
  { speaker: 'A', text: 'Okay, mitochondria make the energy. Got it!' },
];
console.log('planned length for 3, 7, 11 and 20 cards:', [3, 7, 11, 20].map((n) => planLength(n).seconds + 's').join(', '));
console.log('parsed lines:', parseDialogue(JSON.stringify({ title: 't', lines })).lines.length);
const duo = pickDuo(await loadDuos(), process.argv[3]);
const out = path.resolve('test-output.mp4');
const t0 = Date.now();
const r = await makeVideo({ lines, duo, outPath: out, work: path.resolve('.work-test'), background: process.argv[2] && path.resolve(process.argv[2]) });
console.log(`rendered ${out} (${r.duration.toFixed(1)}s of video) in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
