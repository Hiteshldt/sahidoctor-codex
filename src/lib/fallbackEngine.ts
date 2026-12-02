import type { AnalysisResult, BodyArea, Language, Specialist } from '@/types';
import { matchGlossary, type Category, type GlossaryHit } from './glossary';
import { detectRedFlags, emergencyMessage } from './redFlagDetector';
import { durationLocal, extractDuration, extractSeverity } from './extract';
import { SPECIALIST_INFO, SPECIALTY_MAP, specialistLocal } from './specialties';
import { tokenize } from './text';
import { detectSubject } from './subject';
import { severityLocal, speakText, t } from './i18n';
import { detectScript, isRegional } from './languages';
import { REASON_TEMPLATE, regionalDuration, type RegionalLang } from './regional';

/**
 * Zero-key, zero-network symptom router.
 *   1. glossary mapping  →  2. red-flag check  →  3. specialty routing + templated brief
 * Runs on the server when no LLM key is set, and in the browser when offline.
 */

const HINDI_MARKERS = new Set(
  tokenize('mein hai dard se ka ki ke aur raha rahi pet sar kaan din hafte bahut nahi takleef jalan', true),
);

const SCRIPT_LANG: Record<string, Language> = {
  beng: 'bengali', guru: 'punjabi', gujr: 'gujarati', taml: 'tamil', telu: 'telugu', knda: 'kannada', mlym: 'malayalam',
};

export function detectLanguage(text: string, hint?: Language): Language {
  const script = detectScript(text);
  if (script === 'deva') return hint === 'marathi' ? 'marathi' : 'hindi';
  if (script !== 'latin') return SCRIPT_LANG[script];
  const tokens = tokenize(text, true);
  const hindiCount = tokens.filter((tk) => HINDI_MARKERS.has(tk)).length;
  return hindiCount >= 2 || (tokens.length > 0 && hindiCount / tokens.length > 0.2) ? 'hinglish' : 'english';
}

const LOCAL_JOIN: Partial<Record<Language, string>> = { hindi: ' और ', hinglish: ' aur ', english: ' and ' };

function listJoin(items: string[], lang: Language): string {
  if (items.length <= 1) return items.join('');
  const join = LOCAL_JOIN[lang];
  if (!join) return items.join(', ');
  return items.slice(0, -1).join(', ') + join + items[items.length - 1];
}

interface Routing {
  specialist: Specialist;
  primary: Category | null;
  ambiguous: boolean;
}

/** Pick a specialist from the matched categories, with a few safety-first context rules. */
export function routeCategories(hits: GlossaryHit[], durationDays: number | null): Routing {
  const symptomHits = hits.filter((h) => h.entry.category !== 'medication');
  if (symptomHits.length === 0) return { specialist: 'General Physician', primary: null, ambiguous: true };

  const scores = new Map<Specialist, { score: number; first: number; cat: Category }>();
  for (const h of symptomHits) {
    const cat = h.entry.category as Exclude<Category, 'medication'>;
    let spec = SPECIALTY_MAP[cat];
    // Short-lived headache → GP first; only persistent (≥ 1 week) headache goes to Neurology.
    if (cat === 'headache_recurring' && (durationDays === null || durationDays < 7)) spec = 'General Physician';
    // Persistent dizziness (> 2 weeks), or dizziness WITH a persistent headache → Neurology
    const persistentHeadache = durationDays !== null && durationDays >= 7 && symptomHits.some((x) => x.entry.category === 'headache_recurring');
    if (cat === 'dizziness' && ((durationDays !== null && durationDays > 14) || persistentHeadache)) spec = 'Neurologist';
    // A cough of < 2 weeks is a GP problem, not a lung specialist one.
    if (h.entry.id === 'cough' && (durationDays === null || durationDays < 14)) spec = 'General Physician';
    // Short sore throat / cold (< 1 week) is a GP visit; persistent ENT complaints go to ENT.
    if (cat === 'throat_nose' && (durationDays === null || durationDays < 7)) spec = 'General Physician';
    const weight = spec === 'General Physician' ? 0.5 : 1; // specific complaints outweigh "fever / tiredness"
    const cur = scores.get(spec);
    if (cur) cur.score += weight;
    else scores.set(spec, { score: weight, first: h.start, cat });
  }

  const ranked = [...scores.entries()].sort((a, b) => b[1].score - a[1].score || a[1].first - b[1].first);
  const [topSpec, top] = ranked[0];
  const runnerUp = ranked[1];
  // Two different specialties tied → don't guess: GP can coordinate.
  if (runnerUp && runnerUp[1].score === top.score && runnerUp[0] !== 'General Physician' && topSpec !== 'General Physician') {
    return { specialist: 'General Physician', primary: top.cat, ambiguous: true };
  }
  return { specialist: topSpec, primary: top.cat, ambiguous: false };
}

