'use client';

import type { AnalysisResult, Doctor, Language } from '@/types';
import { t } from '@/lib/i18n';
import { matchDoctors } from '@/lib/doctorMatcher';
import { briefAsText, whatsappShareLink } from '@/lib/brief';
import { normaliseSpecialist } from '@/lib/specialties';
import DoctorCard from './DoctorCard';
import SpecialtyIcon from './SpecialtyIcon';
import { ActionTile, BottomBar, IconButton, Scroll, SectionHeader } from './ui';

interface Props {
  lang: Language;
  result: AnalysisResult;
  speaking: boolean;
  onReplay: () => void;
  onBrief: () => void;
  onReset: () => void;
  onOpenDoctor: (d: Doctor) => void;
  onSeeAll: () => void;
}

/** The answer: which kind of doctor, why — and the actual doctors near you. */
export default function ResultScreen({ lang, result, speaking, onReplay, onBrief, onReset, onOpenDoctor, onSeeAll }: Props) {
  const spec = normaliseSpecialist(result.specialist);
  const { doctors } = matchDoctors(spec, lang);
  const brief = briefAsText(result);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Scroll>
        {/* which doctor + why */}
        <section className="rounded-xl border border-brand/15 bg-brand-soft/35 p-4">
          <div className="flex items-center gap-3">
            <SpecialtyIcon spec={spec} size={56} />
            <div className="min-w-0 flex-1">
              <p className="text-[11.5px] font-bold uppercase tracking-[.08em] text-brand">{t('youShouldSee', lang)}</p>
              <h1 className="text-[22px] font-bold leading-tight">{result.specialist_local}</h1>
              {result.specialist_local !== spec && <p className="text-[13px] text-muted">{spec}</p>}
            </div>
            <IconButton icon="speaker" label="Listen again" active={speaking} onClick={onReplay} className="shrink-0" />
          </div>
          <p className="mt-3 text-[15px] leading-relaxed text-ink/80">{result.reason_local}</p>
          <p className="mt-2 text-[12px] text-muted">⚖️ {t('disclaimer', lang)}</p>
        </section>

        {/* the doctors */}
        <div className="mt-4">
          <SectionHeader title={t('doctorsNear', lang)} action={t('all', lang)} onAction={onSeeAll} />
        </div>
        <ul className="flex flex-col gap-2.5">
          {doctors.map((d) => <DoctorCard key={d.id} d={d} lang={lang} onOpen={() => onOpenDoctor(d)} />)}
        </ul>
      </Scroll>

      <BottomBar>
        <div className="flex">
          <ActionTile icon="doc" label={t('brief', lang)} onClick={onBrief} tone="brand" />
          <ActionTile icon="share" label={t('share', lang)} href={whatsappShareLink(result)} tone="whatsapp" />
          <ActionTile icon="restart" label={t('newQuestion', lang)} onClick={onReset} />
        </div>
      </BottomBar>
    </div>
  );
}
