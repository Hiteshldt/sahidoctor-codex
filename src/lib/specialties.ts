import type { Language, Specialist } from '@/types';
import type { Category } from './glossary';
import { regionalSpecialist, type RegionalLang } from './regional';

export interface SpecialistInfo {
  specialist: Specialist;
  local: Record<'hindi' | 'hinglish' | 'english', string>;
  /** Devanagari name used for speech in Hindi + Hinglish mode */
  speak_hi: string;
  emoji: string;
}

export const SPECIALIST_INFO: Record<Specialist, SpecialistInfo> = {
  'General Physician': { specialist: 'General Physician', emoji: '🩺', speak_hi: 'जनरल डॉक्टर', local: { hindi: 'जनरल डॉक्टर (फिज़िशियन)', hinglish: 'General doctor', english: 'General Physician' } },
  Gastroenterologist: { specialist: 'Gastroenterologist', emoji: '🫃', speak_hi: 'पेट के डॉक्टर', local: { hindi: 'पेट के डॉक्टर', hinglish: 'Pet ke doctor', english: 'Stomach specialist' } },
  'ENT Specialist': { specialist: 'ENT Specialist', emoji: '👂', speak_hi: 'कान, नाक, गले के डॉक्टर', local: { hindi: 'कान-नाक-गले के डॉक्टर', hinglish: 'Kaan-Naak-Gala ke doctor', english: 'Ear, nose & throat specialist' } },
  Dermatologist: { specialist: 'Dermatologist', emoji: '🩹', speak_hi: 'त्वचा के डॉक्टर', local: { hindi: 'त्वचा (चमड़ी) के डॉक्टर', hinglish: 'Chamdi ke doctor', english: 'Skin specialist' } },
  Orthopedist: { specialist: 'Orthopedist', emoji: '🦴', speak_hi: 'हड्डी के डॉक्टर', local: { hindi: 'हड्डी के डॉक्टर', hinglish: 'Haddi ke doctor', english: 'Bone & joint specialist' } },
  Cardiologist: { specialist: 'Cardiologist', emoji: '❤️', speak_hi: 'दिल के डॉक्टर', local: { hindi: 'दिल के डॉक्टर', hinglish: 'Dil ke doctor', english: 'Heart specialist' } },
  Pulmonologist: { specialist: 'Pulmonologist', emoji: '🫁', speak_hi: 'फेफड़ों के डॉक्टर', local: { hindi: 'फेफड़ों (सांस) के डॉक्टर', hinglish: 'Phephde ke doctor', english: 'Lung specialist' } },
  Neurologist: { specialist: 'Neurologist', emoji: '🧠', speak_hi: 'दिमाग और नसों के डॉक्टर', local: { hindi: 'दिमाग़ और नसों के डॉक्टर', hinglish: 'Dimaag aur nason ke doctor', english: 'Brain & nerve specialist' } },
  Ophthalmologist: { specialist: 'Ophthalmologist', emoji: '👁️', speak_hi: 'आंख के डॉक्टर', local: { hindi: 'आंख के डॉक्टर', hinglish: 'Aankh ke doctor', english: 'Eye specialist' } },
  Urologist: { specialist: 'Urologist', emoji: '💧', speak_hi: 'पेशाब और किडनी के डॉक्टर', local: { hindi: 'पेशाब और किडनी के डॉक्टर', hinglish: 'Peshab aur kidney ke doctor', english: 'Urinary & kidney specialist' } },
  Gynecologist: { specialist: 'Gynecologist', emoji: '🤰', speak_hi: 'महिला रोग डॉक्टर', local: { hindi: 'महिला रोग डॉक्टर (गायनेकोलॉजिस्ट)', hinglish: 'Mahila doctor (Gynae)', english: "Women's health specialist" } },
  Psychiatrist: { specialist: 'Psychiatrist', emoji: '💬', speak_hi: 'मन के डॉक्टर', local: { hindi: 'मन के डॉक्टर (मनोचिकित्सक)', hinglish: 'Mann ke doctor', english: 'Mental health specialist' } },
  Dentist: { specialist: 'Dentist', emoji: '🦷', speak_hi: 'दांतों के डॉक्टर', local: { hindi: 'दांतों के डॉक्टर', hinglish: 'Daant ke doctor', english: 'Dentist' } },
  Pediatrician: { specialist: 'Pediatrician', emoji: '🧸', speak_hi: 'बच्चों के डॉक्टर', local: { hindi: 'बच्चों के डॉक्टर', hinglish: 'Bachchon ke doctor', english: 'Child specialist' } },
  Veterinarian: { specialist: 'Veterinarian', emoji: '🐄', speak_hi: 'जानवरों के डॉक्टर', local: { hindi: 'जानवरों के डॉक्टर (पशु चिकित्सक)', hinglish: 'Jaanwaron ke doctor', english: 'Animal doctor' } },
  Endocrinologist: { specialist: 'Endocrinologist', emoji: '🩸', speak_hi: 'शुगर और थायराइड के डॉक्टर', local: { hindi: 'शुगर-थायराइड के डॉक्टर', hinglish: 'Sugar-thyroid ke doctor', english: 'Diabetes & hormone specialist' } },
  'General Surgeon': { specialist: 'General Surgeon', emoji: '🩻', speak_hi: 'सर्जन', local: { hindi: 'सर्जन', hinglish: 'Surgeon', english: 'General surgeon' } },
  Physiotherapist: { specialist: 'Physiotherapist', emoji: '🤸', speak_hi: 'फिजियोथेरेपिस्ट', local: { hindi: 'फिजियोथेरेपिस्ट', hinglish: 'Physiotherapist', english: 'Physiotherapist' } },
};

