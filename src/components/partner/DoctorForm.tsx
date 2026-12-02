'use client';

import { useState, type ReactNode } from 'react';
import { DoctorSchema, SPECIALISTS, type Doctor, type Specialist } from '@/types';
import { BASE_DOCTORS } from '@/lib/doctorMatcher';
import { doctorHours, isSundayOff, timingsText } from '@/lib/slots';
import type { AdminData } from '@/lib/store';
import { Avatar } from '../DoctorCard';
import { Icon } from '../ui';

const LANGS = ['English', 'Hindi', 'Bengali', 'Marathi', 'Tamil', 'Telugu', 'Gujarati', 'Kannada', 'Malayalam', 'Punjabi'];
const AVATARS = Array.from({ length: 60 }, (_, i) => `/avatars/d${i + 1}.svg`);
const HOURS = Array.from({ length: 18 }, (_, i) => i + 6); // 6 … 23

const hourName = (h: number) => `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`;

type Session = { on: boolean; from: number; to: number };
type Text = Record<'name' | 'qualification' | 'experience_years' | 'clinic' | 'area' | 'address' | 'distance_km' | 'fee_inr' | 'rating' | 'phone' | 'about', string>;

function sessionsOf(d: Doctor | null): [Session, Session] {
  const h = d ? doctorHours(d) : [[10, 13], [17, 20]];
  const am = h.find(([a]) => a < 14);
  const pm = h.find(([a]) => a >= 14) ?? h.find(([a]) => a >= 12 && a !== am?.[0]);
  return [
    am ? { on: true, from: am[0], to: am[1] } : { on: false, from: 10, to: 13 },
    pm ? { on: true, from: pm[0], to: pm[1] } : { on: false, from: 17, to: 20 },
  ];
}

interface Props {
  initial: Doctor | null;
  /** prefill for new doctors (e.g. the admin's clinic) */
  defaults?: Partial<Doctor>;
  data: AdminData;
  onClose: () => void;
  onSave: (a: AdminData, msg: string) => void;
}

