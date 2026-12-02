import { afterEach, describe, expect, it } from 'vitest';
import { ALL_DOCTORS, BASE_DOCTORS, DOCTORS, doctorById, matchDoctors } from '@/lib/doctorMatcher';
import { applyAdmin, EMPTY_ADMIN, mergeDoctors, type AdminData } from '@/lib/store';
import { dayOffKey, doctorHours, isoDate, nextDays, slotKey, slotsFor, timingsText } from '@/lib/slots';
import type { Doctor } from '@/types';

const base = BASE_DOCTORS[0];
const newDoc: Doctor = { ...base, id: 'xtest', name: 'Dr. Test Vet', specialty: 'Veterinarian', reviews: 0, rating: 0, hours: [[9, 11]], sunday_off: false };
const tomorrow = nextDays(2)[1].iso;
const admin = (patch: Partial<AdminData>): AdminData => ({ ...EMPTY_ADMIN, ...patch });

afterEach(() => applyAdmin(EMPTY_ADMIN));

describe('admin overlay', () => {
  it('merges edits and added doctors over the demo directory', () => {
    const all = mergeDoctors(admin({ edits: { [base.id]: { ...base, fee_inr: 999 } }, added: [newDoc] }));
    expect(all).toHaveLength(BASE_DOCTORS.length + 1);
    expect(all.find((d) => d.id === base.id)?.fee_inr).toBe(999);
  });

  it('hidden doctors leave the patient list but still resolve for old bookings', () => {
    applyAdmin(admin({ hidden: [base.id], added: [newDoc] }));
    expect(DOCTORS.some((d) => d.id === base.id)).toBe(false);
    expect(doctorById(base.id)?.name).toBe(base.name);
    expect(ALL_DOCTORS).toHaveLength(BASE_DOCTORS.length + 1);
  });

  it('an added doctor becomes matchable for routing', () => {
    applyAdmin(admin({ added: [newDoc] }));
    expect(matchDoctors('Veterinarian').doctors.map((d) => d.id)).toContain('xtest');
  });

  it('reset restores the demo directory', () => {
    applyAdmin(admin({ hidden: [base.id] }));
    applyAdmin(EMPTY_ADMIN);
    expect(DOCTORS).toHaveLength(BASE_DOCTORS.length);
  });
});

describe('admin hours and blocked slots', () => {
  it('admin hours drive the slot grid', () => {
    expect(doctorHours(newDoc)).toEqual([[9, 11]]);
    expect(slotsFor(newDoc, tomorrow).map((s) => s.time)).toEqual(['09:00', '09:30', '10:00', '10:30']);
  });

  it('a blocked slot is unavailable, a day off has no slots', () => {
    const free = slotsFor(newDoc, tomorrow).find((s) => s.state === 'free')!;
    applyAdmin(admin({ blocked: [slotKey(newDoc.id, tomorrow, free.time)] }));
    const again = slotsFor(newDoc, tomorrow).find((s) => s.time === free.time)!;
    expect(again).toMatchObject({ state: 'blocked', available: false });
    applyAdmin(admin({ blocked: [dayOffKey(newDoc.id, tomorrow)] }));
    expect(slotsFor(newDoc, tomorrow)).toEqual([]);
  });

  it('app bookings show as booked', () => {
    const t = slotsFor(newDoc, tomorrow)[0].time;
    expect(slotsFor(newDoc, tomorrow, new Date(), [slotKey(newDoc.id, tomorrow, t)])[0].state).toBe('booked');
  });

  it('timings text reads like a clinic board', () => {
    expect(timingsText([[10, 13], [17, 20]], true)).toBe('Mon–Sat · 10 AM–1 PM, 5–8 PM');
    expect(timingsText([[9, 11]], false)).toBe('All days · 9–11 AM');
    expect(isoDate(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});
