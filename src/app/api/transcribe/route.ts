import { NextResponse } from 'next/server';
import { transcribe } from '@/lib/speechProviders';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BYTES = 5 * 1024 * 1024; // ~30 s of opus audio is far below this

/** POST multipart { audio: Blob, lang: 'hi-IN' | 'en-IN' } → { transcript } */
export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Expected multipart/form-data' }, { status: 400 });
  }
  const audio = form.get('audio');
  const lang = String(form.get('lang') ?? 'hi-IN');
  if (!(audio instanceof Blob) || audio.size === 0) return NextResponse.json({ error: 'No audio' }, { status: 400 });
  if (audio.size > MAX_BYTES) return NextResponse.json({ error: 'Audio too long' }, { status: 413 });

  try {
    const result = await transcribe(audio, lang);
    return NextResponse.json(result);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg === 'NO_STT_CONFIGURED') {
      return NextResponse.json(
        { error: 'key_not_set', message: 'Server speech-to-text key not set (SARVAM_API_KEY, STT_BASE_URL, OPENAI_API_KEY or GEMINI_API_KEY). Using browser speech / typing instead.' },
        { status: 501 },
      );
    }
    console.error('[transcribe]', msg);
    return NextResponse.json({ error: 'stt_failed', message: 'Could not transcribe audio' }, { status: 502 });
  }
}
