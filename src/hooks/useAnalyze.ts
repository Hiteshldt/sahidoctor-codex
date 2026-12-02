'use client';

import { useCallback, useState } from 'react';
import type { AnalyzeRequest, AnalyzeResponse } from '@/types';
import { analyzeWithRules } from '@/lib/fallbackEngine';
import { t } from '@/lib/i18n';

/** POST /api/analyze; if the network is down, run the same rule engine right here in the browser. */
export function useAnalyze() {
  const [loading, setLoading] = useState(false);

  const analyze = useCallback(async (req: AnalyzeRequest): Promise<AnalyzeResponse> => {
    setLoading(true);
    try {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new Error('offline');
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 18000); // server gives up on AI at ~12 s and answers with rules
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      const data = (await res.json()) as AnalyzeResponse;
      return data;
    } catch {
      const local = analyzeWithRules(req.transcript, req.language);
      const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
      if (local.ok) return { ok: true, engine: 'rules-offline', result: local.result, note: offline ? t('offline', req.language) : undefined };
      return { ok: false, reason: 'no_symptoms', message: t('notUnderstood', req.language) };
    } finally {
      setLoading(false);
    }
  }, []);

  return { analyze, loading };
}
