import { describe, expect, it } from 'vitest';
import { detectRedFlags } from '@/lib/redFlagDetector';

describe('redFlagDetector', () => {
  it.each([
    ['Achanak se chhati mein bahut tez dard ho raha hai aur saans lene mein taklif', 'cardiac'],
    ['seene me dard ho raha hai', 'cardiac'],
    ['अचानक छाती में बहुत तेज़ दर्द हो रहा है', 'cardiac'],
    ['my father had a stroke, slurred speech', 'stroke'],
    ['papa ka muh teda ho gaya aur bol nahi pa rahe', 'stroke'],
    ['bachche ko mirgi ka daura pada', 'seizure'],
    ['wo behosh ho gaya', 'unconscious'],
    ['saans nahi aa rahi', 'breathing'],
    ['I want to end my life', 'mental_health'],
    ['मैं जीना नहीं चाहता', 'mental_health'],
    ['saanp ne kaat liya', 'poisoning'],
  ])('flags "%s" as %s', (text, category) => {
    const r = detectRedFlags(text);
    expect(r.is_emergency).toBe(true);
    expect(r.category).toBe(category);
  });

  it.each([
    'Teen din se khane ke baad pet mein jalan aur khatti dakar aa rahi hai',
    'तीन दिन से पेट में जलन और खट्टी डकार, और बीपी की गोली',
    'baal gir rahe hain',
    'kaan mein seeti bajti hai',
    'I have a mild headache since yesterday',
    'main fit hoon bas khansi hai',
  ])('does not flag benign "%s"', (text) => {
    expect(detectRedFlags(text).is_emergency).toBe(false);
  });
});
