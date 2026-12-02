'use client';

import { LANGUAGES, type Language, type Specialist } from '@/types';
import { t } from '@/lib/i18n';
import { META } from '@/lib/languages';
import { specialistLocal } from '@/lib/specialties';
import Logo from './Logo';
import type { Tab } from './TabBar';

interface Props {
  lang: Language;
  onTab: (t: Tab) => void;
  onTalk: () => void;
  onSpecialty: (s: Specialist) => void;
  onEmergency: () => void;
  onLanguage: (l: Language) => void;
}

const SPECIALTIES: Specialist[] = ['General Physician', 'Dentist', 'Pediatrician', 'Gynecologist', 'Dermatologist', 'Orthopedist'];

const link = 'block py-1 text-left text-[13.5px] text-ink/70 transition hover:text-brand';

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <h3 className="mb-2 text-[13px] font-bold uppercase tracking-wide text-ink">{title}</h3>
      {children}
    </div>
  );
}

/** Desktop site footer (Apollo-style link columns + a slim legal row). Phones use the tab bar instead. */
export default function SiteFooter({ lang, onTab, onTalk, onSpecialty, onEmergency, onLanguage }: Props) {
  return (
    <footer className="no-print hidden border-t border-line bg-canvas lg:block">
      <div className="app-gutter mx-auto grid max-w-6xl grid-cols-[1.4fr_1fr_1fr_1fr_1.2fr] gap-8 pb-8 pt-10">
        <div>
          <div className="flex items-center gap-2">
            <Logo size={32} />
            <span className="text-[18px] font-bold tracking-tight">
              Sahi<span className="text-brand">Doctor</span>
            </span>
          </div>
          <p className="mt-3 max-w-[240px] text-[13.5px] leading-relaxed text-muted">{t('footerTagline', lang)}</p>
        </div>

        <Column title={t('footerPatients', lang)}>
          <button onClick={onTalk} className={link}>{t('speakNow', lang)}</button>
          <button onClick={() => onTab('doctors')} className={link}>{t('findDoctors', lang)}</button>
          <button onClick={() => onTab('bookings')} className={link}>{t('tabBookings', lang)}</button>
          <button onClick={onEmergency} className={`${link} !text-danger-ink`}>{t('emergency', lang)} · 108</button>
        </Column>

        <Column title={t('specialty', lang)}>
          {SPECIALTIES.map((s) => (
            <button key={s} onClick={() => onSpecialty(s)} className={link}>{specialistLocal(s, lang)}</button>
          ))}
        </Column>

        <Column title={t('forPartners', lang)}>
          <a href="/partner" className={link}>{t('partnerLogin', lang)}</a>
          <a href="/partner" className={link}>Doctors</a>
          <a href="/partner" className={link}>Clinics & hospitals</a>
        </Column>

        <Column title={t('language', lang)}>
          <div className="flex flex-wrap gap-x-3">
            {LANGUAGES.map((l) => (
              <button key={l} onClick={() => onLanguage(l)} className={`${link} ${l === lang ? '!font-bold !text-brand' : ''}`}>{META[l].native}</button>
            ))}
          </div>
        </Column>
      </div>
      {/* bottom padding leaves room for the centred talk dock */}
      <div className="border-t border-line">
        <div className="app-gutter mx-auto flex max-w-6xl items-center justify-between gap-4 pb-24 pt-4 text-[12.5px] text-muted">
          <span>© 2026 SahiDoctor · {t('footerPrototype', lang)}</span>
          <span>{t('disclaimer', lang)}</span>
        </div>
      </div>
    </footer>
  );
}
