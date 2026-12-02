'use client';

import type { Booking, Doctor } from '@/types';
import { doctorHours, isSundayOff, timingsText } from '@/lib/slots';
import { Avatar } from '../DoctorCard';
import { Badge, Button, Card, Icon, PageHeader, SectionHeader } from '../ui';

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

/** A doctor's own page: how patients see them, plus earnings. Editing opens the profile form. */
export default function MyProfilePanel({ d, listed, bookings, onEdit }: { d: Doctor; listed: boolean; bookings: Booking[]; onEdit: () => void }) {
  const seen = bookings.filter((b) => b.status === 'completed');
  const online = seen.filter((b) => b.method !== 'clinic').reduce((s, b) => s + b.fee, 0);
  const atClinic = seen.filter((b) => b.method === 'clinic').reduce((s, b) => s + b.fee, 0);
  const facts: [string, string][] = [
    ['Consultation fee', inr(d.fee_inr)],
    ['Clinic hours', timingsText(doctorHours(d), isSundayOff(d))],
    ['Clinic', `${d.clinic}, ${d.area}`],
    ['Languages', d.languages.join(', ')],
  ];
  return (
    <div className="space-y-6">
      <PageHeader title="My profile" subtitle="This is what patients see in the SahiDoctor app." action={<Button size="md" onClick={onEdit}><Icon name="sliders" className="h-4 w-4" /> Edit profile</Button>} />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
        <Card>
          <div className="flex items-start gap-4">
            <Avatar d={d} size={88} rounded="rounded-xl" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[20px] font-bold">{d.name}</h2>
                <Badge tone={listed ? 'success' : 'neutral'}>{listed ? 'Listed in app' : 'Hidden'}</Badge>
              </div>
              <p className="text-[14px] text-ink/80">{d.specialty}</p>
              <p className="mt-1 text-[12px] font-bold uppercase tracking-wide text-brand">{d.experience_years} yrs · {d.qualification}</p>
              <p className="mt-1 text-[13px] font-semibold text-amber-600">{d.reviews ? `★ ${d.rating} · ${d.reviews} reviews` : 'New — no reviews yet'}</p>
            </div>
          </div>
          <p className="mt-4 text-[14.5px] leading-relaxed text-ink/80">{d.about}</p>
          <dl className="mt-4 divide-y divide-line rounded-lg border border-line">
            {facts.map(([k, v]) => (
              <div key={k} className="flex gap-4 px-3.5 py-2.5 text-[14px]">
                <dt className="w-36 shrink-0 text-muted">{k}</dt>
                <dd className="min-w-0 font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <section>
          <SectionHeader title="Earnings" />
          <Card className="space-y-3">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-wide text-muted">Patients seen</p>
              <p className="text-[26px] font-bold">{seen.length}</p>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-[14px]"><span className="text-muted">Paid online (payout due)</span><b>{inr(online)}</b></div>
            <div className="flex justify-between text-[14px]"><span className="text-muted">Collected at clinic</span><b>{inr(atClinic)}</b></div>
            <p className="rounded-lg bg-canvas p-2.5 text-[12px] text-muted">SahiDoctor keeps only the ₹19 booking fee; your full consultation fee is paid out.</p>
          </Card>
        </section>
      </div>
    </div>
  );
}
