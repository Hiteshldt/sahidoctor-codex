import type { Doctor } from '@/types';

/**
 * Deterministic demo availability: every doctor gets morning and/or evening
 * sessions in 30-minute slots, with ~1 in 3 already taken. Same input → same
 * calendar, so the demo is stable across reloads.
 */
export type SlotState = 'free' | 'booked' | 'taken' | 'blocked' | 'past';

export interface Slot {
  time: string; // "17:30"
  label: string; // "5:30 PM"
  available: boolean;
  /** booked = an app booking, taken = demo "walk-in/phone" booking, blocked = closed by the clinic admin. */
  state: SlotState;
}

/** Slots the clinic admin closed: "doctorId|YYYY-MM-DD|HH:MM", or "doctorId|YYYY-MM-DD|*" for a day off. */
let BLOCKED = new Set<string>();
export function setBlockedSlots(keys: string[]): void {
  BLOCKED = new Set(keys);
}
export const slotKey = (doctorId: string, iso: string, time: string) => `${doctorId}|${iso}|${time}`;
export const dayOffKey = (doctorId: string, iso: string) => `${doctorId}|${iso}|*`;
export function isDayOff(d: Doctor, iso: string): boolean {
  return BLOCKED.has(dayOffKey(d.id, iso));
}

export interface Day {
  iso: string; // 2026-11-30
  weekday: string; // "Mon"
  dayNum: number;
  rel: 'today' | 'tomorrow' | null;
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function isoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function nextDays(n = 7, from = new Date()): Day[] {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i);
    return {
      iso: isoDate(d),
      weekday: d.toLocaleDateString('en-IN', { weekday: 'short' }),
      dayNum: d.getDate(),
      rel: i === 0 ? 'today' : i === 1 ? 'tomorrow' : null,
    };
  });
}

export function timeLabel(t: string): string {
  const [h, m] = t.split(':').map(Number);
  const hh = h % 12 || 12;
  return `${hh}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

/** Clinic sessions: set by the admin, else a stable demo pattern per doctor. */
export function doctorHours(d: Doctor): [number, number][] {
  if (d.hours?.length) return d.hours as [number, number][];
  const v = hash(d.id) % 3;
  if (v === 0) return [[10, 13], [17, 20]]; // morning + evening
  if (v === 1) return [[9, 13]]; // mornings only
  return [[16, 21]]; // evenings only
}

export function isSundayOff(d: Doctor): boolean {
  return d.sunday_off ?? hash(d.id + 'sun') % 2 === 0;
}

function hourText(h: number): string {
  const hh = h % 12 || 12;
  return `${hh} ${h < 12 || h === 24 ? 'AM' : 'PM'}`;
}

/** "Mon–Sat · 10 AM–1 PM, 5–8 PM" */
export function timingsText(hours: [number, number][], sundayOff: boolean): string {
  const parts = hours.map(([a, b]) => {
    const [x, y] = [hourText(a), hourText(b)];
    return x.slice(-2) === y.slice(-2) ? `${x.slice(0, -3)}–${y}` : `${x}–${y}`;
  });
  return `${sundayOff ? 'Mon–Sat' : 'All days'} · ${parts.join(', ')}`;
}

export function slotsFor(d: Doctor, iso: string, now = new Date(), booked: string[] = []): Slot[] {
  const weekday = new Date(`${iso}T00:00:00`).getDay();
  if (weekday === 0 && isSundayOff(d)) return [];
  if (isDayOff(d, iso)) return [];
  const today = iso === isoDate(now);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const out: Slot[] = [];
  for (const [from, to] of doctorHours(d)) {
    for (let m = from * 60; m < to * 60; m += 30) {
      const time = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
      const key = slotKey(d.id, iso, time);
      const state: SlotState = booked.includes(key)
        ? 'booked'
        : hash(key) % 3 === 0
          ? 'taken'
          : today && m <= nowMin + 15
            ? 'past'
            : BLOCKED.has(key)
              ? 'blocked'
              : 'free';
      out.push({ time, label: timeLabel(time), available: state === 'free', state });
    }
  }
  return out;
}

/** First free slot in the next week, e.g. "Today · 5:30 PM". */
export function nextAvailable(d: Doctor, now = new Date()): { day: Day; slot: Slot } | null {
  for (const day of nextDays(7, now)) {
    const slot = slotsFor(d, day.iso, now).find((s) => s.available);
    if (slot) return { day, slot };
  }
  return null;
}

export function dayLabel(day: Day): string {
  return day.rel === 'today' ? 'Today' : day.rel === 'tomorrow' ? 'Tomorrow' : `${day.weekday} ${day.dayNum}`;
}

export const PLATFORM_FEE = 19;
