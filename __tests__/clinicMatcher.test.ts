import { describe, expect, it } from 'vitest';
import { bookingLink, DOCTORS, matchDoctors, speaksLanguage } from '@/lib/doctorMatcher';
import { SPECIALISTS } from '@/types';
import { extractDuration, extractSeverity } from '@/lib/extract';

describe('doctor directory + matcher', () => {
  it('every specialty (incl. dental & vet) has 3+ doctors', () => {
    for (const s of SPECIALISTS) expect(DOCTORS.filter((d) => d.specialty === s).length).toBeGreaterThanOrEqual(3);
  });
  it('returns gastro doctors only', () => {
    const m = matchDoctors('Gastroenterologist');
    expect(m.fallbackToGp).toBe(false);
    expect(m.doctors.every((d) => d.specialty === 'Gastroenterologist')).toBe(true);
  });
  it('normalises loose names (ENT, dental, vet)', () => {
    expect(matchDoctors('ENT').doctors[0].specialty).toBe('ENT Specialist');
    expect(matchDoctors('dental surgeon').doctors[0].specialty).toBe('Dentist');
    expect(matchDoctors('vet').doctors[0].specialty).toBe('Veterinarian');
  });
  it('unknown specialty → General Physicians', () => {
    expect(matchDoctors('Astrologer').doctors.every((d) => d.specialty === 'General Physician')).toBe(true);
  });
  it('prefers doctors who speak the patient’s language when distances are close', () => {
    const list = matchDoctors('General Physician', 'tamil').doctors;
    const firstTamil = list.findIndex((d) => speaksLanguage(d, 'tamil'));
    if (firstTamil > 0) expect(list[firstTamil].distance_km - 1.5).toBeLessThanOrEqual(list[0].distance_km);
  });
  it('builds a wa.me booking link with the brief', () => {
    const d = matchDoctors('ENT').doctors[0];
    const link = bookingLink(d, 'Chief complaint: tinnitus');
    expect(link).toMatch(/^https:\/\/wa\.me\/910000\d{6}\?text=/);
    expect(decodeURIComponent(link)).toContain('tinnitus');
  });
});

describe('duration + severity extraction', () => {
  it.each([
    ['teen din se', '3 days'],
    ['तीन दिन से', '3 days'],
    ['do hafte se', '2 weeks'],
    ['ek mahine se', '1 month'],
    ['for 5 days', '5 days'],
    ['kal se', 'since yesterday'],
    ['pichle hafte se', 'since last week'],
    ['saalon se', 'several years'],
  ])('%s → %s', (text, expected) => {
    expect(extractDuration(text)?.text).toBe(expected);
  });
  it('severity', () => {
    expect(extractSeverity('bahut tez dard')).toBe('severe');
    expect(extractSeverity('halka sa dard')).toBe('mild');
    expect(extractSeverity('dard hai')).toBeNull();
  });
});

describe('age is not duration', () => {
  it('skips "6 saal ke bete" and finds "do din se"', () => {
    expect(extractDuration('mere 6 saal ke bete ko do din se bukhar hai')?.text).toBe('2 days');
    expect(extractDuration('my 5 year old son has had fever for 3 days')?.text).toBe('3 days');
  });
});
