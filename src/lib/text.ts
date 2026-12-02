/**
 * Indic text utilities for matching colloquial symptom phrases.
 *
 * Why this exists: Chrome's `hi-IN` recogniser returns Devanagari
 * ("पेट में जलन"), Sarvam/Whisper may return either script, and typed
 * input is Romanised with free spelling ("chhati" / "chati" / "chhaati").
 * We bring everything to one comparable "phonetic key" form:
 *
 *   Devanagari → rough Latin (with Hindi schwa deletion) → phonetic key
 */

// ── Devanagari → Latin ─────────────────────────────────────────────

const INDEPENDENT_VOWELS: Record<string, string> = {
  'ऎ': 'e', 'ऒ': 'o',
  'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo', 'ऋ': 'ri',
  'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऑ': 'o', 'ऍ': 'e',
};

const MATRAS: Record<string, string> = {
  'ॆ': 'e', 'ॊ': 'o',
  'ा': 'aa', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo', 'ृ': 'ri',
  'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o', 'ॅ': 'e',
};

const CONSONANTS: Record<string, string> = {
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n',
  'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'n',
  'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
  'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
  'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h',
  // Dravidian letters (reached via the script mapping below)
  'ऱ': 'r', 'ळ': 'l', 'ऴ': 'l', 'ऩ': 'n',
  // precomposed nukta letters
  'क़': 'q', 'ख़': 'kh', 'ग़': 'g', 'ज़': 'z', 'ड़': 'r', 'ढ़': 'rh', 'फ़': 'f', 'य़': 'y',
};

/** Consonant + combining nukta (U+093C) → Urdu/borrowed sounds. */
const NUKTA_FORMS: Record<string, string> = {
  'क': 'q', 'ख': 'kh', 'ग': 'g', 'ज': 'z', 'ड': 'r', 'ढ': 'rh', 'फ': 'f',
};

const VIRAMA = '्';
const NUKTA = '़';
const SIGNS: Record<string, string> = { 'ं': 'n', 'ँ': 'n', 'ः': 'h' };
const DIGITS = '०१२३४५६७८९';

const DEVANAGARI_RE = /[\u0900-\u097F]/;
const INDIC_RE = /[\u0900-\u0D7F]/;

export function hasDevanagari(s: string): boolean {
  return DEVANAGARI_RE.test(s);
}

export function hasIndic(s: string): boolean {
  return INDIC_RE.test(s);
}

/** Chars with no Devanagari twin, handled before the block shift. */
const SCRIPT_SPECIALS: Record<string, string> = {
  '\u0A70': '\u0902', // Gurmukhi tippi → anusvara
  '\u0A71': '', // Gurmukhi addak (gemination) — doubled letters collapse anyway
  '\u09CE': '\u0924\u094D', // Bengali khanda ta
  '\u0D7A': '\u0923\u094D', '\u0D7B': '\u0928\u094D', '\u0D7C': '\u0930\u094D', '\u0D7D': '\u0932\u094D', '\u0D7E': '\u0933\u094D', '\u0D7F': '\u0915\u094D', // Malayalam chillus
  '\u0BD7': '', '\u0D57': '', // au length marks
};

/**
 * Bengali, Gurmukhi, Gujarati, Odia, Tamil, Telugu, Kannada and Malayalam Unicode blocks
 * are laid out parallel to Devanagari (ISCII heritage): shift each code point into the
 * Devanagari block and reuse one transliterator for all of India's major scripts.
 */
export function toDevanagari(text: string): string {
  let out = '';
  for (const ch of text) {
    if (ch in SCRIPT_SPECIALS) {
      out += SCRIPT_SPECIALS[ch];
      continue;
    }
    const cp = ch.codePointAt(0)!;
    if (cp >= 0x0980 && cp <= 0x0d7f) out += String.fromCodePoint(0x0900 + (cp & 0x7f));
    else out += ch;
  }
  return out;
}

interface Unit {
  text: string;
  /** true when this unit is a consonant carrying the implicit 'a' (schwa) */
  schwa: boolean;
  vowel: boolean;
}

