export const MAX_TRANSCRIPT_LENGTH = 600;

export const languages = {
  en: { name: "English", speech: "en-IN", sample: "I have an itchy rash" },
  hi: { name: "हिन्दी", speech: "hi-IN", sample: "मेरे कान में दर्द है" },
  hinglish: { name: "Hinglish", speech: "hi-IN", sample: "mere daant mein dard hai" },
  ta: { name: "தமிழ்", speech: "ta-IN", sample: "எனக்கு தோல் அரிப்பு உள்ளது" },
  bn: { name: "বাংলা", speech: "bn-IN", sample: "আমার চোখ জ্বালা করছে" },
} as const;

export type Language = keyof typeof languages;
export const specialties = {
  general: { en: "General physician", hi: "सामान्य चिकित्सक", hinglish: "General physician", ta: "பொது மருத்துவர்", bn: "সাধারণ চিকিৎসক" },
  skin: { en: "Dermatology", hi: "त्वचा रोग विशेषज्ञ", hinglish: "Skin specialist", ta: "தோல் மருத்துவம்", bn: "চর্মরোগ বিশেষজ্ঞ" },
  ent: { en: "Ear, nose and throat", hi: "कान, नाक और गला", hinglish: "ENT specialist", ta: "காது, மூக்கு, தொண்டை", bn: "কান, নাক ও গলা" },
  dental: { en: "Dentistry", hi: "दंत चिकित्सक", hinglish: "Dentist", ta: "பல் மருத்துவம்", bn: "দন্ত চিকিৎসা" },
  eye: { en: "Eye care", hi: "नेत्र विशेषज्ञ", hinglish: "Eye specialist", ta: "கண் மருத்துவம்", bn: "চক্ষু বিশেষজ্ঞ" },
} as const;

export type Specialty = keyof typeof specialties;
export type CareResult =
  | { kind: "emergency"; match: string }
  | { kind: "matched"; specialty: Specialty; source: "rules" | "provider"; matches: string[] }
  | { kind: "uncertain"; reason: "empty" | "unmatched" | "ambiguous" };

const emergency = [
  "cannot breathe", "can't breathe", "severe difficulty breathing", "severe chest pain",
  "severe bleeding", "won't wake up", "not breathing",
  "सांस नहीं आ रही", "साँस नहीं आ रही", "सांस नहीं ले पा", "सीने में तेज दर्द", "बेहोश है",
  "saans nahi aa rahi", "saans nahi le pa", "seene mein tez dard", "bahut khoon beh raha",
  "மூச்சு விட முடியவில்லை", "கடுமையான நெஞ்சு வலி", "மயக்கத்தில்",
  "শ্বাস নিতে পারছি না", "তীব্র বুকে ব্যথা", "অজ্ঞান হয়ে গেছে",
];

const phrases: Record<Specialty, readonly string[]> = {
  general: ["fever", "bukhar", "बुखार", "காய்ச்சல்", "জ্বর"],
  skin: ["rash", "itchy skin", "skin itching", "khujli", "खुजली", "चकत्ते", "தோல் அரிப்பு", "ত্বকে চুলকানি"],
  ent: ["ear pain", "earache", "kaan mein dard", "कान में दर्द", "காது வலி", "কানে ব্যথা"],
  dental: ["toothache", "tooth pain", "daant mein dard", "दांत में दर्द", "பல் வலி", "দাঁতে ব্যথা"],
  eye: ["eye irritation", "itchy eyes", "aankh mein jalan", "आंख में जलन", "கண் எரிச்சல்", "চোখ জ্বালা"],
};

function normalize(input: string) {
  return input.normalize("NFKC").toLocaleLowerCase("en-IN")
    .replace(/[’']/g, "")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();
}

function findMatches(normalized: string, candidates: readonly string[]) {
  return candidates.filter((phrase) => normalized.includes(" " + normalize(phrase) + " "));
}

export function routeCare(input: string): CareResult {
  const normalized = normalize(input);
  if (!normalized) return { kind: "uncertain", reason: "empty" };

  const searchable = " " + normalized + " ";
  const [match] = findMatches(searchable, emergency);
  if (match) return { kind: "emergency", match };

  const matches = (Object.keys(phrases) as Specialty[])
    .map((specialty) => ({ specialty, terms: findMatches(searchable, phrases[specialty]) }))
    .filter(({ terms }) => terms.length > 0);
  if (matches.length !== 1) {
    return { kind: "uncertain", reason: matches.length ? "ambiguous" : "unmatched" };
  }

  const [{ specialty, terms }] = matches;
  return { kind: "matched", specialty, source: "rules", matches: terms };
}

export function isSpecialty(value: unknown): value is Specialty {
  return typeof value === "string" && Object.hasOwn(specialties, value);
}

export async function classifyWithConsent(
  transcript: string,
  consent: boolean,
  classify: (transcript: string) => Promise<unknown>,
): Promise<CareResult> {
  const result = routeCare(transcript);
  if (result.kind !== "uncertain" || result.reason === "empty" || !consent) return result;
  try {
    const specialty = await classify(transcript);
    if (isSpecialty(specialty)) return { kind: "matched", specialty, source: "provider", matches: [] };
  } catch {
    // Provider failures leave the deterministic result available.
  }
  return result;
}
