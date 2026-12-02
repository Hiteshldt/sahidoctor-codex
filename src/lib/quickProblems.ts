import type { Language } from '@/types';
import { isRegional } from './languages';
import { GRID_REGIONAL, type RegionalLang } from './regional';

/** Common problems: one-tap starters on Home and suggestion chips in the conversation. */
type Trio = Record<'english' | 'hindi' | 'hinglish', string>;
export const QUICK: { id: string; icon: string; grid?: string; label: Trio; phrase: Trio }[] = [
  { id: 'fever', icon: 'fever', grid: 'fever', label: { english: 'Fever', hindi: 'बुखार', hinglish: 'Bukhar' }, phrase: { english: 'fever', hindi: 'बुखार', hinglish: 'bukhar' } },
  { id: 'stomach', icon: 'stomach', grid: 'stomach', label: { english: 'Stomach pain', hindi: 'पेट दर्द', hinglish: 'Pet dard' }, phrase: { english: 'stomach pain', hindi: 'पेट में दर्द', hinglish: 'pet mein dard' } },
  { id: 'tooth', icon: 'tooth', label: { english: 'Toothache', hindi: 'दांत दर्द', hinglish: 'Daant dard' }, phrase: { english: 'toothache', hindi: 'दांत में दर्द', hinglish: 'daant mein dard' } },
  { id: 'head', icon: 'head', grid: 'head', label: { english: 'Headache', hindi: 'सिर दर्द', hinglish: 'Sar dard' }, phrase: { english: 'headache', hindi: 'सिर में दर्द', hinglish: 'sar dard' } },
  { id: 'skin', icon: 'skin', grid: 'skin', label: { english: 'Skin rash', hindi: 'खुजली', hinglish: 'Khujli' }, phrase: { english: 'itching and rash', hindi: 'खुजली और दाने', hinglish: 'khujli aur daane' } },
  { id: 'cough', icon: 'cough', grid: 'chest', label: { english: 'Cough', hindi: 'खांसी', hinglish: 'Khansi' }, phrase: { english: 'cough', hindi: 'खांसी', hinglish: 'khansi' } },
  { id: 'animal', icon: 'animal', label: { english: 'Sick animal', hindi: 'बीमार पशु', hinglish: 'Bimaar pashu' }, phrase: { english: 'my cow is sick', hindi: 'मेरी गाय बीमार है', hinglish: 'meri gaay bimaar hai' } },
];


/** [label, phrase to send] in the patient's language (regional languages use the body-area grid words). */
export function quickLabel(q: (typeof QUICK)[number], lang: Language): [string, string] {
  if (isRegional(lang) && q.grid) return GRID_REGIONAL[lang as RegionalLang][q.grid] as [string, string];
  const l = (isRegional(lang) ? 'english' : lang) as keyof Trio;
  return [q.label[l], q.phrase[l]];
}
