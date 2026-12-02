'use client';

import type { Doctor, Language } from '@/types';
import { t } from '@/lib/i18n';
import { initials, languageName, speaksLanguage } from '@/lib/doctorMatcher';
import { dayLabel, nextAvailable } from '@/lib/slots';
import { SPECIALTY_TINT, specialistLocal } from '@/lib/specialties';
import { Icon } from './ui';

/** Illustrated portrait (CC0 "Notionists") on the specialty tint; initials if the image fails. */
export function Avatar({ d, size = 56, rounded = 'rounded-2xl' }: { d: Doctor; size?: number; rounded?: string }) {
  return (
    <span
      className={`relative grid shrink-0 place-items-center overflow-hidden ${rounded}`}
      style={{ width: size, height: size, background: SPECIALTY_TINT[d.specialty] }}
      aria-hidden
    >
      <span className="absolute text-brand-dark/50" style={{ fontSize: size * 0.34, fontWeight: 700 }}>{initials(d.name)}</span>
      {d.photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={d.photo} alt="" width={size} height={size} className="relative h-full w-full object-cover" loading="lazy" />
      )}
    </span>
  );
}

/**
 * Doctor row (Apollo-style listing): photo · name · specialty · experience/qualification
 * in the accent colour · clinic and distance — fee and a bordered "Book" action on the right
 * (below on phones). The whole row opens the profile.
 */
export default function DoctorCard({ d, lang, onOpen, showSpecialty = true }: { d: Doctor; lang: Language; onOpen: () => void; showSpecialty?: boolean }) {
  const speaks = lang !== 'english' && speaksLanguage(d, lang);
  const next = nextAvailable(d);
  return (
    <li>
      <button onClick={onOpen} className="group w-full rounded-xl border border-line bg-white p-3 text-left transition hover:border-brand/40 active:bg-canvas sm:p-4">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
          <Avatar d={d} size={64} rounded="rounded-xl" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[16px] font-bold leading-tight">{d.name}</p>
            {showSpecialty && <p className="mt-0.5 text-[13.5px] leading-snug text-ink/80">{specialistLocal(d.specialty, lang)}</p>}
            <p className="mt-1 truncate text-[11.5px] font-bold uppercase tracking-wide text-brand">
              {d.experience_years} {t('years', lang)} · {d.qualification}
            </p>
            <p className="mt-1 flex items-center gap-1 text-[13px] text-muted">
              <Icon name="pin" className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">{d.distance_km} km · {d.clinic}, {d.area}</span>
            </p>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-[12.5px] font-semibold">
              <span className="text-amber-800">{d.reviews ? `★ ${d.rating} (${d.reviews})` : 'New'}</span>
              {speaks && <span className="rounded bg-brand-soft px-1.5 py-0.5 text-[11px] text-brand-dark">{t('speaks', lang)} {languageName(lang)}</span>}
            </p>
          </div>
          <div className="col-span-2 flex items-center gap-3 border-t border-line pt-2.5 sm:col-span-1 sm:flex-col sm:items-end sm:justify-between sm:border-0 sm:pt-0">
            <p className="max-w-[45%] shrink-0 sm:max-w-none sm:text-right">
              <span className="block text-[17px] font-bold leading-tight sm:text-[19px]">₹{d.fee_inr}</span>
            </p>
            <span className="flex min-h-11 flex-1 flex-col items-center justify-center rounded-lg border border-brand/40 bg-brand-soft/40 px-2.5 py-1.5 text-center text-brand-dark transition group-hover:border-brand group-hover:bg-brand-soft sm:w-40 sm:flex-none lg:w-48">
              <span className="text-[13.5px] font-bold leading-tight">{t('bookVisit', lang)}</span>
              <span className="mt-0.5 text-[11px] font-medium leading-tight text-ink/70">{next ? `${dayLabel(next.day)}, ${next.slot.label}` : '—'}</span>
            </span>
          </div>
        </div>
      </button>
    </li>
  );
}
