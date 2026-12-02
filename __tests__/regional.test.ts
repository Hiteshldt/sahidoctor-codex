import { describe, expect, it } from 'vitest';
import { analyzeWithRules } from '@/lib/fallbackEngine';
import { detectRedFlags } from '@/lib/redFlagDetector';
import { REGIONAL_DEMO } from '@/lib/regional';
import type { Language } from '@/types';

function route(text: string, lang: Language) {
  const r = analyzeWithRules(text, lang);
  if (!r.ok) throw new Error('no symptoms for: ' + text);
  return r.result;
}

describe('regional languages (offline, no API)', () => {
  it.each(Object.entries(REGIONAL_DEMO))('%s demo → Gastroenterologist with duration', (lang, text) => {
    const r = route(text, lang as Language);
    expect(r.specialist).toBe('Gastroenterologist');
    expect(r.detected_language).toBe(lang === 'marathi' ? 'marathi' : lang);
    expect(r.duration).toBe('3 days');
    expect(r.symptoms_local?.length).toBeGreaterThan(0);
    expect(r.reason_local).not.toMatch(/[a-z]{4,}/i); // fully native script
  });

  it.each([
    ['தலைவலி இருக்கு', 'tamil', 'General Physician'],
    ['చెవి నొప్పి ఉంది', 'telugu', 'ENT Specialist'],
    ['গায়ে চুলকানি', 'bengali', 'Dermatologist'],
    ['ಮಂಡಿ ನೋವು ಎರಡು ವಾರದಿಂದ', 'kannada', 'Orthopedist'],
    ['ਕੰਨ ਵਿੱਚ ਦਰਦ ਹੈ', 'punjabi', 'ENT Specialist'],
    ['കണ്ണ് ചുവപ്പ്', 'malayalam', 'Ophthalmologist'],
    ['પેશાબમાં બળતરા થાય છે', 'gujarati', 'Urologist'],
    ['खोकला आणि ताप', 'marathi', 'General Physician'],
  ])('%s (%s) → %s', (text, lang, spec) => {
    expect(route(text, lang as Language).specialist).toBe(spec);
  });

  it.each(['நெஞ்சு வலி அதிகமா இருக்கு', 'বুকে ব্যথা হচ্ছে', 'ఛాతీ నొప్పి', 'ಉಸಿರಾಡಲು ಆಗುತ್ತಿಲ್ಲ', 'ബോധം പോയി', 'ਛਾਤੀ ਵਿੱਚ ਦਰਦ'])(
    'red flag: %s', (text) => expect(detectRedFlags(text).is_emergency).toBe(true),
  );

  it('Tamil read-back uses the patient’s own words', () => {
    const r = route('மூன்று நாட்களாக வயிற்று வலி', 'tamil');
    expect(r.symptoms_local).toEqual(['வயிற்று வலி']);
    expect(r.specialist_local).toBe('வயிறு சிறப்பு மருத்துவர்');
  });
});
