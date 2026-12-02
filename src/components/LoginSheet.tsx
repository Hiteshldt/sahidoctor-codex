'use client';

import { useEffect, useRef, useState } from 'react';
import type { Language, UserAccount } from '@/types';
import { t } from '@/lib/i18n';
import Logo from './Logo';
import { Button, Icon, Sheet } from './ui';

const DEMO_OTP = '1234';
const OTP_LEN = 4;

/** Four single-digit boxes that behave like one field (paste, backspace, auto-advance). */
function OtpBoxes({ value, onChange, error }: { value: string; onChange: (v: string) => void; error: boolean }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  useEffect(() => refs.current[0]?.focus(), []);
  const set = (i: number, digit: string) => {
    const next = (value.slice(0, i) + digit + value.slice(i + 1)).slice(0, OTP_LEN);
    onChange(next);
    if (digit && i < OTP_LEN - 1) refs.current[i + 1]?.focus();
  };
  return (
    <div className="flex justify-center gap-3" onPaste={(e) => {
      const d = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LEN);
      if (d) {
        e.preventDefault();
        onChange(d);
        refs.current[Math.min(d.length, OTP_LEN - 1)]?.focus();
      }
    }}>
      {Array.from({ length: OTP_LEN }, (_, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          value={value[i] ?? ''}
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          aria-label={`OTP digit ${i + 1}`}
          maxLength={1}
          onChange={(e) => set(i, e.target.value.replace(/\D/g, '').slice(-1))}
          onKeyDown={(e) => {
            if (e.key === 'Backspace' && !value[i] && i > 0) refs.current[i - 1]?.focus();
          }}
          className={`h-14 w-12 rounded-xl border-2 bg-white text-center text-[24px] font-bold outline-none transition focus:border-brand ${error ? 'border-danger' : value[i] ? 'border-brand/50' : 'border-line'}`}
        />
      ))}
    </div>
  );
}

/** Patient sign-in: name + mobile → OTP (prototype: fixed demo OTP, no SMS is sent). */
export default function LoginSheet({ open, lang, onClose, onLogin }: { open: boolean; lang: Language; onClose: () => void; onLogin: (u: UserAccount) => void }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [otp, setOtp] = useState('');
  const [err, setErr] = useState(false);
  const phoneOk = /^[6-9]\d{9}$/.test(phone);

  const finish = (u: UserAccount) => {
    onLogin(u);
    setStep('phone');
    setOtp('');
    setErr(false);
  };
  const verify = (code = otp) => {
    if (code === DEMO_OTP) finish({ name: name.trim() || 'Patient', phone });
    else setErr(true);
  };

  const field = 'flex h-[52px] items-center rounded-xl border border-line bg-white px-3.5 transition focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10';

  return (
    <Sheet open={open} onClose={onClose} title={step === 'phone' ? t('login', lang) : t('verify', lang)}>
      <div className="flex items-center gap-3 rounded-xl bg-brand-soft/60 p-3">
        <Logo size={40} />
        <div className="min-w-0">
          <p className="text-[15px] font-bold">{t('welcomeTitle', lang)}</p>
          <p className="text-[12.5px] text-ink/70">{t('signInBenefits', lang)}</p>
        </div>
      </div>

      {/* step indicator */}
      <div className="mt-4 flex items-center gap-2 text-[12px] font-semibold text-muted">
        <span className="h-1.5 flex-1 rounded-full bg-brand" />
        <span className={`h-1.5 flex-1 rounded-full ${step === 'otp' ? 'bg-brand' : 'bg-line'}`} />
      </div>

      {step === 'phone' ? (
        <form
          className="mt-4 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim() && phoneOk) setStep('otp');
          }}
        >
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-semibold">{t('yourName', lang)}</span>
            <span className={field}>
              <Icon name="user" className="mr-2 h-[18px] w-[18px] text-muted" />
              <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className="min-w-0 flex-1 bg-transparent text-[16px] outline-none" />
            </span>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-semibold">{t('mobile', lang)}</span>
            <span className={field}>
              <span className="mr-2 border-r border-line pr-2.5 text-[15px] font-semibold text-ink/70">🇮🇳 +91</span>
              <input value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210" className="min-w-0 flex-1 bg-transparent text-[16px] tracking-wide outline-none placeholder:text-slate-300" />
              {phoneOk && <Icon name="check" className="h-5 w-5 text-emerald-600" />}
            </span>
          </label>
          <Button type="submit" disabled={!name.trim() || !phoneOk} className="w-full">{t('sendOtp', lang)}</Button>
        </form>
      ) : (
        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            verify();
          }}
        >
          <p className="text-center text-[14px] text-muted">
            {t('enterOtp', lang)} <b className="text-ink">+91 {phone}</b>{' '}
            <button type="button" onClick={() => setStep('phone')} className="font-semibold text-brand">{t('edit', lang)}</button>
          </p>
          <OtpBoxes value={otp} error={err} onChange={(v) => { setOtp(v); setErr(false); if (v.length === OTP_LEN) verify(v); }} />
          {err && <p className="text-center text-[13px] font-semibold text-danger">Wrong OTP — try {DEMO_OTP}</p>}
          <p className="rounded-lg bg-amber-50 py-2 text-center text-[12.5px] font-semibold text-amber-800">{t('demoOtpHint', lang)}</p>
          <Button type="submit" disabled={otp.length !== OTP_LEN} className="w-full">{t('verify', lang)}</Button>
        </form>
      )}

      <div className="my-4 flex items-center gap-3 text-[12px] font-semibold uppercase tracking-wide text-slate-400">
        <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
      </div>
      <Button variant="secondary" size="md" onClick={() => finish({ name: 'Demo User', phone: '9000000000' })} className="w-full">
        <Icon name="sparkles" className="h-4 w-4 text-brand" /> {t('quickLogin', lang)}
      </Button>
      <p className="mt-3 text-center text-[11.5px] text-muted">Prototype · no SMS is sent and no data leaves this browser.</p>
    </Sheet>
  );
}
