'use client';

import { useMemo, type Dispatch, type SetStateAction } from 'react';
import { SPECIALISTS, type Doctor, type Language, type Specialist } from '@/types';
import { t } from '@/lib/i18n';
import { DOCTORS, languageName, speaksLanguage } from '@/lib/doctorMatcher';
import { isoDate, nextAvailable } from '@/lib/slots';
import { specialistLocal } from '@/lib/specialties';
import DoctorCard from './DoctorCard';
import SpecialtyIcon from './SpecialtyIcon';
import { Icon, PageHeader, Scroll } from './ui';

type Sort = 'near' | 'rating' | 'fee';
type Fee = 'any' | 'low' | 'mid' | 'high';
export interface DoctorFilters {
  cat: Specialist | 'all';
  q: string;
  sort: Sort;
  fee: Fee;
  todayOnly: boolean;
  myLang: boolean;
}

export const DEFAULT_DOCTOR_FILTERS: DoctorFilters = { cat: 'all', q: '', sort: 'near', fee: 'any', todayOnly: false, myLang: false };

const FEES: [Fee, string][] = [
  ['any', ''],
  ['low', 'Up to ₹300'],
  ['mid', '₹300 – ₹600'],
  ['high', 'Above ₹600'],
];
const feeOk = (f: Fee, n: number) => f === 'any' || (f === 'low' ? n <= 300 : f === 'mid' ? n > 300 && n <= 600 : n > 600);

/**
 * Find doctors. Desktop: filter sidebar + listing (Apollo-style). Phone: search,
 * compact specialty chips, one row of sort/filter controls, then the list.
 */
