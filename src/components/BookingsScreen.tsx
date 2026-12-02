'use client';

import type { Booking, BookingStatus, Language } from '@/types';
import { t, type StringKey } from '@/lib/i18n';
import { doctorById, mapsLink } from '@/lib/doctorMatcher';
import { isoDate, timeLabel } from '@/lib/slots';
import { specialistLocal } from '@/lib/specialties';
import { Avatar } from './DoctorCard';
import { Badge, Button, EmptyState, Icon, Page, PageHeader, SectionHeader } from './ui';

function prettyDate(iso: string): string {
  const today = isoDate(new Date());
  if (iso === today) return 'Today';
  if (iso === isoDate(new Date(Date.now() + 864e5))) return 'Tomorrow';
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

const STATUS: Record<BookingStatus, [StringKey, 'brand' | 'danger' | 'success' | 'warn']> = {
  confirmed: ['upcoming', 'brand'],
  checked_in: ['arrived', 'brand'],
  cancelled: ['cancelled', 'danger'],
  completed: ['visited', 'success'],
  no_show: ['missed', 'warn'],
};

interface Props {
  lang: Language;
  bookings: Booking[];
  onCancel: (id: string) => void;
  onTalk: () => void;
}

/** My appointments: upcoming first (with call / map / cancel), then history. */
export default function BookingsScreen({ lang, bookings, onCancel, onTalk }: Props) {
  const now = isoDate(new Date());
  const isUpcoming = (b: Booking) => (b.status === 'confirmed' || b.status === 'checked_in') && b.date >= now;
  const upcoming = bookings.filter(isUpcoming).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const past = bookings.filter((b) => !isUpcoming(b));

  if (bookings.length === 0) {
    return (
      <Page>
        <PageHeader title={t('tabBookings', lang)} />
        <EmptyState
          image="/illustrations/calendar.svg"
          title={t('noBookings', lang)}
          sub={t('noBookingsSub', lang)}
          action={<Button onClick={onTalk}><Icon name="mic" className="h-5 w-5" /> {t('speakNow', lang)}</Button>}
        />
      </Page>
    );
  }

  const Card = ({ b }: { b: Booking }) => {
    const d = doctorById(b.doctorId);
    if (!d) return null;
    const active = isUpcoming(b);
    const [label, tone] = STATUS[b.status];
    return (
      <li className={`rounded-xl border border-line bg-white p-4 ${active ? '' : 'bg-canvas/40'}`}>
        <div className="flex items-start gap-3">
          <Avatar d={d} size={52} rounded="rounded-lg" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15.5px] font-bold">{d.name}</p>
            <p className="truncate text-[13px] text-muted">{specialistLocal(d.specialty, lang)} · {d.clinic}</p>
          </div>
          <Badge tone={tone}>{t(label, lang)}</Badge>
        </div>
        <div className="mt-3 flex items-center justify-between rounded-lg bg-canvas px-3 py-2.5">
          <span className="flex items-center gap-2 text-[14.5px] font-bold">
            <Icon name="calendar" className="h-4 w-4 text-brand" /> {prettyDate(b.date)}, {timeLabel(b.time)}
          </span>
          <span className="text-[12px] font-semibold text-muted">#{b.id}</span>
        </div>
        {active && (
          <div className="mt-3 grid grid-cols-3 gap-2">
            <a href={`tel:${d.phone}`} className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-line text-[13px] font-semibold hover:bg-canvas"><Icon name="phone" className="h-4 w-4" /> {t('call', lang)}</a>
            <a href={mapsLink(d)} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-line text-[13px] font-semibold hover:bg-canvas"><Icon name="pin" className="h-4 w-4" /> {t('directions', lang)}</a>
            <button onClick={() => confirm('Cancel this appointment?') && onCancel(b.id)} className="h-10 rounded-lg border border-red-100 text-[13px] font-semibold text-danger hover:bg-red-50">{t('cancelBooking', lang)}</button>
          </div>
        )}
      </li>
    );
  };

  return (
    <Page>
      <PageHeader title={t('tabBookings', lang)} subtitle={`${upcoming.length} ${t('upcoming', lang).toLowerCase()} · ${past.length} ${t('past', lang).toLowerCase()}`} />
      {upcoming.length > 0 && (
        <section>
          <SectionHeader title={t('upcoming', lang)} />
          <ul className="grid gap-3 lg:grid-cols-2">{upcoming.map((b) => <Card key={b.id} b={b} />)}</ul>
        </section>
      )}
      {past.length > 0 && (
        <section>
          <SectionHeader title={t('past', lang)} />
          <ul className="grid gap-3 lg:grid-cols-2">{past.map((b) => <Card key={b.id} b={b} />)}</ul>
        </section>
      )}
    </Page>
  );
}
