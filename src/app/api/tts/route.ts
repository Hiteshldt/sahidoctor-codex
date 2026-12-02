import { NextResponse } from 'next/server';
import { z } from 'zod';
import { synthesize } from '@/lib/speechProviders';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const Body = z.object({ text: z.string().min(1).max(1500), lang: z.string().regex(/^[a-z]{2}-IN$/) });

/** POST { text, lang } → audio/wav (Sarvam Bulbul). 501 when no key — client falls back to browser voice. */
export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'invalid_request' }, { status: 400 });
  try {
    const wav = await synthesize(parsed.data.text, parsed.data.lang);
    return new Response(wav, { headers: { 'Content-Type': 'audio/wav', 'Cache-Control': 'private, max-age=3600' } });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg === 'NO_TTS_CONFIGURED') {
      return NextResponse.json({ error: 'key_not_set', message: 'SARVAM_API_KEY not set — using the browser voice.' }, { status: 501 });
    }
    console.error('[tts]', msg);
    return NextResponse.json({ error: 'tts_failed' }, { status: 502 });
  }
}
