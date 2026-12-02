import { findPhrase, phraseTokens, tokenize } from './text';
import { detectScript } from './languages';
import { transliterate } from './text';

/** "6 saal ka/ke/ki", "5 year old", "3 साल का" → an age; ≤ 14 means a child. */
function statedChildAge(text: string): boolean {
  const latin = transliterate(text).toLowerCase();
  const m = latin.match(/(\d{1,2})\s*-?\s*(saal|sal|saala|year|yr|varsh|baras|mahine|month)s?\s*-?\s*(ka|ke|ki|kaa|kee|old)\b/);
  if (!m) return false;
  return /mahine|month/.test(m[2]) || Number(m[1]) <= 14;
}

/**
 * Who is the patient? Changes routing more than any symptom does:
 *   "meri gaay ko bukhar hai"      → Veterinarian
 *   "mere bachche ko khansi hai"   → Pediatrician
 *   "kutte ne kaata"               → the human is the patient (bite), not the dog
 */
const ANIMAL = [
  'gaay', 'bhains', 'bakri', 'bail', 'kutta', 'kutte', 'kutiya', 'billi', 'murgi', 'ghoda', 'janwar', 'pashu', 'maveshi',
  'cow', 'buffalo', 'goat', 'dog', 'puppy', 'cat', 'kitten', 'hen', 'horse', 'cattle', 'pet dog', 'pet cat',
  'गाय', 'भैंस', 'बकरी', 'बैल', 'कुत्ता', 'कुत्ते', 'बिल्ली', 'मुर्गी', 'जानवर', 'पशु',
  'গরু', 'ছাগল', 'কুকুর', 'বিড়াল', 'गुरे', 'शेळी', 'कुत्रा', 'मांजर', 'மாடு', 'பசு', 'ஆடு', 'நாய்', 'பூனை',
  'ఆవు', 'గేదె', 'మేక', 'కుక్క', 'పిల్లి', 'ગાય', 'ભેંસ', 'બકરી', 'કૂતરો', 'બિલાડી', 'ಹಸು', 'ಎಮ್ಮೆ', 'ಮೇಕೆ', 'ನಾಯಿ', 'ಬೆಕ್ಕು',
  'പശു', 'ആട്', 'നായ', 'പൂച്ച', 'ਗਾਂ', 'ਮੱਝ', 'ਬੱਕਰੀ', 'ਕੁੱਤਾ', 'ਬਿੱਲੀ',
];
const CHILD = [
  'bachcha', 'bachche', 'bachchi', 'baccha', 'bacche', 'bachchon', 'beta', 'bete', 'beti', 'betiyan', 'munna', 'munni', 'shishu', 'navjaat',
  'child', 'kid', 'baby', 'infant', 'toddler', 'my son', 'my daughter',
  'बच्चा', 'बच्चे', 'बच्ची', 'बेटा', 'बेटी', 'शिशु', 'नवजात',
  'বাচ্চা', 'শিশু', 'ছেলে', 'मुलगा', 'मुलगी', 'बाळाला', 'बाळाचे', 'बाळाच्या', 'बाळाने', 'குழந்தை', 'பையன்', 'పిల్లాడు', 'బిడ్డ', 'పాప', 'બાળક', 'દીકરો', 'દીકરી',
  'ಮಗು', 'ಮಗ', 'ಮಗಳು', 'കുട്ടി', 'കുഞ്ഞ്', 'ਬੱਚਾ', 'ਬੱਚੇ', 'ਬੱਚੀ',
];
const BITE = ['ne kaata', 'ne kaat', 'ne kata', 'bite', 'bit me', 'ने काटा', 'ने काट', 'কামড়', 'चावला', 'கடித்தது', 'కరిచింది', 'કરડ્યો', 'ಕಚ್ಚಿತು', 'കടിച്ചു', 'ਵੱਢ'];

/** Short words collide across scripts (Tamil மாடு "cow" ≈ Kannada ಮತ್ತು "and"), so a native-script
 *  word only counts when the text is in that same script. Roman words match everywhere. */
function mentions(tokens: string[], scripts: Set<string>, list: string[]): boolean {
  return list.some((w) => {
    const ws = detectScript(w);
    if (ws !== 'latin' && !scripts.has(ws)) return false;
    return !!findPhrase(tokens, phraseTokens(w), 1);
  });
}

function scriptsIn(text: string): Set<string> {
  return new Set(text.split(/\s+/).filter(Boolean).map((w) => detectScript(w)));
}

export type Subject = 'animal' | 'child' | 'self';

export function detectSubject(text: string): Subject {
  const tokens = tokenize(text, true);
  const scripts = scriptsIn(text);
  if (mentions(tokens, scripts, ANIMAL) && !mentions(tokens, scripts, BITE)) return 'animal';
  if (mentions(tokens, scripts, CHILD) || statedChildAge(text)) return 'child';
  return 'self';
}
