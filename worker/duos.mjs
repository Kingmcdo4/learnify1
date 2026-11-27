import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'assets', 'duos');
const FILES = ['a_idle.png', 'a_talk.png', 'b_idle.png', 'b_talk.png'];

// Every folder in assets/duos with a duo.json and the four sprites is a duo.
export async function loadDuos() {
  const duos = [];
  for (const d of await fs.readdir(dir, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    const base = path.join(dir, d.name);
    try {
      const cfg = JSON.parse(await fs.readFile(path.join(base, 'duo.json'), 'utf8'));
      for (const f of FILES) await fs.access(path.join(base, f));
      duos.push({ id: d.name, dir: base, ...cfg });
    } catch (e) {
      console.warn(`Skipping duo "${d.name}": ${e.message}`);
    }
  }
  if (!duos.length) throw new Error('No valid duos in worker/assets/duos/');
  return duos;
}

export const pickDuo = (duos, id) => (id && duos.find((d) => d.id === id)) || duos[Math.floor(Math.random() * duos.length)];

// The duo's own Fish voice if set, otherwise the shared FISH_VOICE_A / FISH_VOICE_B
export const voiceFor = (duo, who) => duo[who.toLowerCase()]?.voice || process.env[`FISH_VOICE_${who}`];
