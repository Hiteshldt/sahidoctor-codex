'use client';

import { useState } from 'react';
import type { Booking, Doctor, Language, PaymentMethod, UserAccount } from '@/types';
import { t } from '@/lib/i18n';
import { dayLabel, nextDays, PLATFORM_FEE, timeLabel } from '@/lib/slots';
import { specialistLocal } from '@/lib/specialties';
import { Avatar } from './DoctorCard';
import { BottomBar, Button, Icon, Scroll, type IconName } from './ui';

interface Props {
  d: Doctor;
  lang: Language;
  date: string;
  time: string;
  user: UserAccount;
  reason?: string;
  onPaid: (b: Booking) => void;
}

const UPI_APPS = [
  { id: 'gpay', label: 'GPay', bg: '#e8f0fe', fg: '#1a73e8' },
  { id: 'phonepe', label: 'PhonePe', bg: '#f1e8fd', fg: '#5f259f' },
  { id: 'paytm', label: 'Paytm', bg: '#e5f6fd', fg: '#00baf2' },
  { id: 'bhim', label: 'BHIM', bg: '#fff1e6', fg: '#e8711a' },
];

/**
 * Demo payment gateway. SahiDoctor collects the consultation fee + a small booking fee
 * and settles with the clinic (marketplace model). Nothing is charged in this prototype.
 */
export default function CheckoutScreen({ d, lang, date, time, user, reason, onPaid }: Props) {
  const [method, setMethod] = useState<PaymentMethod>('upi');
  const [upiApp, setUpiApp] = useState('gpay');
  const [paying, setPaying] = useState(false);
  const day = nextDays(7).find((x) => x.iso === date);
  const platformFee = method === 'clinic' ? 0 : PLATFORM_FEE;
  const total = d.fee_inr + platformFee;

  const pay = () => {
    setPaying(true);
    setTimeout(() => {
      onPaid({
        id: `SD${Date.now().toString(36).toUpperCase().slice(-6)}`,
        doctorId: d.id,
        date,
        time,
        patientName: user.name,
        patientPhone: user.phone,
        reason,
        fee: d.fee_inr,
        platformFee,
        total,
        method,
        status: 'confirmed',
        createdAt: new Date().toISOString(),
      });
    }, 1600);
  };

  const methods: [PaymentMethod, IconName, string, string][] = [
    ['upi', 'wallet', t('upi', lang), 'GPay · PhonePe · Paytm · BHIM'],
    ['card', 'card', t('card', lang), 'Visa · Mastercard · RuPay'],
    ['clinic', 'building', t('payAtClinic', lang), 'No booking fee'],
  ];

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <Scroll className="space-y-3">
        {/* appointment summary */}
        <section className="rounded-xl border border-line bg-white p-4">
          <div className="flex items-center gap-3">
            <Avatar d={d} size={52} />
            <div className="min-w-0">
              <p className="truncate text-[16px] font-bold">{d.name}</p>
              <p className="truncate text-[13px] text-muted">{specialistLocal(d.specialty, lang)} · {d.clinic}</p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-canvas px-3 py-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">📅 {day ? dayLabel(day) : date}</p>
              <p className="text-[16px] font-bold">{timeLabel(time)}</p>
            </div>
            <div className="rounded-xl bg-canvas px-3 py-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{t('patient', lang)}</p>
              <p className="truncate text-[16px] font-bold">{user.name}</p>
            </div>
          </div>
          {reason && <p className="mt-2 line-clamp-2 rounded-xl bg-brand-soft/60 px-3 py-2 text-[13px] text-brand-dark"><b>{t('reason', lang)}:</b> {reason}</p>}
        </section>

        {/* payment method */}
        <section>
          <h2 className="mb-2 text-[16px] font-bold">{t('paymentMethod', lang)}</h2>
          <div className="space-y-2">
            {methods.map(([id, icon, label, sub]) => {
              const on = method === id;
              return (
                <div key={id} className={`rounded-xl bg-white ring-1 transition ${on ? 'ring-2 ring-brand' : 'ring-line'}`}>
                  <button onClick={() => setMethod(id)} aria-pressed={on} className="flex w-full items-center gap-3 rounded-xl p-3 text-left">
                    <span className={`grid h-10 w-10 place-items-center rounded-xl ${on ? 'bg-brand text-white' : 'bg-canvas text-ink'}`}><Icon name={icon} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-bold">{label}</span>
                      <span className="block text-[12px] text-muted">{sub}</span>
                    </span>
                    <span className={`grid h-5 w-5 place-items-center rounded-full ring-2 ${on ? 'ring-brand' : 'ring-slate-300'}`}>{on && <span className="h-2.5 w-2.5 rounded-full bg-brand" />}</span>
                  </button>
                  {on && id === 'upi' && (
                    <div className="grid grid-cols-4 gap-2 px-3.5 pb-3.5">
                      {UPI_APPS.map((a) => (
                        <button
                          key={a.id}
                          onClick={() => setUpiApp(a.id)}
                          aria-pressed={upiApp === a.id}
                          className={`flex h-14 flex-col items-center justify-center rounded-xl text-[12px] font-bold transition ${upiApp === a.id ? 'ring-2 ring-brand' : ''}`}
                          style={{ background: a.bg, color: a.fg }}
                        >
                          {a.label}
                        </button>
                      ))}
                    </div>
                  )}
                  {on && id === 'card' && (
                    <div className="grid grid-cols-2 gap-2 px-3.5 pb-3.5">
                      <input disabled value="4111 1111 1111 1111" className="col-span-2 h-11 rounded-xl bg-canvas px-3 text-[14px] text-muted" aria-label="Card number (demo)" />
                      <input disabled value="12/29" className="h-11 rounded-xl bg-canvas px-3 text-[14px] text-muted" aria-label="Expiry (demo)" />
                      <input disabled value="•••" className="h-11 rounded-xl bg-canvas px-3 text-[14px] text-muted" aria-label="CVV (demo)" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* bill */}
        <section className="rounded-xl border border-line bg-white p-4 text-[14.5px]">
          <div className="flex justify-between py-1"><span className="text-muted">{t('consultationFee', lang)}</span><span>₹{d.fee_inr}</span></div>
          <div className="flex justify-between py-1"><span className="text-muted">{t('platformFee', lang)}</span><span>{platformFee ? `₹${platformFee}` : 'Free'}</span></div>
          <div className="mt-1 flex justify-between border-t border-dashed border-line pt-2 text-[16px] font-bold"><span>{t('total', lang)}</span><span>₹{total}</span></div>
        </section>
        <p className="flex items-center justify-center gap-1.5 text-[12px] text-muted"><Icon name="shield" className="h-3.5 w-3.5" /> {t('demoPayment', lang)}</p>
      </Scroll>

      <BottomBar>
        <Button onClick={pay} disabled={paying} className="w-full">
          {method === 'clinic' ? t('bookAppointment', lang) : `${t('pay', lang)} ₹${total}`}
        </Button>
      </BottomBar>

      {paying && (
        <div className="fade-in absolute inset-0 z-20 grid place-items-center bg-white/85 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-4">
            <span className="spin-slow block h-14 w-14 rounded-full border-[5px] border-brand-soft border-t-brand motion-reduce:animate-none" />
            <p className="text-[16px] font-semibold">{t('payingNow', lang)}</p>
            <p className="text-[12px] text-muted">{method === 'upi' ? UPI_APPS.find((a) => a.id === upiApp)?.label : method === 'card' ? 'Card •••• 1111' : t('payAtClinic', lang)}</p>
          </div>
        </div>
      )}
    </div>
  );
}
