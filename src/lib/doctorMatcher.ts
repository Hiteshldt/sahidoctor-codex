import doctorsData from '@/data/doctors.json';
import { DoctorSchema, type Doctor, type Language, type Specialist } from '@/types';
import { META } from './languages';
import { normaliseSpecialist } from './specialties';

/** The shipped demo directory. */
export const BASE_DOCTORS: Doctor[] = DoctorSchema.array().parse(doctorsData);

/**
 * Doctors listed in the patient app. Starts as the demo directory; on the client
 * `applyAdmin()` (lib/store.ts) rewrites it in place with admin-panel changes.
 */
export const DOCTORS: Doctor[] = [...BASE_DOCTORS];

/** Every doctor incl. ones the admin hid — so old bookings still resolve. */
export const ALL_DOCTORS: Doctor[] = [...BASE_DOCTORS];

export function doctorById(id: string): Doctor | undefined {
  return ALL_DOCTORS.find((d) => d.id === id);
}

/** English name of the patient's language as doctors list it ("Tamil"); Hinglish → Hindi. */
export function languageName(lang: Language): string {
  return lang === 'hinglish' ? 'Hindi' : META[lang].english;
}

export function speaksLanguage(d: Doctor, lang: Language): boolean {
  return d.languages.includes(languageName(lang));
}

/**
 * Doctors for a specialty, nearest first — but a doctor who speaks the patient's
 * language gets a 1.5 km head start (being understood matters as much as distance).
 */
export function matchDoctors(specialist: string, lang: Language = 'english'): { doctors: Doctor[]; fallbackToGp: boolean } {
  const spec: Specialist = normaliseSpecialist(specialist);
  const rank = (d: Doctor) => d.distance_km - (speaksLanguage(d, lang) ? 1.5 : 0);
  const exact = DOCTORS.filter((d) => d.specialty === spec).sort((a, b) => rank(a) - rank(b));
  if (exact.length) return { doctors: exact, fallbackToGp: false };
  return { doctors: DOCTORS.filter((d) => d.specialty === 'General Physician').sort((a, b) => rank(a) - rank(b)), fallbackToGp: true };
}

export function doctorsBySpecialty(spec: Specialist | 'all', lang: Language): Doctor[] {
  const list = spec === 'all' ? DOCTORS : DOCTORS.filter((d) => d.specialty === spec);
  return [...list].sort((a, b) => a.distance_km - (speaksLanguage(a, lang) ? 1.5 : 0) - (b.distance_km - (speaksLanguage(b, lang) ? 1.5 : 0)));
}

/** Pre-filled WhatsApp booking message (with the OPD brief when we have one). */
export function bookingLink(d: Doctor, briefText?: string): string {
  const msg = `Namaste ${d.name}, I would like an appointment at ${d.clinic}${d.next_slot ? ` (${d.next_slot} if available)` : ''}.${briefText ? `\n\n${briefText}` : ''}`;
  return `https://wa.me/${d.phone.replace(/[^\d]/g, '')}?text=${encodeURIComponent(msg)}`;
}

export function mapsLink(d: Doctor): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${d.clinic} ${d.address}`)}`;
}

export function initials(name: string): string {
  return name.replace(/^Dr\.\s*(\(PT\)\s*)?/, '').split(' ').map((p) => p[0]).slice(0, 2).join('');
}
