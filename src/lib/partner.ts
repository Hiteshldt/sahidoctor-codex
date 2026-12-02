import type { Booking, Doctor } from '@/types';

/**
 * Partner side (doctors, clinic front desk, clinic admins). Prototype auth: pick a
 * profile/clinic + the demo PIN; the session lives in sessionStorage.
 */
export type PartnerRole = 'doctor' | 'frontdesk' | 'admin';

export interface PartnerSession {
  role: PartnerRole;
  /** doctor role: whose workspace */
  doctorId?: string;
  /** front desk / admin: which facility, or 'all' for SahiDoctor ops (admin only) */
  facility?: string;
}

export const PARTNER_PIN = '2468';
const SESSION_KEY = 'sd-partner-session';

export const ROLE_INFO: Record<PartnerRole, { title: string; blurb: string }> = {
  doctor: { title: 'Doctor', blurb: 'Your day’s patients, slots, leave and profile' },
  frontdesk: { title: 'Clinic front desk', blurb: 'Check patients in, book walk-ins, run the queue' },
  admin: { title: 'Clinic admin', blurb: 'Doctors, fees, timings, bookings and payouts' },
};

/** Sahi Care branches are run as one hospital; every other clinic is its own facility. */
export const HOSPITAL = 'Sahi Care Hospitals';
export function facilityOf(d: Doctor): string {
  return d.clinic.startsWith('Sahi Care') ? HOSPITAL : d.clinic;
}

/** Facilities with their doctor count, biggest first. */
export function facilities(all: Doctor[]): { name: string; doctors: number; area: string }[] {
  const map = new Map<string, { name: string; doctors: number; area: string }>();
  for (const d of all) {
    const name = facilityOf(d);
    const f = map.get(name) ?? { name, doctors: 0, area: name === HOSPITAL ? 'Multi-speciality · 12 branches' : d.area };
    f.doctors += 1;
    map.set(name, f);
  }
  return [...map.values()].sort((a, b) => b.doctors - a.doctors || a.name.localeCompare(b.name));
}

/** Which doctors this session may see / manage. */
export function inScope(s: PartnerSession, d: Doctor): boolean {
  if (s.role === 'doctor') return d.id === s.doctorId;
  return s.facility === 'all' || facilityOf(d) === s.facility;
}

export function scopedBookings(s: PartnerSession, bookings: Booking[], all: Doctor[]): Booking[] {
  const ids = new Set(all.filter((d) => inScope(s, d)).map((d) => d.id));
  return bookings.filter((b) => ids.has(b.doctorId));
}

export function loadPartnerSession(): PartnerSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as PartnerSession) : null;
  } catch {
    return null;
  }
}
export function savePartnerSession(s: PartnerSession | null): void {
  if (s) sessionStorage.setItem(SESSION_KEY, JSON.stringify(s));
  else sessionStorage.removeItem(SESSION_KEY);
}
