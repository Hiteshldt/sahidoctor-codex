import type { AnalysisResult } from '@/types';

export function briefAsText(r: AnalysisResult): string {
  const b = r.opd_brief_en;
  return [
    '📋 OPD BRIEF — SahiDoctor',
    `Chief complaint: ${b.chief_complaint}`,
    `Duration: ${b.duration}`,
    `Severity: ${b.severity}`,
    `Current medications: ${b.current_medications}`,
    `Patient's own words: "${b.patient_own_words}"`,
    `Recommended: ${b.recommended_specialist}`,
    `⚖️ ${b.disclaimer}`,
  ].join('\n');
}

export function whatsappShareLink(r: AnalysisResult): string {
  return `https://wa.me/?text=${encodeURIComponent(briefAsText(r))}`;
}