/** Specialties a child should see a paediatrician for instead (teeth, eyes, bones stay with their specialist). */
const CHILD_ROUTED = new Set<Specialist>(['General Physician', 'Gastroenterologist', 'Pulmonologist', 'ENT Specialist', 'Dermatologist', 'Neurologist', 'Endocrinologist']);

const ANIMAL_LABEL = { english: "your animal's health", hindi: 'जानवर की सेहत', hinglish: 'jaanwar ki sehat' };

const SEVERITY_EN = { mild: 'Mild', moderate: 'Moderate', severe: 'Severe' } as const;

function capitalise(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function buildReason(
  lang: Language,
  symptomsLocal: string[],
  symptomsHi: string[],
  spec: Specialist,
  ambiguous: boolean,
  meds: string[],
  medsHi: string[],
): { text: string; speak: string } {
  const info = SPECIALIST_INFO[spec];
  if (isRegional(lang)) {
    const tpl = REASON_TEMPLATE[lang as RegionalLang];
    const text = `${symptomsLocal.join(', ')} — ${tpl.reason.replace('{spec}', specialistLocal(spec, lang))}${meds.length ? ' ' + tpl.meds : ''}`;
    return { text, speak: text };
  }
  const hiSym = listJoin(symptomsHi, 'hindi');
  const hiReason = ambiguous
    ? `आपकी तकलीफ़ — ${hiSym} — एक से ज़्यादा अंगों से जुड़ी हो सकती है, इसलिए पहले ${info.speak_hi} को दिखाना सही रहेगा। वह ज़रूरत हो तो सही विशेषज्ञ के पास भेजेंगे।`
    : `${capitalise(hiSym)} की तकलीफ़ आमतौर पर ${info.speak_hi} देखते हैं, इसलिए उन्हें दिखाना सही रहेगा।`;
  const hiMeds = medsHi.length ? ` अपनी दवा (${listJoin(medsHi, 'hindi')}) के बारे में डॉक्टर को ज़रूर बताएं।` : '';

  if (lang === 'hindi') return { text: hiReason + hiMeds, speak: hiReason + hiMeds };

  if (lang === 'hinglish') {
    const sym = listJoin(symptomsLocal, 'hinglish');
    const text = ambiguous
      ? `Aapki takleef — ${sym} — ek se zyada hisson se judi ho sakti hai, isliye pehle ${info.local.hinglish} ko dikhana sahi rahega. Zaroorat ho to woh specialist ke paas bhejenge.`
      : `${capitalise(sym)} ki takleef aam taur par ${info.local.hinglish} dekhte hain, isliye unhe dikhana sahi rahega.`;
    const medsTxt = meds.length ? ` Apni dawa (${listJoin(meds, 'hinglish')}) ke baare mein doctor ko zaroor batayein.` : '';
    return { text: text + medsTxt, speak: hiReason + hiMeds };
  }

  const sym = listJoin(symptomsLocal, 'english');
  const text = ambiguous
    ? `Your symptoms (${sym}) may involve more than one area, so start with a ${spec}. They can refer you to the right specialist if needed.`
    : `${capitalise(sym)} ${symptomsLocal.length > 1 ? 'are' : 'is'} usually looked after by ${/^[AEIOU]/.test(spec) || spec.startsWith('ENT') ? 'an' : 'a'} ${spec}${info.local.english.toLowerCase() === spec.toLowerCase() ? '' : ` (${info.local.english.toLowerCase()})`}, so that is the right doctor to see first.`;
  const medsTxt = meds.length ? ` Tell the doctor about your current medicines (${listJoin(meds, 'english')}).` : '';
  return { text: text + medsTxt, speak: text + medsTxt };
}

function animalReason(lang: Language, sym: string[], symHi: string[]): { text: string; speak: string } {
  const hi = `जानवर की तकलीफ़ (${symHi.join(', ')}) के लिए पशु चिकित्सक को दिखाएं। ज़रूरत हो तो वे घर या फ़ार्म पर भी आ सकते हैं।`;
  if (lang === 'hindi') return { text: hi, speak: hi };
  if (lang === 'hinglish') return { text: `Jaanwar ki takleef (${sym.join(', ')}) ke liye jaanwaron ke doctor (vet) ko dikhayein. Zaroorat ho to woh ghar ya farm par bhi aa sakte hain.`, speak: hi };
  const en = `For your animal (${sym.join(', ')}), see a veterinarian. Many vets also visit homes and farms.`;
  return { text: en, speak: en };
}

export type FallbackOutcome =
  | { ok: true; result: AnalysisResult }
  | { ok: false; reason: 'no_symptoms' };

export function analyzeWithRules(transcript: string, uiLanguage?: Language): FallbackOutcome {
  const text = transcript.trim();
  const detected = detectLanguage(text, uiLanguage);
  // Typed/spoken in a different script than the UI language? Answer in the language they used.
  const lang: Language = uiLanguage && (detected === uiLanguage || !isRegional(detected)) ? uiLanguage : detected;

  // Step 1 — glossary
  const hits = matchGlossary(text);
  const symptomHits = hits.filter((h) => h.entry.category !== 'medication');
  const medHits = hits.filter((h) => h.entry.category === 'medication');

  // Step 2 — red flags (always wins)
  const red = detectRedFlags(text);
  const duration = extractDuration(text);
  const severity = red.is_emergency ? 'severe' : extractSeverity(text);

  const subject = detectSubject(text);
  if (symptomHits.length === 0 && !red.is_emergency && subject !== 'animal') return { ok: false, reason: 'no_symptoms' };

  // Step 3 — routing (who the patient is beats what the symptom is)
  const routing = red.is_emergency
    ? { specialist: 'General Physician' as Specialist, primary: null, ambiguous: false }
    : subject === 'animal'
      ? { specialist: 'Veterinarian' as Specialist, primary: null, ambiguous: false }
      : routeCategories(hits, duration?.days ?? null);
  if (subject === 'child' && CHILD_ROUTED.has(routing.specialist)) {
    routing.specialist = 'Pediatrician';
    routing.ambiguous = false;
  }

  const symptomsEn = symptomHits.map((h) => h.entry.clinical);
  // Regional languages: echo the patient's own words back (native script, zero translation needed).
  // English UI but Hindi/Hinglish speech → echo their own words, not clinical jargon ("pet mein jalan", not "epigastric burning").
  const englishLabel = (h: GlossaryHit) => (detected === 'english' ? h.entry.clinical : detected === 'hindi' ? h.entry.hi : h.entry.hinglish);
  const localOf = (h: GlossaryHit) =>
    lang === 'hindi' ? h.entry.hi : lang === 'hinglish' ? h.entry.hinglish : lang === 'english' ? englishLabel(h) : h.span || h.entry.clinical;
  const symptomsLocal = symptomHits.map(localOf);
  const symptomsHi = isRegional(lang) ? symptomsLocal : symptomHits.map((h) => h.entry.hi);
  if (symptomsLocal.length === 0 && subject === 'animal') {
    // "my dog is not eating" — no human symptom matched; describe it as the animal's health
    const label = ANIMAL_LABEL[lang as keyof typeof ANIMAL_LABEL] ?? text.split(/\s+/).slice(0, 5).join(' ');
    symptomsLocal.push(label);
    if (symptomsHi !== symptomsLocal) symptomsHi.push(lang === 'english' ? label : ANIMAL_LABEL.hindi);
  }
  const medsEn = medHits.map((h) => h.entry.clinical);
  const medsLocal = medHits.map((h) =>
    lang === 'hindi' ? h.entry.hi : isRegional(lang) ? h.span || h.entry.hinglish : lang === 'english' && detected === 'english' ? h.entry.clinical.replace(/\s*\(.*\)$/, '') : h.entry.hinglish,
  );

  const emergency = red.is_emergency ? emergencyMessage(red, lang) : null;
  const reason = emergency
    ? { text: emergency.text, speak: emergency.speak }
    : subject === 'animal' && !isRegional(lang)
      ? animalReason(lang, symptomsLocal, symptomsHi)
      : buildReason(lang, symptomsLocal, symptomsHi, routing.specialist, routing.ambiguous, medsLocal, medHits.map((h) => h.entry.hi));

  const bodyArea: BodyArea = subject === 'animal' ? 'animal' : subject === 'child' ? 'child' : symptomHits[0]?.entry.body_area ?? (red.category === 'cardiac' || red.category === 'breathing' ? 'chest' : 'general');

  const follow_up_question = red.is_emergency ? null : !duration ? t('askDuration', lang) : !severity ? t('askSeverity', lang) : null;

  // Unclear terms: words we didn't map — surfaced only when nothing specific was understood.
  const unclear: string[] = [];
  if (routing.ambiguous && symptomHits.length === 0) unclear.push(text.slice(0, 60));

  const chiefBase = symptomsEn.length
    ? capitalise(listJoin(symptomsEn, 'english'))
    : emergency?.reason_en ?? (subject === 'animal' ? 'Animal health concern' : 'Unspecified complaint');
  const chief = subject === 'animal' ? `Veterinary: ${chiefBase}` : subject === 'child' ? `Child: ${chiefBase}` : chiefBase;

  const result: AnalysisResult = {
    detected_language: detected,
    original_transcript: text,
    symptoms: symptomsEn.length ? symptomsEn : [chief],
    symptoms_local: symptomsLocal.length ? symptomsLocal : [chief],
    symptoms_speak: symptomsHi.length ? symptomsHi : undefined,
    body_area: bodyArea,
    duration: duration?.text ?? null,
    severity,
    current_meds: medsEn,
    current_meds_local: medsLocal,
    unclear_terms: unclear,
    follow_up_question,
    is_emergency: red.is_emergency,
    emergency_reason: emergency?.reason_en ?? null,
    specialist: red.is_emergency ? 'Emergency Department' : routing.specialist,
    specialist_local: red.is_emergency ? `${t('emergencyTitle', lang)} (108 / 112)` : specialistLocal(routing.specialist, lang),
    reason_local: reason.text,
    reason_speak: reason.speak,
    opd_brief_en: {
      chief_complaint: chief,
      duration: duration?.text ? capitalise(duration.text) : 'Not reported',
      severity: severity ? SEVERITY_EN[severity] : 'Not reported',
      current_medications: medsEn.length ? listJoin(medsEn, 'english') : 'None reported',
      patient_own_words: text,
      recommended_specialist: red.is_emergency ? 'Emergency Department — immediate care' : routing.specialist,
      disclaimer: 'AI-generated routing guidance. Not a diagnosis.',
    },
  };
  return { ok: true, result };
}

/** Read-back sentence for the confirmation step. */
/** "I heard: …" — the symptom summary in the patient's language, without the confirmation question. */
export function heardLine(result: AnalysisResult, lang: Language): { text: string; speak: string } {
  const syms = result.symptoms_local?.length ? result.symptoms_local : result.symptoms;
  const symsHi = result.symptoms_speak?.length ? result.symptoms_speak : syms;
  const sev = result.severity ? severityLocal(result.severity, lang) : null;
  const sevHi = result.severity ? severityLocal(result.severity, 'hindi') : null;
  if (isRegional(lang)) {
    const d = regionalDuration(result.duration, lang as RegionalLang);
    const s = `${syms.join(', ')}${d ? ` · ${d}` : ''}${sev ? ` · ${sev}` : ''}.`;
    return { text: s, speak: s };
  }
  if (lang === 'english') {
    const s = `I heard: ${listJoin(syms, 'english')}${result.duration ? `, for ${result.duration}` : ''}${sev ? `, ${sev.toLowerCase()}` : ''}.`;
    return { text: s, speak: s };
  }
  const dRoman = durationLocal(result.duration, 'roman');
  const dHi = durationLocal(result.duration, 'hi');
  const roman = `Maine suna: ${listJoin(syms, 'hinglish')}${dRoman ? `, ${dRoman}` : ''}${sev ? `, ${sev.toLowerCase()}` : ''}.`;
  const deva = `मैंने सुना: ${listJoin(symsHi, 'hindi')}${dHi ? `, ${dHi}` : ''}${sevHi ? `, ${sevHi}` : ''}।`;
  return lang === 'hindi' ? { text: deva, speak: deva } : { text: roman, speak: deva };
}

/** Read-back + "is that right?" in the patient's language. */
export function readBack(result: AnalysisResult, lang: Language): { text: string; speak: string } {
  const h = heardLine(result, lang);
  if (isRegional(lang)) return { text: `${h.text} ${t('confirmTitle', lang)}`, speak: `${h.speak} ${t('confirmTitle', lang)}` };
  if (lang === 'english') return { text: `${h.text} Is that right?`, speak: `${h.speak} Is that right?` };
  return { text: `${h.text} ${lang === 'hindi' ? 'क्या यह सही है?' : 'Kya yeh sahi hai?'}`, speak: `${h.speak} क्या यह सही है?` };
}

export { speakText };
