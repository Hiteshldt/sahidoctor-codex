'use client';

import type { Booking, Doctor, Language } from '@/types';
import { t } from '@/lib/i18n';
import { mapsLink } from '@/lib/doctorMatcher';
import { dayLabel, nextDays, timeLabel } from '@/lib/slots';
import { BottomBar, Button, Icon, Scroll } from './ui';
import { Avatar } from './DoctorCard';

export function shareBookingLink(b: Booking, d: Doctor): string {
  const msg = `✅ Appointment booked via SahiDoctor\n${d.name} (${d.specialty})\n${d.clinic}, ${d.address}\n${b.date} at ${timeLabel(b.time)}\nBooking ID: ${b.id}`;
  return `https://wa.me/?text=${encodeURIComponent(msg)}`;
}

export default function BookingSuccess({ b, d, lang, onBookings, onDone }: { b: Booking; d: Doctor; lang: Language; onBookings: () => void; onDone: () => void }) {
  const day = nextDays(7).find((x) => x.iso === b.date);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Scroll className="text-center">
        <span className="screen-in mx-auto grid h-14 w-14 place-items-center rounded-xl bg-brand-soft text-brand-dark">
          <Icon name="check" className="h-7 w-7" strokeWidth={3} />
        </span>
        <h1 className="mt-3 text-[24px] font-bold tracking-tight">{t('bookingConfirmed', lang)}</h1>
        <p className="mt-1 text-[14px] text-muted">{t('bookingId', lang)}: <b className="text-ink">{b.id}</b></p>

        <div className="mt-4 w-full rounded-xl border border-line bg-white p-4 text-left">
          <div className="flex items-center gap-3">
            <Avatar d={d} size={52} />
            <div className="min-w-0">
              <p className="truncate text-[16px] font-bold">{d.name}</p>
              <p className="truncate text-[13px] text-muted">{d.clinic}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between rounded-xl bg-canvas px-3 py-2.5 text-[15px] font-bold">
            <span>📅 {day ? dayLabel(day) : b.date}, {timeLabel(b.time)}</span>
            <span className="text-brand">₹{b.total}</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <a href={mapsLink(d)} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-canvas text-[14px] font-semibold"><Icon name="pin" className="h-4 w-4" /> {t('directions', lang)}</a>
            <a href={shareBookingLink(b, d)} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-whatsapp/10 text-[14px] font-semibold text-whatsapp"><Icon name="share" className="h-4 w-4" /> {t('share', lang)}</a>
          </div>
        </div>
      </Scroll>
      <BottomBar>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={onBookings} className="flex-1">{t('viewBookings', lang)}</Button>
          <Button onClick={onDone} className="flex-1">{t('doneBtn', lang)}</Button>
        </div>
      </BottomBar>
    </div>
  );
}
