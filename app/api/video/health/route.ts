import { NextResponse } from 'next/server';
import { getAccount, listCharacters } from '@/lib/autoclips';

// Local check: /api/video/health confirms your key works; add ?characters=1 to list the characters you can cast.
export async function GET(req: Request) {
  try {
    const wantChars = new URL(req.url).searchParams.get('characters');
    return NextResponse.json({ ok: true, account: await getAccount(), ...(wantChars ? { characters: await listCharacters() } : {}) });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: String(e?.message ?? e) }, { status: 500 });
  }
}
