'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Doctor } from '@/types';
import { mergeDoctors } from '@/lib/store';
import { HOSPITAL, inScope, loadPartnerSession, ROLE_INFO, savePartnerSession, scopedBookings, type PartnerSession } from '@/lib/partner';
import { Avatar } from '../DoctorCard';
import { Icon } from '../ui';
import BookingsPanel from './BookingsPanel';
import DoctorForm from './DoctorForm';
import DoctorsPanel from './DoctorsPanel';
import MyProfilePanel from './MyProfilePanel';
import PartnerLogin from './PartnerLogin';
import PartnerShell, { type NavItem } from './PartnerShell';
import SchedulePanel from './SchedulePanel';
import TodayQueue from './TodayQueue';
import { usePartnerData } from './usePartnerData';
import WalkInBooking from './WalkInBooking';

type View = 'today' | 'walkin' | 'bookings' | 'doctors' | 'schedule' | 'profile';

/** Partner portal: sign in as doctor / front desk / clinic admin, then a role-specific workspace. */
export default function PartnerApp() {
  const store = usePartnerData();
  const [session, setSession] = useState<PartnerSession | null | undefined>(undefined);
  const [view, setView] = useState<View>('today');
  const [scheduleId, setScheduleId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Doctor | 'new' | null>(null);

  useEffect(() => setSession(loadPartnerSession()), []);

  const all = useMemo(() => mergeDoctors(store.data), [store.data]);
  const scope = useMemo(() => (session ? (d: Doctor) => inScope(session, d) : () => false), [session]);
  const doctors = useMemo(() => all.filter(scope), [all, scope]);
  const bookings = useMemo(() => (session ? scopedBookings(session, store.bookings, all) : []), [session, store.bookings, all]);

  if (session === undefined) return <div className="h-dvh bg-canvas" />;
  if (!session) {
    return (
      <PartnerLogin
        onDone={(s) => {
          savePartnerSession(s);
          setSession(s);
          setView('today');
          setScheduleId(s.doctorId ?? null);
        }}
      />
    );
  }

  const me = session.role === 'doctor' ? doctors[0] : undefined;
  const place = session.facility === 'all' ? 'All clinics' : session.facility ?? me?.clinic ?? '';
  const waiting = bookings.filter((b) => b.status === 'checked_in' || (b.status === 'confirmed' && b.date === new Date().toISOString().slice(0, 10))).length;

  const nav: NavItem<View>[] =
    session.role === 'doctor'
      ? [
          { id: 'today', icon: 'calendar', label: 'Today', badge: waiting || undefined },
          { id: 'schedule', icon: 'clock', label: 'My slots' },
          { id: 'profile', icon: 'user', label: 'My profile' },
        ]
      : session.role === 'frontdesk'
        ? [
            { id: 'today', icon: 'calendar', label: 'Queue', badge: waiting || undefined },
            { id: 'walkin', icon: 'user', label: 'Walk-in' },
            { id: 'schedule', icon: 'clock', label: 'Slots & leave' },
          ]
        : [
            { id: 'today', icon: 'calendar', label: 'Today', badge: waiting || undefined },
            { id: 'bookings', icon: 'wallet', label: 'Bookings' },
            { id: 'doctors', icon: 'stethoscope', label: 'Doctors' },
            { id: 'schedule', icon: 'clock', label: 'Slots' },
          ];

  const identity = me
    ? { title: me.name, sub: me.specialty, avatar: <Avatar d={me} size={40} rounded="rounded-lg" /> }
    : {
        title: place,
        sub: `${doctors.length} doctors`,
        avatar: <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand"><Icon name={session.facility === 'all' ? 'shield' : 'building'} className="h-5 w-5" /></span>,
      };

  const logout = () => {
    savePartnerSession(null);
    setSession(null);
  };

  // New doctors added by a clinic admin join that clinic (hospital → its general branch).
  const sample = doctors[0];
  const newDefaults = session.facility && session.facility !== 'all' && sample
    ? { clinic: session.facility === HOSPITAL ? 'Sahi Care General Clinic' : sample.clinic, area: sample.area, address: sample.address }
    : undefined;

  return (
    <PartnerShell roleLabel={ROLE_INFO[session.role].title} identity={identity} nav={nav} active={view} onNav={setView} onLogout={logout} toast={store.toast}>
      {view === 'today' && (
        <TodayQueue
          title={session.role === 'doctor' ? `Good day, ${me?.name ?? 'Doctor'}` : session.role === 'frontdesk' ? "Today's queue" : 'Today at a glance'}
          subtitle={session.role === 'doctor' ? 'Your appointments, in order. Check patients in and mark them seen.' : `${place} · check patients in as they arrive.`}
          bookings={bookings}
          doctors={doctors}
          mode={session.role === 'doctor' ? 'doctor' : 'frontdesk'}
          onStatus={store.setStatus}
        />
      )}
      {view === 'walkin' && <WalkInBooking doctors={doctors.filter((d) => !store.data.hidden.includes(d.id))} bookings={store.bookings} onBook={store.addBooking} />}
      {view === 'bookings' && <BookingsPanel bookings={bookings} onStatus={store.setStatus} subtitle={`${place} · bookings, payments and payouts.`} />}
      {view === 'doctors' && (
        <DoctorsPanel
          data={store.data}
          scope={scope}
          title={session.facility === 'all' ? 'All doctors' : 'Our doctors'}
          onChange={store.update}
          onEdit={setEditing}
          onAdd={() => setEditing('new')}
          onSchedule={(id) => {
            setScheduleId(id);
            setView('schedule');
          }}
          onResetAll={session.facility === 'all' ? () => confirm('Undo every admin change (doctors, hours, blocked slots)? Bookings are kept.') && store.reset() : undefined}
        />
      )}
      {view === 'schedule' && (
        <SchedulePanel data={store.data} doctors={doctors} bookings={store.bookings} doctorId={scheduleId} onDoctor={setScheduleId} onChange={store.update} onEditHours={setEditing} />
      )}
      {view === 'profile' && me && <MyProfilePanel d={me} listed={!store.data.hidden.includes(me.id)} bookings={bookings} onEdit={() => setEditing(me)} />}

      {editing && (
        <DoctorForm
          initial={editing === 'new' ? null : editing}
          defaults={newDefaults}
          data={store.data}
          onClose={() => setEditing(null)}
          onSave={(a, msg) => {
            store.update(a, msg);
            setEditing(null);
          }}
        />
      )}
    </PartnerShell>
  );
}

