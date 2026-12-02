import { describe, expect, it } from 'vitest';
import { DOCTORS } from '@/lib/doctorMatcher';
import { nextAvailable, nextDays, slotsFor, timeLabel } from '@/lib/slots';

const NOW = new Date('2026-11-30T12:10:00');

describe('slots', () => {
  it('formats times', () => {
    expect(timeLabel('17:30')).toBe('5:30 PM');
    expect(timeLabel('09:00')).toBe('9:00 AM');
  });
  it('7 days starting today', () => {
    const d = nextDays(7, NOW);
    expect(d).toHaveLength(7);
    expect(d[0].rel).toBe('today');
    expect(d[0].iso).toBe('2026-11-30');
  });
  it('is deterministic and hides past times today', () => {
    const doc = DOCTORS[0];
    const a = slotsFor(doc, '2026-11-30', NOW);
    expect(slotsFor(doc, '2026-11-30', NOW)).toEqual(a);
    for (const s of a) if (s.time <= '12:25') expect(s.available).toBe(false);
  });
  it('a booked slot becomes unavailable', () => {
    const doc = DOCTORS[1];
    const free = slotsFor(doc, '2026-12-02', NOW).find((s) => s.available)!;
    const after = slotsFor(doc, '2026-12-02', NOW, [`${doc.id}|2026-12-02|${free.time}`]);
    expect(after.find((s) => s.time === free.time)!.available).toBe(false);
  });
  it('every doctor has a free slot within a week', () => {
    for (const d of DOCTORS) expect(nextAvailable(d, NOW)).not.toBeNull();
  });
});
