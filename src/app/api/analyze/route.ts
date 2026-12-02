import { NextResponse } from 'next/server';
import { AnalyzeRequestSchema, type AnalyzeResponse } from '@/types';
import { analyzeWithRules } from '@/lib/fallbackEngine';
import { analyzeWithLlm, configuredLlm } from '@/lib/llm';
import { detectRedFlags } from '@/lib/redFlagDetector';
import { t } from '@/lib/i18n';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json<AnalyzeResponse>({ ok: false, reason: 'invalid_request', message: 'Body must be JSON' }, { status: 400 });
  }
  const parsed = AnalyzeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json<AnalyzeResponse>(
      { ok: false, reason: 'invalid_request', message: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') },
      { status: 400 },
    );
  }
  const req = parsed.data;

  // Safety gate first — identical to the client-side check, so emergencies never depend on an LLM.
  const red = detectRedFlags(req.transcript);

  // Hybrid: the offline rule engine answers instantly when it is confident;
  // the LLM is only consulted for sentences it can't place (or places ambiguously).
  const fast = analyzeWithRules(req.transcript, req.language);
  // Confident = every word was understood, or there is just one symptom. Several clear symptoms that point
  // to a General Physician (e.g. sore throat + fever) are a confident GP answer, not a reason to wait on an LLM.
  const confident = fast.ok && (fast.result.is_emergency || fast.result.unclear_terms.length === 0 || fast.result.symptoms.length === 1);
  if (red.is_emergency || confident) {
    if (fast.ok) return NextResponse.json<AnalyzeResponse>({ ok: true, engine: 'rules', result: fast.result });
  }

  const provider = configuredLlm();
  let note: string | undefined;
  if (provider) {
    const llm = await analyzeWithLlm(req, provider);
    if (llm.ok) return NextResponse.json<AnalyzeResponse>({ ok: true, engine: provider, result: llm.result });
    if (llm.reason === 'no_symptoms' && !fast.ok) {
      return NextResponse.json<AnalyzeResponse>({ ok: false, reason: 'no_symptoms', message: t('notUnderstood', req.language) });
    }
    console.warn(`[analyze] ${provider} failed, using rule engine:`, llm.error);
  }

  const rules = fast;
  if (!rules.ok) {
    return NextResponse.json<AnalyzeResponse>({ ok: false, reason: 'no_symptoms', message: t('notUnderstood', req.language) });
  }
  return NextResponse.json<AnalyzeResponse>({ ok: true, engine: 'rules', result: rules.result, note });
}
