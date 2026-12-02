'use client';

import { useMemo, useState } from 'react';
import { SPECIALISTS, type Doctor, type Specialist } from '@/types';
import { mergeDoctors, type AdminData } from '@/lib/store';
import { doctorHours, isSundayOff, timingsText } from '@/lib/slots';
import { Avatar } from '../DoctorCard';
import { Icon, PageHeader } from '../ui';

interface Props {
  data: AdminData;
  /** doctors this user manages */
  scope: (d: Doctor) => boolean;
  title?: string;
  onChange: (a: AdminData, msg?: string) => void;
  onEdit: (d: Doctor) => void;
  onAdd: () => void;
  onSchedule: (id: string) => void;
  onResetAll?: () => void;
}

/** Doctor directory management (add / edit / list or hide) for a clinic admin. */
export default function DoctorsPanel({ data, scope, title = 'Doctors', onChange, onEdit, onAdd, onSchedule, onResetAll }: Props) {
  const [q, setQ] = useState('');
  const [spec, setSpec] = useState<Specialist | 'all'>('all');
  const all = useMemo(() => mergeDoctors(data).filter(scope), [data, scope]);
  const addedIds = new Set(data.added.map((d) => d.id));

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return all.filter((d) => (spec === 'all' || d.specialty === spec) && (!needle || `${d.name} ${d.clinic} ${d.area} ${d.id}`.toLowerCase().includes(needle)));
  }, [all, q, spec]);

  const toggleHidden = (d: Doctor) => {
    const hidden = data.hidden.includes(d.id) ? data.hidden.filter((x) => x !== d.id) : [...data.hidden, d.id];
    onChange({ ...data, hidden }, hidden.includes(d.id) ? `${d.name} hidden from the app` : `${d.name} listed in the app`);
  };

  const listed = all.filter((d) => !data.hidden.includes(d.id)).length;
  const hiddenCount = all.length - listed;
  const edited = Object.keys(data.edits).length;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageHeader title={title} subtitle={`${listed} listed in the app · ${hiddenCount} hidden`} />
        <div className="flex gap-2">
          {onResetAll && (edited > 0 || data.added.length > 0 || data.hidden.length > 0 || data.blocked.length > 0) && (
            <button onClick={onResetAll} className="h-11 rounded-xl px-4 text-[14px] font-semibold text-muted ring-1 ring-line hover:bg-white">
              Reset demo data
            </button>
          )}
          <button onClick={onAdd} className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-brand px-4 text-[14.5px] font-semibold text-white hover:bg-brand-dark">
            <span className="text-[18px] leading-none">+</span> Add doctor
          </button>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl bg-white px-3.5 ring-1 ring-line focus-within:ring-2 focus-within:ring-brand sm:max-w-sm">
          <Icon name="search" className="h-4 w-4 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, clinic, area" className="min-w-0 flex-1 bg-transparent text-[14px] outline-none" />
        </label>
        <select
          value={spec}
          onChange={(e) => setSpec(e.target.value as Specialist | 'all')}
          className="h-11 rounded-xl bg-white px-3 text-[14px] font-semibold outline-none ring-1 ring-line focus:ring-2 focus:ring-brand"
        >
          <option value="all">All specialties</option>
          {SPECIALISTS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <ul className="mt-4 grid gap-3 lg:grid-cols-2">
        {list.map((d) => {
          const hidden = data.hidden.includes(d.id);
          return (
            <li key={d.id} className={`rounded-xl border border-line bg-white p-4 ${hidden ? 'opacity-60' : ''}`}>
              <div className="flex gap-3">
                <Avatar d={d} size={56} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="truncate text-[15.5px] font-bold">{d.name}</p>
                    {addedIds.has(d.id) && <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-bold text-violet-700">New</span>}
                    {data.edits[d.id] && <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-sky-700">Edited</span>}
                    {hidden && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">Hidden</span>}
                  </div>
                  <p className="truncate text-[13px] text-muted">
                    {d.specialty} · {d.qualification} · {d.experience_years} yrs
                  </p>
                  <p className="truncate text-[13px] text-muted">
                    {d.clinic}, {d.area} · ₹{d.fee_inr} · {d.reviews ? `★ ${d.rating} (${d.reviews})` : 'no reviews yet'}
                  </p>
                  <p className="mt-1 truncate text-[12.5px] font-semibold text-ink/70">
                    🕒 {timingsText(doctorHours(d), isSundayOff(d))}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => onEdit(d)} className="h-9 rounded-lg px-3 text-[13px] font-semibold ring-1 ring-line hover:bg-canvas">Edit profile</button>
                <button onClick={() => onSchedule(d.id)} className="h-9 rounded-lg px-3 text-[13px] font-semibold ring-1 ring-line hover:bg-canvas">Slots & leave</button>
                <label className="ml-auto inline-flex cursor-pointer items-center gap-2 text-[13px] font-semibold text-muted">
                  Listed
                  <button
                    role="switch"
                    aria-checked={!hidden}
                    aria-label={`Show ${d.name} in the patient app`}
                    onClick={() => toggleHidden(d)}
                    className={`relative h-6 w-11 rounded-full transition ${hidden ? 'bg-slate-300' : 'bg-brand'}`}
                  >
                    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${hidden ? 'left-0.5' : 'left-[22px]'}`} />
                  </button>
                </label>
              </div>
            </li>
          );
        })}
      </ul>
      {list.length === 0 && <p className="mt-4 rounded-xl border border-line bg-white p-8 text-center text-[14px] text-muted">No doctors match.</p>}
    </div>
  );
}
