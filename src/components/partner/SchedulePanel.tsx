'use client';

import { useMemo, useState } from 'react';
import type { Booking, Doctor } from '@/types';
import type { AdminData } from '@/lib/store';
import { dayLabel, dayOffKey, doctorHours, isDayOff, isSundayOff, nextDays, slotKey, slotsFor, timingsText, type Slot, type SlotState } from '@/lib/slots';
import { Avatar } from '../DoctorCard';
import { PageHeader } from '../ui';

interface Props {
  data: AdminData;
  /** doctors this user can schedule (a doctor sees only themself) */
  doctors: Doctor[];
  bookings: Booking[];
  doctorId: string | null;
  onDoctor: (id: string) => void;
  onChange: (a: AdminData, msg?: string) => void;
  onEditHours: (d: Doctor) => void;
}

const LOOK: Record<SlotState, string> = {
  free: 'bg-white ring-1 ring-line hover:ring-2 hover:ring-brand',
  blocked: 'bg-[repeating-linear-gradient(135deg,#f1f3f5_0,#f1f3f5_6px,#e7ebef_6px,#e7ebef_12px)] text-slate-500 ring-1 ring-line hover:ring-2 hover:ring-slate-400',
  booked: 'bg-brand text-white',
  taken: 'bg-slate-100 text-slate-500',
  past: 'bg-transparent text-slate-300 ring-1 ring-line',
};
const HINT: Record<SlotState, string> = {
  free: 'Open',
  blocked: 'Closed',
  booked: '',
  taken: 'Phone / walk-in',
  past: 'Past',
};

