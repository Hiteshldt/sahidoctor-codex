import type { Language } from '@/types';

export interface LanguageMeta {
  id: Language;
  native: string;
  english: string;
  /** BCP-47 tag for Web Speech recognition (Chrome uses pa-Guru-IN for Punjabi) */
  stt: string;
  /** BCP-47 tag for speech synthesis + Sarvam */
  tts: string;
  /** Unicode script block start (for auto-detecting typed / transcribed text) */
  script: 'latin' | 'deva' | 'beng' | 'guru' | 'gujr' | 'taml' | 'telu' | 'knda' | 'mlym';
}

/** English first (default), then Hindi family, then the major regional languages. */
export const LANGUAGE_META: LanguageMeta[] = [
  { id: 'english', native: 'English', english: 'English', stt: 'en-IN', tts: 'en-IN', script: 'latin' },
  { id: 'hindi', native: 'हिंदी', english: 'Hindi', stt: 'hi-IN', tts: 'hi-IN', script: 'deva' },
  { id: 'hinglish', native: 'Hinglish', english: 'Hindi + English', stt: 'hi-IN', tts: 'hi-IN', script: 'latin' },
  { id: 'bengali', native: 'বাংলা', english: 'Bengali', stt: 'bn-IN', tts: 'bn-IN', script: 'beng' },
  { id: 'marathi', native: 'मराठी', english: 'Marathi', stt: 'mr-IN', tts: 'mr-IN', script: 'deva' },
  { id: 'tamil', native: 'தமிழ்', english: 'Tamil', stt: 'ta-IN', tts: 'ta-IN', script: 'taml' },
  { id: 'telugu', native: 'తెలుగు', english: 'Telugu', stt: 'te-IN', tts: 'te-IN', script: 'telu' },
  { id: 'gujarati', native: 'ગુજરાતી', english: 'Gujarati', stt: 'gu-IN', tts: 'gu-IN', script: 'gujr' },
  { id: 'kannada', native: 'ಕನ್ನಡ', english: 'Kannada', stt: 'kn-IN', tts: 'kn-IN', script: 'knda' },
  { id: 'malayalam', native: 'മലയാളം', english: 'Malayalam', stt: 'ml-IN', tts: 'ml-IN', script: 'mlym' },
  { id: 'punjabi', native: 'ਪੰਜਾਬੀ', english: 'Punjabi', stt: 'pa-Guru-IN', tts: 'pa-IN', script: 'guru' },
];

export const META: Record<Language, LanguageMeta> = Object.fromEntries(LANGUAGE_META.map((m) => [m.id, m])) as Record<Language, LanguageMeta>;

/** Languages whose UI/speech is built on curated Hindi data. */
export const isHindiFamily = (l: Language) => l === 'hindi' || l === 'hinglish';
export const isRegional = (l: Language) => !isHindiFamily(l) && l !== 'english';

const SCRIPT_RANGES: [number, number, LanguageMeta['script']][] = [
  [0x0900, 0x097f, 'deva'], [0x0980, 0x09ff, 'beng'], [0x0a00, 0x0a7f, 'guru'], [0x0a80, 0x0aff, 'gujr'],
  [0x0b80, 0x0bff, 'taml'], [0x0c00, 0x0c7f, 'telu'], [0x0c80, 0x0cff, 'knda'], [0x0d00, 0x0d7f, 'mlym'],
];

/** Dominant Indic script in a string, or 'latin'. */
export function detectScript(text: string): LanguageMeta['script'] {
  const counts = new Map<LanguageMeta['script'], number>();
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    for (const [a, b, s] of SCRIPT_RANGES) if (cp >= a && cp <= b) counts.set(s, (counts.get(s) ?? 0) + 1);
  }
  let best: LanguageMeta['script'] = 'latin';
  let n = 0;
  for (const [s, c] of counts) if (c > n) [best, n] = [s, c];
  return best;
}

/**
 * Should the conversation switch to the language the engine detected?
 * Only when it's unambiguous: a non-Latin script, or a sentence of 3+ words.
 * Single romanised words ("bukhar", "khansi") read as English and must not flip a Hinglish chat.
 */
export function followLanguage(text: string, current: Language, detected: Language | null | undefined): Language {
  if (!detected || detected === current) return current;
  const nonLatin = /[^\u0000-\u024F\s\d\p{P}]/u.test(text);
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return nonLatin || words >= 3 ? detected : current;
}