export default function DoctorsScreen({ lang, filters, onFilters, onOpen }: { lang: Language; filters: DoctorFilters; onFilters: Dispatch<SetStateAction<DoctorFilters>>; onOpen: (d: Doctor) => void }) {
  const { cat, q, sort, fee, todayOnly, myLang } = filters;
  const today = isoDate(new Date());

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let out = DOCTORS.filter((d) => (cat === 'all' || d.specialty === cat) && feeOk(fee, d.fee_inr));
    if (needle) out = out.filter((d) => `${d.name} ${d.clinic} ${d.area} ${d.specialty} ${specialistLocal(d.specialty, lang)}`.toLowerCase().includes(needle));
    if (todayOnly) out = out.filter((d) => nextAvailable(d)?.day.iso === today);
    if (myLang) out = out.filter((d) => speaksLanguage(d, lang));
    const key = (d: Doctor) => (sort === 'near' ? d.distance_km : sort === 'fee' ? d.fee_inr : -d.rating);
    return [...out].sort((a, b) => key(a) - key(b));
  }, [cat, q, fee, todayOnly, myLang, sort, lang, today]);

  const filtered = cat !== 'all' || fee !== 'any' || todayOnly || myLang || !!q;
  const update = (change: Partial<DoctorFilters>) => onFilters((previous) => ({ ...previous, ...change }));
  const clear = () => onFilters((previous) => ({ ...DEFAULT_DOCTOR_FILTERS, sort: previous.sort }));
  const sortLabel: Record<Sort, string> = { near: t('nearest', lang), rating: t('topRated', lang), fee: t('lowestFee', lang) };
  const heading = cat === 'all' ? t('findDoctors', lang) : specialistLocal(cat, lang);
  const countLabel = lang === 'english' && list.length === 1 ? 'doctor' : t('doctors', lang).toLowerCase();
  const chip = (on: boolean) => `inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-[13px] font-semibold transition active:scale-95 ${on ? 'border-brand/40 bg-brand-soft text-brand-dark' : 'border-line bg-white'}`;

  const check = (on: boolean, label: string, toggle: () => void) => (
    <label className="flex cursor-pointer items-center gap-2.5 py-1.5 text-[14px]">
      <input type="checkbox" checked={on} onChange={toggle} className="h-4 w-4 accent-[#0e7c70]" /> {label}
    </label>
  );
  const radio = (name: string, on: boolean, label: string, pick: () => void) => (
    <label key={label} className="flex cursor-pointer items-center gap-2.5 py-1.5 text-[14px]">
      <input type="radio" name={name} checked={on} onChange={pick} className="h-4 w-4 accent-[#0e7c70]" /> {label}
    </label>
  );

  return (
    <Scroll>
      <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-5">
        {/* ── desktop filter sidebar ── */}
        <aside className="hidden lg:block">
          <div className="sticky top-0 space-y-4 rounded-xl border border-line bg-white p-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-bold">{t('filters', lang)}</h2>
              {filtered && <button onClick={clear} className="text-[13px] font-semibold text-brand">{t('clearAll', lang)}</button>}
            </div>
            <section>
              <h3 className="mb-1.5 text-[12px] font-bold uppercase tracking-wide text-muted">{t('specialty', lang)}</h3>
              <ul className="no-scrollbar max-h-[300px] space-y-0.5 overflow-y-auto rounded-xl border border-line p-1.5">
                {(['all', ...SPECIALISTS] as const).map((s) => (
                  <li key={s}>
                    <button onClick={() => update({ cat: s })} aria-pressed={s === cat} className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-[13.5px] ${s === cat ? 'bg-brand-soft font-bold text-brand-dark' : 'hover:bg-canvas'}`}>
                      {s === 'all' ? <span className="grid h-7 w-7 place-items-center rounded-lg bg-canvas text-[13px] text-brand">✦</span> : <SpecialtyIcon spec={s} size={28} className="!rounded-lg" />}
                      <span className="truncate">{s === 'all' ? t('all', lang) : specialistLocal(s, lang)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h3 className="mb-1 text-[12px] font-bold uppercase tracking-wide text-muted">{t('feeRange', lang)}</h3>
              {FEES.map(([f, label]) => radio('fee', fee === f, label || t('anyFee', lang), () => update({ fee: f })))}
            </section>
            <section>
              {check(todayOnly, t('availableToday', lang), () => update({ todayOnly: !todayOnly }))}
              {lang !== 'english' && check(myLang, `${t('speaks', lang)} ${languageName(lang)}`, () => update({ myLang: !myLang }))}
            </section>
          </div>
        </aside>

        <div className="min-w-0">
          {/* ── phone controls ── */}
          <div className="lg:hidden">
            <div className="flex h-12 items-center gap-2 rounded-xl border border-line bg-canvas px-3.5 focus-within:border-brand focus-within:bg-white">
              <Icon name="search" className="h-[18px] w-[18px] text-muted" />
              <input aria-label={t('searchDoctors', lang)} value={q} onChange={(e) => update({ q: e.target.value })} placeholder={t('searchDoctors', lang)} className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted" />
              {q && <button onClick={() => update({ q: '' })} aria-label={t('clearSearch', lang)} className="-mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-md"><Icon name="close" className="h-4 w-4 text-muted" /></button>}
            </div>
            <div className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 py-0.5">
              {(['all', ...SPECIALISTS] as const).map((s) => (
                <button key={s} onClick={() => update({ cat: s })} aria-pressed={s === cat} className={`${chip(s === cat)} !rounded-full !pl-1.5`}>
                  {s === 'all' ? <span className="grid h-7 w-7 place-items-center rounded-full bg-canvas text-[12px] text-brand">✦</span> : <SpecialtyIcon spec={s} size={28} className="!rounded-full" />}
                  {s === 'all' ? t('all', lang) : specialistLocal(s, lang)}
                </button>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <label className={`${chip(sort !== 'near')} relative pr-7 focus-within:ring-2 focus-within:ring-brand/40`}>
                <Icon name="sliders" className="h-3.5 w-3.5" /> {sortLabel[sort]}
                <Icon name="down" className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-muted" />
                <select value={sort} onChange={(e) => update({ sort: e.target.value as Sort })} className="absolute inset-0 w-full opacity-0" aria-label={t('sortBy', lang)}>
                  {(['near', 'rating', 'fee'] as Sort[]).map((s) => <option key={s} value={s}>{sortLabel[s]}</option>)}
                </select>
              </label>
              <label className={`${chip(fee !== 'any')} relative pr-7 focus-within:ring-2 focus-within:ring-brand/40`}>
                ₹ {fee === 'any' ? t('feeRange', lang) : FEES.find(([f]) => f === fee)![1]}
                <Icon name="down" className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-muted" />
                <select value={fee} onChange={(e) => update({ fee: e.target.value as Fee })} className="absolute inset-0 w-full opacity-0" aria-label={t('feeRange', lang)}>
                  {FEES.map(([f, label]) => <option key={f} value={f}>{label || t('anyFee', lang)}</option>)}
                </select>
              </label>
              <button onClick={() => update({ todayOnly: !todayOnly })} aria-pressed={todayOnly} className={chip(todayOnly)}><Icon name="calendar" className="h-3.5 w-3.5" /> {t('availableToday', lang)}</button>
              {lang !== 'english' && <button onClick={() => update({ myLang: !myLang })} aria-pressed={myLang} className={chip(myLang)}><Icon name="globe" className="h-3.5 w-3.5" /> {languageName(lang)}</button>}
            </div>
          </div>

          {/* ── list ── */}
          <div className="mt-3 flex flex-wrap items-end justify-between gap-x-3 gap-y-2 lg:mt-0">
            <PageHeader title={heading} subtitle={<span role="status">{list.length} {countLabel}</span>} />
            {filtered && <button onClick={clear} className="inline-flex min-h-11 items-center rounded-lg px-2 text-[13px] font-semibold text-brand lg:hidden">{t('clearAll', lang)}</button>}
            <label className="relative hidden min-h-11 items-center gap-2 rounded-lg border border-line px-3 pr-8 text-[13.5px] font-semibold focus-within:ring-2 focus-within:ring-brand/40 lg:inline-flex">
              <span className="text-muted">{t('sortBy', lang)}:</span> {sortLabel[sort]}
              <Icon name="down" className="pointer-events-none absolute right-2.5 h-4 w-4 text-muted" />
              <select value={sort} onChange={(e) => update({ sort: e.target.value as Sort })} className="absolute inset-0 w-full cursor-pointer opacity-0" aria-label={t('sortBy', lang)}>
                {(['near', 'rating', 'fee'] as Sort[]).map((s) => <option key={s} value={s}>{sortLabel[s]}</option>)}
              </select>
            </label>
          </div>
          <ul className="mt-3 flex flex-col gap-2.5">
            {list.map((d) => <DoctorCard key={d.id} d={d} lang={lang} onOpen={() => onOpen(d)} showSpecialty={cat === 'all' || !!q} />)}
            {list.length === 0 && (
              <li className="rounded-xl border border-dashed border-line p-8 text-center text-[14px] text-muted">
                No doctors match. <button onClick={clear} className="font-semibold text-brand">{t('clearAll', lang)}</button>
              </li>
            )}
          </ul>
        </div>
      </div>
    </Scroll>
  );
}
