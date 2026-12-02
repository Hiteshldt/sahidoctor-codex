import { describe, expect, it } from 'vitest';
import { ownBookings } from '@/lib/store';
import type { Booking } from '@/types';

const b = (id: string, patientPhone?: string): Booking => ({
  id, doctorId: 'd1', date: '2026-12-01', time: '10:00', patientName: 'X', patientPhone,
  fee: 500, platformFee: 19, total: 519, method: 'upi', status: 'confirmed', createdAt: '2026-11-30T10:00:00Z',
});

describe('patient bookings', () => {
  const all = [b('SD1', '9000000001'), b('SD2', '9000000002'), b('WK1', '9876543210'), b('SDOLD'), b('WKOLD')];

  it('shows only the signed-in patient’s own bookings', () => {
    expect(ownBookings(all, { name: 'A', phone: '9000000001' }).map((x) => x.id)).toEqual(['SD1', 'SDOLD']);
  });

  it('never shows clinic walk-ins of other people', () => {
    expect(ownBookings(all, { name: 'B', phone: '9000000002' }).map((x) => x.id)).not.toContain('WK1');
  });

  it('a walk-in made with the patient’s own number is theirs', () => {
    expect(ownBookings(all, { name: 'C', phone: '9876543210' }).map((x) => x.id)).toContain('WK1');
  });

  it('nothing when signed out', () => {
    expect(ownBookings(all, null)).toEqual([]);
  });
});

import { followLanguage } from '@/lib/languages';

describe('conversation language switching', () => {
  it('a single romanised word never flips a Hinglish chat to English', () => {
    expect(followLanguage('bukhar', 'hinglish', 'english')).toBe('hinglish');
    expect(followLanguage('khansi', 'hinglish', 'english')).toBe('hinglish');
  });
  it('a full sentence in another language switches', () => {
    expect(followLanguage('my tooth hurts badly', 'hinglish', 'english')).toBe('english');
    expect(followLanguage('teen din se pet mein dard', 'english', 'hinglish')).toBe('hinglish');
  });
  it('a non-Latin script switches even if short', () => {
    expect(followLanguage('बुखार', 'english', 'hindi')).toBe('hindi');
    expect(followLanguage('காய்ச்சல்', 'hinglish', 'tamil')).toBe('tamil');
  });
});

import { openRouterModel } from '@/lib/llmModel';

describe('OpenRouter model guard', () => {
  it('defaults to the free router', () => expect(openRouterModel({})).toBe('openrouter/free'));
  it('keeps free models', () => expect(openRouterModel({ OPENROUTER_MODEL: 'meta-llama/llama-3.3-70b-instruct:free' })).toBe('meta-llama/llama-3.3-70b-instruct:free'));
  it('never uses a paid model unless explicitly allowed', () => {
    expect(openRouterModel({ OPENROUTER_MODEL: 'openai/gpt-4o' })).toBe('openrouter/free');
    expect(openRouterModel({ OPENROUTER_MODEL: 'openai/gpt-4o', OPENROUTER_ALLOW_PAID: '1' })).toBe('openai/gpt-4o');
  });
});
