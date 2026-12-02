import { describe, expect, it } from 'vitest';
import { lookupTerm, matchGlossary } from '@/lib/glossary';
import { phoneticKey, tokenize, transliterate } from '@/lib/text';

describe('glossary + Indic normalisation', () => {
  it('maps colloquial terms', () => {
    expect(lookupTerm('khatti dakar')?.clinical).toBe('acid reflux / sour belching');
    expect(lookupTerm('chakkar')?.clinical).toMatch(/dizziness/);
    expect(lookupTerm('kaan mein seeti')?.clinical).toMatch(/tinnitus/);
    expect(lookupTerm('BP ki goli')?.category).toBe('medication');
  });

  it('returns null for unknown terms', () => {
    expect(lookupTerm('cricket match')).toBeNull();
  });

  it('tolerates spelling variants', () => {
    expect(phoneticKey('chhaati')).toBe(phoneticKey('chati'));
    expect(phoneticKey('khatti')).toBe(phoneticKey('khaTTi'.toLowerCase()));
    expect(phoneticKey('zyada')).toBe(phoneticKey('jyaada'));
    expect(lookupTerm('khaatti dakaar')?.id).toBe('acid_reflux');
  });

  it('transliterates Devanagari with schwa deletion', () => {
    expect(transliterate('दर्द')).toBe('dard');
    expect(transliterate('जलन')).toBe('jalan');
    expect(transliterate('तकलीफ़')).toBe('takleef');
    expect(transliterate('धड़कन')).toBe('dharkan');
    expect(transliterate('और')).toBe('aur');
  });

  it('matches phrases with words in between', () => {
    const ids = matchGlossary('ghutne mein bahut zyada dard rehta hai').map((h) => h.entry.id);
    expect(ids).toContain('knee_pain');
  });

  it('does not confuse khane (food) with kaan (ear)', () => {
    const ids = matchGlossary('khane ke baad pet mein dard').map((h) => h.entry.id);
    expect(ids).toEqual(['abdominal_pain']);
  });

  it('tokenizer drops filler words', () => {
    expect(tokenize('mujhe pet mein dard hai')).toEqual(['pet', 'dard']);
  });
});

describe('cross-script collisions', () => {
  it('Hindi "khatti dakar" does not match Tamil கட்டி (lump)', () => {
    const ids = matchGlossary('khatti dakar aa rahi hai').map((h) => h.entry.id);
    expect(ids).toEqual(['acid_reflux']);
  });
  it('Tamil கட்டி still matches in Tamil text', () => {
    expect(matchGlossary('கழுத்தில் கட்டி').map((h) => h.entry.id)).toContain('lump');
  });
});
