import { describe, expect, it } from 'vitest';
import { BASE_DOCTORS } from '@/lib/doctorMatcher';
import { facilities, facilityOf, HOSPITAL, inScope, scopedBookings } from '@/lib/partner';
import type { Booking } from '@/types';

const booking = (doctorId: string): Booking => ({
  id: doctorId, doctorId, date: '2026-12-01', time: '10:00', patientName: 'P', fee: 300, platformFee: 19, total: 319, method: 'upi', status: 'confirmed', createdAt: '',
});

describe('partner roles', () => {
  it('groups Sahi Care branches into one hospital, listed first', () => {
    const f = facilities(BASE_DOCTORS);
    expect(f[0].name).toBe(HOSPITAL);
    expect(f[0].doctors).toBeGreaterThan(10);
    expect(f.reduce((s, x) => s + x.doctors, 0)).toBe(BASE_DOCTORS.length);
  });

  it('a doctor only sees themself', () => {
    const me = BASE_DOCTORS[0];
    expect(BASE_DOCTORS.filter((d) => inScope({ role: 'doctor', doctorId: me.id }, d))).toEqual([me]);
  });

  it('front desk sees its own facility; platform admin sees everyone', () => {
    const hosp = BASE_DOCTORS.filter((d) => inScope({ role: 'frontdesk', facility: HOSPITAL }, d));
    expect(hosp.every((d) => facilityOf(d) === HOSPITAL)).toBe(true);
    expect(BASE_DOCTORS.filter((d) => inScope({ role: 'admin', facility: 'all' }, d))).toHaveLength(BASE_DOCTORS.length);
  });

  it('bookings are scoped to the session’s doctors', () => {
    const [a, b] = BASE_DOCTORS;
    const out = scopedBookings({ role: 'doctor', doctorId: a.id }, [booking(a.id), booking(b.id)], BASE_DOCTORS);
    expect(out.map((x) => x.doctorId)).toEqual([a.id]);
  });
});
