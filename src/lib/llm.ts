import 'server-only';
import { AnalysisResultSchema, type AnalysisResult, type AnalyzeRequest } from '@/types';
import { detectRedFlags, emergencyMessage } from './redFlagDetector';
import { openRouterModel } from './llmModel';
import { normaliseSpecialist, specialistLocal } from './specialties';

export const SYSTEM_PROMPT = `You are a medical triage ROUTING assistant for Indian patients. You do NOT diagnose.
Input is colloquial speech-to-text in an Indian language (Hindi, Hinglish, English, Bengali, Marathi, Tamil, Telugu,
Gujarati, Kannada, Malayalam or Punjabi) — expect typos and code-switching with English.

Your job:
1. Extract symptoms, body area, duration, severity and current medicines.
2. Pick the ONE most appropriate specialist from this list ONLY:
   General Physician, Gastroenterologist, ENT Specialist, Dermatologist, Orthopedist, Cardiologist,
   Pulmonologist, Neurologist, Ophthalmologist, Urologist, Gynecologist, Psychiatrist,
   Dentist, Pediatrician, Veterinarian, Endocrinologist, General Surgeon, Physiotherapist.
   Who is the patient matters: an animal (cow, buffalo, goat, dog, cat…) → Veterinarian (but "dog bit me" → the human
   needs a General Physician); a child with fever/cough/stomach/skin issues → Pediatrician; teeth/gums → Dentist;
   sugar/diabetes/thyroid → Endocrinologist; piles/hernia/lumps → General Surgeon; sprain/muscle stiffness → Physiotherapist.
3. Explain the choice in plain words in the patient's language (reply_language below).
4. Write a concise clinical-English OPD brief for the doctor.

CRITICAL RULES:
- NEVER name a disease or a diagnosis. NEVER suggest medicines, doses or home remedies.
- Always frame as routing guidance. If unsure or symptoms span several systems → "General Physician".
- Emergency red flags (chest pain/pressure, severe breathlessness, one-sided weakness, facial droop, slurred speech,
  fainting, seizure, heavy bleeding, poisoning, snake bite, self-harm thoughts) → is_emergency=true.
- Colloquialisms: "khatti dakar"=acid reflux, "pet mein jalan"=epigastric burning, "chakkar"=dizziness,
  "kaan mein seeti"=tinnitus, "BP ki goli"=antihypertensive, "sugar ki dawa"=antidiabetic, "kamar dard"=low back pain.
- reply_language "hindi": write reason_local, specialist_local, symptoms_local in Devanagari.
  reply_language "hinglish": write them in Roman Hindi (WhatsApp style). reply_language "english": simple English.
  Any other reply_language: write them in that language's native script, simple everyday words.
- reason_speak: the same reason in Devanagari for hindi/hinglish (read aloud by a Hindi voice); otherwise same as reason_local.
- symptoms_speak: symptoms in Devanagari for hindi/hinglish; otherwise same as symptoms_local.
- If duration is unknown, follow_up_question asks how long (in reply_language). Else if severity unknown, ask how bad. Else null.
- If the text contains NO health complaint, return symptoms: [] (empty).

Respond ONLY with JSON of exactly this shape:
{"detected_language":"english|hindi|hinglish|bengali|marathi|tamil|telugu|gujarati|kannada|malayalam|punjabi","original_transcript":string,"symptoms":[clinical English strings],
"symptoms_local":[string],"symptoms_speak":[string],
"body_area":"head|ear|eye|throat|chest|stomach|skin|bones_joints|urinary|women_health|mind|teeth|child|animal|general|other",
"duration":string|null,"severity":"mild|moderate|severe"|null,"current_meds":[clinical English],"current_meds_local":[as patient said],"unclear_terms":[string],
"follow_up_question":string|null,"is_emergency":boolean,"emergency_reason":string|null,
"specialist":string,"specialist_local":string,"reason_local":string,"reason_speak":string,
"opd_brief_en":{"chief_complaint":string,"duration":string,"severity":string,"current_medications":string,
"patient_own_words":string,"recommended_specialist":string,"disclaimer":"AI-generated routing guidance. Not a diagnosis."}}`;

export type LlmProvider = 'openai' | 'gemini' | 'openrouter';

export function configuredLlm(): LlmProvider | null {
  if (process.env.OPENROUTER_API_KEY?.trim()) return 'openrouter';
  if (process.env.OPENAI_API_KEY?.trim()) return 'openai';
  if (process.env.GEMINI_API_KEY?.trim()) return 'gemini';
  return null;
}

const TIMEOUT_MS = 8000;

let callBudgetMs = TIMEOUT_MS;

