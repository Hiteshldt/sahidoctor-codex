import { phoneticKey, tokenize } from './text';
import { REGIONAL_INTENSIFIERS, REGIONAL_NUMBERS, REGIONAL_UNITS } from './regional';

/** Spoken numbers in Hindi + English → value. Keys are phonetic keys. */
const NUMBER_WORDS: Record<string, number> = Object.fromEntries(
  Object.entries({
    ek: 1, do: 2, teen: 3, char: 4, chaar: 4, paanch: 5, panch: 5, chhe: 6, chhah: 6, che: 6, saat: 7, aath: 8,
    nau: 9, das: 10, gyarah: 11, barah: 12, pandrah: 15, bees: 20, tees: 30, dedh: 1.5, dhai: 2.5,
    one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, a: 1, an: 1,
    couple: 2, few: 3, kai: 3, kuch: 3,
  }).map(([k, v]) => [phoneticKey(k), v]),
);

type Unit = 'hour' | 'day' | 'week' | 'month' | 'year';
const UNIT_WORDS: Record<string, Unit> = Object.fromEntries(
  Object.entries({
    ghanta: 'hour', ghante: 'hour', ghanton: 'hour', hour: 'hour', hours: 'hour',
    din: 'day', dino: 'day', dinon: 'day', day: 'day', days: 'day', roz: 'day',
    hafta: 'week', hafte: 'week', hafton: 'week', saptah: 'week', week: 'week', weeks: 'week',
    mahina: 'month', mahine: 'month', mahino: 'month', mahinon: 'month', month: 'month', months: 'month',
    saal: 'year', saalon: 'year', baras: 'year', varsh: 'year', year: 'year', years: 'year',
  }).map(([k, v]) => [phoneticKey(k), v as Unit]),
);

// Regional number + unit words (native script → same phonetic keys)
for (const [w, n] of Object.entries(REGIONAL_NUMBERS)) for (const k of tokenize(w, true)) NUMBER_WORDS[k] = n;
for (const [w, u] of Object.entries(REGIONAL_UNITS)) {
  const ks = tokenize(w, true);
  if (ks.length) UNIT_WORDS[ks[0]] = u;
}

const AGE_MARKERS = new Set(['ka', 'ke', 'ki', 'old', 'ka', 'ki', 'umar', 'age'].map(phoneticKey));

const UNIT_DAYS: Record<Unit, number> = { hour: 1 / 24, day: 1, week: 7, month: 30, year: 365 };

export interface Duration {
  text: string; // English, for the OPD brief
  days: number;
}

function fmt(n: number, unit: Unit): string {
  const v = Number.isInteger(n) ? String(n) : String(n);
  return `${v} ${unit}${n === 1 ? '' : 's'}`;
}

export function extractDuration(text: string): Duration | null {
  const t = tokenize(text, true);
  for (let i = 0; i < t.length; i++) {
    const unit = UNIT_WORDS[t[i]];
    if (!unit) continue;
    // "6 saal ka/ke/ki", "6 year old", "6 வயது" → that's an age, not how long it hurts
    if (AGE_MARKERS.has(t[i + 1] ?? '')) continue;
    const prev = t[i - 1];
    const prevNum = prev !== undefined ? (/^\d+(\.\d+)?$/.test(prev) ? parseFloat(prev) : NUMBER_WORDS[prev]) : undefined;
    if (prevNum !== undefined) return { text: fmt(prevNum, unit), days: prevNum * UNIT_DAYS[unit] };
    // "pichle hafte se", "last week", "ek hafte" handled above; "hafte bhar" / bare unit
    const prevKey = prev ?? '';
    if (['pichle', 'pichhle', 'last', 'past'].map(phoneticKey).includes(prevKey)) {
      return { text: `since last ${unit}`, days: UNIT_DAYS[unit] };
    }
    if (unit === 'year' && t[i] === phoneticKey('saalon')) return { text: 'several years', days: 730 };
    if (unit === 'month' && t[i] === phoneticKey('mahinon')) return { text: 'several months', days: 90 };
    if (unit === 'day' && t[i] === phoneticKey('dinon')) return { text: 'several days', days: 5 };
  }
  const joined = ` ${t.join(' ')} `;
  if (/ (kal|yesterday) /.test(joined)) return { text: 'since yesterday', days: 1 };
  if (/ (aj|today|subah|morning|rat|last night|tonight) /.test(joined)) return { text: 'since today', days: 0.5 };
  if (/ (achanak|sudden|suddenly) /.test(joined)) return { text: 'sudden onset', days: 0.1 };
  return null;
}