/** Add / edit a doctor profile: identity, clinic, fee, languages, photo and clinic hours. */
export default function DoctorForm({ initial, defaults, data, onClose, onSave }: Props) {
  const isAdded = !!initial && data.added.some((d) => d.id === initial.id);
  const isEditedBase = !!initial && !!data.edits[initial.id];
  const [text, setText] = useState<Text>(() => ({
    name: initial?.name ?? 'Dr. ',
    qualification: initial?.qualification ?? 'MBBS',
    experience_years: String(initial?.experience_years ?? ''),
    clinic: initial?.clinic ?? defaults?.clinic ?? '',
    area: initial?.area ?? defaults?.area ?? '',
    address: initial?.address ?? defaults?.address ?? '',
    distance_km: String(initial?.distance_km ?? '2'),
    fee_inr: String(initial?.fee_inr ?? '300'),
    rating: String(initial?.rating ?? '0'),
    phone: initial?.phone ?? '+91',
    about: initial?.about ?? '',
  }));
  const [gender, setGender] = useState<Doctor['gender']>(initial?.gender ?? 'f');
  const [specialty, setSpecialty] = useState<Specialist>(initial?.specialty ?? 'General Physician');
  const [languages, setLanguages] = useState<string[]>(initial?.languages ?? ['English', 'Hindi']);
  const [photo, setPhoto] = useState<string | undefined>(initial?.photo ?? AVATARS[Math.floor(Math.random() * 60)]);
  const [[am, pm], setSessions] = useState<[Session, Session]>(() => sessionsOf(initial));
  const [sundayOff, setSundayOff] = useState(initial ? isSundayOff(initial) : true);
  const [errors, setErrors] = useState<string[]>([]);

  const field = (k: keyof Text) => ({
    value: text[k],
    onChange: (e: { target: { value: string } }) => setText((t) => ({ ...t, [k]: e.target.value })),
  });
  const hours: [number, number][] = [am, pm].filter((s) => s.on).map((s) => [s.from, s.to]);

  const build = (): Doctor | string[] => {
    const errs: string[] = [];
    const num = (k: keyof Text, label: string, min: number, max: number) => {
      const n = Number(text[k]);
      if (text[k].trim() === '' || !Number.isFinite(n) || n < min || n > max) errs.push(`${label} must be between ${min} and ${max}.`);
      return n;
    };
    if (text.name.replace(/^Dr\.?\s*/, '').trim().length < 2) errs.push('Enter the doctor’s name.');
    if (!text.clinic.trim()) errs.push('Enter the clinic name.');
    if (!text.area.trim()) errs.push('Enter the area / locality.');
    if (!/^\+?\d{10,13}$/.test(text.phone.replace(/[\s-]/g, ''))) errs.push('Phone must be 10–13 digits, e.g. +919812345678.');
    if (!languages.length) errs.push('Pick at least one language.');
    if (!hours.length) errs.push('Turn on at least one session (morning or evening).');
    if (am.on && am.from >= am.to) errs.push('Morning session must end after it starts.');
    if (pm.on && pm.from >= pm.to) errs.push('Evening session must end after it starts.');
    if (am.on && pm.on && am.to > pm.from) errs.push('Morning and evening sessions overlap.');
    const doc = {
      id: initial?.id ?? `x${Date.now().toString(36)}`,
      name: text.name.trim(),
      gender,
      specialty,
      qualification: text.qualification.trim() || 'MBBS',
      experience_years: num('experience_years', 'Experience', 0, 60),
      languages,
      clinic: text.clinic.trim(),
      area: text.area.trim(),
      address: text.address.trim() || text.area.trim(),
      distance_km: num('distance_km', 'Distance', 0, 100),
      fee_inr: num('fee_inr', 'Fee', 0, 10000),
      rating: num('rating', 'Rating', 0, 5),
      reviews: initial?.reviews ?? 0,
      next_slot: initial?.next_slot ?? '',
      timings: hours.length ? timingsText(hours, sundayOff) : '',
      phone: text.phone.replace(/[\s-]/g, ''),
      about: text.about.trim() || `${specialty} at ${text.clinic.trim()}.`,
      photo,
      hours,
      sunday_off: sundayOff,
    };
    if (errs.length) return errs;
    const parsed = DoctorSchema.safeParse(doc);
    return parsed.success ? parsed.data : parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
  };

  const save = () => {
    const out = build();
    if (Array.isArray(out)) {
      setErrors(out);
      return;
    }
    if (!initial) onSave({ ...data, added: [...data.added, out] }, `${out.name} added — now bookable in the app`);
    else if (isAdded) onSave({ ...data, added: data.added.map((d) => (d.id === out.id ? out : d)) }, 'Profile saved');
    else onSave({ ...data, edits: { ...data.edits, [out.id]: out } }, 'Profile saved');
  };

  const revert = () => {
    if (!initial) return;
    const edits = { ...data.edits };
    delete edits[initial.id];
    onSave({ ...data, edits }, `${BASE_DOCTORS.find((d) => d.id === initial.id)?.name ?? 'Doctor'} restored to demo profile`);
  };

  const remove = () => {
    if (!initial || !confirm(`Delete ${initial.name}? Their past bookings stay in the list.`)) return;
    onSave(
      {
        ...data,
        added: data.added.filter((d) => d.id !== initial.id),
        hidden: data.hidden.filter((x) => x !== initial.id),
        blocked: data.blocked.filter((k) => !k.startsWith(`${initial.id}|`)),
      },
      'Doctor deleted',
    );
  };

  const preview: Doctor = { ...(initial ?? BASE_DOCTORS[0]), name: text.name, specialty, photo };
  const input = 'h-11 w-full rounded-xl bg-canvas px-3 text-[14.5px] outline-none ring-1 ring-line focus:bg-white focus:ring-2 focus:ring-brand';

  const SessionRow = ({ label, s, idx }: { label: string; s: Session; idx: 0 | 1 }) => {
    const set = (patch: Partial<Session>) => setSessions((cur) => (idx === 0 ? [{ ...cur[0], ...patch }, cur[1]] : [cur[0], { ...cur[1], ...patch }]) as [Session, Session]);
    return (
      <div className={`flex flex-wrap items-center gap-2 rounded-xl p-2.5 ring-1 ${s.on ? 'bg-white ring-line' : 'bg-canvas ring-transparent'}`}>
        <label className="flex w-28 cursor-pointer items-center gap-2 text-[14px] font-semibold">
          <input type="checkbox" checked={s.on} onChange={(e) => set({ on: e.target.checked })} className="h-4 w-4 accent-[#0e7c70]" /> {label}
        </label>
        <select disabled={!s.on} value={s.from} onChange={(e) => set({ from: Number(e.target.value) })} className="h-9 rounded-lg bg-white px-2 text-[14px] ring-1 ring-line disabled:opacity-40">
          {HOURS.map((h) => <option key={h} value={h}>{hourName(h)}</option>)}
        </select>
        <span className="text-muted">to</span>
        <select disabled={!s.on} value={s.to} onChange={(e) => set({ to: Number(e.target.value) })} className="h-9 rounded-lg bg-white px-2 text-[14px] ring-1 ring-line disabled:opacity-40">
          {HOURS.map((h) => <option key={h} value={h}>{hourName(h)}</option>)}
          <option value={24}>12 AM</option>
        </select>
      </div>
    );
  };

  return (
    <div className="fade-in fixed inset-0 z-40 flex justify-end bg-ink/40" onClick={onClose}>
      <div className="sheet-up flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl md:animate-none" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal aria-label={initial ? 'Edit doctor' : 'Add doctor'}>
        <div className="flex items-center gap-3 border-b border-line px-5 py-4">
          <Avatar d={preview} size={44} rounded="rounded-xl" />
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-bold uppercase tracking-wide text-muted">{initial ? 'Edit doctor' : 'Add doctor'}</p>
            <p className="truncate text-[17px] font-bold">{text.name.trim() || 'New doctor'}</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full hover:bg-canvas"><Icon name="close" /></button>
        </div>

        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5">
          <Group title="Profile">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Full name"><input {...field('name')} className={input} /></Field>
              <Field label="Specialty">
                <select value={specialty} onChange={(e) => setSpecialty(e.target.value as Specialist)} className={input}>
                  {SPECIALISTS.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="Qualification"><input {...field('qualification')} className={input} placeholder="MBBS, MD (Medicine)" /></Field>
              <Field label="Experience (years)"><input {...field('experience_years')} inputMode="numeric" className={input} /></Field>
              <Field label="Gender">
                <div className="flex gap-2">
                  {(['f', 'm'] as const).map((g) => (
                    <button key={g} type="button" onClick={() => setGender(g)} className={`h-11 flex-1 rounded-xl text-[14px] font-semibold ring-1 ${gender === g ? 'bg-brand-soft text-brand-dark ring-brand' : 'ring-line'}`}>
                      {g === 'f' ? 'Female' : 'Male'}
                    </button>
                  ))}
                </div>
              </Field>
              <Field label="Rating shown (0 = new)"><input {...field('rating')} inputMode="decimal" className={input} /></Field>
            </div>
            <Field label="About (shown on profile)">
              <textarea {...field('about')} rows={2} className={`${input} h-auto py-2.5`} placeholder="What patients usually come for…" />
            </Field>
            <Field label="Languages spoken">
              <div className="flex flex-wrap gap-1.5">
                {LANGS.map((l) => {
                  const on = languages.includes(l);
                  return (
                    <button key={l} type="button" onClick={() => setLanguages((cur) => (on ? cur.filter((x) => x !== l) : [...cur, l]))} className={`h-9 rounded-full px-3 text-[13px] font-semibold ring-1 ${on ? 'bg-brand text-white ring-brand' : 'ring-line hover:bg-canvas'}`}>
                      {on && '✓ '}{l}
                    </button>
                  );
                })}
              </div>
            </Field>
            <Field label="Photo">
              <div className="grid max-h-[148px] grid-cols-10 gap-1.5 overflow-y-auto rounded-xl bg-canvas p-2">
                {AVATARS.map((src) => (
                  <button key={src} type="button" onClick={() => setPhoto(src)} aria-label={`Use portrait ${src}`} className={`overflow-hidden rounded-lg bg-white ring-2 ${photo === src ? 'ring-brand' : 'ring-transparent hover:ring-line'}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" loading="lazy" className="aspect-square w-full" />
                  </button>
                ))}
              </div>
            </Field>
          </Group>

          <Group title="Clinic & fee">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Clinic name"><input {...field('clinic')} className={input} /></Field>
              <Field label="Area / locality"><input {...field('area')} className={input} /></Field>
              <Field label="Address" wide><input {...field('address')} className={input} /></Field>
              <Field label="Consultation fee (₹)"><input {...field('fee_inr')} inputMode="numeric" className={input} /></Field>
              <Field label="Clinic phone"><input {...field('phone')} inputMode="tel" className={input} /></Field>
              <Field label="Distance shown (km, demo)"><input {...field('distance_km')} inputMode="decimal" className={input} /></Field>
            </div>
          </Group>

          <Group title="Clinic hours">
            <div className="space-y-2">
              <SessionRow label="Morning" s={am} idx={0} />
              <SessionRow label="Evening" s={pm} idx={1} />
              <label className="flex cursor-pointer items-center gap-2 px-1 pt-1 text-[14px] font-semibold">
                <input type="checkbox" checked={!sundayOff} onChange={(e) => setSundayOff(!e.target.checked)} className="h-4 w-4 accent-[#0e7c70]" /> Open on Sundays
              </label>
              {hours.length > 0 && <p className="px-1 text-[13px] text-muted">Patients see: <b className="text-ink">{timingsText(hours, sundayOff)}</b> · 30-minute slots</p>}
            </div>
          </Group>

        </div>

        {errors.length > 0 && (
          <ul className="max-h-32 space-y-0.5 overflow-y-auto border-t border-red-100 bg-red-50 px-5 py-3 text-[13.5px] font-semibold text-danger" role="alert">
            {errors.map((e) => <li key={e}>• {e}</li>)}
          </ul>
        )}

        <div className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-4">
          {isEditedBase && <button onClick={revert} className="h-11 rounded-xl px-4 text-[14px] font-semibold text-muted ring-1 ring-line hover:bg-canvas">Restore demo profile</button>}
          {isAdded && <button onClick={remove} className="h-11 rounded-xl px-4 text-[14px] font-semibold text-danger ring-1 ring-red-100 hover:bg-red-50">Delete</button>}
          <button onClick={onClose} className="ml-auto h-11 rounded-xl px-4 text-[14px] font-semibold ring-1 ring-line hover:bg-canvas">Cancel</button>
          <button onClick={save} className="h-11 rounded-xl bg-brand px-5 text-[14.5px] font-semibold text-white hover:bg-brand-dark">{initial ? 'Save changes' : 'Add doctor'}</button>
        </div>
      </div>
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h3 className="text-[13px] font-bold uppercase tracking-wide text-muted">{title}</h3>
      {children}
    </section>
  );
}

function Field({ label, wide, children }: { label: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={wide ? 'sm:col-span-2' : ''}>
      <p className="mb-1 text-[13px] font-semibold">{label}</p>
      {children}
    </div>
  );
}
