import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { synthLine } from './tts.mjs';
import { buildTimeline } from './timeline.mjs';
import { renderVideo } from './render.mjs';
import { voiceFor } from './duos.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const assets = path.join(here, 'assets');

// A random file from the background folder. The renderer picks the random start point inside it.
async function pickBackground() {
  const dir = process.env.BACKGROUND_DIR || path.join(assets, 'backgrounds');
  const files = (await fs.readdir(dir)).filter((f) => /\.(mp4|mov|webm)$/i.test(f));
  if (!files.length) throw new Error(`Put at least one Minecraft parkour video in ${dir}`);
  return path.join(dir, files[Math.floor(Math.random() * files.length)]);
}

// lines: [{ speaker: 'A' | 'B', text }], duo: from loadDuos()  ->  an mp4 at outPath
export async function makeVideo({ lines, duo, outPath, work, background }) {
  await fs.mkdir(work, { recursive: true });
  const withAudio = [];
  for (const [i, l] of lines.entries()) {
    const audioPath = path.join(work, `line-${i}.mp3`);
    await synthLine(l.text, voiceFor(duo, l.speaker), audioPath, l.speaker);
    withAudio.push({ ...l, audioPath });
  }
  const timeline = await buildTimeline(withAudio);
  const c = (n) => path.join(duo.dir, n);
  return renderVideo({
    timeline, out: outPath, work, background: background ?? (await pickBackground()),
    fontsDir: path.join(assets, 'fonts'), accent: duo.captionColor,
    characters: { A: { idle: c('a_idle.png'), talk: c('a_talk.png') }, B: { idle: c('b_idle.png'), talk: c('b_talk.png') } },
  });
}