async function fetchWithTimeout(url: string, init: RequestInit, ms = TIMEOUT_MS): Promise<Response> {
  ms = Math.min(ms, callBudgetMs);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

function userMessage(req: AnalyzeRequest): string {
  const ctx = req.previous_context ? `\nEarlier context: ${JSON.stringify(req.previous_context)}` : '';
  return `reply_language: ${req.language}\nPatient said: """${req.transcript}"""${ctx}`;
}

async function callOpenAI(req: AnalyzeRequest): Promise<string> {
  const res = await fetchWithTimeout('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      temperature: 0.1,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userMessage(req) },
      ],
    }),
  });
  if (!res.ok) throw new Error(`OpenAI ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? '';
}

/** OpenRouter: one key, many models. Default "openrouter/free" picks a free model automatically. */
async function callOpenRouter(req: AnalyzeRequest): Promise<string> {
  const res = await fetchWithTimeout(
    'https://openrouter.ai/api/v1/chat/completions',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'X-Title': 'SahiDoctor',
      },
      body: JSON.stringify({
        model: openRouterModel(),
        temperature: 0.1,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userMessage(req) },
        ],
      }),
    },
    15000, // free models can be slower
  );
  if (!res.ok) throw new Error(`OpenRouter ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? '';
}

async function callGemini(req: AnalyzeRequest): Promise<string> {
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const res = await fetchWithTimeout(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY ?? '' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts: [{ text: userMessage(req) }] }],
        generationConfig: { temperature: 0.1, responseMimeType: 'application/json' },
      }),
    },
  );
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('') ?? '';
}

export type LlmOutcome =
  | { ok: true; provider: LlmProvider; result: AnalysisResult }
  | { ok: false; provider: LlmProvider; reason: 'no_symptoms' | 'error'; error?: string };

/** LLM analysis with one retry, strict Zod validation and deterministic safety post-processing. */
export async function analyzeWithLlm(req: AnalyzeRequest, provider: LlmProvider): Promise<LlmOutcome> {
  const call = provider === 'openai' ? callOpenAI : provider === 'openrouter' ? callOpenRouter : callGemini;
  let lastErr = '';
  // Hard budget so a slow free model never stalls the patient: retry only if time remains.
  const deadline = Date.now() + (provider === 'openrouter' ? 12000 : 10000);
  for (let attempt = 0; attempt < 2 && deadline - Date.now() > 2500; attempt++) {
    try {
      callBudgetMs = Math.max(1000, deadline - Date.now());
      // the fetch timeout only covers the headers — cap the whole call (incl. reading a slow body) too
      let timer: ReturnType<typeof setTimeout> | undefined;
      const raw = await Promise.race([
        call(req),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error('llm_timeout')), callBudgetMs);
        }),
      ]).finally(() => clearTimeout(timer));
      // free models sometimes wrap JSON in prose or code fences — take the outermost object
      const start = raw.indexOf('{');
      const end = raw.lastIndexOf('}');
      const json = JSON.parse(start >= 0 ? raw.slice(start, end + 1) : raw);
      if (Array.isArray(json.symptoms) && json.symptoms.length === 0 && !json.is_emergency) {
        return { ok: false, provider, reason: 'no_symptoms' };
      }
      json.original_transcript = req.transcript;
      const parsed = AnalysisResultSchema.safeParse(json);
      if (!parsed.success) {
        lastErr = parsed.error.issues.slice(0, 3).map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
        continue;
      }
      return { ok: true, provider, result: enforceSafety(parsed.data, req) };
    } catch (e) {
      lastErr = e instanceof Error ? e.message : String(e);
    }
  }
  return { ok: false, provider, reason: 'error', error: lastErr };
}

/** The model never gets the last word on safety or on the specialist list. */
function enforceSafety(r: AnalysisResult, req: AnalyzeRequest): AnalysisResult {
  const red = detectRedFlags(req.transcript);
  if (red.is_emergency && !r.is_emergency) {
    const msg = emergencyMessage(red, req.language);
    r = { ...r, is_emergency: true, emergency_reason: msg.reason_en, reason_local: msg.text, reason_speak: msg.speak };
  }
  if (!r.is_emergency) {
    const spec = normaliseSpecialist(r.specialist);
    r = {
      ...r,
      specialist: spec,
      specialist_local: r.specialist_local || specialistLocal(spec, req.language),
      opd_brief_en: { ...r.opd_brief_en, recommended_specialist: spec, patient_own_words: req.transcript },
    };
  }
  return { ...r, opd_brief_en: { ...r.opd_brief_en, disclaimer: 'AI-generated routing guidance. Not a diagnosis.' } };
}
