import type { EmergencyCategory, EmergencyCheck, Language } from '@/types';
import { findPhrase, phraseTokens, phraseUsable, scriptsOf, tokenize } from './text';
import { REGIONAL_RED_FLAGS } from './regional';
import { speakText, t } from './i18n';

/**
 * Offline, deterministic red-flag gate. Runs in the browser BEFORE any network
 * call, and again on the server. Deliberately errs on the side of caution:
 * no negation handling here — a false alarm is cheaper than a missed stroke.
 */
const RED_FLAGS: Record<EmergencyCategory, string[]> = {
  cardiac: [
    'chhati mein dard', 'chhati mein bhaaripan', 'chhati mein dabav', 'seene mein dard', 'seene mein jalan tez',
    'chest mein pain', 'chest pain', 'heart attack', 'heart pain', 'dil mein dard', 'left haath mein dard',
    'dil ka daura', 'छाती में दर्द', 'सीने में दर्द', 'दिल का दौरा', 'हार्ट अटैक',
  ],
  breathing: [
    'saans nahi aa rahi', 'saans nahi le pa', 'saans lene mein taklif', 'saans lene mein dikkat', 'saans ruk',
    'dam ghut', 'cannot breathe', "can't breathe", 'cant breathe', 'difficulty breathing', 'breathing problem severe',
    'सांस नहीं आ रही', 'साँस लेने में तकलीफ़', 'सांस लेने में तकलीफ', 'दम घुट',
  ],
  stroke: [
    'ek taraf ka sharir', 'sharir ka ek hissa', 'body ka ek side', 'haath pair nahi hil', 'muh teda', 'munh tedha',
    'bol nahi pa raha', 'bol nahi pa rahi', 'baat nahi ban rahi', 'zubaan ladkhada', 'paralysis', 'lakwa',
    'one side numb', 'face drooping', 'slurred speech', 'stroke',
    'लकवा', 'मुंह टेढ़ा', 'बोल नहीं पा रहा', 'एक तरफ का शरीर',
  ],
  unconscious: [
    'behosh', 'hosh nahi', 'gir gaya', 'gir gayi', 'fainted', 'unconscious', 'passed out', 'not responding',
    'बेहोश', 'होश नहीं',
  ],
  seizure: ['mirgi', 'mirgi ka daura', 'daura pada', 'daura padna', 'jhatke aa', 'fit aa gaya', 'fits aa', 'seizure', 'convulsion', 'मिर्गी', 'दौरा पड़ा', 'झटके आ'],
  bleeding: [
    'khoon beh raha', 'bahut zyada khoon', 'khoon nahi ruk', 'blood bahut nikal', 'khoon ki ulti', 'potty mein khoon',
    'heavy bleeding', 'bleeding heavily', 'vomiting blood',
    'खून बह रहा', 'बहुत ज़्यादा खून', 'खून नहीं रुक', 'खून की उल्टी',
  ],
  poisoning: [
    'zeher kha', 'zahar kha', 'jahar pi', 'keetnashak', 'saanp ne kaat', 'saap ne kata', 'bichhu ne kaat',
    'poison', 'snake bite', 'overdose',
    'ज़हर खा', 'जहर खा', 'सांप ने काट', 'साँप ने काटा',
  ],
  mental_health: [
    'jeena nahi chahta', 'jeena nahi chahti', 'marna chahta', 'marna chahti', 'khud ko khatam', 'atmahatya', 'khudkushi',
    'marne ka mann', 'marne ka man', 'mar jana chahta', 'mar jana chahti', 'mar jaana chahta', 'mar jaana chahti', 'khud ko maar',
    'jaan de dunga', 'jaan de dungi', 'zindagi khatam', 'jeene ka mann nahi', 'khud ko nuksan',
    'suicide', 'kill myself', 'end my life', 'want to die', 'wanna die', 'no reason to live', 'hurt myself', 'self harm',
    'जीना नहीं चाहता', 'जीना नहीं चाहती', 'आत्महत्या', 'खुदकुशी', 'मरना चाहता', 'मरना चाहती', 'मरने का मन', 'मर जाना चाहता',
    'मर जाना चाहती', 'खुद को मार', 'जान दे दूंगा', 'जान दे दूंगी', 'ज़िंदगी खत्म', 'जीने का मन नहीं',
  ],
  injury: ['accident ho gaya', 'sar pe chot', 'sir mein chot', 'bahut jal gaya', 'head injury', 'severe burn', 'एक्सीडेंट', 'सिर में चोट'],
};

for (const [cat, phrases] of Object.entries(REGIONAL_RED_FLAGS)) RED_FLAGS[cat as EmergencyCategory].push(...phrases);

export const EMERGENCY_NUMBERS = { ambulance: '108', national: '112', mental_health: '14416' } as const;

export function detectRedFlags(text: string): EmergencyCheck {
  const tokens = tokenize(text);
  const scripts = scriptsOf(text);
  const matched: string[] = [];
  let category: EmergencyCategory | null = null;
  for (const [cat, phrases] of Object.entries(RED_FLAGS) as [EmergencyCategory, string[]][]) {
    for (const phrase of phrases) {
      if (phraseUsable(phrase, scripts) && findPhrase(tokens, phraseTokens(phrase))) {
        matched.push(phrase);
        category ??= cat;
      }
    }
  }
  return { is_emergency: matched.length > 0, category, matched };
}

const REASON_EN: Record<EmergencyCategory, string> = {
  cardiac: 'Possible cardiac warning sign (chest pain / pressure)',
  breathing: 'Severe difficulty in breathing',
  stroke: 'Possible stroke warning sign (one-sided weakness, facial droop or speech trouble)',
  unconscious: 'Loss of consciousness / collapse',
  seizure: 'Seizure / fits',
  bleeding: 'Heavy or uncontrolled bleeding',
  poisoning: 'Poisoning, overdose or bite',
  mental_health: 'Thoughts of self-harm',
  injury: 'Serious injury or burn',
};

export function emergencyMessage(check: EmergencyCheck, lang: Language) {
  const key = check.category === 'mental_health' ? 'mentalText' : 'emergencyText';
  return { text: t(key, lang), speak: speakText(key, lang), reason_en: check.category ? REASON_EN[check.category] : 'Red-flag symptom' };
}
