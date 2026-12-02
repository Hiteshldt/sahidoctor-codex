'use client';

import { useMemo, useState } from 'react';
import type { Booking, BookingStatus, Doctor } from '@/types';
import { dayLabel, nextDays, timeLabel } from '@/lib/slots';
import { Avatar } from '../DoctorCard';
import { Badge, Card, EmptyState, PageHeader } from '../ui';

interface Props {
  title: string;
  subtitle: string;
  bookings: Booking[];
  doctors: Doctor[];
  /** front desk sees which doctor each patient is for and checks people in */
  mode: 'doctor' | 'frontdesk';
  onStatus: (id: string, status: BookingStatus, msg: string) => void;
}

const STATUS: Record<BookingStatus, [string, 'brand' | 'info' | 'success' | 'warn' | 'danger']> = {
  confirmed: ['Booked', 'brand'],
  checked_in: ['At clinic', 'info'],
  completed: ['Seen', 'success'],
  no_show: ['No-show', 'warn'],
  cancelled: ['Cancelled', 'danger'],
};

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

/** The day's appointments as a timeline, with the next action for each patient. */
export default function TodayQueue({ title, subtitle, bookings, doctors, mode, onStatus }: Props) {
  const days = useMemo(() => nextDays(7), []);
  // open on today, or on the first day that actually has patients
  const [day, setDay] = useState(() => (days.find((x) => bookings.some((b) => b.date === x.iso && b.status !== 'cancelled')) ?? days[0]).iso);
  const byId = useMemo(() => new Map(doctors.map((d) => [d.id, d])), [doctors]);

  const list = bookings.filter((b) => b.date === day && b.status !== 'cancelled').sort((a, b) => a.time.localeCompare(b.time));
  const count = (s: BookingStatus) => list.filter((b) => b.status === s).length;
  const earned = list.filter((b) => b.status === 'completed').reduce((s, b) => s + b.fee, 0);

  const stats: [string, string][] = [
    ['Appointments', String(list.length)],
    [mode === 'doctor' ? 'Waiting' : 'At clinic', String(count('checked_in'))],
    ['Seen', String(count('completed'))],
    mode === 'doctor' ? ['Earned', inr(earned)] : ['No-shows', String(count('no_show'))],
  ];

  const action = (b: Booking) => {
    const btn = 'h-9 rounded-lg px-3 text-[13px] font-semibold transition';
    if (b.status === 'confirmed')
      return (
        <>
          <button onClick={() => onStatus(b.id, 'checked_in', `${b.patientName} checked in`)} className={`${btn} bg-sky-600 text-white hover:bg-sky-700`}>Check in</button>
          <button onClick={() => onStatus(b.id, 'no_show', `${b.patientName} marked no-show`)} className={`${btn} border border-line hover:bg-canvas`}>No-show</button>
        </>
      );
    if (b.status === 'checked_in')
      return <button onClick={() => onStatus(b.id, 'completed', `${b.patientName} seen`)} className={`${btn} bg-emerald-600 text-white hover:bg-emerald-700`}>{mode === 'doctor' ? 'Mark seen' : 'Visit done'}</button>;
    return <button onClick={() => onStatus(b.id, 'confirmed', 'Moved back to booked')} className={`${btn} text-muted hover:bg-canvas`}>Undo</button>;
  };

  return (
    <div className="space-y-6">
      <PageHeader title={title} subtitle={subtitle} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([k, v]) => (
          <Card key={k}>
            <p className="text-[12px] font-bold uppercase tracking-wide text-muted">{k}</p>
            <p className="mt-1 text-[26px] font-bold tracking-tight">{v}</p>
          </Card>
        ))}
      </div>

      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0">
        {days.map((x) => {
          const on = x.iso === day;
          const n = bookings.filter((b) => b.date === x.iso && b.status !== 'cancelled').length;
          return (
            <button key={x.iso} onClick={() => setDay(x.iso)} className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border px-3.5 text-[13.5px] font-semibold transition ${on ? 'border-brand bg-brand-soft text-brand-dark' : 'border-line bg-white hover:bg-canvas'}`}>
              {dayLabel(x)}
              {n > 0 && <span className={`rounded-full px-1.5 text-[11px] font-bold ${on ? 'bg-brand text-white' : 'bg-canvas text-ink/70'}`}>{n}</span>}
            </button>
          );
        })}
      </div>

      {list.length === 0 ? (
        <Card>
          <EmptyState image="/illustrations/calendar.svg" title="No appointments this day" sub={mode === 'frontdesk' ? 'Walk-ins you book and app bookings will appear here.' : 'Bookings from the SahiDoctor app will appear here with their reason for visit.'} />
        </Card>
      ) : (
        <ol className="space-y-2.5">
          {list.map((b) => {
            const d = byId.get(b.doctorId);
            const [label, tone] = STATUS[b.status];
            return (
              <li key={b.id} className={`flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border bg-white p-3.5 lg:flex-nowrap lg:p-4 ${b.status === 'checked_in' ? 'border-sky-200 ring-4 ring-sky-50' : 'border-line'}`}>
                <div className="w-[76px] shrink-0 rounded-lg bg-canvas py-2 text-center">
                  <p className="text-[15px] font-bold leading-tight">{timeLabel(b.time).replace(/ (AM|PM)/, '')}</p>
                  <p className="text-[11px] font-bold text-muted">{timeLabel(b.time).slice(-2)}</p>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-[15.5px] font-bold">{b.patientName}</p>
                    <Badge tone={tone}>{label}</Badge>
                    {b.method === 'clinic' ? <Badge>Pay at clinic</Badge> : <Badge tone="success">Paid {inr(b.total)}</Badge>}
                  </div>
                  <p className="mt-0.5 truncate text-[13px] text-muted">{b.reason ? `Reason: ${b.reason}` : 'No reason given'} · #{b.id}</p>
                </div>
                {mode === 'frontdesk' && d && (
                  <div className="flex min-w-0 items-center gap-2 lg:w-56">
                    <Avatar d={d} size={32} rounded="rounded-lg" />
                    <span className="min-w-0">
                      <span className="block truncate text-[13.5px] font-semibold">{d.name}</span>
                      <span className="block truncate text-[12px] text-muted">{d.specialty}</span>
                    </span>
                  </div>
                )}
                <div className="flex w-full gap-2 lg:w-auto lg:justify-end">{action(b)}</div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
