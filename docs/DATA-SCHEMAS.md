# Data Models & Schemas

---

## Core Analysis Schema (Zod)

```typescript
import { z } from 'zod';

export const AnalysisResultSchema = z.object({
  // Input metadata
  detected_language: z.enum(['hindi', 'hinglish', 'english']),
  original_transcript: z.string(),
  
  // Extracted medical data
  symptoms: z.array(z.string()).min(1),
  body_area: z.enum([
    'head', 'ear', 'eye', 'throat', 'chest', 
    'stomach', 'skin', 'bones_joints', 'general', 'other'
  ]),
  duration: z.string().nullable(),       // "3 din", "2 hafte", null if unknown
  severity: z.enum(['mild', 'moderate', 'severe']).nullable(),
  current_meds: z.array(z.string()),
  
  // AI handling
  unclear_terms: z.array(z.string()),    // Terms the system couldn't map
  follow_up_question: z.string().nullable(), // Next question to ask, if any
  
  // Safety
  is_emergency: z.boolean(),
  emergency_reason: z.string().nullable(),
  
  // Routing result
  specialist: z.string(),                // "Gastroenterologist"
  specialist_local: z.string(),          // "Pet ke doctor"
  reason_local: z.string(),             // Plain Hindi/Hinglish explanation
  
  // OPD Brief
  opd_brief_en: z.object({
    chief_complaint: z.string(),
    duration: z.string(),
    severity: z.string(),
    current_medications: z.string(),
    patient_own_words: z.string(),
    recommended_specialist: z.string(),
    disclaimer: z.string().default('AI-generated routing guidance. Not a diagnosis.'),
  }),
});

export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;
```

---

## Clinic Data Schema

```typescript
export const ClinicSchema = z.object({
  id: z.string(),
  name: z.string(),
  specialty: z.enum([
    'General Physician', 'Gastroenterologist', 'ENT', 
    'Dermatologist', 'Orthopedist', 'Cardiologist',
    'Pulmonologist', 'Neurologist', 'Ophthalmologist',
    'Urologist', 'Gynecologist', 'Psychiatrist'
  ]),
  distance_km: z.number(),
  fee_inr: z.number(),
  phone: z.string(),
  address: z.string(),
  timings: z.string(),
});
```

---

## API Request/Response

```typescript
// POST /api/analyze
export const AnalyzeRequestSchema = z.object({
  transcript: z.string().min(5),
  language: z.enum(['hindi', 'hinglish', 'english']),
  previous_context: z.object({
    symptoms: z.array(z.string()).optional(),
    duration: z.string().nullable().optional(),
    severity: z.string().nullable().optional(),
  }).optional(),
});
```

---

## LLM System Prompt

```
You are a medical triage assistant for Indian patients. Your role is to:
1. Extract symptoms, body area, duration, severity, and current medications
   from colloquial Hindi/Hinglish/English speech
2. Map the symptoms to the most appropriate medical specialist
3. Generate a plain-language explanation in the patient's language
4. Create a concise English OPD summary for doctors

CRITICAL RULES:
- NEVER diagnose a condition or suggest a specific disease name
- NEVER recommend specific medicines or treatments
- NEVER claim certainty — always frame as "routing guidance"
- If symptoms could indicate an emergency (chest pain, breathing difficulty,
  sudden weakness, severe bleeding, seizure, fainting, slurred speech),
  set is_emergency: true
- If you're unsure about the specialist, default to "General Physician"
- Map Indian colloquialisms to clinical descriptions:
  "khatti dakar" = acid reflux
  "chakkar" = dizziness/vertigo
  "kaan mein seeti" = tinnitus

Respond ONLY with valid JSON matching this exact schema:
{
  detected_language, symptoms[], body_area, duration, severity,
  current_meds[], unclear_terms[], follow_up_question,
  is_emergency, emergency_reason,
  specialist, specialist_local, reason_local,
  opd_brief_en: {
    chief_complaint, duration, severity, current_medications,
    patient_own_words, recommended_specialist, disclaimer
  }
}
```

---

## Fallback Rule Engine (No API Key Mode)

Three-step deterministic pipeline:

```
Step 1: GLOSSARY MAPPING
  Input text → Normalize (lowercase, remove punctuation)
  → Match against glossary entries (see MOCK-DATA.md)
  → Extract: symptoms[], body_area, current_meds[]

Step 2: RED-FLAG CHECK
  → Check against emergency keywords (trilingual)
  → If matched: is_emergency = true, return immediately

Step 3: SPECIALTY ROUTING
  → body_area + symptoms[] → lookup in SPECIALTY_MAP
  → If ambiguous or no match: default to "General Physician"
  → Generate template-based reason_local and opd_brief_en
```

---

## Specialty Routing Map (Fallback Engine)

```typescript
const SPECIALTY_MAP: Record<string, { specialist: string; specialist_local: string }> = {
  'stomach_acidity':     { specialist: 'Gastroenterologist', specialist_local: 'Pet ke doctor' },
  'stomach_pain':        { specialist: 'Gastroenterologist', specialist_local: 'Pet ke doctor' },
  'ear_pain':            { specialist: 'ENT Specialist',     specialist_local: 'Kaan-Naak-Gala ke doctor' },
  'ear_ringing':         { specialist: 'ENT Specialist',     specialist_local: 'Kaan-Naak-Gala ke doctor' },
  'skin_rash':           { specialist: 'Dermatologist',      specialist_local: 'Chamdi ke doctor' },
  'skin_itching':        { specialist: 'Dermatologist',      specialist_local: 'Chamdi ke doctor' },
  'joint_pain':          { specialist: 'Orthopedist',        specialist_local: 'Haddi ke doctor' },
  'back_pain':           { specialist: 'Orthopedist',        specialist_local: 'Haddi ke doctor' },
  'chest_discomfort':    { specialist: 'Cardiologist',       specialist_local: 'Dil ke doctor' },
  'breathing_mild':      { specialist: 'Pulmonologist',      specialist_local: 'Phephde ke doctor' },
  'headache_recurring':  { specialist: 'Neurologist',        specialist_local: 'Dimaag ke doctor' },
  'eye_problem':         { specialist: 'Ophthalmologist',    specialist_local: 'Aankh ke doctor' },
  'urinary':             { specialist: 'Urologist',          specialist_local: 'Peshab ke doctor' },
  'general':             { specialist: 'General Physician',  specialist_local: 'General doctor' },
};
```