function transliterateWord(word: string): string {
  const chars = Array.from(word.normalize('NFC'));
  const units: Unit[] = [];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (DIGITS.includes(ch)) {
      units.push({ text: String(DIGITS.indexOf(ch)), schwa: false, vowel: false });
    } else if (INDEPENDENT_VOWELS[ch]) {
      units.push({ text: INDEPENDENT_VOWELS[ch], schwa: false, vowel: true });
    } else if (CONSONANTS[ch]) {
      let base = CONSONANTS[ch];
      if (chars[i + 1] === NUKTA) {
        base = NUKTA_FORMS[ch] ?? base;
        i++;
      }
      const next = chars[i + 1];
      if (next && MATRAS[next]) {
        units.push({ text: base, schwa: false, vowel: false });
        units.push({ text: MATRAS[next], schwa: false, vowel: true });
        i++;
      } else if (next === VIRAMA) {
        units.push({ text: base, schwa: false, vowel: false });
        i++;
      } else {
        units.push({ text: base, schwa: true, vowel: false });
      }
    } else if (SIGNS[ch]) {
      units.push({ text: SIGNS[ch], schwa: false, vowel: false });
    } else if (ch === NUKTA || ch === VIRAMA) {
      // stray marks — ignore
    } else {
      units.push({ text: ch, schwa: false, vowel: false });
    }
  }

  // Hindi schwa deletion.
  // 1) word-final schwa is silent (दर्द → dard, और → aur) unless the word is a lone consonant (न → na).
  const last = units[units.length - 1];
  if (last && last.schwa && units.length > 1) last.schwa = false;
  // 2) medial: V C [a] C V → delete (तकलीफ़ → taklif, धड़कन → dharkan, कमज़ोरी → kamzori). Scan right→left.
  for (let i = units.length - 2; i >= 1; i--) {
    const u = units[i];
    if (!u.schwa) continue;
    const prev = units[i - 1];
    const next = units[i + 1];
    const prevHasVowel = prev.vowel || prev.schwa;
    const nextFollowedByVowel = !next.vowel && (next.schwa || !!units[i + 2]?.vowel);
    if (prevHasVowel && nextFollowedByVowel) u.schwa = false;
  }
  return units.map((u) => u.text + (u.schwa ? 'a' : '')).join('');
}

/** Rough Devanagari → Latin transliteration (good enough for fuzzy matching, not for display). */
export function transliterate(text: string): string {
  if (!hasIndic(text)) return text;
  return toDevanagari(text.replace(/[\u200B-\u200D]/g, ''))
    .replace(/।|॥/g, '.')
    // split on spaces AND punctuation, so "दर्द." or "दर्द," transliterate like "दर्द"
    .split(/([^\p{L}\p{M}\p{N}]+)/u)
    .map((w) => (hasDevanagari(w) ? transliterateWord(w) : w))
    .join('');
}

// ── Phonetic key ───────────────────────────────────────────────────

/**
 * Collapse spelling variants of Romanised Hindi into one key.
 *   chhaati / chhati / chati → "chati"     khatti / khaTTi → "kati"
 *   mein / me / men → "men"                zyada / jyaada → "jyada"
 */
export function phoneticKey(token: string): string {
  let t = token.toLowerCase();
  t = t
    .replace(/aa+/g, 'a')
    .replace(/ee+|ii+/g, 'i')
    .replace(/oo+|uu+/g, 'u')
    .replace(/ei/g, 'e')
    .replace(/ph/g, 'f')
    .replace(/w/g, 'v')
    .replace(/z/g, 'j')
    .replace(/q/g, 'k')
    .replace(/x/g, 'ks')
    .replace(/chh/g, 'ch')
    .replace(/([kgjtdpbsrl])h/g, '$1')
    .replace(/(.)\1+/g, '$1');
  // "me" (में) and "mein" → same; trailing nasal-ish 'n' after e is common noise
  if (t === 'me') t = 'men';
  return t;
}