/** Open or close individual slots, mark days off, see who is booked in each slot. */
/** Open/close slots and mark leave for one doctor at a time. */
export default function SchedulePanel({ data, doctors: all, bookings, doctorId, onDoctor, onChange, onEditHours }: Props) {
  const doc = all.find((d) => d.id === doctorId) ?? all[0];
  const days = useMemo(() => nextDays(7), []);
  const [day, setDay] = useState(days[0].iso);

  const live = bookings.filter((b) => b.status !== 'cancelled');
  const bookedKeys = live.map((b) => slotKey(b.doctorId, b.date, b.time));
  const patientAt = (time: string) => live.find((b) => b.doctorId === doc.id && b.date === day && b.time === time)?.patientName;

  // slotsFor() hides a day off entirely; compute the grid as if the day were open so the admin still sees it.
  const dayOff = isDayOff(doc, day);
  const sunday = new Date(`${day}T00:00:00`).getDay() === 0;
  const closedSunday = sunday && isSundayOff(doc);
  const slots: Slot[] = dayOff ? [] : slotsFor(doc, day, new Date(), bookedKeys);

  const toggleSlot = (s: Slot) => {
    const key = slotKey(doc.id, day, s.time);
    if (s.state === 'free') onChange({ ...data, blocked: [...data.blocked, key] }, `${s.label} closed`);
    else if (s.state === 'blocked') onChange({ ...data, blocked: data.blocked.filter((k) => k !== key) }, `${s.label} opened`);
  };
  const setAll = (close: boolean) => {
    const keys = slots.filter((s) => s.state === (close ? 'free' : 'blocked')).map((s) => slotKey(doc.id, day, s.time));
    if (!keys.length) return;
    onChange(
      { ...data, blocked: close ? [...data.blocked, ...keys] : data.blocked.filter((k) => !keys.includes(k)) },
      close ? `Closed ${keys.length} open slots` : `Opened ${keys.length} slots`,
    );
  };
  const toggleDayOff = () => {
    const key = dayOffKey(doc.id, day);
    const dayBookings = live.filter((b) => b.doctorId === doc.id && b.date === day && (b.status === 'confirmed' || b.status === 'checked_in')).length;
    if (!dayOff && dayBookings && !confirm(`${dayBookings} patient(s) are booked that day. Mark leave anyway? (Their bookings stay — call them to reschedule.)`)) return;
    onChange({ ...data, blocked: dayOff ? data.blocked.filter((k) => k !== key) : [...data.blocked, key] }, dayOff ? 'Leave removed' : 'Marked as leave — no new bookings that day');
  };

  const count = (st: SlotState) => slots.filter((s) => s.state === st).length;
  const morning = slots.filter((s) => s.time < '12:00');
  const later = slots.filter((s) => s.time >= '12:00');

  const Grid = ({ list, title }: { list: Slot[]; title: string }) =>
    list.length ? (
      <div>
        <p className="mb-2 text-[13px] font-semibold text-muted">{title}</p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {list.map((s) => {
            const who = s.state === 'booked' ? patientAt(s.time) : null;
            const clickable = s.state === 'free' || s.state === 'blocked';
            return (
              <button
                key={s.time}
                disabled={!clickable}
                onClick={() => toggleSlot(s)}
                title={clickable ? (s.state === 'free' ? 'Click to close this slot' : 'Click to open this slot') : undefined}
                className={`flex h-16 flex-col items-center justify-center rounded-xl px-1 transition disabled:cursor-default ${LOOK[s.state]}`}
              >
                <span className="text-[14px] font-bold">{s.label}</span>
                <span className={`max-w-full truncate text-[11.5px] font-semibold ${s.state === 'free' ? 'text-emerald-600' : ''}`}>{who ?? HINT[s.state]}</span>
              </button>
            );
          })}
        </div>
      </div>
    ) : null;

  return (
    <div>
      <PageHeader title="Slots & leave" subtitle="Close a slot or mark leave — the patient app stops offering it straight away." />

      <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-white p-4">
        <Avatar d={doc} size={52} />
        <div className="min-w-0 flex-1">
          {all.length > 1 ? <select
            value={doc.id}
            onChange={(e) => onDoctor(e.target.value)}
            aria-label="Doctor"
            className="h-10 max-w-full rounded-xl bg-canvas px-3 text-[15px] font-bold outline-none ring-1 ring-line focus:ring-2 focus:ring-brand"
          >
            {all.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} — {d.specialty}
              </option>
            ))}
          </select> : <p className="text-[16px] font-bold">{doc.name} <span className="font-medium text-muted">· {doc.specialty}</span></p>}
          <p className="mt-1 text-[13px] text-muted">
            🕒 {timingsText(doctorHours(doc), isSundayOff(doc))} · {doc.clinic}
          </p>
        </div>
        <button onClick={() => onEditHours(doc)} className="h-10 rounded-xl px-3.5 text-[13.5px] font-semibold ring-1 ring-line hover:bg-canvas">Change hours</button>
      </div>

      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
        {days.map((x) => {
          const on = x.iso === day;
          const off = isDayOff(doc, x.iso) || (new Date(`${x.iso}T00:00:00`).getDay() === 0 && isSundayOff(doc));
          const appts = live.filter((b) => b.doctorId === doc.id && b.date === x.iso && (b.status === 'confirmed' || b.status === 'checked_in')).length;
          return (
            <button
              key={x.iso}
              onClick={() => setDay(x.iso)}
              className={`flex h-[78px] w-[84px] shrink-0 flex-col items-center justify-center rounded-2xl transition ${on ? 'bg-ink text-white' : 'bg-white ring-1 ring-line hover:bg-canvas'}`}
            >
              <span className={`text-[11px] font-semibold uppercase ${on ? 'text-white/70' : 'text-muted'}`}>{x.rel ? dayLabel(x) : x.weekday}</span>
              <span className="text-[20px] font-bold leading-tight">{x.dayNum}</span>
              <span className={`text-[11px] font-semibold ${off ? 'text-amber-500' : appts ? (on ? 'text-emerald-300' : 'text-brand') : on ? 'text-white/60' : 'text-muted'}`}>
                {off ? 'Off' : appts ? `${appts} booked` : '—'}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 rounded-xl border border-line bg-white p-4 md:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <p className="mr-auto text-[15px] font-bold">
            {dayLabel(days.find((x) => x.iso === day)!)}
            {!dayOff && !closedSunday && (
              <span className="ml-2 text-[13px] font-semibold text-muted">
                {count('free')} open · {count('booked')} booked · {count('blocked')} closed
              </span>
            )}
          </p>
          {!dayOff && !closedSunday && (
            <>
              <button onClick={() => setAll(true)} className="h-9 rounded-lg px-3 text-[13px] font-semibold ring-1 ring-line hover:bg-canvas">Close all open</button>
              <button onClick={() => setAll(false)} className="h-9 rounded-lg px-3 text-[13px] font-semibold ring-1 ring-line hover:bg-canvas">Reopen closed</button>
            </>
          )}
          {!closedSunday && (
            <button
              onClick={toggleDayOff}
              className={`h-9 rounded-lg px-3 text-[13px] font-semibold ${dayOff ? 'bg-amber-500 text-white hover:bg-amber-600' : 'text-amber-700 ring-1 ring-amber-200 hover:bg-amber-50'}`}
            >
              {dayOff ? 'On leave — undo' : 'Mark leave'}
            </button>
          )}
        </div>

        <div className="mt-4 space-y-4">
          {closedSunday && <p className="rounded-xl bg-canvas p-6 text-center text-[14px] text-muted">Clinic is closed on Sundays. Use “Change hours” to open on Sundays.</p>}
          {dayOff && <p className="rounded-xl bg-amber-50 p-6 text-center text-[14px] font-semibold text-amber-800">Doctor on leave — patients can’t book this day.</p>}
          {!dayOff && !closedSunday && (
            <>
              <Grid list={morning} title="☀️ Morning" />
              <Grid list={later} title="🌇 Afternoon / evening" />
            </>
          )}
        </div>

        {!dayOff && !closedSunday && (
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-line pt-3 text-[12px] font-semibold text-muted">
            <Legend cls={LOOK.free} label="Open — click to close" />
            <Legend cls={LOOK.blocked} label="Closed by clinic — click to open" />
            <Legend cls={LOOK.booked} label="Booked in app" />
            <Legend cls={LOOK.taken} label="Phone / walk-in (demo)" />
          </div>
        )}
      </div>
    </div>
  );
}

function Legend({ cls, label }: { cls: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`inline-block h-3.5 w-5 rounded ${cls}`} /> {label}
    </span>
  );
}
