# Learnify (starter)

Backend foundation for Learnify: database schema, plan limits, spaced repetition and AI deck generation.

## Setup
1. The database schema and private `uploads` bucket are already applied to the Supabase project "Learnify Proj" (file `001_init.sql` matches it).
2. `.env.local` already has the public Supabase URL and key. Add your NEW Anthropic and AutoClips keys there.
3. `npm install` then `npm run dev`.
4. In Supabase, Authentication > Providers > Email: turn off "Confirm email" while developing, or confirm via the email link.

## What is here
- `lib/plans.ts`: Free, Newbie, Rookie, Master, Pro limits and features (trial = Rookie)
- `lib/srs.ts`: spaced repetition ("Still learning" / "Got it")
- `lib/claude.ts`: turns study text into topics and cards, limited to what the plan includes
- `lib/extract.ts`: PDF, Word and text extraction
- `app/api/generate/route.ts`: checks the upload limit, generates the deck, saves topics and cards

## App structure
- `/` welcome, `/sign-up`, `/sign-in`, `/onboarding` (5 steps, saved to Supabase), `/plans` (starts the 7-day Rookie trial)
- `/library`, `/upload` then `/review/[uploadId]` (rename or remove the topics found), `/progress`, `/rewards`, `/profile`, `/settings` (sidebar on desktop, bottom nav on mobile)
- `/study/[topicId]`: calm study view, results saved through `/api/progress` (spaced repetition + streaks)
- API: `/api/generate` (upload to cards), `/api/progress`, `/api/video` (Pro: script writer + AutoClips)
- Tables: profiles, onboarding_answers, user_settings, uploads, topics, cards, card_progress, reviews, usage

## Video and audio explainers
- **Video (Pro):** `lib/script.ts` (Claude) writes a brief, `lib/autoclips.ts` starts a 30-second Character Explainer video (two characters over gameplay with captions), `/api/video` saves and polls it. `AUTOCLIPS_MAX_CREDITS` is required: AutoClips refuses any video that would cost more.
- **Audio (Master and Pro):** Claude writes a short narration, `lib/fish.ts` reads it with Fish Audio, `/api/audio` caches the mp3 per topic.
- Check your AutoClips key locally: `/api/video/health` (add `?characters=1` to list castable characters).
- Make the video from the "Deck complete" screen (`components/Explainers.tsx`). Once it is ready it plays inside the feed (`components/VideoCard.tsx`): early in the deck, muted autoplay, tap to pause or turn on sound. When it ends, one quiz question from the topic checks what the learner took in, and that answer feeds spaced repetition.

## Desktop layout
Two columns on desktop: sign-in, sign-up, welcome and onboarding show a product preview panel (`components/ShowcasePanel.tsx`); the library, upload, progress and study views use a main column plus a side rail. Quiet mode hides the study side panel.

## Uploads
PDF, Word and text files, photos of notes and slides (read with Claude vision, 5 MB max), and web page links (Master plan and up; private addresses are blocked). YouTube links are not supported yet.

## Next
YouTube transcripts, Stripe, picking your own video script.
