'use client';

import { useMemo, useState } from 'react';
import type { Booking, Doctor } from '@/types';
import { nextDays, slotKey, slotsFor, dayLabel } from '@/lib/slots';
import { Avatar } from '../DoctorCard';
import { Button, Card, PageHeader, SectionHeader } from '../ui';

interface Props {
  doctors: Doctor[];
  bookings: Booking[];
  onBook: (b: Booking, msg: string) => void;
}

/** Front desk: book a walk-in or phone patient into a real free slot (pay at clinic). */
export default function WalkInBooking({ doctors, bookings, onBook }: Props) {
  const days = useMemo(() => nextDays(7), []);
  const [doctorId, setDoctorId] = useState(doctors[0]?.id ?? '');
  const [day, setDay] = useState(days[0].iso);
  const [time, setTime] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [reason, setReason] = useState('');
  const [find, setFind] = useState('');
  const shown = doctors.filter((x) => `${x.name} ${x.specialty}`.toLowerCase().includes(find.trim().toLowerCase()));

  const d = doctors.find((x) => x.id === doctorId);
  const input = 'h-11 w-full rounded-lg border border-line bg-white px-3 text-[14.5px] outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10';
  const taken = bookings.filter((b) => b.status !== 'cancelled').map((b) => slotKey(b.doctorId, b.date, b.time));
  const slots = d ? slotsFor(d, day, new Date(), taken).filter((s) => s.available) : [];
  const ready = d && time && name.trim().length > 1 && /^[6-9]\d{9}$/.test(phone);

  const book = () => {
    if (!d || !time || !ready) return;
    onBook(
      {
        id: `WK${Date.now().toString(36).toUpperCase().slice(-5)}`,
        doctorId: d.id,
        date: day,
        time,
        patientName: name.trim(),
        patientPhone: phone,
        reason: reason.trim() || undefined,
        fee: d.fee_inr,
        platformFee: 0,
        total: d.fee_inr,
        method: 'clinic',
        status: 'confirmed',
        createdAt: new Date().toISOString(),
      },
      `${name.trim()} booked with ${d.name}`,
    );
    setTime(null);
    setName('');
    setPhone('');
    setReason('');
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Book a walk-in" subtitle="For patients at the desk or on the phone. They pay the consultation fee at the clinic." />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="min-w-0 space-y-6">
          <section>
            <SectionHeader title="1 · Doctor" />
            {doctors.length > 6 && (
              <input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search doctor or specialty" aria-label="Search doctor" className={`${input} mb-2`} />
            )}
            <div className="no-scrollbar grid max-h-[248px] gap-2 overflow-y-auto sm:grid-cols-2">
              {shown.map((x) => (
                <button key={x.id} onClick={() => { setDoctorId(x.id); setTime(null); }} className={`flex items-center gap-3 rounded-xl border bg-white p-3 text-left transition ${x.id === doctorId ? 'border-brand ring-4 ring-brand/10' : 'border-line hover:border-brand/40'}`}>
                  <Avatar d={x} size={40} rounded="rounded-lg" />
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] font-bold">{x.name}</span>
                    <span className="block truncate text-[12.5px] text-muted">{x.specialty} · ₹{x.fee_inr}</span>
                  </span>
                </button>
              ))}
              {shown.length === 0 && <p className="col-span-full py-4 text-center text-[13.5px] text-muted">No doctor matches “{find}”.</p>}
            </div>
          </section>

          <section>
            <SectionHeader title="2 · Day & time" />
            <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0">
              {days.map((x) => (
                <button key={x.iso} onClick={() => { setDay(x.iso); setTime(null); }} className={`h-10 shrink-0 rounded-lg border px-3.5 text-[13.5px] font-semibold ${x.iso === day ? 'border-brand bg-brand-soft text-brand-dark' : 'border-line bg-white hover:bg-canvas'}`}>
                  {dayLabel(x)}
                </button>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
              {slots.map((s) => (
                <button key={s.time} onClick={() => setTime(s.time)} className={`h-10 rounded-lg border text-[13.5px] font-semibold transition ${s.time === time ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:border-brand/50'}`}>
                  {s.label}
                </button>
              ))}
            </div>
            {slots.length === 0 && <p className="mt-3 rounded-lg bg-canvas p-4 text-center text-[14px] text-muted">No free slots this day — try another day.</p>}
          </section>
        </div>

        <Card className="lg:sticky lg:top-0">
          <h3 className="text-[16px] font-bold">3 · Patient</h3>
          <div className="mt-3 space-y-3">
            <label className="block">
              <span className="mb-1 block text-[13px] font-semibold">Full name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} className={input} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[13px] font-semibold">Mobile</span>
              <input value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} inputMode="numeric" placeholder="10-digit number" className={input} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[13px] font-semibold">Reason (optional)</span>
              <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. fever since 3 days" className={input} />
            </label>
          </div>
          <div className="mt-4 rounded-lg bg-canvas p-3 text-[13.5px]">
            {d && time ? (
              <>
                <p className="font-bold">{d.name}</p>
                <p className="text-muted">{dayLabel(days.find((x) => x.iso === day)!)} · {slots.find((s) => s.time === time)?.label} · ₹{d.fee_inr} at clinic</p>
              </>
            ) : (
              <p className="text-muted">Pick a doctor and a time.</p>
            )}
          </div>
          <Button onClick={book} disabled={!ready} className="mt-4 w-full">Confirm booking</Button>
        </Card>
      </div>
    </div>
  );
}