/** URL-safe id, used for optional custom icons at /specialties/<slug>.svg */
export const specialtySlug = (s: Specialist) => s.toLowerCase().replace(/[^a-z]+/g, '-');

/** Soft tint per specialty for avatars / tiles. */
export const SPECIALTY_TINT: Record<Specialist, string> = {
  'General Physician': '#e3f4f1', Gastroenterologist: '#fff1e0', 'ENT Specialist': '#e8f0ff', Dermatologist: '#fde8ef',
  Orthopedist: '#eef0f3', Cardiologist: '#ffe5e7', Pulmonologist: '#e4f5fb', Neurologist: '#efe8ff', Ophthalmologist: '#e6f6ea',
  Urologist: '#e5f1ff', Gynecologist: '#fce8f5', Psychiatrist: '#f1eafc', Dentist: '#eaf7f8', Pediatrician: '#fff6db',
  Veterinarian: '#eef6e3', Endocrinologist: '#ffe9e9', 'General Surgeon': '#e9eef6', Physiotherapist: '#e6f7ef',
};

/** Category → specialist. `null` means "decide with context" (see fallbackEngine). */
export const SPECIALTY_MAP: Record<Exclude<Category, 'medication'>, Specialist> = {
  stomach_acidity: 'Gastroenterologist',
  stomach_pain: 'Gastroenterologist',
  ear_pain: 'ENT Specialist',
  ear_ringing: 'ENT Specialist',
  throat_nose: 'ENT Specialist',
  skin_rash: 'Dermatologist',
  skin_itching: 'Dermatologist',
  joint_pain: 'Orthopedist',
  back_pain: 'Orthopedist',
  chest_discomfort: 'Cardiologist',
  breathing_mild: 'Pulmonologist',
  headache_recurring: 'Neurologist',
  dizziness: 'ENT Specialist', // vertigo is usually inner-ear first; neuro if persistent
  eye_problem: 'Ophthalmologist',
  urinary: 'Urologist',
  women_health: 'Gynecologist',
  mental_health: 'Psychiatrist',
  dental: 'Dentist',
  diabetes_thyroid: 'Endocrinologist',
  surgical: 'General Surgeon',
  muscle_sprain: 'Physiotherapist',
  general: 'General Physician',
};

export function normaliseSpecialist(name: string): Specialist {
  const n = name.toLowerCase();
  const direct = (Object.keys(SPECIALIST_INFO) as Specialist[]).find((s) => s.toLowerCase() === n);
  if (direct) return direct;
  if (/dent|tooth|teeth/.test(n)) return 'Dentist';
  if (/vet|animal/.test(n)) return 'Veterinarian';
  if (/pediat|paediat|child/.test(n)) return 'Pediatrician';
  if (/endocr|diabet|thyroid|hormone/.test(n)) return 'Endocrinologist';
  if (/surgeon|surgery/.test(n)) return 'General Surgeon';
  if (/physio/.test(n)) return 'Physiotherapist';
  if (/gastro|stomach|digest/.test(n)) return 'Gastroenterologist';
  if (/ent|otolaryng|ear|nose|throat/.test(n)) return 'ENT Specialist';
  if (/derma|skin/.test(n)) return 'Dermatologist';
  if (/ortho|bone|joint/.test(n)) return 'Orthopedist';
  if (/cardio|heart/.test(n)) return 'Cardiologist';
  if (/pulmo|lung|chest phys|respir/.test(n)) return 'Pulmonologist';
  if (/neuro|brain|nerve/.test(n)) return 'Neurologist';
  if (/ophthal|eye/.test(n)) return 'Ophthalmologist';
  if (/uro|kidney|nephro/.test(n)) return 'Urologist';
  if (/gyn|obstet|women/.test(n)) return 'Gynecologist';
  if (/psych|mental/.test(n)) return 'Psychiatrist';
  return 'General Physician';
}

/** Specialist name in the patient's language ("Pet ke doctor", "வயிறு சிறப்பு மருத்துவர்"). */
export function specialistLocal(spec: Specialist, lang: Language): string {
  if (lang === 'hindi' || lang === 'hinglish' || lang === 'english') return SPECIALIST_INFO[spec].local[lang];
  return regionalSpecialist(lang as RegionalLang, spec);
}
