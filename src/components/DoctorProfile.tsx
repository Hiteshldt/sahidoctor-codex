'use client';

import { useMemo, useState } from 'react';
import type { Doctor, Language } from '@/types';
import { t } from '@/lib/i18n';
import { bookingLink, mapsLink } from '@/lib/doctorMatcher';
import { nextDays, slotsFor, type Slot } from '@/lib/slots';
import { specialistLocal } from '@/lib/specialties';
import { Avatar } from './DoctorCard';
import SpecialtyIcon from './SpecialtyIcon';
import { BottomBar, Button, Icon, Scroll } from './ui';

interface Props {
  d: Doctor;
  lang: Language;
  bookedKeys: string[];
  onBook: (date: string, time: string) => void;
}

/** Full doctor page: who they are, where, and a real slot picker → checkout. */
export default function DoctorProfile({ d, lang, bookedKeys, onBook }: Props) {
  const days = useMemo(() => nextDays(7), []);
  const [day, setDay] = useState(() => days.find((x) => slotsFor(d, x.iso, new Date(), bookedKeys).some((s) => s.available))?.iso ?? days[0].iso);
  const [time, setTime] = useState<string | null>(null);
  const slots = slotsFor(d, day, new Date(), bookedKeys);
  const morning = slots.filter((s) => s.time < '12:00');
  const later = slots.filter((s) => s.time >= '12:00');

  const stats: [string, string][] = [
    [`${d.experience_years}+`, t('experience', lang)],
    [d.reviews ? `★ ${d.rating}` : 'New', t('rating', lang)],
    [String(d.reviews), t('patients', lang)],
  ];

  const SlotGrid = ({ list }: { list: Slot[] }) => (
    <div className="grid grid-cols-3 gap-2">
      {list.map((s) => {
        const on = s.time === time;
        return (
          <button
            key={s.time}
            disabled={!s.available}
            onClick={() => setTime(s.time)}
            className={`h-10 rounded-lg border text-[13.5px] font-semibold transition active:scale-95 disabled:cursor-not-allowed disabled:border-line disabled:bg-canvas disabled:text-slate-300 disabled:line-through ${
              on ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:border-brand/50'
            }`}
          >
            {s.label}
          </button>
        );
      })}
    </div>
  );

  const bookBtn = (
    <Button disabled={!time} onClick={() => time && onBook(day, time)} className="flex-1 !min-h-12 !rounded-xl !px-3 !text-[16px]">
      {time ? `${t('book', lang)} · ₹${d.fee_inr}` : t('selectTime', lang)}
    </Button>
  );
  const contact = (
    <>
      <a href={`tel:${d.phone}`} aria-label={t('call', lang)} className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-line active:scale-95">
        <Icon name="phone" />
      </a>
      <a href={bookingLink(d)} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-whatsapp/30 text-whatsapp active:scale-95">
        <Icon name="chat" />
      </a>
    </>
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Scroll>
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(360px,400px)] lg:items-start lg:gap-5">
          <div className="space-y-3">
            {/* identity */}
            <section className="rounded-xl border border-line bg-white p-4">
              <div className="flex items-start gap-4">
                <Avatar d={d} size={72} rounded="rounded-xl" />
                <div className="min-w-0">
                  <h1 className="text-[21px] font-bold leading-tight lg:text-[24px]">{d.name}</h1>
                  <p className="mt-1 flex items-center gap-1.5 text-[14px] font-semibold text-ink/80">
                    <SpecialtyIcon spec={d.specialty} size={22} className="!rounded-md" /> {specialistLocal(d.specialty, lang)}
                  </p>
                  <p className="mt-1 text-[12px] font-bold uppercase tracking-wide text-brand">{d.experience_years} {t('years', lang)} · {d.qualification}</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 divide-x divide-line rounded-lg border border-line py-3 text-center">
                {stats.map(([v, k]) => (
                  <div key={k}>
                    <p className="text-[17px] font-bold">{v}</p>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{k}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-line bg-white p-4">
              <h2 className="text-[15px] font-bold">{t('aboutDoctor', lang)}</h2>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink/80">{d.about}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {d.languages.map((l) => (
                  <span key={l} className="rounded-md bg-canvas px-2.5 py-1 text-[12px] font-semibold text-ink/70">{l}</span>
                ))}
              </div>
            </section>

            {/* clinic */}
            <section className="flex items-center gap-3 rounded-xl border border-line bg-white p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand"><Icon name="building" /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-bold">{d.clinic}</p>
                <p className="truncate text-[13px] text-muted">{d.address} · {d.distance_km} km</p>
              </div>
              <a href={mapsLink(d)} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-line px-3 text-[13px] font-semibold active:scale-95" aria-label={t('directions', lang)}>
                <Icon name="pin" className="h-4 w-4" /> <span className="hidden sm:inline">{t('directions', lang)}</span>
              </a>
            </section>
          </div>

          {/* slot picker — a sticky booking box on desktop */}
          <aside className="mt-3 min-w-0 rounded-xl border border-line bg-white py-4 lg:sticky lg:top-0 lg:mt-0">
            <div className="flex items-baseline justify-between px-4 lg:px-5">
              <h2 className="text-[17px] font-bold">{t('selectDate', lang)}</h2>
              <p className="hidden text-[14px] lg:block"><b className="text-[18px]">₹{d.fee_inr}</b> <span className="text-muted">· {t('consultFee', lang)}</span></p>
            </div>
            <div className="no-scrollbar mt-2.5 flex gap-2 overflow-x-auto px-4 pb-1 lg:px-5">
              {days.map((x) => {
                const free = slotsFor(d, x.iso, new Date(), bookedKeys).filter((s) => s.available).length;
                const on = x.iso === day;
                return (
                  <button
                    key={x.iso}
                    aria-pressed={on}
                    onClick={() => {
                      setDay(x.iso);
                      setTime(null);
                    }}
                    className={`flex h-[70px] w-[58px] shrink-0 flex-col items-center justify-center rounded-lg border transition active:scale-95 ${on ? 'border-brand bg-brand-soft text-brand-dark' : 'border-line bg-white'}`}
                  >
                    <span className={`text-[11px] font-semibold uppercase ${on ? 'text-brand' : 'text-muted'}`}>{x.rel === 'today' ? 'Today' : x.rel === 'tomorrow' ? 'Tmrw' : x.weekday}</span>
                    <span className="text-[19px] font-bold leading-tight">{x.dayNum}</span>
                    <span className={`text-[10.5px] font-semibold ${free ? 'text-emerald-600' : 'text-slate-400'}`}>{free ? `${free} free` : 'Full'}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 space-y-3 px-4 lg:max-h-[46vh] lg:overflow-y-auto lg:px-5 no-scrollbar">
              {slots.filter((s) => s.available).length === 0 && <p className="rounded-lg bg-canvas p-4 text-center text-[14px] text-muted">{t('noSlots', lang)}</p>}
              {morning.some((s) => s.available) && (
                <div>
                  <p className="mb-2 text-[13px] font-semibold text-muted">☀️ {t('morning', lang)}</p>
                  <SlotGrid list={morning} />
                </div>
              )}
              {later.some((s) => s.available) && (
                <div>
                  <p className="mb-2 text-[13px] font-semibold text-muted">🌇 {t('evening', lang)}</p>
                  <SlotGrid list={later} />
                </div>
              )}
            </div>
            <div className="mt-3 hidden items-center gap-2 border-t border-line px-5 pt-3 lg:flex">
              {contact}
              {bookBtn}
            </div>
          </aside>
        </div>
      </Scroll>

      <BottomBar className="lg:hidden">
        <div className="flex items-center gap-2">
          {contact}
          {bookBtn}
        </div>
      </BottomBar>
    </div>
  );
}
