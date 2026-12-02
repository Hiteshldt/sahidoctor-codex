import 'server-only';
import type { HealthInfo } from '@/types';

/**
 * Server-side speech for Bharat. Browser Web Speech is the zero-key default;
 * these kick in when the browser can't do it (Firefox, some in-app webviews)
 * or when a better Indian-language engine is configured.
 *
 * STT priority: Sarvam (Indic-first) → self-hosted Whisper (no cloud) → OpenAI → Gemini
 * TTS: Sarvam Bulbul (natural Hindi voices) — browser SpeechSynthesis otherwise.
 */

const env = (k: string) => process.env[k]?.trim() || '';

export function configuredStt(): HealthInfo['stt'] {
  if (env('SARVAM_API_KEY')) return 'sarvam';
  if (env('STT_BASE_URL')) return 'local-whisper';
  if (env('OPENAI_API_KEY')) return 'openai';
  if (env('GEMINI_API_KEY')) return 'gemini';
  return null;
}

export function configuredTts(): HealthInfo['tts'] {
  return env('SARVAM_API_KEY') ? 'sarvam' : null;
}

async function timed(url: string, init: RequestInit, ms = 20000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

export interface Transcription {
  transcript: string;
  provider: NonNullable<HealthInfo['stt']>;
  language?: string;
}

function fileName(type: string) {
  if (type.includes('ogg')) return 'speech.ogg';
  if (type.includes('mp4') || type.includes('m4a') || type.includes('aac')) return 'speech.m4a';
  if (type.includes('wav')) return 'speech.wav';
  return 'speech.webm';
}

async function sarvamStt(audio: Blob, lang: string): Promise<Transcription> {
  const form = new FormData();
  form.append('file', audio, fileName(audio.type));
  form.append('model', env('SARVAM_STT_MODEL') || 'saarika:v2.5');
  // hi-IN model handles Hindi-English code-switching (Hinglish) natively.
  // Saarika covers hi, bn, ta, te, mr, gu, kn, ml, pa, od + en (all "-IN").
  form.append('language_code', lang.replace('pa-Guru-IN', 'pa-IN'));
  const res = await timed('https://api.sarvam.ai/speech-to-text', {
    method: 'POST',
    headers: { 'api-subscription-key': env('SARVAM_API_KEY') },
    body: form,
  });
  if (!res.ok) throw new Error(`Sarvam STT ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  return { transcript: data.transcript ?? '', provider: 'sarvam', language: data.language_code };
}

/** Any OpenAI-compatible /audio/transcriptions endpoint: OpenAI itself, or a self-hosted faster-whisper / LocalAI. */
async function whisperCompatible(audio: Blob, lang: string, local: boolean): Promise<Transcription> {
  const base = local ? env('STT_BASE_URL').replace(/\/$/, '') : 'https://api.openai.com/v1';
  const key = local ? env('STT_API_KEY') : env('OPENAI_API_KEY');
  const form = new FormData();
  form.append('file', audio, fileName(audio.type));
  form.append('model', local ? env('STT_MODEL') || 'Systran/faster-whisper-small' : 'gpt-4o-mini-transcribe');
  form.append('language', lang.slice(0, 2));
  form.append('prompt', 'Patient describing symptoms in Hindi/Hinglish: pet mein jalan, khatti dakar, chakkar, kaan mein seeti, BP ki goli.');
  const res = await timed(`${base}/audio/transcriptions`, {
    method: 'POST',
    headers: key ? { Authorization: `Bearer ${key}` } : {},
    body: form,
  });
  if (!res.ok) throw new Error(`${local ? 'Local Whisper' : 'OpenAI'} STT ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  return { transcript: data.text ?? '', provider: local ? 'local-whisper' : 'openai' };
}

async function geminiStt(audio: Blob, lang: string): Promise<Transcription> {
  const b64 = Buffer.from(await audio.arrayBuffer()).toString('base64');
  const model = env('GEMINI_MODEL') || 'gemini-2.5-flash';
  const res = await timed(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env('GEMINI_API_KEY') },
    body: JSON.stringify({
      contents: [{
        role: 'user',
        parts: [
          { inlineData: { mimeType: audio.type || 'audio/webm', data: b64 } },
          { text: `Transcribe this speech (language code ${lang}; may mix with English) verbatim in its native script. Output only the transcript.` },
        ],
      }],
      generationConfig: { temperature: 0 },
    }),
  });
  if (!res.ok) throw new Error(`Gemini STT ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('') ?? '';
  return { transcript: text.trim(), provider: 'gemini' };
}

export async function transcribe(audio: Blob, lang: string): Promise<Transcription> {
  switch (configuredStt()) {
    case 'sarvam': return sarvamStt(audio, lang);
    case 'local-whisper': return whisperCompatible(audio, lang, true);
    case 'openai': return whisperCompatible(audio, lang, false);
    case 'gemini': return geminiStt(audio, lang);
    default: throw new Error('NO_STT_CONFIGURED');
  }
}

/** Sarvam Bulbul TTS → WAV bytes. */
export async function synthesize(text: string, lang: string): Promise<ArrayBuffer> {
  if (configuredTts() !== 'sarvam') throw new Error('NO_TTS_CONFIGURED');
  const base = {
    text: text.slice(0, 1500),
    model: env('SARVAM_TTS_MODEL') || 'bulbul:v2',
    speaker: env('SARVAM_TTS_SPEAKER') || 'anushka',
    pace: 0.9,
  };
  const send = (body: object) =>
    timed('https://api.sarvam.ai/text-to-speech', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'api-subscription-key': env('SARVAM_API_KEY') },
      body: JSON.stringify(body),
    });
  // The language field name differs across Sarvam API versions — try both.
  let res = await send({ ...base, target_language_code: lang });
  if (res.status === 400 || res.status === 422) res = await send({ ...base, language_code: lang });
  if (!res.ok) throw new Error(`Sarvam TTS ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  const buf = Buffer.from((data.audios ?? []).join(''), 'base64');
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
}
