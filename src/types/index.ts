import { z } from 'zod';

export const LANGUAGES = [
  'english', 'hindi', 'hinglish', 'bengali', 'marathi', 'tamil', 'telugu', 'gujarati', 'kannada', 'malayalam', 'punjabi',
] as const;
export type Language = (typeof LANGUAGES)[number];
export const LanguageSchema = z.enum(LANGUAGES);

export const BODY_AREAS = [
  'head', 'ear', 'eye', 'throat', 'chest',
  'stomach', 'skin', 'bones_joints', 'urinary', 'women_health', 'mind', 'teeth', 'child', 'animal', 'general', 'other',
] as const;
export type BodyArea = (typeof BODY_AREAS)[number];

export const SPECIALISTS = [
  'General Physician', 'Gastroenterologist', 'ENT Specialist', 'Dermatologist',
  'Orthopedist', 'Cardiologist', 'Pulmonologist', 'Neurologist', 'Ophthalmologist',
  'Urologist', 'Gynecologist', 'Psychiatrist', 'Dentist', 'Pediatrician', 'Veterinarian',
  'Endocrinologist', 'General Surgeon', 'Physiotherapist',
] as const;
export type Specialist = (typeof SPECIALISTS)[number];

export const OpdBriefSchema = z.object({
  chief_complaint: z.string(),
  duration: z.string(),
  severity: z.string(),
  current_medications: z.string(),
  patient_own_words: z.string(),
  recommended_specialist: z.string(),
  disclaimer: z.string().default('AI-generated routing guidance. Not a diagnosis.'),
});
export type OpdBrief = z.infer<typeof OpdBriefSchema>;

export const AnalysisResultSchema = z.object({
  detected_language: LanguageSchema,
  original_transcript: z.string(),

  symptoms: z.array(z.string()).min(1),
  body_area: z.enum(BODY_AREAS),
  duration: z.string().nullable(),
  severity: z.enum(['mild', 'moderate', 'severe']).nullable(),
  current_meds: z.array(z.string()),
  /** Medicines as the patient said them ("BP ki goli"), for the read-back. */
  current_meds_local: z.array(z.string()).optional(),

  unclear_terms: z.array(z.string()),
  follow_up_question: z.string().nullable(),

  is_emergency: z.boolean(),
  emergency_reason: z.string().nullable(),

  specialist: z.string(),
  specialist_local: z.string(),
  reason_local: z.string(),
  /** Same explanation in a script the TTS voice pronounces well (Devanagari for Hindi/Hinglish). */
  reason_speak: z.string().optional(),
  /** Symptoms in the patient's language, for the read-back step. */
  symptoms_local: z.array(z.string()).optional(),
  /** Symptoms in Devanagari, for the hi-IN voice. */
  symptoms_speak: z.array(z.string()).optional(),

  opd_brief_en: OpdBriefSchema,
});
export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;

export const DoctorSchema = z.object({
  id: z.string(),
  name: z.string(),
  gender: z.enum(['f', 'm']),
  specialty: z.enum(SPECIALISTS),
  qualification: z.string(),
  experience_years: z.number(),
  languages: z.array(z.string()),
  clinic: z.string(),
  area: z.string(),
  address: z.string(),
  distance_km: z.number(),
  fee_inr: z.number(),
  rating: z.number(),
  reviews: z.number(),
  next_slot: z.string(),
  timings: z.string(),
  phone: z.string(),
  about: z.string(),
  photo: z.string().optional(),
  /** Clinic sessions as [fromHour, toHour) pairs, e.g. [[10, 13], [17, 20]]. Set from the admin panel. */
  hours: z.array(z.tuple([z.number().int().min(0).max(23), z.number().int().min(1).max(24)])).optional(),
  sunday_off: z.boolean().optional(),
});
export type Doctor = z.infer<typeof DoctorSchema>;

export type PaymentMethod = 'upi' | 'card' | 'clinic';

export type BookingStatus = 'confirmed' | 'checked_in' | 'cancelled' | 'completed' | 'no_show';

export interface Booking {
  id: string;
  doctorId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM (24h)
  patientName: string;
  /** who the booking belongs to — the patient app only shows its own user's bookings */
  patientPhone?: string;
  reason?: string;
  fee: number;
  platformFee: number;
  total: number;
  method: PaymentMethod;
  status: BookingStatus;
  createdAt: string;
}

export interface UserAccount {
  name: string;
  phone: string;
}

export const AnalyzeRequestSchema = z.object({
  transcript: z.string().trim().min(2).max(2000),
  language: LanguageSchema,
  previous_context: z
    .object({
      symptoms: z.array(z.string()).optional(),
      duration: z.string().nullable().optional(),
      severity: z.string().nullable().optional(),
    })
    .optional(),
});
export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;

export type Engine = 'openai' | 'gemini' | 'openrouter' | 'rules' | 'rules-offline';

export type AnalyzeResponse =
  | { ok: true; engine: Engine; result: AnalysisResult; note?: string }
  | { ok: false; reason: 'no_symptoms' | 'invalid_request' | 'emergency'; message: string; emergency?: EmergencyCheck };

export interface EmergencyCheck {
  is_emergency: boolean;
  category: EmergencyCategory | null;
  matched: string[];
}

export type EmergencyCategory =
  | 'cardiac' | 'breathing' | 'stroke' | 'unconscious' | 'seizure'
  | 'bleeding' | 'poisoning' | 'mental_health' | 'injury';

export interface HealthInfo {
  llm: 'openai' | 'gemini' | 'openrouter' | null;
  stt: 'sarvam' | 'local-whisper' | 'openai' | 'gemini' | null;
  tts: 'sarvam' | null;
}