export type Severity = 'mild' | 'moderate' | 'severe';

const SEVERE = [...REGIONAL_INTENSIFIERS.severe, 'bahut tez', 'bahut jyada', 'bahut zyada', 'bardasht nahi', 'asahniya', 'unbearable', 'severe', 'very bad', 'bahut bura', 'tez dard', 'very severe', 'extreme'];
const MODERATE = [...REGIONAL_INTENSIFIERS.moderate, 'medium', 'moderate', 'theek thaak', 'thik thak', 'kaafi', 'bahut', 'quite'];
const MILD = [...REGIONAL_INTENSIFIERS.mild, 'halka', 'halki', 'thoda', 'thodi', 'mild', 'slight', 'little', 'kam'];

function containsPhrase(tokens: string[], phrase: string): boolean {
  const p = tokenize(phrase, true);
  for (let i = 0; i + p.length <= tokens.length; i++) {
    if (p.every((w, j) => tokens[i + j] === w)) return true;
  }
  return false;
}

export function extractSeverity(text: string): Severity | null {
  const t = tokenize(text, true);
  if (SEVERE.some((p) => containsPhrase(t, p))) return 'severe';
  if (MODERATE.some((p) => containsPhrase(t, p))) return 'moderate';
  if (MILD.some((p) => containsPhrase(t, p))) return 'mild';
  return null;
}

const UNIT_LOCAL: Record<string, { hi: string; roman: string }> = {
  hour: { hi: 'घंटे', roman: 'ghante' }, hours: { hi: 'घंटे', roman: 'ghante' },
  day: { hi: 'दिन', roman: 'din' }, days: { hi: 'दिन', roman: 'din' },
  week: { hi: 'हफ़्ता', roman: 'hafta' }, weeks: { hi: 'हफ़्ते', roman: 'hafte' },
  month: { hi: 'महीना', roman: 'mahina' }, months: { hi: 'महीने', roman: 'mahine' },
  year: { hi: 'साल', roman: 'saal' }, years: { hi: 'साल', roman: 'saal' },
};

const PHRASE_LOCAL: Record<string, { hi: string; roman: string }> = {
  'since yesterday': { hi: 'कल से', roman: 'kal se' },
  'since today': { hi: 'आज से', roman: 'aaj se' },
  'sudden onset': { hi: 'अचानक', roman: 'achanak' },
  'since last week': { hi: 'पिछले हफ़्ते से', roman: 'pichhle hafte se' },
  'since last month': { hi: 'पिछले महीने से', roman: 'pichhle mahine se' },
  'since last year': { hi: 'पिछले साल से', roman: 'pichhle saal se' },
  'several days': { hi: 'कई दिनों से', roman: 'kai dinon se' },
  'several months': { hi: 'कई महीनों से', roman: 'kai mahinon se' },
  'several years': { hi: 'कई सालों से', roman: 'kai saalon se' },
};

/** "3 days" → "3 दिन से" / "3 din se" (English input passes through for English UI). */
export function durationLocal(en: string | null, script: 'hi' | 'roman' | 'en'): string | null {
  if (!en) return null;
  if (script === 'en') return en;
  const key = en.toLowerCase();
  if (PHRASE_LOCAL[key]) return PHRASE_LOCAL[key][script];
  const m = key.match(/^(\d+(?:\.\d+)?)\s+(\w+)$/);
  if (m && UNIT_LOCAL[m[2]]) return `${m[1]} ${UNIT_LOCAL[m[2]][script]} ${script === 'hi' ? 'से' : 'se'}`;
  return en;
}