const STOPWORDS = new Set(
  [
    // Hindi / Hinglish function words
    'men', 'ka', 'ki', 'ke', 'ko', 'se', 'hai', 'hain', 'he', 'ho', 'hu', 'hun', 'raha', 'rahi', 'rahe',
    'aur', 'bhi', 'to', 'tha', 'thi', 'the', 'ye', 'yah', 'vo', 'vah', 'mera', 'meri', 'mere',
    'muje', 'mujhe', 'mujhko', 'hamein', 'ji', 'na', 'kuch', 'ek', 'jab', 'par', 'pe',
    'a', 'ata', 'ati', 'ate', 'lag', 'laga', 'lagi', 'lagta', 'lagti', 'hota', 'hoti', 'hote', 'rah',
    'karta', 'karti', 'bas', 'abhi', 'sa', 'si', 'main', 'mai', 'hamesha', 'kafi', 'jyada',
    // English
    'i', 'am', 'is', 'are', 'my', 'me', 'have', 'has', 'having', 'an', 'and', 'of', 'in', 'on',
    'at', 'for', 'it', 'its', 'this', 'that', 'with', 'there', 'feel', 'feeling', 'since', 'from',
    'very', 'so', 'some', 'been', 'getting', 'got', 'do', 'does', 'also',
  ].map(phoneticKey),
);

export interface DetailedTokens {
  tokens: string[];
  /** index into `words` for each token */
  src: number[];
  /** original whitespace-separated words, punctuation trimmed */
  words: string[];
}

/** Like tokenize(), but remembers which original word each token came from (for native-script labels). */
export function tokenizeDetailed(text: string, keepStopwords = false): DetailedTokens {
  const words = text.replace(/[\u200B-\u200D]/g, '').split(/\s+/).filter(Boolean);
  const tokens: string[] = [];
  const src: number[] = [];
  words.forEach((w, i) => {
    const hindiOrLatin = !hasIndic(w) || hasDevanagari(w);
    const latin = transliterate(w).toLowerCase();
    for (const raw of latin.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/)) {
      if (!raw) continue;
      const k = phoneticKey(raw);
      // Hindi/English filler words only apply to Roman/Devanagari text ("hotte" is stomach in Kannada!)
      if (!keepStopwords && hindiOrLatin && STOPWORDS.has(k)) continue;
      tokens.push(k);
      src.push(i);
    }
  });
  return { tokens, src, words: words.map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}\p{M}]+$/gu, '')) };
}

/** Text → list of phonetic tokens (stopwords removed). Works for every major Indian script, Roman and mixed. */
export function tokenize(text: string, keepStopwords = false): string[] {
  return tokenizeDetailed(text, keepStopwords).tokens;
}

function editDistanceAtMostOne(a: string, b: string): boolean {
  if (a === b) return true;
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < la && j < lb) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (la > lb) i++;
    else if (lb > la) j++;
    else {
      i++;
      j++;
    }
  }
  return edits + (la - i) + (lb - j) <= 1;
}

const INFLECTIONS = new Set(['o', 'on', 's', 'es', 'en']);

/** Token equality with a little tolerance for STT misspellings on longer words. */
export function tokenMatches(input: string, target: string): boolean {
  if (input === target) return true;
  // fuzzy only on longer words — short words collide across 11 languages (darad ≈ durad)
  if (target.length >= 6 && input.length >= 6 && input[0] === target[0] && editDistanceAtMostOne(input, target)) return true;
  // allow plural/inflection suffixes: "dinon"→"din", "pains"→"pain" (but NOT "kane"(khane) → "kan"(kaan))
  if (target.length >= 3 && input.startsWith(target)) {
    const suffix = input.slice(target.length);
    if (INFLECTIONS.has(suffix)) return true;
    // agglutinative case/conjunction suffixes (Dravidian, Bengali, Marathi): வயிற்றுவலியும், पोटदुखीमुळे
    if (target.length >= 5 && suffix.length <= 6) return true;
  }
  return false;
}

export interface PhraseHit {
  start: number;
  end: number;
}

/**
 * Find a phrase inside a token stream: all phrase tokens must appear in order,
 * with at most `maxGap` unrelated tokens between consecutive ones
 * (so "chhati mein bahut tez dard" still matches "chhati dard").
 */
