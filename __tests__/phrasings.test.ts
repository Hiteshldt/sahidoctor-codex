import { describe, expect, it } from 'vitest';
import { analyzeWithRules } from '@/lib/fallbackEngine';
import { detectRedFlags } from '@/lib/redFlagDetector';
import type { Language } from '@/types';
const CASES: [string, Language][] = [
  // Chrome hi-IN output (Devanagari, digits, some English loanwords)
  ['मुझे बुखार है', 'hindi'], ['मेरे दांत में दर्द है', 'hindi'], ['सिर में बहुत दर्द हो रहा है', 'hindi'], ['पेट में दर्द हो रहा है', 'hindi'],
  ['खांसी और जुकाम है', 'hindi'], ['मुझे 3 दिन से बुखार है', 'hindi'], ['आंख में जलन है', 'hindi'], ['कमर में दर्द है', 'hindi'],
  ['घुटनों में दर्द रहता है', 'hindi'], ['बच्चे को बुखार है', 'hindi'], ['त्वचा पर खुजली हो रही है', 'hindi'], ['पीरियड्स में बहुत दर्द होता है', 'hindi'],
  ['कान में दर्द है', 'hindi'], ['गले में खराश है', 'hindi'], ['उल्टी और दस्त हो रहे हैं', 'hindi'], ['चक्कर आ रहे हैं', 'hindi'],
  ['शुगर बढ़ गई है', 'hindi'], ['बीपी हाई है', 'hindi'], ['नींद नहीं आती बहुत टेंशन है', 'hindi'], ['मेरे पैर में सूजन है', 'hindi'],
  ['दांत में बहुत दर्द है दो दिन से', 'hindi'], ['मेरी गाय बीमार है', 'hindi'], ['सर दर्द हो रहा है', 'hindi'], ['मुझे खांसी हो रही है', 'hindi'],
  ['पेट खराब है', 'hindi'], ['जोड़ों में दर्द है', 'hindi'], ['पेशाब में जलन होती है', 'hindi'], ['मुंह में छाले हैं', 'hindi'],
  ['बाल बहुत झड़ रहे हैं', 'hindi'], ['आंखों से धुंधला दिखता है', 'hindi'], ['हाथ में चोट लग गई है', 'hindi'], ['मुझे थकान रहती है', 'hindi'],
  // en-IN output of Hinglish speech
  ['mujhe bukhar hai', 'hinglish'], ['mere sir mein dard hai', 'hinglish'], ['pet kharab hai', 'hinglish'], ['loose motion ho rahe hain', 'hinglish'],
  ['chakkar aa raha hai', 'hinglish'], ['khujli ho rahi hai', 'hinglish'], ['aankh lal hai', 'hinglish'], ['kamar mein dard hai', 'hinglish'],
  ['gale mein dard hai', 'hinglish'], ['ghutne mein dard hai', 'hinglish'], ['bacche ko bukhar hai', 'hinglish'], ['sugar badh gayi hai', 'hinglish'],
  ['muh mein chhale hain', 'hinglish'], ['baal jhad rahe hain', 'hinglish'], ['peshab mein jalan', 'hinglish'], ['period mein dard', 'hinglish'],
  // English
  ['I have a headache', 'english'], ['my back hurts', 'english'], ['I feel dizzy', 'english'], ['my child has fever', 'english'],
  ['my knee hurts when I walk', 'english'], ['I have a rash on my arm', 'english'], ['I have been vomiting since morning', 'english'], ['my eyes are red and itchy', 'english'],
  ['burning while urinating', 'english'], ['I cannot sleep and feel anxious', 'english'], ['my blood sugar is high', 'english'], ['I have hair fall', 'english'],
];
const RED = ['सीने में दर्द है', 'सांस लेने में तकलीफ है', 'seene mein dard', 'saans nahi aa rahi', 'I have chest pain', 'mujhe marne ka mann karta hai', 'मुंह टेढ़ा हो गया है', 'behosh ho gaya'];
describe('real-world phrasings (as phone speech recognition writes them)', () => {
  it.each(CASES)('understands "%s" (%s)', (t, l) => {
    expect(analyzeWithRules(t, l).ok).toBe(true);
  });
  it.each(RED)('flags "%s" as an emergency', (t) => {
    expect(detectRedFlags(t).is_emergency).toBe(true);
  });
  it('hair fall in Hindi is not mistaken for a child (Marathi बाळ)', () => {
    const r = analyzeWithRules('बाल बहुत झड़ रहे हैं', 'hindi');
    expect(r.ok && r.result.specialist).toBe('Dermatologist');
  });
});
