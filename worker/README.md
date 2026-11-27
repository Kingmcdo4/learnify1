# Learnify video worker

Makes the two-character explainer videos: Claude's script -> Fish Audio voices -> ffmpeg (parkour background, two characters that talk and bounce, word-by-word captions) -> mp4 in Supabase Storage.

## What you provide
1. Minecraft parkour videos in `assets/backgrounds/` (see the note in that folder).
2. Two Fish Audio voice ids (`FISH_VOICE_A` for the curious student, `FISH_VOICE_B` for the expert) and your Fish key.
3. The Supabase service role key, in `worker/.env` on the machine that runs the worker.

## Run it
    cd worker
    cp .env.example .env      # fill in the values
    npm install
    node --env-file=.env index.mjs

It needs Node 20+ and ffmpeg (with libass). To try the look without keys or voices:

    TTS_STUB=1 node test-render.mjs path/to/background.mp4

Deploy later with the Dockerfile on any small server (Railway, Fly.io, Render, a VPS). It renders about as fast as the video plays (a 16 second video took 16 seconds on a basic machine).

## Notes
- Characters are original art (`assets/characters/`), not licensed ones. Replace the PNGs to change them: `a_idle`, `a_talk`, `b_idle`, `b_talk`.
- Captions use Poppins Bold (open license). Word timings are estimated from each line's length; a speech-to-text step can make them exact later.

## Running it for real
- **Your computer:** fine for launch. Keep it on while people make videos; videos wait in the queue until it runs.
- **A server** (a small VPS with 2 CPUs and 4 GB, or Railway/Fly with a disk): copy the `worker` folder, put your parkour files in `assets/backgrounds/`, fill `.env`, then `docker compose up -d --build`. The footage stays on the server's disk and is never uploaded anywhere.
- Never put the Supabase service role key in the web app or in Vercel. It belongs only in `worker/.env`.
