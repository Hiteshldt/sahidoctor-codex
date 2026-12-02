'use client';

import type { Booking, Language, UserAccount } from '@/types';
import { t } from '@/lib/i18n';
import { META } from '@/lib/languages';
import { isoDate } from '@/lib/slots';
import { Button, Card, ListRow, Page, PageHeader } from './ui';

interface Props {
  lang: Language;
  user: UserAccount | null;
  bookings: Booking[];
  onLogin: () => void;
  onLogout: () => void;
  onLanguage: () => void;
  onSettings: () => void;
  onBookings: () => void;
  onEmergency: () => void;
}

const formatPhone = (p: string) => `+91 ${p.replace(/(\d{5})(\d{5})/, '$1 $2')}`;

/** Account: who you are + your numbers, then one short settings list. Two columns on desktop. */
export default function ProfileScreen({ lang, user, bookings, onLogin, onLogout, onLanguage, onSettings, onBookings, onEmergency }: Props) {
  const today = isoDate(new Date());
  const upcoming = bookings.filter((b) => b.status === 'confirmed' && b.date >= today).length;
  const visits = bookings.filter((b) => b.status === 'completed').length;

  return (
    <Page>
      <PageHeader title={t('tabProfile', lang)} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[340px_1fr] lg:items-start lg:gap-6">
        {/* ── who you are ── */}
        {user ? (
          <Card className="min-w-0">
            <div className="flex items-center gap-3.5">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#0e7c70_0%,#0a5c54_100%)] text-[26px] font-bold text-white">
                {user.name.slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[19px] font-bold leading-tight">{user.name}</p>
                <p className="mt-0.5 text-[14px] text-muted">{formatPhone(user.phone)}</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {([[t('upcoming', lang), upcoming], [t('visits', lang), visits]] as const).map(([k, v]) => (
                <button key={k} onClick={onBookings} className="rounded-lg bg-canvas px-3 py-2.5 text-left transition hover:bg-brand-soft/60">
                  <p className="text-[20px] font-bold leading-none">{v}</p>
                  <p className="mt-1 truncate text-[12px] font-semibold text-muted">{k}</p>
                </button>
              ))}
            </div>
          </Card>
        ) : (
          <Card className="min-w-0 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/illustrations/care.svg" alt="" className="mx-auto h-24" />
            <p className="mt-3 text-[18px] font-bold">{t('welcomeTitle', lang)}</p>
            <p className="mx-auto mt-1 max-w-xs text-[14px] text-muted">{t('signInBenefits', lang)}</p>
            <Button onClick={onLogin} className="mt-4 w-full">{t('login', lang)}</Button>
          </Card>
        )}

        {/* ── one settings list ── */}
        <ul className="min-w-0 overflow-hidden rounded-xl border border-line bg-white">
          <ListRow icon="calendar" label={t('viewBookings', lang)} value={bookings.length || undefined} onClick={onBookings} />
          <ListRow icon="globe" label={t('language', lang)} value={META[lang].native} onClick={onLanguage} />
          <ListRow icon="mic" label={t('voiceSettings', lang)} onClick={onSettings} />
          <ListRow icon="alert" tone="danger" label={t('emergencyContacts', lang)} value="108 · 112" onClick={onEmergency} />
          <ListRow icon="building" label={t('partnerLogin', lang)} hint={t('partnerHint', lang)} href="/partner" />
          {user && <ListRow icon="logout" tone="danger" label={t('logout', lang)} onClick={onLogout} chevron={false} />}
        </ul>
      </div>
    </Page>
  );
}
