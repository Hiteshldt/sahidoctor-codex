'use client';

import type { Language } from '@/types';
import { EMERGENCY_NUMBERS } from '@/lib/redFlagDetector';
import { t } from '@/lib/i18n';
import { Icon, IconButton } from './ui';

interface Props {
  lang: Language;
  text: string;
  reasonEn?: string;
  mentalHealth: boolean;
  onReplay: () => void;
  onClose: () => void;
}

function CallButton({ number, label, big }: { number: string; label: string; big?: boolean }) {
  return (
    <a
      href={`tel:${number}`}
      className={`flex min-h-14 w-full items-center gap-3 rounded-xl border px-3 py-2 text-left transition active:scale-[.98] ${big ? 'border-danger-ink bg-danger-ink text-white hover:bg-red-900' : 'border-danger/20 bg-white text-ink hover:border-danger/50'}`}
    >
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${big ? 'bg-white/15' : 'bg-danger-soft text-danger-ink'}`}>
        <Icon name="phone" />
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block font-extrabold leading-none tracking-tight ${big ? 'text-[26px]' : 'text-[19px]'}`}>{number}</span>
        <span className={`mt-1 block text-[13px] font-semibold leading-snug ${big ? 'text-white/90' : 'text-muted'}`}>{label}</span>
      </span>
      <Icon name="right" className="h-4 w-4 shrink-0 opacity-75" />
    </a>
  );
}

export default function EmergencyScreen({ lang, text, reasonEn, mentalHealth, onReplay, onClose }: Props) {
  return (
    <div className="pb-safe pt-safe absolute inset-0 z-30 overflow-y-auto bg-danger-soft">
      <div className="app-gutter mx-auto w-full max-w-lg space-y-4 pb-4 pt-3 lg:pt-6">
        <header className="flex items-center justify-between gap-3">
          <IconButton icon="close" label="Close" onClick={onClose} />
          <IconButton icon="speaker" label="Listen again" onClick={onReplay} />
        </header>

        <div role="alert" className="rounded-xl border border-danger/20 bg-white p-4">
          <span className="flex items-center gap-2.5 text-danger-ink">
            <Icon name="alert" className="h-6 w-6 shrink-0" />
            <h2 className="text-[24px] font-bold leading-tight tracking-tight">{t('emergencyTitle', lang)}</h2>
          </span>
          <p className="mt-2 text-[17px] font-semibold leading-snug">{text}</p>
          {reasonEn && <p lang="en" className="mt-1.5 text-[13px] text-muted">{reasonEn}</p>}
        </div>

        <div className="grid gap-2">
          {mentalHealth && <CallButton number={EMERGENCY_NUMBERS.mental_health} label="Tele-MANAS · 24×7 · Free" big />}
          <CallButton number={EMERGENCY_NUMBERS.ambulance} label="Ambulance" big={!mentalHealth} />
          <CallButton number={EMERGENCY_NUMBERS.national} label="Police · Fire · Emergency" />
          {!mentalHealth && <CallButton number={EMERGENCY_NUMBERS.mental_health} label="Tele-MANAS · Mental health" />}
        </div>
        <p className="text-[13px] text-muted">{t('disclaimer', lang)}</p>
      </div>
    </div>
  );
}
