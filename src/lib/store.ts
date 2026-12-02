import { DoctorSchema, type Booking, type Doctor, type UserAccount } from '@/types';
import { ALL_DOCTORS, BASE_DOCTORS, DOCTORS } from './doctorMatcher';
import { setBlockedSlots } from './slots';

/**
 * Prototype persistence: the patient app and the clinic admin panel share the
 * browser's localStorage (open both in one browser to see changes flow across).
 * A production build would put these behind an API + database.
 */
export const USER_KEY = 'sd-user';
export const BOOKINGS_KEY = 'sd-bookings';
export const ADMIN_KEY = 'sd-admin';
export const ADMIN_SESSION_KEY = 'sd-admin-session';
export const ADMIN_EVENT = 'sd-admin-change';
/** Demo staff PIN, shown on the login screen. */
export const ADMIN_PIN = '2468';

export interface AdminData {
  /** Full replacement profiles for demo doctors the admin edited. */
  edits: Record<string, Doctor>;
  /** Doctors the admin added. */
  added: Doctor[];
  /** Doctor ids not listed in the patient app. */
  hidden: string[];
  /** Closed slots / days off (see slots.ts key format). */
  blocked: string[];
}

export const EMPTY_ADMIN: AdminData = { edits: {}, added: [], hidden: [], blocked: [] };

function read<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function loadAdmin(): AdminData {
  const a = read<Partial<AdminData>>(ADMIN_KEY, {});
  const valid = (d: unknown): d is Doctor => DoctorSchema.safeParse(d).success;
  return {
    edits: Object.fromEntries(Object.entries(a.edits ?? {}).filter(([, d]) => valid(d))),
    added: (a.added ?? []).filter(valid),
    hidden: Array.isArray(a.hidden) ? a.hidden : [],
    blocked: Array.isArray(a.blocked) ? a.blocked : [],
  };
}

/** Demo directory + admin edits + admin-added doctors (hidden ones included). */
export function mergeDoctors(a: AdminData, base: Doctor[] = BASE_DOCTORS): Doctor[] {
  return [...base.map((d) => a.edits[d.id] ?? d), ...a.added];
}

/** Rewrite the shared doctor lists + blocked slots in place, so every screen sees admin changes. */
export function applyAdmin(a: AdminData): void {
  const all = mergeDoctors(a);
  ALL_DOCTORS.splice(0, ALL_DOCTORS.length, ...all);
  DOCTORS.splice(0, DOCTORS.length, ...all.filter((d) => !a.hidden.includes(d.id)));
  setBlockedSlots(a.blocked);
}

export function saveAdmin(a: AdminData): void {
  localStorage.setItem(ADMIN_KEY, JSON.stringify(a));
  applyAdmin(a);
  window.dispatchEvent(new Event(ADMIN_EVENT));
}

export function resetAdmin(): void {
  localStorage.removeItem(ADMIN_KEY);
  applyAdmin(EMPTY_ADMIN);
  window.dispatchEvent(new Event(ADMIN_EVENT));
}

export function readBookings(): Booking[] {
  const b = read<Booking[]>(BOOKINGS_KEY, []);
  return Array.isArray(b) ? b : [];
}

export function writeBookings(b: Booking[]): void {
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(b));
}

/**
 * The bookings a patient sees: their own (matched by phone). Older demo bookings with no phone
 * count as theirs unless they're clinic walk-ins (ids starting "WK").
 */
export function ownBookings(all: Booking[], user: UserAccount | null): Booking[] {
  if (!user) return [];
  return all.filter((b) => (b.patientPhone ? b.patientPhone === user.phone : !b.id.startsWith('WK')));
}