/** Words patients put inside a complaint to say how long / how bad: "daant mein teen din se bahut tez dard". */
const FILLER_WORDS = ['se', 'din', 'dino', 'dinon', 'hafte', 'hafta', 'mahine', 'mahina', 'saal', 'ek', 'do', 'teen', 'char', 'paanch', 'bahut', 'tez', 'zyada', 'jyada', 'thoda', 'halka', 'kaafi', 'raat', 'subah', 'sham', 'aaj', 'kal', 'parso', 'ho', 'raha', 'rahi', 'rahe', 'hai', 'very', 'since', 'for', 'days', 'day', 'week', 'weeks', 'bad', 'severe', 'mild', 'two', 'three', 'four'];
let fillerSet: Set<string> | null = null;
function isFiller(token: string): boolean {
  if (/^\d+$/.test(token)) return true;
  fillerSet ??= new Set(FILLER_WORDS.flatMap((w) => tokenize(w, true)));
  return fillerSet.has(token);
}

const BREAK_WORDS = ['lekin', 'magar', 'par', 'but', 'however', 'theek', 'thik', 'fine', 'normal', 'okay'];
let breakSet: Set<string> | null = null;
function isBreak(token: string): boolean {
  breakSet ??= new Set(BREAK_WORDS.flatMap((w) => tokenize(w, true)));
  return breakSet.has(token);
}

export function findPhrase(inputTokens: string[], phraseTokens: string[], maxGap = 3): PhraseHit | null {
  if (phraseTokens.length === 0) return null;
  for (let s = 0; s < inputTokens.length; s++) {
    if (!tokenMatches(inputTokens[s], phraseTokens[0])) continue;
    let pos = s;
    let ok = true;
    for (let p = 1; p < phraseTokens.length; p++) {
      let found = -1;
      let gap = 0;
      for (let k = pos + 1; k < inputTokens.length; k++) {
        if (tokenMatches(inputTokens[k], phraseTokens[p])) {
          found = k;
          break;
        }
        // "but" / "fine" end the clause: "pet theek hai lekin sar mein dard" is not stomach pain
        if (isBreak(inputTokens[k])) break;
        // duration / intensity words ("teen din se bahut tez") don't count as unrelated
        if (!isFiller(inputTokens[k]) && ++gap > maxGap) break;
      }
      if (found === -1) {
        ok = false;
        break;
      }
      pos = found;
    }
    if (ok) return { start: s, end: pos };
  }
  return null;
}

const phraseCache = new Map<string, string[]>();
/** Tokenise a dictionary phrase once and cache it. */
export function phraseTokens(phrase: string): string[] {
  let t = phraseCache.get(phrase);
  if (!t) {
    t = tokenize(phrase);
    if (t.length === 0) t = tokenize(phrase, true);
    phraseCache.set(phrase, t);
  }
  return t;
}

// ── Cross-script safety ─────────────────────────────────────────────

function scriptKey(ch: string): string | null {
  const cp = ch.codePointAt(0)!;
  if (cp < 0x0900 || cp > 0x0d7f) return null;
  return cp < 0x0980 ? 'deva' : String(cp >> 7); // one key per Indic block
}

function scriptsOf(text: string): Set<string> {
  const out = new Set<string>();
  for (const ch of text) {
    const k = scriptKey(ch);
    if (k) out.add(k);
  }
  return out;
}

const phraseScriptCache = new Map<string, string | null>();

/**
 * Short regional words collide after normalisation (Tamil கட்டி "lump" ≈ Hindi "khatti" "sour").
 * Roman and Devanagari phrases match any input (Hindi is typed both ways); a Bengali, Tamil,
 * Telugu… phrase only matches when the input actually contains that script.
 */
export function phraseUsable(phrase: string, inputScripts: Set<string>): boolean {
  let k = phraseScriptCache.get(phrase);
  if (k === undefined) {
    const sc = [...scriptsOf(phrase)].find((x) => x !== 'deva') ?? null;
    phraseScriptCache.set(phrase, sc);
    k = sc;
  }
  return k === null || inputScripts.has(k);
}

export { scriptsOf };
