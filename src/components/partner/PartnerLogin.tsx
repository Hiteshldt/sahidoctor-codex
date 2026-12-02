'use client';

import { useMemo, useState } from 'react';
import { ALL_DOCTORS } from '@/lib/doctorMatcher';
import { facilities, PARTNER_PIN, ROLE_INFO, type PartnerRole, type PartnerSession } from '@/lib/partner';
import { Avatar } from '../DoctorCard';
import Logo from '../Logo';
import { Button, Icon, type IconName } from '../ui';

const ROLE_ICON: Record<PartnerRole, IconName> = { doctor: 'stethoscope', frontdesk: 'building', admin: 'shield' };
const VALUE: [IconName, string][] = [
  ['calendar', 'Patients book real slots — no phone tag'],
  ['doc', 'Every patient arrives with an English OPD brief'],
  ['globe', 'Reach patients in 11 Indian languages'],
];

/** Partner sign-in: role → who (doctor profile / clinic) → PIN. Prototype: demo PIN, no real accounts. */
export default function PartnerLogin({ onDone }: { onDone: (s: PartnerSession) => void }) {
  const [role, setRole] = useState<PartnerRole | null>(null);
  const [who, setWho] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [pin, setPin] = useState('');
  const [err, setErr] = useState(false);

  const clinics = useMemo(() => facilities(ALL_DOCTORS), []);
  const options = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (role === 'doctor') {
      return ALL_DOCTORS.filter((d) => !needle || `${d.name} ${d.specialty} ${d.clinic}`.toLowerCase().includes(needle)).map((d) => ({ id: d.id, title: d.name, sub: `${d.specialty} · ${d.clinic}`, doctor: d }));
    }
    const list = clinics.filter((c) => !needle || c.name.toLowerCase().includes(needle)).map((c) => ({ id: c.name, title: c.name, sub: `${c.doctors} doctor${c.doctors > 1 ? 's' : ''} · ${c.area}`, doctor: undefined }));
    return role === 'admin' ? [{ id: 'all', title: 'All clinics — SahiDoctor team', sub: `${clinics.length} facilities · platform view`, doctor: undefined }, ...list] : list;
  }, [role, q, clinics]);

  const submit = (p = pin) => {
    if (!role || !who) return;
    if (p !== PARTNER_PIN) return setErr(true);
    onDone(role === 'doctor' ? { role, doctorId: who } : { role, facility: who });
  };
  const pickRole = (r: PartnerRole) => {
    setRole(r);
    setWho(null);
    setQ('');
  };

  const stepTitle = 'text-[12px] font-bold uppercase tracking-[.08em] text-muted';

  return (
    <div className="grid h-dvh overflow-y-auto bg-canvas lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {/* ── brand panel ── */}
      <aside className="relative overflow-hidden bg-[linear-gradient(150deg,#0e7c70_0%,#0a5c54_60%,#083f3a_100%)] px-6 py-6 text-white lg:flex lg:flex-col lg:px-12 lg:py-12">
        <span className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/5" />
        <span className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-white/5" />
        <div className="relative flex items-center gap-2.5">
          <Logo size={40} />
          <span className="text-[20px] font-bold">SahiDoctor <span className="font-semibold text-white/70">for partners</span></span>
        </div>
        <div className="relative mx-auto mt-10 hidden w-full max-w-[360px] rounded-2xl bg-white/95 p-6 shadow-[0_30px_60px_-30px_rgba(0,0,0,.5)] lg:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/illustrations/doctors.svg" alt="" className="mx-auto h-40" />
        </div>
        <div className="relative mt-6 lg:mt-auto">
          <h1 className="text-[24px] font-bold leading-tight tracking-tight lg:text-[38px]">Run your clinic’s day,<br className="hidden lg:block" /> one simple screen.</h1>
          <ul className="mt-6 hidden space-y-3.5 lg:block">
            {VALUE.map(([icon, text]) => (
              <li key={text} className="flex items-center gap-3 text-[15.5px] text-white/90">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/10"><Icon name={icon} className="h-[18px] w-[18px]" /></span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative mt-10 hidden text-[12.5px] text-white/60 lg:block">Prototype · demo data · nothing leaves this browser.</p>
      </aside>

      {/* ── form ── */}
      <main className="flex justify-center px-4 py-6 lg:items-center lg:px-12 lg:py-10">
        <div className="w-full max-w-xl space-y-6">
          <header>
            <h2 className="text-[24px] font-bold tracking-tight lg:text-[28px]">Partner sign in</h2>
            <p className="mt-1 text-[14px] text-muted">
              Patient? <a href="/" className="font-semibold text-brand">Open the patient app →</a>
            </p>
          </header>

          {/* 1 · role */}
          <section>
            <p className={stepTitle}>1 · I am a</p>
            <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
              {(Object.keys(ROLE_INFO) as PartnerRole[]).map((r) => {
                const on = role === r;
                return (
                  <button
                    key={r}
                    onClick={() => pickRole(r)}
                    aria-pressed={on}
                    className={`flex items-start gap-3 rounded-xl border bg-white p-3.5 text-left transition sm:flex-col sm:gap-2.5 ${on ? 'border-brand ring-4 ring-brand/10' : 'border-line hover:border-brand/40'}`}
                  >
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${on ? 'bg-brand text-white' : 'bg-brand-soft text-brand'}`}><Icon name={ROLE_ICON[r]} className="h-5 w-5" /></span>
                    <span>
                      <span className="block text-[15px] font-bold">{ROLE_INFO[r].title}</span>
                      <span className="mt-0.5 block text-[12.5px] leading-snug text-muted">{ROLE_INFO[r].blurb}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2 · who */}
          {role && (
            <section className="fade-in">
              <p className={stepTitle}>2 · {role === 'doctor' ? 'Your profile' : 'Your clinic / hospital'}</p>
              <div className="mt-2 overflow-hidden rounded-xl border border-line bg-white">
                <label className="flex h-11 items-center gap-2 border-b border-line px-3.5">
                  <Icon name="search" className="h-4 w-4 text-muted" />
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={role === 'doctor' ? 'Search your name or specialty' : 'Search clinic or hospital'} className="min-w-0 flex-1 bg-transparent text-[14.5px] outline-none" />
                </label>
                <ul className="no-scrollbar max-h-56 overflow-y-auto">
                  {options.slice(0, 60).map((o) => {
                    const on = who === o.id;
                    return (
                      <li key={o.id}>
                        <button onClick={() => setWho(o.id)} className={`flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition ${on ? 'bg-brand-soft' : 'hover:bg-canvas'}`}>
                          {o.doctor ? (
                            <Avatar d={o.doctor} size={36} rounded="rounded-lg" />
                          ) : (
                            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${o.id === 'all' ? 'bg-ink text-white' : 'bg-canvas text-brand'}`}><Icon name={o.id === 'all' ? 'shield' : 'building'} className="h-[18px] w-[18px]" /></span>
                          )}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[14.5px] font-semibold">{o.title}</span>
                            <span className="block truncate text-[12.5px] text-muted">{o.sub}</span>
                          </span>
                          {on && <Icon name="check" className="h-5 w-5 text-brand" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>
          )}

          {/* 3 · PIN */}
          {role && who && (
            <form
              className="fade-in"
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
            >
              <p className={stepTitle}>3 · Staff PIN</p>
              <div className="mt-2 flex gap-2">
                <input
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value.replace(/\D/g, '').slice(0, 6));
                    setErr(false);
                  }}
                  inputMode="numeric"
                  autoComplete="off"
                  aria-label="Staff PIN"
                  placeholder="••••"
                  className={`h-[52px] min-w-0 flex-1 rounded-xl border bg-white px-4 text-[20px] font-bold tracking-[.4em] outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10 ${err ? 'border-danger' : 'border-line'}`}
                />
                <Button type="submit" disabled={pin.length < 4} className="px-6">Sign in</Button>
              </div>
              {err && <p className="mt-2 text-[13px] font-semibold text-danger">Wrong PIN. The demo PIN is {PARTNER_PIN}.</p>}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-amber-50 px-3 py-2.5 text-[12.5px] font-semibold text-amber-800">
                <span>Demo PIN: {PARTNER_PIN}</span>
                <button type="button" onClick={() => submit(PARTNER_PIN)} className="font-bold text-brand-dark underline">Sign in with demo PIN →</button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
