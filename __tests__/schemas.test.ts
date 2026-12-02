import { describe, expect, it } from 'vitest';
import { AnalysisResultSchema, AnalyzeRequestSchema } from '@/types';
import { analyzeWithRules } from '@/lib/fallbackEngine';

const valid = () => {
  const r = analyzeWithRules('do din se kaan mein dard', 'hinglish');
  if (!r.ok) throw new Error();
  return r.result;
};

describe('schemas', () => {
  it('rule-engine output is schema-valid', () => {
    expect(AnalysisResultSchema.safeParse(valid()).success).toBe(true);
  });
  it('missing required field fails', () => {
    const { specialist: _s, ...rest } = valid();
    expect(AnalysisResultSchema.safeParse(rest).success).toBe(false);
  });
  it('invalid enum fails', () => {
    expect(AnalysisResultSchema.safeParse({ ...valid(), body_area: 'elbow' }).success).toBe(false);
    expect(AnalysisResultSchema.safeParse({ ...valid(), severity: 'unbearable' }).success).toBe(false);
  });
  it('request validation', () => {
    expect(AnalyzeRequestSchema.safeParse({ transcript: 'pet dard', language: 'hinglish' }).success).toBe(true);
    expect(AnalyzeRequestSchema.safeParse({ transcript: '', language: 'hinglish' }).success).toBe(false);
    expect(AnalyzeRequestSchema.safeParse({ transcript: 'pet dard', language: 'klingon' }).success).toBe(false);
  });
});
