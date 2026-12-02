'use client';

import { useState } from 'react';
import type { AnalysisResult, Language } from '@/types';
import { t } from '@/lib/i18n';
import { briefAsText, whatsappShareLink } from '@/lib/brief';
import { ActionTile, BottomBar, Scroll } from './ui';

/** Clinical-English summary the patient shows (or WhatsApps) to the OPD doctor. */
export default function OPDBrief({ lang, result }: { lang: Language; result: AnalysisResult }) {
  const b = result.opd_brief_en;
  const [copied, setCopied] = useState(false);
  const rows: [string, string][] = [
    ['Chief complaint', b.chief_complaint],
    ['Duration', b.duration],
    ['Severity', b.severity],
    ['Current medications', b.current_medications],
    ['Recommended', b.recommended_specialist],
  ];
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(briefAsText(result));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked — share still works */
    }
  };
  return (
    <div className="flex min-h-0 flex-1 flex-col" lang="en">
      <Scroll className="print-area">
        <article className="rounded-xl border border-line bg-white p-4">
          <div className="flex items-center justify-between border-b border-dashed border-line pb-3">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[.14em] text-brand">OPD Brief</p>
              <p className="text-[13px] text-muted">Show this to your doctor</p>
            </div>
            <p className="text-right text-[12px] text-muted">SahiDoctor<br />{new Date().toLocaleDateString('en-IN')}</p>
          </div>
          <dl className="mt-3 space-y-3">
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt className="text-[11px] font-bold uppercase tracking-wide text-muted">{k}</dt>
                <dd className="text-[16px] font-semibold leading-snug">{v}</dd>
              </div>
            ))}
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wide text-muted">Patient&apos;s own words</dt>
              <dd className="mt-1 rounded-2xl bg-canvas px-3 py-2 text-[15px] italic leading-snug">“{b.patient_own_words}”</dd>
            </div>
          </dl>
          <p className="mt-4 text-[12px] font-medium text-muted">⚖️ {b.disclaimer}</p>
        </article>
      </Scroll>
      <BottomBar>
        <div className="flex">
          <ActionTile icon="chat" label={t('share', lang)} href={whatsappShareLink(result)} tone="whatsapp" />
          <ActionTile icon={copied ? 'check' : 'copy'} label={copied ? '✓' : 'Copy'} onClick={copy} />
          <ActionTile icon="print" label="Print" onClick={() => window.print()} />
        </div>
      </BottomBar>
    </div>
  );
}
