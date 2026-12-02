'use client';

import { useMemo, useState } from 'react';
import type { Booking, BookingStatus } from '@/types';
import { doctorById } from '@/lib/doctorMatcher';
import { isoDate, timeLabel } from '@/lib/slots';
import { Avatar } from '../DoctorCard';
import { PageHeader } from '../ui';

type Filter = 'upcoming' | 'today' | 'all' | 'completed' | 'cancelled';
const FILTERS: [Filter, string][] = [
  ['upcoming', 'Upcoming'],
  ['today', 'Today'],
  ['completed', 'Visited / missed'],
  ['cancelled', 'Cancelled'],
  ['all', 'All'],
];

const STATUS: Record<BookingStatus, [string, string]> = {
  confirmed: ['Confirmed', 'bg-brand-soft text-brand-dark'],
  checked_in: ['At clinic', 'bg-sky-50 text-sky-700'],
  completed: ['Visited', 'bg-emerald-50 text-emerald-700'],
  no_show: ['No-show', 'bg-amber-50 text-amber-700'],
  cancelled: ['Cancelled', 'bg-red-50 text-danger'],
};

const METHOD: Record<Booking['method'], string> = { upi: 'UPI', card: 'Card', clinic: 'At clinic' };

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

function prettyDate(iso: string): string {
  const today = isoDate(new Date());
  if (iso === today) return 'Today';
  if (iso === isoDate(new Date(Date.now() + 864e5))) return 'Tomorrow';
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

/**
 * Money: patients pay doctor fee + platform fee online (or the fee at the clinic).
 * The platform keeps its fee and owes the doctor their consultation fee for online payments.
 */
function money(bookings: Booking[]) {
  const live = bookings.filter((b) => b.status !== 'cancelled');
  const online = live.filter((b) => b.method !== 'clinic');
  return {
    collected: online.reduce((s, b) => s + b.total, 0),
    platform: online.reduce((s, b) => s + b.platformFee, 0),
    payout: online.reduce((s, b) => s + b.fee, 0),
    atClinic: live.filter((b) => b.method === 'clinic').reduce((s, b) => s + b.fee, 0),
  };
}

interface Props {
  bookings: Booking[];
  onStatus: (id: string, status: BookingStatus, msg: string) => void;
  title?: string;
  subtitle?: string;
}

/** Bookings table with money summary — used by clinic admins (scoped to their clinic). */
export default function BookingsPanel({ bookings, onStatus, title = 'Bookings', subtitle = 'Appointments booked through SahiDoctor.' }: Props) {
  const [filter, setFilter] = useState<Filter>('upcoming');
  const [q, setQ] = useState('');
  const today = isoDate(new Date());

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return bookings
      .filter((b) => {
        if (filter === 'upcoming') return b.status === 'confirmed' || b.status === 'checked_in';
        if (filter === 'today') return b.date === today;
        if (filter === 'completed') return b.status === 'completed' || b.status === 'no_show';
        if (filter === 'cancelled') return b.status === 'cancelled';
        return true;
      })
      .filter((b) => !needle || `${b.patientName} ${b.id} ${doctorById(b.doctorId)?.name ?? ''} ${b.reason ?? ''}`.toLowerCase().includes(needle))
      .sort((a, b) => (filter === 'upcoming' ? 1 : -1) * (a.date + a.time).localeCompare(b.date + b.time));
  }, [bookings, filter, q, today]);

  const setStatus = onStatus;
  const m = money(bookings);
  const todayCount = bookings.filter((b) => b.date === today && b.status !== 'cancelled').length;

  const stats: [string, string, string][] = [
    ["Today's visits", String(todayCount), `${bookings.filter((b) => b.status === 'confirmed' || b.status === 'checked_in').length} upcoming in total`],
    ['Collected online', inr(m.collected), `+ ${inr(m.atClinic)} to be paid at clinics`],
    ['Platform earnings', inr(m.platform), 'Booking fees kept by SahiDoctor'],
    ['Doctor payouts due', inr(m.payout), 'Consultation fees owed to doctors'],
  ];

  return (
    <div>
      <PageHeader title={title} subtitle={subtitle} />

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value, sub]) => (
          <div key={label} className="rounded-xl border border-line bg-white p-4">
            <p className="text-[12px] font-bold uppercase tracking-wide text-muted">{label}</p>
            <p className="mt-1 text-[26px] font-bold tracking-tight">{value}</p>
            <p className="text-[12.5px] text-muted">{sub}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {FILTERS.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setFilter(id)}
            className={`h-9 rounded-full px-3.5 text-[13px] font-semibold transition ${filter === id ? 'bg-ink text-white' : 'bg-white ring-1 ring-line hover:bg-canvas'}`}
          >
            {label}
          </button>
        ))}
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search patient, doctor, booking ID…"
          className="ml-auto h-10 w-full rounded-xl bg-white px-3.5 text-[14px] outline-none ring-1 ring-line focus:ring-2 focus:ring-brand sm:w-72"
        />
      </div>

      {list.length === 0 ? (
        <div className="mt-4 rounded-xl border border-line bg-white p-10 text-center">
          <p className="text-[17px] font-bold">{bookings.length ? 'Nothing in this view' : 'No bookings yet'}</p>
          <p className="mx-auto mt-1 max-w-md text-[14px] text-muted">
            {bookings.length
              ? 'Try another filter.'
              : 'Book a slot in the patient app (same browser). It shows up here instantly, with payment and status.'}
          </p>
          {!bookings.length && (
            <a href="/" target="_blank" rel="noopener" className="mt-4 inline-flex h-11 items-center rounded-xl bg-brand px-5 text-[15px] font-semibold text-white">
              Open patient app ↗
            </a>
          )}
        </div>
      ) : (
        <ul className="mt-4 overflow-hidden rounded-xl border border-line bg-white">
          <li className="hidden grid-cols-[1.3fr_1.4fr_1fr_.9fr_auto] gap-4 border-b border-line bg-canvas/60 px-4 py-2.5 text-[12px] font-bold uppercase tracking-wide text-muted md:grid">
            <span>Patient</span>
            <span>Doctor</span>
            <span>When</span>
            <span>Payment</span>
            <span className="w-[340px] text-right">Status</span>
          </li>
          {list.map((b) => {
            const d = doctorById(b.doctorId);
            const [label, tone] = STATUS[b.status];
            return (
              <li key={b.id} className="grid gap-3 border-b border-line px-4 py-3.5 last:border-0 md:grid-cols-[1.3fr_1.4fr_1fr_.9fr_auto] md:items-center md:gap-4">
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-bold">{b.patientName}</p>
                  <p className="truncate text-[12.5px] text-muted">#{b.id}{b.reason ? ` · ${b.reason}` : ''}</p>
                </div>
                <div className="flex min-w-0 items-center gap-2.5">
                  {d && <Avatar d={d} size={36} rounded="rounded-xl" />}
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold">{d?.name ?? 'Removed doctor'}</p>
                    <p className="truncate text-[12.5px] text-muted">{d?.specialty}</p>
                  </div>
                </div>
                <p className="text-[14px] font-semibold">
                  {prettyDate(b.date)} <span className="text-muted">· {timeLabel(b.time)}</span>
                </p>
                <p className="text-[14px]">
                  <b>{inr(b.method === 'clinic' ? b.fee : b.total)}</b> <span className="text-muted">· {METHOD[b.method]}</span>
                </p>
                <div className="flex flex-wrap items-center gap-1.5 md:w-[340px] md:justify-end">
                  <span className={`rounded-full px-2.5 py-1 text-[12px] font-bold ${tone}`}>{label}</span>
                  {b.status === 'confirmed' || b.status === 'checked_in' ? (
                    <>
                      {b.status === 'confirmed' && <button onClick={() => setStatus(b.id, 'checked_in', `${b.patientName} is at the clinic`)} className="h-8 rounded-lg bg-sky-600 px-2.5 text-[12.5px] font-semibold text-white hover:bg-sky-700">Arrived</button>}
                      <button onClick={() => setStatus(b.id, 'completed', `${b.patientName} marked as visited`)} className="h-8 rounded-lg bg-emerald-600 px-2.5 text-[12.5px] font-semibold text-white hover:bg-emerald-700">Visited</button>
                      <button onClick={() => setStatus(b.id, 'no_show', `${b.patientName} marked as no-show`)} className="h-8 rounded-lg px-2.5 text-[12.5px] font-semibold ring-1 ring-line hover:bg-canvas">No-show</button>
                      <button
                        onClick={() => confirm(`Cancel ${b.patientName}'s booking? The slot opens up again.`) && setStatus(b.id, 'cancelled', 'Booking cancelled')}
                        className="h-8 rounded-lg px-2.5 text-[12.5px] font-semibold text-danger ring-1 ring-red-100 hover:bg-red-50"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button onClick={() => setStatus(b.id, 'confirmed', 'Moved back to confirmed')} className="h-8 rounded-lg px-2.5 text-[12.5px] font-semibold text-muted ring-1 ring-line hover:bg-canvas">Undo</button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
