'use client';

import { useEffect, useRef } from 'react';
import type { Booking, Language, Specialist } from '@/types';
import { t } from '@/lib/i18n';
import { dayLabel, isoDate, nextDays, timeLabel } from '@/lib/slots';
import { QUICK, quickLabel } from '@/lib/quickProblems';
import { specialistLocal } from '@/lib/specialties';
import SpecialtyIcon from './SpecialtyIcon';
import { Button, Icon, Scroll, SectionHeader, Toast, type IconName } from './ui';

interface Props {
  lang: Language;
  bookings: Booking[];
  message: { text: string; tone: 'info' | 'warn' | 'error' } | null;
  canInstall: boolean;
  onTalk: () => void;
  /** tells the shell whether the hero's talk button is visible (the desktop dock hides meanwhile) */
  onHeroInView?: (visible: boolean) => void;
  onDemo: () => void;
  onQuick: (phrase: string) => void;
  onSpecialty: (s: Specialist | 'all') => void;
  onEmergency: () => void;
  onInstall: () => void;
  onBookings: () => void;
}

const POPULAR: Specialist[] = ['General Physician', 'Dentist', 'Pediatrician', 'Gynecologist', 'Dermatologist', 'Orthopedist', 'Veterinarian'];

/** Apollo-style shortcut tile: pastel block · icon · bold title · one short caption. */
function QuickTile({ icon, title, sub, tone, onClick }: { icon: IconName; title: string; sub: string; tone: keyof typeof TONE; onClick: () => void }) {
  const [bg, fg] = TONE[tone];
  return (
    <button onClick={onClick} className={`group flex min-w-0 items-center gap-2.5 rounded-xl p-2.5 text-left lg:gap-3 transition hover:brightness-[.98] active:scale-[.98] lg:p-4 ${bg}`}>
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white lg:h-11 lg:w-11 ${fg}`}><Icon name={icon} className="h-5 w-5" /></span>
      <span className="min-w-0 flex-1">
        <span className={`block text-[14px] font-bold leading-tight lg:truncate lg:text-[15px] ${tone === 'red' ? 'text-danger-ink' : 'text-ink'}`}>{title}</span>
        <span className="mt-0.5 block text-[11.5px] font-semibold leading-tight text-ink/55 lg:truncate lg:text-[11px] lg:uppercase lg:tracking-wide">{sub}</span>
      </span>
      <Icon name="right" className="hidden h-4 w-4 shrink-0 text-ink/40 transition group-hover:translate-x-0.5 lg:block" />
    </button>
  );
}
const TONE = {
  mint: ['bg-[#e6f5f2]', 'text-brand'],
  amber: ['bg-[#fdf3df]', 'text-amber-700'],
  violet: ['bg-[#eef0fc]', 'text-indigo-600'],
  red: ['bg-[#fdeaea]', 'text-danger-ink'],
} as const;

/** Square image card with a one-line label (problems + specialties). */
function CategoryCard({ label, onClick, children, className = '' }: { label: string; onClick: () => void; children: React.ReactNode; className?: string }) {
  return (
    <button onClick={onClick} className={`group flex min-w-0 flex-col items-center gap-1.5 text-center ${className}`}>
      <span className="grid aspect-square w-full place-items-center rounded-xl border border-line bg-white transition group-hover:border-brand/40 group-hover:shadow-[0_10px_24px_-18px_rgba(14,124,112,.8)] group-active:scale-[.97]">
        {children}
      </span>
      <span className="line-clamp-2 text-[12.5px] font-semibold leading-snug lg:text-[13.5px]">{label}</span>
    </button>
  );
}

export default function HomeScreen(p: Props) {
  const { lang } = p;
  const today = isoDate(new Date());
  const next = p.bookings
    .filter((b) => b.status === 'confirmed' && b.date >= today)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
  const nextDay = next && nextDays(7).find((x) => x.iso === next.date);

  const talkRef = useRef<HTMLButtonElement>(null);
  const { onHeroInView } = p;
  useEffect(() => {
    const el = talkRef.current;
    if (!el || !onHeroInView || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => onHeroInView(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => {
      io.disconnect();
      onHeroInView(false);
    };
  }, [onHeroInView]);

  return (
    <Scroll className="space-y-5 lg:space-y-8">
      {p.message && <Toast tone={p.message.tone}>{p.message.text}</Toast>}

      {/* ── hero banner: the voice USP, one action ── */}
      <section className="relative isolate overflow-hidden rounded-2xl bg-[#0a403b] text-white">
        <div className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-[48%] lg:w-[52%]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/illustrations/home-voice.webp" alt="" width={720} height={911} fetchPriority="high" className="h-full w-full object-cover object-[52%_40%]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a403b] via-[#0a403b]/35 to-transparent" />
        </div>
        <div className="px-4 py-6 sm:px-6 lg:px-10 lg:py-12">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white/90">
            <Icon name="mic" className="h-3.5 w-3.5" /> {t('voiceFirst', lang)}
          </span>
          <h1 className="mt-3 max-w-[78%] text-[26px] sm:max-w-[62%] font-bold leading-[1.12] tracking-tight sm:text-[34px] lg:text-[42px]">{t('headline', lang)}</h1>
          <button ref={talkRef} onClick={p.onTalk} className="group mt-5 flex w-full max-w-[320px] items-center gap-3 rounded-full bg-white p-1.5 pr-4 text-left text-ink shadow-[0_14px_30px_-14px_rgba(0,0,0,.6)] transition active:scale-[.98] lg:mt-7">
            <span className="talk-glow relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#14b8a6_0%,#0e7c70_55%,#0a5c54_100%)] text-white">
              <Icon name="mic" className="h-5 w-5" strokeWidth={2.4} />
            </span>
            <span className="min-w-0 flex-1 truncate text-[15px] font-bold">{t('speakNow', lang)}</span>
            <Icon name="right" className="h-4 w-4 shrink-0 text-brand transition group-hover:translate-x-0.5" />
          </button>
        </div>
      </section>

      {/* ── shortcuts ── */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4">
        <QuickTile icon="sparkles" tone="mint" title={t('tryDemo', lang)} sub={t('tileDemoSub', lang)} onClick={p.onDemo} />
        <QuickTile icon="stethoscope" tone="amber" title={t('findDoctors', lang)} sub={t('tileDoctorsSub', lang)} onClick={() => p.onSpecialty('all')} />
        <QuickTile icon="calendar" tone="violet" title={t('tabBookings', lang)} sub={next ? `${nextDay ? dayLabel(nextDay) : next.date} · ${timeLabel(next.time)}` : t('tileBookingsNone', lang)} onClick={p.onBookings} />
        <QuickTile icon="alert" tone="red" title={t('emergency', lang)} sub={t('tileEmergencySub', lang)} onClick={p.onEmergency} />
      </div>

      {/* ── common problems: one tap starts the conversation ── */}
      <section>
        <SectionHeader title={t('commonProblems', lang)} />
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 lg:mx-0 lg:grid lg:grid-cols-7 lg:gap-4 lg:overflow-visible lg:px-0">
          {QUICK.map((q) => {
            const [label, phrase] = quickLabel(q, lang);
            return (
              <CategoryCard key={q.id} label={label} onClick={() => p.onQuick(phrase)} className="w-[84px] shrink-0 lg:w-auto">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/symptoms/${q.icon}.svg`} alt="" className="h-9 w-9 lg:h-12 lg:w-12" />
              </CategoryCard>
            );
          })}
        </div>
      </section>

      {/* ── specialties ── */}
      <section>
        <SectionHeader title={t('findBySpecialty', lang)} />
        <div className="grid grid-cols-4 gap-3 lg:grid-cols-8 lg:gap-4">
          {POPULAR.map((s) => (
            <CategoryCard key={s} label={specialistLocal(s, lang)} onClick={() => p.onSpecialty(s)}>
              <SpecialtyIcon spec={s} size={44} className="!bg-transparent" />
            </CategoryCard>
          ))}
          <CategoryCard label={t('all', lang)} onClick={() => p.onSpecialty('all')}>
            <Icon name="stethoscope" className="h-7 w-7 text-brand" />
          </CategoryCard>
        </div>
      </section>

      {p.canInstall && (
        <Button variant="secondary" size="md" onClick={p.onInstall}>
          <Icon name="download" className="h-4 w-4" /> {t('install', lang)}
        </Button>
      )}
    </Scroll>
  );
}
